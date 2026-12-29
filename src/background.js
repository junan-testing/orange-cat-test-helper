/* 橘猫测试助手 - 后台 service worker
   职责：注入面板、账号快照读写 cookie、接口拦截动态规则、截图、权限检查。
   数据只存 chrome.storage.local，不上传、不使用同步存储。 */
importScripts("lib/utils.js");
const U = self.OCTHUtils;

const DEFAULTS = {
  settings: { theme: "system", ballEnabled: true, ballPos: null, catAnim: true, onboarded: false, remindDays: 1, reminded: {} },
  rules: [],            // [{id, pattern, allowProd, accounts:[{id,name,username,password,snapshot,current}]}]
  intercept: [],        // [{id,name,enabled,type:'header'|'redirect'|'block',urlFilter,headerName,headerValue,headerOp,redirectTo}]
  mocks: [],            // [{id,name,enabled,urlIncludes,method,status,body}]
  links: [],            // [{id,name,url}]
  environments: [],     // [{id,name,host}] 环境切换列表
  recordings: []        // [{id,name,savedAt,pageTitle,pageUrl,steps:[{action,locator,label,value}]}] 已保存录制
};

async function getState() {
  const data = await chrome.storage.local.get(Object.keys(DEFAULTS));
  const state = {};
  for (const k of Object.keys(DEFAULTS)) state[k] = data[k] !== undefined ? data[k] : JSON.parse(JSON.stringify(DEFAULTS[k]));
  return state;
}
async function setState(patch) { await chrome.storage.local.set(patch); }

async function hasHostPermission(url) {
  try {
    const u = new URL(url);
    return await chrome.permissions.contains({ origins: [u.origin + "/*"] });
  } catch (e) { return false; }
}

/* 域名授权：面板是内容脚本，拿不到 chrome.permissions，只能发消息到这里。
   先直接申请；Chrome 若因缺少用户手势拒绝（抛错），开授权页让用户点按钮
   申请，结果经 octh:grant-result 回传。用户在授权页拒绝（返回 false）不重复弹窗。 */
const pendingGrants = new Map(); // token -> {resolve, tabId}
async function requestPermission(origins) {
  if (!origins || !origins.length) return false;
  if (await chrome.permissions.contains({ origins }).catch(() => false)) return true;
  try {
    return await chrome.permissions.request({ origins });
  } catch (e) {
    return openGrantPage(origins);
  }
}
function openGrantPage(origins) {
  return new Promise((resolve) => {
    const token = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const url = chrome.runtime.getURL("src/pages/grant.html") +
      "?token=" + token + "&origins=" + encodeURIComponent(JSON.stringify(origins));
    chrome.tabs.create({ url }, (tab) => {
      if (chrome.runtime.lastError || !tab) { resolve(false); return; }
      pendingGrants.set(token, { resolve, tabId: tab.id });
    });
  });
}
chrome.tabs.onRemoved.addListener((tabId) => {
  for (const [token, p] of pendingGrants) {
    if (p.tabId === tabId) { pendingGrants.delete(token); p.resolve(false); }
  }
});

async function injectPanel(tabId) {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ["src/lib/utils.js", "src/lib/skills.js", "src/content/panel.js"]
  });
}

/* 工具栏图标：开关悬浮橘猫。activeTab 授权下注入；已注入则切换显隐。 */
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id || !/^https?:/.test(tab.url || "")) return;
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: "octh:toggle-ball" }).catch(() => null);
    if (res && res.ok) return;
  } catch (e) { /* 未注入，走注入 */ }
  try { await injectPanel(tab.id); } catch (e) { console.warn("inject failed", e); }
});

/* 已授权且命中规则的页面自动出现悬浮球；未授权域名不注入 */
chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  if (info.status !== "complete" || !tab.url || !/^https?:/.test(tab.url)) return;
  const state = await getState();
  if (!state.settings.ballEnabled) return;
  const rule = U.findRule(state.rules, tab.url);
  if (!rule) return;
  if (!(await hasHostPermission(tab.url))) return;
  try {
    const res = await chrome.tabs.sendMessage(tabId, { type: "octh:ping" }).catch(() => null);
    if (!res) await injectPanel(tabId);
  } catch (e) { /* 页面不可注入时静默 */ }
});

/* ---------- 接口拦截：declarativeNetRequest 动态规则 ---------- */
const DNR_BASE = 1000;
async function syncInterceptRules() {
  const state = await getState();
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = existing.map((r) => r.id);
  const addRules = [];
  let id = DNR_BASE;
  for (const r of state.intercept) {
    if (!r.enabled || !r.urlFilter) continue;
    const condition = { urlFilter: r.urlFilter, resourceTypes: ["xmlhttprequest", "main_frame", "sub_frame", "script", "image", "stylesheet", "other"] };
    if (r.type === "block") {
      addRules.push({ id: id++, priority: 1, action: { type: "block" }, condition });
    } else if (r.type === "redirect" && r.redirectTo) {
      addRules.push({ id: id++, priority: 1, action: { type: "redirect", redirect: { url: r.redirectTo } }, condition });
    } else if (r.type === "header" && r.headerName) {
      const op = r.headerOp === "remove" ? "remove" : "set";
      addRules.push({
        id: id++, priority: 1,
        action: { type: "modifyHeaders", requestHeaders: [{ header: r.headerName, operation: op, value: op === "set" ? (r.headerValue || "") : undefined }] },
        condition
      });
    }
  }
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
}
chrome.runtime.onInstalled.addListener(async () => {
  const state = await getState();
  await setState(state);
  await syncInterceptRules();
});
chrome.runtime.onStartup.addListener(syncInterceptRules);

