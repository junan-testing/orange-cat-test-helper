/* 橘猫测试助手 - 纯逻辑工具库（无 chrome API 依赖，可在 Node 中单测） */
(function (root) {
  "use strict";

  /* ---------- 域名规则匹配 ---------- */
  // 规则形如 test*.example.com / example.com / localhost:* / 127.0.0.1:8080 / *.example.com
  function parseRule(rule) {
    const r = String(rule || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!r) return null;
    let host = r, port = null;
    const m = r.match(/^(.*):(\d+|\*)$/);
    if (m && !m[1].includes("]")) { host = m[1]; port = m[2]; }
    return { host, port, raw: r };
  }
  function hostMatches(pattern, hostname) {
    pattern = String(pattern || "").toLowerCase();
    hostname = String(hostname || "").toLowerCase();
    if (!pattern || !hostname) return false;
    const esc = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^.]*");
    return new RegExp("^" + esc + "$").test(hostname);
  }
  function ruleMatches(rule, urlStr) {
    const p = parseRule(rule);
    if (!p) return false;
    let u;
    try { u = new URL(urlStr); } catch (e) { return false; }
    if (!hostMatches(p.host, u.hostname)) return false;
    if (p.port && p.port !== "*") {
      const effective = u.port || (u.protocol === "https:" ? "443" : "80");
      if (effective !== p.port) return false;
    }
    return true;
  }
  function findRule(rules, urlStr) {
    return (rules || []).find((r) => ruleMatches(r.pattern, urlStr)) || null;
  }
  // 规则 -> host permission origin pattern（申请权限用）
  function ruleToOrigins(rule) {
    const p = parseRule(rule);
    if (!p) return [];
    // Chrome match pattern 只允许整段通配（*.example.com），test*.example.com
    // 这种半段通配不合法，permissions 申请会直接失败；含 * 的段整段换成 *
    const host = p.host.split(".").map((seg) => seg.includes("*") ? "*" : seg).join(".");
    const portPart = p.port && p.port !== "*" ? ":" + p.port : "";
    return ["http://" + host + portPart + "/*", "https://" + host + portPart + "/*"];
  }
  function isProductionLike(hostname) {
    const h = String(hostname || "").toLowerCase();
    if (h === "localhost" || h.endsWith(".localhost") || h === "127.0.0.1" || h.startsWith("192.168.") || h.startsWith("10.") || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) return false;
    return !/(^|[.\-_])(test|dev|staging|stage|pre|uat|qa|sandbox|demo|beta)([.\-_\d]|$)/.test(h);
  }

  /* ---------- JWT ---------- */
  function b64urlDecode(s) {
    s = String(s).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = typeof atob === "function" ? atob(s) : Buffer.from(s, "base64").toString("binary");
    try { return decodeURIComponent(bin.split("").map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join("")); }
    catch (e) { return bin; }
  }
  function decodeJwt(token) {
    const parts = String(token || "").trim().replace(/^Bearer\s+/i, "").split(".");
    if (parts.length !== 3) return null;
    try {
      return { header: JSON.parse(b64urlDecode(parts[0])), payload: JSON.parse(b64urlDecode(parts[1])) };
    } catch (e) { return null; }
  }
  function jwtExpiry(token) {
    const d = decodeJwt(token);
    if (!d || !d.payload.exp) return null;
    return new Date(d.payload.exp * 1000);
  }
  function looksLikeJwt(v) { return typeof v === "string" && /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(v.trim()); }

  /* ---------- 日期 ---------- */
  function pad(n) { return String(n).padStart(2, "0"); }
  function fmtDate(d, pattern) {
    pattern = pattern || "YYYY-MM-DD HH:mm:ss";
    const map = {
      YYYY: d.getFullYear(), MM: pad(d.getMonth() + 1), DD: pad(d.getDate()),
      HH: pad(d.getHours()), mm: pad(d.getMinutes()), ss: pad(d.getSeconds())
    };
    return pattern.replace(/YYYY|MM|DD|HH|mm|ss/g, (k) => map[k]);
  }
  function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function endOfDay(d) { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; }
  function dateRange(kind, now) {
    now = now || new Date();
    const today = startOfDay(now);
    const day = 86400000;
    switch (kind) {
      case "today": return { start: today, end: endOfDay(today) };
      case "yesterday": { const y = new Date(today - day); return { start: y, end: endOfDay(y) }; }
      case "last7": return { start: new Date(today - 6 * day), end: endOfDay(today) };
      case "last30": return { start: new Date(today - 29 * day), end: endOfDay(today) };
      case "thisMonth": return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: endOfDay(today) };
      case "lastMonth": return { start: new Date(now.getFullYear(), now.getMonth() - 1, 1), end: endOfDay(new Date(now.getFullYear(), now.getMonth(), 0)) };
      default: return { start: today, end: endOfDay(today) };
    }
  }
  function tsToDate(ts) {
    const n = Number(ts);
    if (!isFinite(n)) return null;
    return new Date(Math.abs(n) < 1e12 ? n * 1000 : n);
  }

  /* ---------- 测试数据 ---------- */
  const SURNAMES = "王李张刘陈杨黄周吴徐孙胡朱高林何郭马罗梁宋郑谢韩唐冯于董萧程曹袁邓许傅沈曾彭吕苏卢蒋蔡贾丁魏薛叶阎余潘杜戴夏钟汪田任姜";
  const GIVEN = "伟芳娜敏静磊洋艳勇杰涛明超雪霞平刚桂英华建国志强晓东春梅玉兰海燕子涵雨泽欣怡浩然一诺子墨思远嘉琪梦洁天宇文博";
  const CITIES = [["北京市", "110101"], ["上海市", "310101"], ["深圳市", "440305"], ["广州市", "440106"], ["杭州市", "330106"], ["成都市", "510107"], ["武汉市", "420106"], ["南京市", "320106"]];
  const STREETS = ["科技园路", "中山路", "解放大道", "滨海大道", "创业街", "幸福路", "建设路", "人民路"];
  function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function rndDigits(n) { let s = ""; for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10); return s; }
  function randomName() { return rnd(SURNAMES.split("")) + rnd(GIVEN.split("")) + (Math.random() < 0.5 ? rnd(GIVEN.split("")) : ""); }
  function randomPhone() { return "1" + rnd("3456789".split("")) + rndDigits(9); }
  function randomEmail() { return "test_" + Date.now().toString(36) + rndDigits(4) + "@example.com"; }
  const ID_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const ID_CHECK = "10X98765432";
  function idCardCheckDigit(body17) {
    let sum = 0;
    for (let i = 0; i < 17; i++) sum += Number(body17[i]) * ID_WEIGHTS[i];
    return ID_CHECK[sum % 11];
  }
  function isValidIdCard(id) {
    if (!/^\d{17}[\dXx]$/.test(String(id || ""))) return false;
    return idCardCheckDigit(String(id).slice(0, 17)) === String(id)[17].toUpperCase();
  }
  function randomIdCard() {
    const area = rnd(CITIES)[1];
    const year = 1980 + Math.floor(Math.random() * 25);
    const birth = year + pad(1 + Math.floor(Math.random() * 12)) + pad(1 + Math.floor(Math.random() * 28));
    const body = area + birth + rndDigits(3);
    return body + idCardCheckDigit(body);
  }
  function randomAddress() { return rnd(CITIES)[0] + rnd(STREETS) + (1 + Math.floor(Math.random() * 200)) + "号" + (1 + Math.floor(Math.random() * 30)) + "栋" + (1 + Math.floor(Math.random() * 20)) + "层"; }
  function randomUuid() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0, v = c === "x" ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /* ---------- 元素定位 ---------- */
  function isDynamicIdent(s) {
    if (!s) return true;
    if (/^[0-9]/.test(s)) return true;
    if (/[0-9a-f]{8,}-[0-9a-f]{4,}/i.test(s)) return true;        // uuid 片段
    if (/^(ember|react|vue|ng|radix|headlessui|mui|ant)-?\d+/i.test(s)) return true;
    if (/^[a-z]+[-_]?\d{4,}$/i.test(s)) return true;               // 如 item12345
    if (/^[a-zA-Z]{1,3}\d{5,}$/.test(s)) return true;
    if (/[0-9a-f]{16,}/i.test(s)) return true;                     // 长哈希
    return false;
  }
  function cssEscapeIdent(s) {
    return String(s).replace(/([ !"#$%&'()*+,./:;<=>?@[\\\]^`{|}~])/g, "\\$1");
  }
  // elInfo: {tag,id,testid,name,classes:[],text}; countFn(selector)->命中数；pathFn()->兜底路径
  function buildLocator(elInfo, countFn, pathFn) {
    const candidates = [];
    if (elInfo.id && !isDynamicIdent(elInfo.id)) candidates.push("#" + cssEscapeIdent(elInfo.id));
    if (elInfo.testid) candidates.push('[data-testid="' + elInfo.testid.replace(/"/g, '\\"') + '"]');
    const stableClasses = (elInfo.classes || []).filter((c) => !isDynamicIdent(c));
    if (stableClasses.length) {
      candidates.push(elInfo.tag + "." + cssEscapeIdent(stableClasses[0]));
      if (stableClasses.length > 1) candidates.push(elInfo.tag + "." + stableClasses.slice(0, 2).map(cssEscapeIdent).join("."));
    }
    if (elInfo.name) candidates.push('[name="' + elInfo.name.replace(/"/g, '\\"') + '"]');
    for (const c of candidates) { if (countFn(c) === 1) return c; }
    const text = (elInfo.text || "").trim();
    if (text && text.length <= 30 && !text.includes('"')) {
      const xp = "//" + elInfo.tag + '[text()="' + text + '"]';
      if (countFn(xp) === 1) return xp;
    }
    return pathFn ? pathFn() : (candidates[0] || elInfo.tag);
  }

  /* ---------- 凭证格式 ---------- */
  function cookieHeader(cookies) {
    return (cookies || []).map((c) => c.name + "=" + c.value).join("; ");
  }
  function maskValue(v) {
    v = String(v || "");
    if (v.length <= 8) return "••••";
    return v.slice(0, 4) + "••••••" + v.slice(-4);
  }
  function credentialFormats(input) {
    // input: {url, cookies:[{name,value,domain,path,secure,httpOnly,expirationDate}], token, storage:{k:v}}
    const url = input.url || "https://example.com/";
    const ch = cookieHeader(input.cookies);
    const token = input.token || "";
    const out = {};
    out.cookie = ch;
    out.bearer = token ? "Authorization: Bearer " + token : "";
    let curl = 'curl "' + url + '"';
    if (ch) curl += ' -H "Cookie: ' + ch + '"';
    if (token) curl += ' -H "Authorization: Bearer ' + token + '"';
    out.curl = curl;
    const env = [{ key: "base_url", value: url.replace(/\/$/, ""), enabled: true }];
    if (ch) env.push({ key: "cookie", value: ch, enabled: true });
    if (token) env.push({ key: "token", value: token, enabled: true });
    out.postman = JSON.stringify({ name: "橘猫测试助手导出", values: env }, null, 2);
    let origin = url;
    try { origin = new URL(url).origin; } catch (e) { /* keep */ }
    out.playwright = JSON.stringify({
      cookies: (input.cookies || []).map((c) => ({
        name: c.name, value: c.value, domain: c.domain || "", path: c.path || "/",
        expires: c.expirationDate ? Math.floor(c.expirationDate) : -1,
        httpOnly: !!c.httpOnly, secure: !!c.secure, sameSite: "Lax"
      })),
      origins: [{ origin, localStorage: Object.entries(input.storage || {}).map(([name, value]) => ({ name, value: String(value) })) }]
    }, null, 2);
    const jm = [];
    if (ch) jm.push("Cookie: " + ch);
    if (token) jm.push("Authorization: Bearer " + token);
    out.jmeter = jm.join("\n");
    return out;
  }

  /* ---------- 表格导出 ---------- */
  function csvEscape(v) {
    v = String(v == null ? "" : v);
    return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  function tableToCsv(rows, source) {
    const lines = [];
    if (source) lines.push("# 来源：" + source.title + " " + source.url);
    for (const r of rows) lines.push(r.map(csvEscape).join(","));
    return "\ufeff" + lines.join("\r\n");
  }
  function tableToMarkdown(rows, source) {
    if (!rows.length) return "";
    const esc = (v) => String(v == null ? "" : v).replace(/\|/g, "\\|").replace(/\n/g, " ");
    const head = rows[0], body = rows.slice(1);
    const lines = [];
    if (source) lines.push("<!-- 来源：" + source.title + " " + source.url + " -->", "");
    lines.push("| " + head.map(esc).join(" | ") + " |");
    lines.push("| " + head.map(() => "---").join(" | ") + " |");
    for (const r of body) lines.push("| " + head.map((_, i) => esc(r[i])).join(" | ") + " |");
    return lines.join("\n");
  }

  /* ---------- JSON / 文本 ---------- */
  function jsonDiff(a, b, path, out) {
    path = path || "$"; out = out || [];
    if (JSON.stringify(a) === JSON.stringify(b)) return out;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
      out.push({ path, left: a, right: b }); return out;
    }
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
      if (!(k in a)) out.push({ path: path + "." + k, left: undefined, right: b[k] });
      else if (!(k in b)) out.push({ path: path + "." + k, left: a[k], right: undefined });
      else jsonDiff(a[k], b[k], path + "." + k, out);
    }
    return out;
  }
  function jsonPath(obj, expr) {
    // 支持 $.a.b[0].c、$..key、$.a[*].b 的简易子集
    expr = String(expr || "").trim();
    if (!expr.startsWith("$")) throw new Error("JSONPath 需以 $ 开头");
    let current = [obj];
    const tokens = expr.slice(1).match(/\.\.[\w$-]+|\.[\w$-]+|\[\d+\]|\[\*\]|\['[^']+'\]|\["[^"]+"\]/g) || [];
    if (expr.length > 1 && tokens.join("") !== expr.slice(1)) throw new Error("不支持的 JSONPath 语法：" + expr);
    for (const t of tokens) {
      const next = [];
      if (t.startsWith("..")) {
        const key = t.slice(2);
        const walk = (v) => {
          if (v && typeof v === "object") {
            if (key in v) next.push(v[key]);
            Object.values(v).forEach(walk);
          }
        };
        current.forEach(walk);
      } else if (t === "[*]") {
        current.forEach((v) => { if (Array.isArray(v)) next.push(...v); else if (v && typeof v === "object") next.push(...Object.values(v)); });
      } else if (/^\[\d+\]$/.test(t)) {
        const i = Number(t.slice(1, -1));
        current.forEach((v) => { if (Array.isArray(v) && i < v.length) next.push(v[i]); });
      } else {
        const key = t.startsWith(".") ? t.slice(1) : t.slice(2, -2);
        current.forEach((v) => { if (v && typeof v === "object" && key in v) next.push(v[key]); });
      }
      current = next;
    }
    return current;
  }
  function lineDiff(a, b) {
    const A = String(a).split("\n"), B = String(b).split("\n");
    const m = A.length, n = B.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--)
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (i < m && j < n) {
      if (A[i] === B[j]) { out.push({ type: "same", text: A[i] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ type: "del", text: A[i] }); i++; }
      else { out.push({ type: "add", text: B[j] }); j++; }
    }
    while (i < m) out.push({ type: "del", text: A[i++] });
    while (j < n) out.push({ type: "add", text: B[j++] });
    return out;
  }

  /* ---------- Cron ---------- */
  function parseCronField(field, min, max) {
    const values = new Set();
    for (const part of field.split(",")) {
      const stepM = part.match(/^(.+)\/(\d+)$/);
      const range = stepM ? stepM[1] : part;
      const step = stepM ? Number(stepM[2]) : 1;
      let lo, hi;
      if (range === "*") { lo = min; hi = max; }
      else if (/^\d+-\d+$/.test(range)) { [lo, hi] = range.split("-").map(Number); }
      else if (/^\d+$/.test(range)) { lo = hi = Number(range); }
      else throw new Error("无法解析：" + part);
      if (lo < min || hi > max || lo > hi || step < 1) throw new Error("超出范围：" + part);
      for (let v = lo; v <= hi; v += step) values.add(v);
    }
    return [...values].sort((a, b) => a - b);
  }
  function describeCron(expr) {
    const f = String(expr || "").trim().split(/\s+/);
    if (f.length !== 5) throw new Error("Cron 需为 5 段：分 时 日 月 周");
    const [mi, ho, da, mo, we] = f;
    parseCronField(mi, 0, 59); parseCronField(ho, 0, 23);
    parseCronField(da, 1, 31); parseCronField(mo, 1, 12); parseCronField(we, 0, 7);
    const weekNames = ["周日", "周一", "周二", "周三", "周四", "周五", "周六", "周日"];
    const parts = [];
    if (mo !== "*") parts.push(mo + " 月");
    if (da !== "*") parts.push("每月 " + da + " 日");
    if (we !== "*") parts.push(we.split(",").map((w) => /^\d$/.test(w) ? weekNames[Number(w)] : w).join("、"));
    if (ho !== "*" && mi !== "*" && /^\d+$/.test(ho) && /^\d+$/.test(mi)) parts.push(pad(Number(ho)) + ":" + pad(Number(mi)));
    else {
      if (ho !== "*") parts.push(ho + " 点");
      if (mi !== "*") parts.push(mi + " 分");
    }
    if (!parts.length) return "每分钟执行";
    return parts.join(" ") + " 执行";
  }
  function nextCronRuns(expr, count, from) {
    const f = String(expr || "").trim().split(/\s+/);
    if (f.length !== 5) throw new Error("Cron 需为 5 段");
    const mins = new Set(parseCronField(f[0], 0, 59));
    const hours = new Set(parseCronField(f[1], 0, 23));
    const days = new Set(parseCronField(f[2], 1, 31));
    const months = new Set(parseCronField(f[3], 1, 12));
    const weeks = new Set(parseCronField(f[4], 0, 7).map((w) => w % 7));
    const out = [];
    const d = new Date(from || Date.now());
    d.setSeconds(0, 0); d.setMinutes(d.getMinutes() + 1);
    const limit = 366 * 24 * 60;
    for (let i = 0; i < limit && out.length < (count || 5); i++) {
      const dayOk = f[2] === "*" && f[4] === "*" ? true
        : f[2] === "*" ? weeks.has(d.getDay())
        : f[4] === "*" ? days.has(d.getDate())
        : days.has(d.getDate()) || weeks.has(d.getDay());
      if (mins.has(d.getMinutes()) && hours.has(d.getHours()) && months.has(d.getMonth() + 1) && dayOk)
        out.push(new Date(d));
      d.setMinutes(d.getMinutes() + 1);
    }
    return out;
  }

  /* ---------- 快捷链接模板 ---------- */
  function renderLinkTemplate(tpl, ctx) {
    return String(tpl || "")
      .replace(/\{host\}/g, ctx.host || "")
      .replace(/\{env\}/g, ctx.env || "")
      .replace(/\{origin\}/g, ctx.origin || "")
      .replace(/\{path\}/g, ctx.path || "");
  }
  function envOfHost(hostname) {
    const m = String(hostname || "").match(/^(test\d*|dev\d*|staging|pre|uat|qa)/i);
    return m ? m[1].toLowerCase() : "";
  }

  /* ---------- 配置脱敏 ---------- */
  function redactConfig(cfg) {
    const copy = JSON.parse(JSON.stringify(cfg || {}));
    for (const rule of copy.rules || []) {
      for (const acc of rule.accounts || []) {
        if (acc.password) acc.password = "";
        if (acc.snapshot) acc.snapshot = null;
      }
    }
    return copy;
  }

  /* ---------- v0.2.0 高级功能纯逻辑 ---------- */
  // req: {method, url, headers:{}, body} -> cURL 命令（单引号包裹，内部单引号转义为 '\''）
  function shellQuote(s) { return "'" + String(s == null ? "" : s).replace(/'/g, "'\\''") + "'"; }
  function buildCurl(req) {
    req = req || {};
    const method = String(req.method || "GET").toUpperCase();
    const parts = ["curl"];
    if (method !== "GET") parts.push("-X", method);
    parts.push(shellQuote(req.url || ""));
    const headers = req.headers || {};
    for (const [k, v] of Object.entries(headers)) {
      if (v == null) continue;
      parts.push("-H", shellQuote(k + ": " + v));
    }
    const body = req.body == null ? "" : (typeof req.body === "string" ? req.body : JSON.stringify(req.body));
    if (body !== "") parts.push("--data-raw", shellQuote(body));
    return parts.join(" ");
  }

  // 复用 jsonDiff 生成文本差异报告；labelA/labelB 缺省为 A/B
  function diffReport(a, b, labelA, labelB) {
    const la = labelA || "A", lb = labelB || "B";
    const diffs = jsonDiff(a, b);
    if (!diffs.length) return la + " 与 " + lb + " 一致，无差异";
    const fmt = (v) => v === undefined ? "（无）" : JSON.stringify(v);
    const lines = [la + " 与 " + lb + " 共 " + diffs.length + " 处差异："];
    for (const d of diffs) lines.push("- " + d.path + "：" + la + " = " + fmt(d.left) + "，" + lb + " = " + fmt(d.right));
    return lines.join("\n");
  }

  // 到期状态：expMs 空 -> unknown；已过期 -> expired；剩余 <= remindDays 天 -> soon；否则 ok
  // daysLeft：未过期向上取整（剩余不足 1 天记 1），已过期向下取整（负数），unknown 为 null
  function expiryStatus(expMs, nowMs, remindDays) {
    const exp = Number(expMs);
    if (expMs == null || expMs === "" || !isFinite(exp) || exp <= 0) return { state: "unknown", daysLeft: null };
    const now = nowMs == null ? Date.now() : Number(nowMs);
    const remind = remindDays == null ? 7 : Number(remindDays);
    const diff = exp - now, day = 86400000;
    const daysLeft = diff > 0 ? Math.ceil(diff / day) : Math.floor(diff / day);
    if (diff <= 0) return { state: "expired", daysLeft };
    if (diff <= remind * day) return { state: "soon", daysLeft };
    return { state: "ok", daysLeft };
  }
  // soon/expired 且今天（本地日期 YYYY-MM-DD）未提醒过才提醒
  function shouldRemind(expMs, nowMs, remindDays, lastRemindedDateStr) {
    const now = nowMs == null ? Date.now() : Number(nowMs);
    const st = expiryStatus(expMs, now, remindDays).state;
    if (st !== "soon" && st !== "expired") return false;
    return fmtDate(new Date(now), "YYYY-MM-DD") !== String(lastRemindedDateStr || "");
  }

  // steps: [{action:'click'|'input'|'select', locator, value, label}] -> 编号步骤清单
  // 密码等敏感值由调用方以占位文本（如「（密码占位）」）传入 value，本函数原样输出
  function stepsToText(steps) {
    const verbs = { click: "点击", input: "输入", select: "选择", assert: "✓ 断言" };
    return (steps || []).map((s, i) => {
      s = s || {};
      let line = (i + 1) + ". " + (verbs[s.action] || s.action || "操作");
      if (s.label) line += " " + s.label;
      if (s.action === "assert") {
        line += s.expectText ? "，期望包含文字：" + s.expectText : "，期望元素可见";
      }
      if (s.locator) line += "（定位：" + s.locator + "）";
      if (s.action !== "assert" && s.value != null && s.value !== "") line += "，值：" + s.value;
      return line;
    }).join("\n");
  }

  // 带登录态导出时删掉录制里的登录步：密码输入步 + 紧挨它前面的输入步（用户名等）
  // + 紧挨它后面的登录点击步。找不到密码步则原样返回 removed=0。
  function stripLoginSteps(steps) {
    const list = (steps || []).slice();
    const pw = list.findIndex((st) => st && (st.inputType === "password" || st.value === "（密码占位）"));
    if (pw < 0) return { steps: list, removed: 0 };
    let from = pw;
    while (from > 0 && list[from - 1] && list[from - 1].action === "input") from--;
    let to = pw;
    const next = list[pw + 1];
    if (next && next.action === "click" && /登录|登陆|sign in|log in/i.test(next.label || next.accName || "")) to = pw + 1;
    return { steps: list.filter((_, i) => i < from || i > to), removed: to - from + 1 };
  }
  function hasLoginSteps(steps) { return stripLoginSteps(steps).removed > 0; }


  // 录制步骤 -> Playwright Test 脚本（.spec.ts）
  // 定位优先级：getByTestId > getByRole(角色+名称) > getByLabel > getByPlaceholder > xpath/css locator 兜底
  function pwQuote(v) { return JSON.stringify(String(v == null ? "" : v)); }
  function pwLocator(step) {
    step = step || {};
    if (step.testid) return "page.getByTestId(" + pwQuote(step.testid) + ")";
    if (step.role && step.accName) return "page.getByRole(" + pwQuote(step.role) + ", { name: " + pwQuote(step.accName) + " })";
    if (step.labelText) return "page.getByLabel(" + pwQuote(step.labelText) + ")";
    if (step.placeholder) return "page.getByPlaceholder(" + pwQuote(step.placeholder) + ")";
    const loc = String(step.locator || "");
    if (loc.startsWith("//")) return "page.locator(" + pwQuote("xpath=" + loc) + ")";
    if (loc) return "page.locator(" + pwQuote(loc) + ")";
    if (step.label) return "page.getByText(" + pwQuote(step.label) + ")";
    return "page.locator('body') /* TODO: 未能定位，请手动补定位 */";
  }
  function stepsToPlaywright(opts) {
    opts = opts || {};
    const name = opts.name || "操作录制";
    let steps = opts.steps || [];
    const authFile = opts.storageState ? (typeof opts.storageState === "string" ? opts.storageState : "auth.json") : "";
    let removedLogin = 0;
    if (opts.skipLogin) {
      const stripped = stripLoginSteps(steps);
      steps = stripped.steps; removedLogin = stripped.removed;
    }
    const hasAssert = steps.some((st) => st && st.action === "assert");
    const lines = [
      "import { test, expect } from '@playwright/test';",
      "",
      "// " + name + "（橘猫测试助手操作录制导出，定位不准处请按页面实际调整）",
      "// 等待说明：locator 操作自带自动等待（等元素可见/可操作），关键步前另加 expect 可见断言；不要用固定 sleep 硬等。"
    ];
    if (authFile) {
      lines.push(
        "// 登录态复用：auth.json 含登录态（等同账号凭证），切勿提交到仓库！请把下面这行加进 .gitignore：",
        "// " + authFile,
        "test.use({ storageState: " + pwQuote(authFile) + " });",
        ""
      );
    }
    if (removedLogin) lines.push("// 已按「带登录态」删掉录制里的 " + removedLogin + " 步登录操作，靠 storageState 直接进入已登录状态。");
    lines.push("test(" + pwQuote(name) + ", async ({ page }) => {");
    if (opts.url) lines.push(
      "  // 打开起始页面",
      "  await page.goto(" + pwQuote(opts.url) + ");",
      "  // 页面请求多、跳转后还要等数据时，可打开下一行等网络空闲（单页应用常用）：",
      "  // await page.waitForLoadState('networkidle');"
    );
    steps.forEach((st, i) => {
      st = st || {};
      const verbs = { click: "点击", input: "输入", select: "选择", assert: "断言" };
      const gap = Number(st.gapMs) || 0;
      if (gap >= 3000) {
        lines.push("  // 录制时这一步前等了约 " + Math.round(gap / 1000) +
          " 秒（多半在等页面/数据加载）：locator 自动等待一般够用，若仍不稳可打开下一行等网络空闲，不要加固定 sleep。",
          "  // await page.waitForLoadState('networkidle');");
      }
      lines.push("  // 第 " + (i + 1) + " 步：" + (verbs[st.action] || st.action || "操作") +
        (st.label ? "「" + String(st.label).replace(/\*\//g, "") + "」" : ""));
      const loc = pwLocator(st);
      if (st.action === "assert") {
        if (st.expectText) lines.push("  await expect(" + loc + ").toContainText(" + pwQuote(st.expectText) + ");");
        else lines.push("  await expect(" + loc + ").toBeVisible();");
      } else if (st.action === "click") {
        lines.push("  await expect(" + loc + ").toBeVisible();", "  await " + loc + ".click();");
      } else if (st.action === "select") {
        lines.push("  await expect(" + loc + ").toBeVisible();",
          "  await " + loc + ".selectOption({ label: " + pwQuote(st.value) + " });");
      } else if (st.value === "勾选" || st.value === "取消勾选") {
        lines.push("  await " + loc + (st.value === "勾选" ? ".check();" : ".uncheck();"));
      } else if (st.value === "（密码占位）" || st.inputType === "password") {
        lines.push("  // 密码录制时只记占位：请把 TEST_PASSWORD 换成测试账号密码（建议走环境变量，不要写死提交）");
        lines.push("  await " + loc + ".fill(process.env.TEST_PASSWORD ?? '');");
      } else lines.push("  await " + loc + ".fill(" + pwQuote(st.value) + ");");
    });
    if (!hasAssert) {
      lines.push("  // TODO: 还没有断言，确认操作结果符合预期（录制时可用「标记断言」自动生成）",
        "  // await expect(page.getByText('成功')).toBeVisible();");
    }
    lines.push("});", "");
    return lines.join("\n");
  }
  // nav: 导航耗时字段任取（duration/domContentLoaded/loadEventEnd 等，单位 ms）
  // resources: [{name, duration, transferSize}] -> 性能简报文本
  function shortenName(name) {
    const s = String(name || "");
    try {
      const u = new URL(s);
      const path = u.pathname + u.search;
      if (path.length <= 60) return path; // 只留路径，面板里一眼看出是哪个请求
      const base = u.pathname.split("/").filter(Boolean).pop();
      if (base && base.length <= 57) return "…/" + base;
      return path.slice(0, 57) + "…";
    } catch (e) { /* 非 URL，走截断 */ }
    return s.length <= 60 ? s : s.slice(0, 57) + "…";
  }
  // 结构化速测数据：页面渲染与简报共用同一口径
  // slowest 按耗时从慢到快降序，rank 1 = 最慢；fastest 为最快请求对照
  function perfData(nav, resources, topN) {
    nav = nav || {};
    const list = (Array.isArray(resources) ? resources : []).filter((r) => r && r.name != null);
    const total = Number(nav.duration || nav.loadEventEnd || nav.load) || 0;
    const dcl = Number(nav.domContentLoaded || nav.domContentLoadedEventEnd) || 0;
    const load = Number(nav.loadEventEnd || nav.load) || 0;
    const sizeOf = (r) => Number(r.transferSize != null ? r.transferSize : r.encodedBodySize) || 0;
    const bytes = list.reduce((sum, r) => sum + sizeOf(r), 0);
    const sorted = list.slice().sort((x, y) => (Number(y.duration) || 0) - (Number(x.duration) || 0));
    const n = Math.max(1, Number(topN) || 5);
    const slowest = sorted.slice(0, n).map((r, i) => ({
      rank: i + 1,
      name: String(r.name),
      shortName: shortenName(r.name),
      duration: Math.round(Number(r.duration) || 0),
      sizeKB: sizeOf(r) / 1024,
      type: r.initiatorType || "",
      status: Number(r.responseStatus) || 0
    }));
    const f = sorted[sorted.length - 1];
    const fastest = f ? {
      name: String(f.name), shortName: shortenName(f.name),
      duration: Math.round(Number(f.duration) || 0)
    } : null;
    // 评级按页面总耗时：≤1s 很快 / ≤2.5s 正常 / ≤5s 偏慢 / >5s 很慢
    const grade = total <= 0 ? { label: "未知", level: "unknown" }
      : total <= 1000 ? { label: "很快", level: "good" }
      : total <= 2500 ? { label: "正常", level: "ok" }
      : total <= 5000 ? { label: "偏慢", level: "warn" }
      : { label: "很慢", level: "bad" };
    return { total: Math.round(total), dcl: Math.round(dcl), load: Math.round(load),
      count: list.length, bytes, sizeKB: bytes / 1024, slowest, fastest, grade };
  }
  // 简报说人话：只留普通用户能懂的指标，每项一句它影响什么；不出现 DOM/资源数等术语
  function perfSummary(nav, resources) {
    const d = perfData(nav, resources);
    const lines = [];
    lines.push("页面加载耗时：" + (d.total > 0
      ? d.total + " ms（" + d.grade.label + "，越小打开越快）" : "未知"));
    if (d.slowest.length) {
      lines.push("最慢接口：" + d.slowest[0].shortName + " — " + d.slowest[0].duration +
        " ms（它最拖慢页面，先查它）");
    }
    lines.push("请求总数：" + d.count + " 个（越多页面越容易卡）");
    lines.push("页面总大小：" + d.sizeKB.toFixed(1) + " KB（越大打开越费流量越慢）");
    if (!d.slowest.length) lines.push("最慢请求 Top5（第 1 名最慢）：无");
    else {
      lines.push("最慢请求 Top" + d.slowest.length + "（第 1 名最慢，按耗时从慢到快）：");
      d.slowest.forEach((r) => {
        lines.push("第" + r.rank + "名" + (r.rank === 1 ? "（最慢）" : "") + " " + r.shortName +
          " — " + r.duration + " ms（" + r.sizeKB.toFixed(1) + " KB" +
          (r.status ? "，HTTP " + r.status : "") + "）");
      });
    }
    return lines.join("\n");
  }

  // 只换 host（含端口），保留协议/path/query/hash；非法 URL 或 host 返回 null
  function swapHost(urlStr, newHost) {
    const host = String(newHost || "").trim();
    // host[:port]，允许域名/localhost/IPv4/[IPv6]:port；不接受协议、路径、通配符
    if (!/^(\[[0-9a-fA-F:]+\]|[a-zA-Z0-9]([a-zA-Z0-9.-]*[a-zA-Z0-9])?)(:\d{1,5})?$/.test(host)) return null;
    const portM = host.match(/:(\d{1,5})$/);
    if (portM && Number(portM[1]) > 65535) return null;
    let u;
    try { u = new URL(urlStr); } catch (e) { return null; }
    try { u.host = host; } catch (e) { return null; }
    if (!u.hostname) return null;
    return u.toString();
  }

  // 规则含 * 时把 * 替换为 1、2 生成候选 host（如 test*.localhost -> test1/test2.localhost）
  // 不含 * 返回 []；去重且不含当前 host；规则带明确端口时保留端口（供 swapHost 直接用）
  function deriveEnvironments(pattern, currentHostname) {
    const p = parseRule(pattern);
    if (!p || !p.host.includes("*")) return [];
    const current = String(currentHostname || "").trim().toLowerCase().replace(/:\d+$/, "");
    const portPart = p.port && p.port !== "*" ? ":" + p.port : "";
    const out = [];
    for (const n of [1, 2]) {
      const cand = p.host.replace(/\*/g, String(n));
      if (cand === current) continue;
      const full = cand + portPart;
      if (!out.includes(full)) out.push(full);
    }
    return out;
  }

  // 巡检判定：0/空 请求失败；401/403 无权限；最终 URL 含 login 或 loginHint 命中 跳登录；
  // 200-299 可达；3xx 重定向；其他 异常(status)。loginHint 可为布尔/子串/正则
  function patrolVerdict(status, finalUrl, loginHint) {
    const s = Number(status);
    if (!status || !isFinite(s) || s === 0) return "请求失败";
    if (s === 401 || s === 403) return "无权限";
    const url = String(finalUrl || "");
    const hintHit = loginHint === true
      || (loginHint instanceof RegExp && loginHint.test(url))
      || (typeof loginHint === "string" && loginHint !== "" && url.toLowerCase().includes(loginHint.toLowerCase()));
    if (/login/i.test(url) || hintHit) return "跳登录";
    if (s >= 200 && s <= 299) return "可达";
    if (s >= 300 && s <= 399) return "重定向";
    return "异常(" + s + ")";
  }

  // 死链判定：opaque（跨域不透明响应）无法判定；200-399 正常；404/410 死链；0 请求失败；其他 异常(status)
  function classifyLink(status, opaque) {
    if (opaque) return "无法判定";
    const s = Number(status);
    if (!status || !isFinite(s) || s === 0) return "请求失败";
    if (s >= 200 && s <= 399) return "正常";
    if (s === 404 || s === 410) return "死链";
    return "异常(" + s + ")";
  }


  /* ---------- v0.3.0 纯逻辑 ---------- */
  // JSON 文本搜索：大小写不敏感找全部匹配（键和值都在文本里），上限防大 JSON 卡死
  // 返回 {matches:[{index,length}], total, truncated}
  function findJsonMatches(text, keyword, limit) {
    const kw = String(keyword || "");
    const hay = String(text == null ? "" : text);
    const cap = limit == null ? 500 : Math.max(1, Number(limit) || 500);
    if (!kw || !hay) return { matches: [], total: 0, truncated: false };
    const lowerHay = hay.toLowerCase(), lowerKw = kw.toLowerCase();
    const matches = [];
    let total = 0, from = 0;
    for (;;) {
      const idx = lowerHay.indexOf(lowerKw, from);
      if (idx === -1) break;
      total++;
      if (matches.length < cap) matches.push({ index: idx, length: kw.length });
      from = idx + Math.max(1, kw.length);
    }
    return { matches, total, truncated: total > matches.length };
  }

  // 长图拼接计划：按视口高分段滚动截图，末段与上一段重叠部分裁掉
  // 入参 CSS 像素：scrollHeight 页面总高、viewportHeight 视口高、dpr 设备像素比、maxHeight 画布上限(设备像素)
  // 返回 {segments:[{scrollY, cropTopCss, heightCss}], totalHeightCss, truncated}
  // 每段截图后取 [cropTopCss, cropTopCss+heightCss) 拼到结果图对应位置
  function longShotPlan(opts) {
    opts = opts || {};
    const total = Math.max(0, Math.floor(Number(opts.scrollHeight) || 0));
    const vh = Math.max(1, Math.floor(Number(opts.viewportHeight) || 1));
    const dpr = Math.max(0.5, Number(opts.dpr) || 1);
    const maxCss = Math.floor((Number(opts.maxHeight) || 30000) / dpr);
    const capped = Math.min(total, maxCss);
    const segments = [];
    if (capped <= vh) {
      segments.push({ scrollY: 0, cropTopCss: 0, heightCss: capped || vh });
    } else {
      let y = 0;
      while (y < capped) {
        const scrollY = Math.min(y, total - vh);
        segments.push({ scrollY, cropTopCss: y - scrollY, heightCss: Math.min(vh - (y - scrollY), capped - y) });
        y += segments[segments.length - 1].heightCss;
      }
    }
    return { segments, totalHeightCss: capped, truncated: capped < total };
  }

  // 爬取 URL 规范化：只接受同源 http(s)，去掉 hash；非法/跨域返回 null
  function normalizeCrawlUrl(url, base) {
    try {
      const u = new URL(url, base);
      const b = new URL(base);
      if (!/^https?:$/.test(u.protocol)) return null;
      if (u.origin !== b.origin) return null;
      u.hash = "";
      return u.href;
    } catch (e) { return null; }
  }

  // 死链报告：items [{pageUrl, kind:'链接'|'图片', text, url, status, verdict}]
  // 按所在页面分组，标注链接文字/图片 alt 与目标地址
  function deadLinkReport(items, meta) {
    const list = Array.isArray(items) ? items : [];
    const bad = list.filter((r) => r && r.verdict && r.verdict !== "正常");
    const pages = new Set(list.map((r) => r && r.pageUrl).filter(Boolean));
    const lines = ["【死链检查】" + ((meta && meta.title) || "") + " " + ((meta && meta.url) || ""),
      "扫描页面 " + pages.size + " 个，检测 " + list.length + " 个地址，问题 " + bad.length + " 个", ""];
    if (!bad.length) { lines.push("全部正常，没有死链和空 alt。"); return lines.join("\n"); }
    const byPage = new Map();
    for (const r of bad) {
      if (!byPage.has(r.pageUrl)) byPage.set(r.pageUrl, []);
      byPage.get(r.pageUrl).push(r);
    }
    for (const [page, rows] of byPage) {
      lines.push("页面：" + page);
      for (const r of rows) {
        lines.push("- [" + r.verdict + "] " + (r.kind || "链接") +
          (r.text ? "「" + r.text + "」" : "") + " → " + r.url + (r.status ? "（HTTP " + r.status + "）" : ""));
      }
      lines.push("");
    }
    return lines.join("\n").trim();
  }

  /* ---------- 截图选区几何 / 颜色（QQ 式截图纯逻辑） ---------- */
  // 选区统一 {x,y,w,h}（CSS 像素，左上角+宽高，w/h 为正）
  function normRect(a, b) {
    const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
    return { x, y, w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
  }
  function clampRect(r, vw, vh, min) {
    min = min || 8;
    let w = Math.max(min, Math.min(r.w, vw)), h = Math.max(min, Math.min(r.h, vh));
    let x = Math.max(0, Math.min(r.x, vw - w)), y = Math.max(0, Math.min(r.y, vh - h));
    return { x, y, w, h };
  }
  function moveRect(r, dx, dy, vw, vh) {
    return clampRect({ x: r.x + dx, y: r.y + dy, w: r.w, h: r.h }, vw, vh, 1);
  }
  // handle: nw/n/ne/e/se/s/sw/w；拖哪边改哪边，对边不动，钳制视口与最小尺寸
  function resizeRect(r, handle, dx, dy, vw, vh, min) {
    min = min || 8;
    let x1 = r.x, y1 = r.y, x2 = r.x + r.w, y2 = r.y + r.h;
    if (handle.includes("w")) x1 += dx;
    if (handle.includes("e")) x2 += dx;
    if (handle.includes("n")) y1 += dy;
    if (handle.includes("s")) y2 += dy;
    x1 = Math.max(0, Math.min(x1, vw)); x2 = Math.max(0, Math.min(x2, vw));
    y1 = Math.max(0, Math.min(y1, vh)); y2 = Math.max(0, Math.min(y2, vh));
    if (x2 - x1 < min) { if (handle.includes("w")) x1 = x2 - min; else x2 = x1 + min; }
    if (y2 - y1 < min) { if (handle.includes("n")) y1 = y2 - min; else y2 = y1 + min; }
    return clampRect({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 }, vw, vh, min);
  }
  // 智能选窗：在候选元素矩形里挑包含点、面积最小（最贴合）的一个；太大（近全屏）的不算
  function pickElementRect(rects, x, y, vw, vh) {
    let best = null;
    for (const r of rects || []) {
      if (!r || r.w < 12 || r.h < 12) continue;
      if (r.w >= vw * 0.98 && r.h >= vh * 0.98) continue;
      if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) continue;
      if (!best || r.w * r.h < best.w * best.h) best = r;
    }
    return best ? { x: best.x, y: best.y, w: best.w, h: best.h } : null;
  }
  function rgbToHex(r, g, b) {
    const c = (v) => ("0" + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2);
    return ("#" + c(r) + c(g) + c(b)).toUpperCase();
  }
  function formatColor(r, g, b) {
    return { hex: rgbToHex(r, g, b), rgb: "RGB(" + Math.round(r) + ", " + Math.round(g) + ", " + Math.round(b) + ")" };
  }
  // 序号标记：已有序号数 +1（撤销后自动回退，因为按现存笔画数算）
  function nextSeq(strokes) {
    return (strokes || []).filter((s) => s && s.tool === "seq").length + 1;
  }
  // 工具栏位置：优先选区下方，放不下放上方，都放不下贴视口底；横向钳制
  function toolbarPos(sel, vw, vh, barW, barH) {
    let top = sel.y + sel.h + 10;
    if (top + barH > vh - 6) top = sel.y - barH - 10;
    if (top < 6) top = Math.max(6, vh - barH - 6);
    let left = sel.x + sel.w / 2 - barW / 2;
    left = Math.max(6, Math.min(left, Math.max(6, vw - barW - 6)));
    return { left, top };
  }


  const api = {
    parseRule, hostMatches, ruleMatches, findRule, ruleToOrigins, isProductionLike,
    decodeJwt, jwtExpiry, looksLikeJwt,
    pad, fmtDate, dateRange, tsToDate,
    randomName, randomPhone, randomEmail, randomIdCard, isValidIdCard, idCardCheckDigit,
    randomAddress, randomUuid,
    isDynamicIdent, buildLocator,
    cookieHeader, maskValue, credentialFormats,
    tableToCsv, tableToMarkdown,
    jsonDiff, jsonPath, lineDiff,
    parseCronField, describeCron, nextCronRuns,
    renderLinkTemplate, envOfHost, redactConfig,
    buildCurl, diffReport, expiryStatus, shouldRemind, stepsToText, perfSummary, perfData,
    swapHost, deriveEnvironments, patrolVerdict, classifyLink,
    findJsonMatches, longShotPlan, normalizeCrawlUrl, deadLinkReport,
    normRect, clampRect, moveRect, resizeRect, pickElementRect, rgbToHex, formatColor, nextSeq, toolbarPos,
    pwLocator, stepsToPlaywright, stripLoginSteps, hasLoginSteps
  };
  root.OCTHUtils = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : this);