/* ---------- 快照 ---------- */
async function snapshotCookies(url) {
  const cookies = await chrome.cookies.getAll({ url });
  return cookies.map((c) => ({
    name: c.name, value: c.value, domain: c.domain, path: c.path,
    secure: c.secure, httpOnly: c.httpOnly, sameSite: c.sameSite,
    expirationDate: c.expirationDate || null, hostOnly: c.hostOnly
  }));
}
async function applySnapshotCookies(url, cookies) {
  const u = new URL(url);
  // 先清当前域名 cookie，避免旧账号残留
  const current = await chrome.cookies.getAll({ url });
  for (const c of current) {
    const scheme = c.secure ? "https://" : "http://";
    await chrome.cookies.remove({ url: scheme + c.domain.replace(/^\./, "") + c.path, name: c.name }).catch(() => {});
  }
  let ok = 0;
  for (const c of cookies || []) {
    const domain = u.hostname; // 跨环境改写为当前域名
    const detail = {
      url: u.origin + (c.path || "/"),
      name: c.name, value: c.value, path: c.path || "/",
      secure: u.protocol === "https:" ? !!c.secure : false,
      httpOnly: !!c.httpOnly
    };
    if (!c.hostOnly) detail.domain = domain;
    if (c.sameSite && c.sameSite !== "unspecified") detail.sameSite = c.sameSite;
    if (c.expirationDate && c.expirationDate > Date.now() / 1000) detail.expirationDate = c.expirationDate;
    try { if (await chrome.cookies.set(detail)) ok++; } catch (e) { /* 单个失败不中断 */ }
  }
  return ok;
}

/* ---------- 消息 ---------- */
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      switch (msg.type) {
        case "octh:get-state": sendResponse({ ok: true, state: await getState() }); break;
        case "octh:set-state": {
          await setState(msg.patch);
          if (msg.patch.intercept) await syncInterceptRules();
          sendResponse({ ok: true });
          break;
        }
        case "octh:has-permission":
          sendResponse({ ok: true, granted: await hasHostPermission(msg.url) }); break;
        case "octh:request-permission": {
          const granted = await requestPermission(msg.origins || []);
          sendResponse({ ok: true, granted });
          break;
        }
        case "octh:has-permission-origins": {
          const granted = await chrome.permissions.contains({ origins: msg.origins || [] }).catch(() => false);
          sendResponse({ ok: true, granted });
          break;
        }
        case "octh:grant-result": {
          const p = pendingGrants.get(msg.token);
          if (p) { pendingGrants.delete(msg.token); p.resolve(!!msg.granted); }
          // Edge 下授权页 window.close() 可能被拦，后台主动关掉授权页标签
          if (sender.tab && sender.tab.id) chrome.tabs.remove(sender.tab.id).catch(() => {});
          sendResponse({ ok: true });
          break;
        }
        case "octh:snapshot-cookies":
          sendResponse({ ok: true, cookies: await snapshotCookies(msg.url) }); break;
        case "octh:apply-snapshot": {
          const n = await applySnapshotCookies(msg.url, msg.cookies);
          sendResponse({ ok: true, applied: n });
          break;
        }
        case "octh:current-cookies":
          sendResponse({ ok: true, cookies: await snapshotCookies(msg.url) }); break;
        case "octh:capture": {
          const winId = sender.tab ? sender.tab.windowId : undefined;
          const dataUrl = await chrome.tabs.captureVisibleTab(winId, { format: "png" });
          sendResponse({ ok: true, dataUrl });
          break;
        }
        case "octh:inject-observe": {
          if (sender.tab && sender.tab.id) {
            await chrome.scripting.executeScript({
              target: { tabId: sender.tab.id }, world: "MAIN",
              files: ["src/page/observe-hook.js"]
            });
          }
          sendResponse({ ok: true });
          break;
        }
        case "octh:inject-mock": {
          if (sender.tab && sender.tab.id) {
            await chrome.scripting.executeScript({
              target: { tabId: sender.tab.id }, world: "MAIN",
              files: ["src/page/mock-hook.js"]
            });
          }
          sendResponse({ ok: true });
          break;
        }
        default: sendResponse({ ok: false, error: "unknown message" });
      }
    } catch (e) {
      sendResponse({ ok: false, error: String(e && e.message || e) });
    }
  })();
  return true; // 异步响应
});
