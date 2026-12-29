'use strict';
/**
 * 橘猫测试助手 v0.3.0 —— 本地模拟验收环境（mock）
 *
 * 安全警告：
 * - 仅供本机验收浏览器插件使用，账号、数据、密钥全部为虚构示例。
 * - 不要部署到公网，不要改成真实账号，不要在真实系统复用这里的密码/密钥。
 * - 零依赖：只用 Node 内置模块（http / crypto / url）。
 *
 * 启动：node mock/server.js        （在项目根目录执行）
 *       PORT=18080 node mock/server.js
 * 访问：http://test1.localhost:8080 / http://test2.localhost:8080
 *       http://127.0.0.1:8080 / http://localhost:8080
 */

const http = require('http');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 8080);
// 虚构密钥，仅本地模拟 JWT 签名；切勿用于任何真实系统。
const JWT_SECRET = 'mock-only-secret-do-not-deploy-to-public-network';
const TOKEN_TTL_SECONDS = 60 * 60; // 1 小时

// 虚构测试账号，密码统一 123456（页面上也会提示，方便验收）。
const USERS = {
  admin:  { username: 'admin',  password: '123456', name: '管理员',   role: 'admin' },
  tester: { username: 'tester', password: '123456', name: '测试员',   role: 'tester' },
  viewer: { username: 'viewer', password: '123456', name: '只读用户', role: 'viewer' },
};

// cookie 登录的服务端 session：sessionId -> { username, host, createdAt }
const sessions = new Map();

/* ---------------- 工具 ---------------- */

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function hostOf(req) {
  const raw = String(req.headers.host || 'localhost');
  return raw.split(':')[0].toLowerCase();
}

// 按 Host 区分环境：test1.localhost / test2.localhost / 其他（127.0.0.1、localhost 等直连）
function envOf(req) {
  const host = hostOf(req);
  let label;
  if (host === 'test1.localhost') label = 'test1 环境';
  else if (host === 'test2.localhost') label = 'test2 环境';
  else label = '本地直连（' + host + '）';
  return { host, label };
}

function parseCookies(req) {
  const out = {};
  const header = req.headers.cookie || '';
  header.split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; if (data.length > 1024 * 1024) req.destroy(); });
    req.on('end', () => resolve(data));
    req.on('error', () => resolve(''));
  });
}

async function parseBody(req) {
  const raw = await readBody(req);
  if (!raw) return {};
  const type = String(req.headers['content-type'] || '');
  if (type.includes('application/json')) {
    try { return JSON.parse(raw); } catch (e) { return {}; }
  }
  // 兼容表单 / curl -d 的 urlencoded
  const out = {};
  new URLSearchParams(raw).forEach((v, k) => { out[k] = v; });
  return out;
}

function sendJson(res, status, obj, extraHeaders) {
  const body = JSON.stringify(obj, null, 2);
  res.writeHead(status, Object.assign(
    { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    extraHeaders || {}
  ));
  res.end(body);
}

function sendHtml(res, status, html) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(html);
}

/* ---------------- JWT（HMAC-SHA256，内置 crypto） ---------------- */

function base64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function signJwt(payload) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const head = base64url(JSON.stringify(header));
  const body = base64url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(head + '.' + body).digest();
  return head + '.' + body + '.' + base64url(sig);
}

function verifyJwt(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const expected = base64url(
    crypto.createHmac('sha256', JWT_SECRET).update(parts[0] + '.' + parts[1]).digest()
  );
  // 定长比较，避免时序侧信道（本地模拟也按规范写）
  const a = Buffer.from(expected);
  const b = Buffer.from(parts[2]);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  } catch (e) { return null; }
  if (!payload.exp || payload.exp * 1000 <= Date.now()) return null;
  return payload;
}

/* ---------------- 登录态解析（cookie 或 Bearer 均可） ---------------- */

function currentAuth(req) {
  const auth = String(req.headers.authorization || '');
  if (auth.toLowerCase().startsWith('bearer ')) {
    const payload = verifyJwt(auth.slice(7).trim());
    if (payload && USERS[payload.sub]) {
      const u = USERS[payload.sub];
      return { username: u.username, name: u.name, role: u.role, mode: 'token', exp: payload.exp };
    }
    return null; // 带了 Bearer 但无效/过期，不再回退 cookie，避免误认
  }
  const cookies = parseCookies(req);
  if (cookies.session && sessions.has(cookies.session)) {
    const s = sessions.get(cookies.session);
    const u = USERS[s.username];
    if (u) return { username: u.username, name: u.name, role: u.role, mode: 'cookie' };
  }
  return null;
}

/* ---------------- 页面骨架 ---------------- */

const NAV = [
  ['/', '首页'],
  ['/login', '登录'],
  ['/date', '日期筛选'],
  ['/json', 'JSON 接口'],
  ['/table', '表格'],
  ['/form', '表单'],
  ['/admin', '权限'],
  ['/links', '死链'],
  ['/long', '长页面'],
  ['/error', '错误'],
];

function layout(req, title, bodyHtml, pageScript) {
  const env = envOf(req);
  const nav = NAV.map(([href, text]) =>
    '<a href="' + href + '">' + text + '</a>').join('');
  return '<!DOCTYPE html>\n<html lang="zh-CN"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escapeHtml(title) + ' · 橘猫测试助手模拟环境</title><style>' +
    '*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;' +
    'background:#f5f7fa;color:#1c1c1e;line-height:1.6}' +
    'header{background:#fff;border-bottom:1px solid #e5e5ea;padding:10px 20px;display:flex;flex-wrap:wrap;gap:14px;align-items:center}' +
    'header .brand{font-weight:700}header nav{display:flex;gap:14px;flex-wrap:wrap}' +
    'header nav a{color:#007AFF;text-decoration:none}header nav a:hover{text-decoration:underline}' +
    '.banner{background:#007AFF;color:#fff;padding:12px 20px;font-size:17px;font-weight:600;' +
    'display:flex;flex-wrap:wrap;gap:8px 28px}' +
    '.banner .sub{font-weight:400;font-size:14px;opacity:.92}' +
    'main{max-width:920px;margin:24px auto;padding:0 16px 48px}' +
    '.card{background:#fff;border:1px solid #e5e5ea;border-radius:12px;padding:20px 24px;margin-bottom:18px}' +
    'h1{font-size:22px;margin:0 0 12px}h2{font-size:17px;margin:18px 0 8px}' +
    'button,.btn{background:#007AFF;color:#fff;border:0;border-radius:8px;padding:8px 18px;font-size:15px;cursor:pointer}' +
    'button.secondary{background:#fff;color:#007AFF;border:1px solid #007AFF}' +
    'input,select,textarea{padding:8px 10px;border:1px solid #c7c7cc;border-radius:8px;font-size:15px}' +
    'label{display:block;margin:12px 0 4px;font-weight:600}' +
    'table{border-collapse:collapse;width:100%;margin:10px 0}' +
    'th,td{border:1px solid #e5e5ea;padding:7px 10px;text-align:left;font-size:14px}' +
    'th{background:#f0f6ff}pre{background:#0f172a;color:#dbeafe;border-radius:10px;padding:16px;overflow:auto;font-size:13px}' +
    '.hint{color:#666;font-size:14px}.ok{color:#0a7d2c}.err{color:#d70015}' +
    '.row{display:flex;gap:12px;flex-wrap:wrap;align-items:end}' +
    'footer{color:#888;font-size:13px;text-align:center;padding:20px}' +
    '</style></head><body>' +
    '<header><span class="brand">🐱 橘猫测试助手 · 模拟验收环境</span><nav>' + nav + '</nav></header>' +
    // 环境 + 当前用户显著横幅，避免跨环境/跨账号误认
    '<div class="banner"><span>当前环境：' + escapeHtml(env.label) + '</span>' +
    '<span class="sub">Host：' + escapeHtml(env.host) + '</span>' +
    '<span id="banner-user">当前用户：未登录</span>' +
    '<span class="sub" id="banner-mode"></span></div>' +
    '<main>' + bodyHtml + '</main>' +
    '<footer>本地模拟环境，账号与数据均为虚构，请勿部署到公网。</footer>' +
    '<script>\n' + COMMON_SCRIPT + '\n' + (pageScript || '') + '\n</script>' +
    '</body></html>';
}

// 每页共用：从 user cookie / localStorage token 读当前用户填横幅；提供 logout()
const COMMON_SCRIPT = `
var NAME_MAP = { admin: '管理员', tester: '测试员', viewer: '只读用户' };
function readCookie(name) {
  var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : '';
}
function decodeJwtPayload(token) {
  try {
    var part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    while (part.length % 4) part += '=';
    return JSON.parse(decodeURIComponent(escape(atob(part))));
  } catch (e) { return null; }
}
function localAuthInfo() {
  var token = localStorage.getItem('token');
  if (token) {
    var p = decodeJwtPayload(token);
    if (p && p.sub) return { username: p.sub, name: p.name || NAME_MAP[p.sub] || p.sub,
      role: p.role || '', mode: 'token', exp: p.exp };
  }
  var user = readCookie('user');
  if (user) return { username: user, name: NAME_MAP[user] || user, role: '', mode: 'cookie' };
  return null;
}
function refreshBanner() {
  var info = localAuthInfo();
  var u = document.getElementById('banner-user');
  var m = document.getElementById('banner-mode');
  if (info) {
    u.textContent = '当前用户：' + info.name + '（' + info.username + '）';
    m.textContent = '登录模式：' + (info.mode === 'token' ? 'localStorage token' : 'cookie');
  } else {
    u.textContent = '当前用户：未登录';
    m.textContent = '';
  }
  return info;
}
function authHeaders() {
  var token = localStorage.getItem('token');
  return token ? { 'Authorization': 'Bearer ' + token } : {};
}
function logout() {
  localStorage.removeItem('token');
  fetch('/api/logout', { method: 'POST' }).then(function () { location.href = '/login'; });
}
refreshBanner();
`;

/* ---------------- 各页面 ---------------- */

function homePage(req) {
  const env = envOf(req);
  const body =
    '<div class="card"><h1>首页</h1>' +
    '<p>当前环境：<strong>' + escapeHtml(env.label) + '</strong>（Host：' + escapeHtml(env.host) + '）</p>' +
    '<div id="profile"><p class="hint">正在读取登录态…</p></div>' +
    '<p><button onclick="logout()">退出登录</button> ' +
    '<a class="btn" style="text-decoration:none;display:inline-block" href="/login">去登录页</a></p></div>' +
    '<div class="card"><h2>验收入口</h2><ul>' +
    '<li><a href="/login">登录页</a>：cookie / localStorage token 两种模式，三种角色账号</li>' +
    '<li><a href="/date">日期筛选页</a>：验收日期工具复制粘贴</li>' +
    '<li><a href="/json">JSON 接口页</a>：验收接口拦截 / Mock / JSON 格式化与搜索' +
    '（大 JSON 示例 <code>GET /api/big-json</code>，搜 <code>needle</code> 应命中 6 处）</li>' +
    '<li><a href="/table">表格页</a>：验收导出网页表格（两张表）</li>' +
    '<li><a href="/form">表单页</a>：验收快速填表单（验证码不应被填）</li>' +
    '<li><a href="/admin">权限页</a>：验收权限巡检（/api/admin 仅 admin 可访问，tester/viewer 返回 403，未登录 401）</li>' +
    '<li><a href="/links">死链页</a>：验收死链检查（正常/404 链接、正常/坏图片、空 alt/无 alt 图片）；' +
    '含同源子页 <a href="/links2">/links2</a>、<a href="/links3">/links3</a>、<a href="/links4">/links4</a>，' +
    '验收全站扫描（同源 BFS，上限 50 页）</li>' +
    '<li><a href="/long">长页面</a>：验收截图框选/标注/OCR 与长图拼接（含固定定位元素，验证长图限制提示）</li>' +
    '<li><a href="/error">错误页</a>：验收错误收集（JS 报错、未处理 Promise 拒绝、失败请求）</li></ul>' +
    '<p class="hint">高级功能相关接口：<code>GET /api/admin</code>（权限巡检）、' +
    '<code>GET /api/slow?ms=800</code>（性能速测/请求重放，延迟上限 5000ms）、' +
    '<code>GET /api/env-info</code>（环境切换/接口对比，两环境 host 不同、其余字段一致）。</p>' +
    '<p class="hint">换环境验收：把地址栏 test1 换成 test2（或反过来），顶部横幅应随之变化，' +
    '两边登录态互不影响。</p></div>';
  const script = `
fetch('/api/profile', { headers: authHeaders() }).then(function (r) {
  return r.json().then(function (data) { return { status: r.status, data: data }; });
}).then(function (res) {
  var box = document.getElementById('profile');
  if (res.status === 200 && res.data.ok) {
    var d = res.data;
    var expText = d.exp ? ('<p>token 过期时间：' + new Date(d.exp * 1000).toLocaleString() + '</p>') : '';
    box.innerHTML = '<p>当前用户：<strong>' + d.name + '（' + d.username + '）</strong></p>' +
      '<p>角色：' + d.role + '</p>' +
      '<p>登录模式：' + (d.mode === 'token' ? 'localStorage token' : 'cookie') + '</p>' + expText;
  } else {
    box.innerHTML = '<p class="err">未登录（/api/profile 返回 ' + res.status + '）。' +
      '请先到<a href="/login">登录页</a>登录。</p>';
    localStorage.removeItem('token'); refreshBanner();
  }
}).catch(function (e) {
  document.getElementById('profile').innerHTML = '<p class="err">请求失败：' + e + '</p>';
});`;
  return layout(req, '首页', body, script);
}

function loginPage(req) {
  const rows = Object.values(USERS).map((u) =>
    '<tr><td>' + u.username + '</td><td>123456</td><td>' + u.name + '</td><td>' + u.role + '</td>' +
    '<td><button type="button" class="secondary" data-u="' + u.username + '" onclick="fillAccount(this.dataset.u)">填入</button></td></tr>'
  ).join('');
  const body =
    '<div class="card"><h1>登录</h1>' +
    '<p class="hint">测试账号（虚构，密码统一 <strong>123456</strong>）：</p>' +
    '<table><thead><tr><th>账号</th><th>密码</th><th>姓名</th><th>角色</th><th></th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table>' +
    '<form id="login-form">' +
    '<label for="username">账号</label>' +
    '<input id="username" name="username" autocomplete="username" placeholder="如 admin" required>' +
    '<label for="password">密码</label>' +
    '<input id="password" name="password" type="password" autocomplete="current-password" placeholder="123456" required>' +
    '<label>登录模式</label>' +
    '<label style="font-weight:400"><input type="radio" name="mode" value="cookie" checked> ' +
    'cookie 登录（服务端 Set-Cookie：HttpOnly 的 session + 非 HttpOnly 的 user）</label>' +
    '<label style="font-weight:400"><input type="radio" name="mode" value="token"> ' +
    'localStorage token 登录（接口返回 JWT，前端存 localStorage 的 token 键）</label>' +
    '<p><button type="submit">登录</button></p>' +
    '<p id="login-msg"></p></form></div>';
  const script = `
function fillAccount(u) {
  document.getElementById('username').value = u;
  document.getElementById('password').value = '123456';
}
document.getElementById('login-form').addEventListener('submit', function (ev) {
  ev.preventDefault();
  var username = document.getElementById('username').value.trim();
  var password = document.getElementById('password').value;
  var mode = document.querySelector('input[name="mode"]:checked').value;
  var msg = document.getElementById('login-msg');
  msg.textContent = '登录中…'; msg.className = 'hint';
  fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: username, password: password, mode: mode })
  }).then(function (r) {
    return r.json().then(function (data) { return { status: r.status, data: data }; });
  }).then(function (res) {
    if (res.status !== 200 || !res.data.ok) {
      msg.textContent = '登录失败：' + (res.data.error || res.status); msg.className = 'err'; return;
    }
    if (res.data.mode === 'token') {
      localStorage.setItem('token', res.data.token);
      msg.innerHTML = '登录成功（token 模式）。token 过期时间：' +
        new Date(res.data.exp * 1000).toLocaleString() + '，正在跳转首页…';
    } else {
      localStorage.removeItem('token');
      msg.textContent = '登录成功（cookie 模式），正在跳转首页…';
    }
    msg.className = 'ok'; refreshBanner();
    setTimeout(function () { location.href = '/'; }, 600);
  }).catch(function (e) { msg.textContent = '请求失败：' + e; msg.className = 'err'; });
});`;
  return layout(req, '登录', body, script);
}

const DATE_ROWS = [
  ['2026-12-01', '示例订单 A001', '已完成'],
  ['2026-12-05', '示例订单 A002', '已完成'],
  ['2026-12-10', '示例订单 A003', '处理中'],
  ['2026-12-15', '示例订单 A004', '处理中'],
  ['2026-12-20', '示例订单 A005', '待处理'],
  ['2026-12-25', '示例订单 A006', '待处理'],
  ['2026-12-28', '示例订单 A007', '待处理'],
  ['2027-01-03', '示例订单 A008', '待处理'],
  ['2027-01-08', '示例订单 A009', '待处理'],
  ['2027-01-15', '示例订单 A010', '待处理'],
];

function datePage(req) {
  const rows = DATE_ROWS.map(([d, name, status]) =>
    '<tr data-date="' + d + '"><td>' + d + '</td><td>' + name + '</td><td>' + status + '</td></tr>'
  ).join('');
  const body =
    '<div class="card"><h1>日期筛选</h1>' +
    '<p class="hint">验收日期工具：用插件生成日期（如今天、本周一、本月第一天等）复制后粘贴到起止日期，' +
    '再点「筛选」，列表应只剩范围内的行（含起止当天）。</p>' +
    '<div class="row"><div><label for="start-date">开始日期</label>' +
    '<input type="date" id="start-date" name="startDate"></div>' +
    '<div><label for="end-date">结束日期</label>' +
    '<input type="date" id="end-date" name="endDate"></div>' +
    '<button type="button" id="filter-btn">筛选</button>' +
    '<button type="button" class="secondary" id="reset-btn">重置</button></div>' +
    '<p id="date-count" class="hint"></p>' +
    '<table id="date-table"><thead><tr><th>日期</th><th>名称</th><th>状态</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div>';
  const script = `
function applyFilter() {
  var start = document.getElementById('start-date').value;
  var end = document.getElementById('end-date').value;
  var shown = 0;
  document.querySelectorAll('#date-table tbody tr').forEach(function (tr) {
    var d = tr.getAttribute('data-date');
    var ok = (!start || d >= start) && (!end || d <= end);
    tr.style.display = ok ? '' : 'none';
    if (ok) shown++;
  });
  document.getElementById('date-count').textContent =
    '共 ' + shown + ' 条' + (start || end ? '（范围 ' + (start || '不限') + ' ~ ' + (end || '不限') + '）' : '');
}
document.getElementById('filter-btn').addEventListener('click', applyFilter);
document.getElementById('reset-btn').addEventListener('click', function () {
  document.getElementById('start-date').value = '';
  document.getElementById('end-date').value = '';
  applyFilter();
});
applyFilter();`;
  return layout(req, '日期筛选', body, script);
}

function jsonPage(req) {
  const body =
    '<div class="card"><h1>JSON 接口</h1>' +
    '<p><button type="button" id="btn-items">请求 /api/items</button> ' +
    '<button type="button" id="btn-profile">请求 /api/profile（需登录态）</button> ' +
    '<button type="button" id="btn-big-json">请求 /api/big-json（大 JSON）</button></p>' +
    '<p class="hint">/api/big-json 是 120 条多字段的大数组示例，验收 JSON 搜索：' +
    '复制响应粘贴到插件 JSON 格式化后搜 <code>needle</code>，应高亮并计数 6 处' +
    '（id 为 20/40/60/80/100/120 的 note 字段），可用上一个/下一个逐个定位，清除后高亮消失。</p>' +
    '<p class="hint">/api/profile 同时接受 cookie 登录态与 Authorization: Bearer &lt;token&gt;；' +
    '未登录应返回 401。/api/items 响应里带 echoHeaders，能看到服务端实际收到的请求头。</p>' +
    '<pre id="json-out">点击上方按钮，这里格式化展示 JSON 响应。</pre></div>' +
    '<div class="card"><h2>配合插件验收接口拦截 / Mock</h2><ol>' +
    '<li><strong>改请求头</strong>：在插件里给 <code>/api/items</code> 加一条改头规则（如加 ' +
    '<code>X-Test-Header: hello</code> 或改已有的 <code>X-Demo</code>），启用后再点「请求 /api/items」，' +
    '响应 echoHeaders 里应出现改后的头；停用规则后应恢复。</li>' +
    '<li><strong>Mock 响应</strong>：给 <code>/api/items</code> 配 Mock 响应体（如 ' +
    '<code>{"mock":true}</code>），再请求，展示的应是 Mock 内容而不是服务端数据；停用后恢复真实响应。</li>' +
    '<li><strong>屏蔽</strong>：屏蔽 <code>/api/items</code> 后再请求，应失败/被拦截；取消屏蔽后恢复。</li>' +
    '<li><strong>重定向</strong>：把 <code>/api/items</code> 重定向到 <code>/api/profile</code>（先登录），' +
    '再点「请求 /api/items」，拿到的应是 profile 的内容。</li>' +
    '<li><strong>JSON 格式化</strong>：复制上方响应（或故意改坏一个字符），粘贴到插件 JSON 工具，' +
    '应能格式化/压缩，坏 JSON 应给出错误提示而不是崩溃。</li>' +
    '<li><strong>JSON 搜索</strong>：请求 <code>/api/big-json</code> 后复制响应格式化，' +
    '搜 <code>needle</code> 应计数 6 处并逐个高亮定位；搜不存在的词应显示 0 处。</li></ol></div>';
  const script = `
function show(url, headers) {
  var out = document.getElementById('json-out');
  out.textContent = '请求中：' + url + ' …';
  fetch(url, { headers: headers || {} }).then(function (r) {
    return r.text().then(function (text) { return { status: r.status, text: text }; });
  }).then(function (res) {
    var pretty = res.text;
    try { pretty = JSON.stringify(JSON.parse(res.text), null, 2); } catch (e) { /* 非 JSON 原样展示 */ }
    out.textContent = 'HTTP ' + res.status + '\\n' + pretty;
  }).catch(function (e) {
    out.textContent = '请求失败（可能被插件屏蔽/拦截）：' + e;
  });
}
document.getElementById('btn-items').addEventListener('click', function () {
  // 带一个原始演示头，方便验收插件改头前后对比
  show('/api/items', { 'X-Demo': 'original' });
});
document.getElementById('btn-profile').addEventListener('click', function () {
  show('/api/profile', authHeaders());
});
document.getElementById('btn-big-json').addEventListener('click', function () {
  show('/api/big-json', {});
});`;
  return layout(req, 'JSON 接口', body, script);
}

const ORDERS = [
  ['ORD-20261201-001', '2026-12-01', '张三', '机械键盘', 2, '¥598.00', '已完成'],
  ['ORD-20261202-002', '2026-12-02', '李四', '无线鼠标', 1, '¥129.00', '已完成'],
  ['ORD-20261203-003', '2026-12-03', '王五', '显示器支架', 1, '¥249.00', '已发货'],
  ['ORD-20261204-004', '2026-12-04', '赵六', 'USB-C 扩展坞', 3, '¥897.00', '已发货'],
  ['ORD-20261205-005', '2026-12-05', '孙七', '降噪耳机', 1, '¥899.00', '处理中'],
  ['ORD-20261206-006', '2026-12-06', '周八', '笔记本内胆包', 2, '¥158.00', '处理中'],
  ['ORD-20261207-007', '2026-12-07', '吴九', '移动硬盘 1TB', 1, '¥459.00', '待付款'],
  ['ORD-20261208-008', '2026-12-08', '郑十', '手机支架', 5, '¥145.00', '待付款'],
  ['ORD-20261209-009', '2026-12-09', '陈一', '蓝牙音箱', 1, '¥339.00', '已完成'],
  ['ORD-20261210-010', '2026-12-10', '刘二', '电竞椅', 1, '¥1299.00', '已完成'],
];

function tablePage(req) {
  const rows = ORDERS.map((r) =>
    '<tr>' + r.map((c) => '<td>' + escapeHtml(c) + '</td>').join('') + '</tr>').join('');
  const body =
    '<div class="card"><h1>表格</h1>' +
    '<p class="hint">验收导出网页表格：用插件导出本页表格，导出的文件行列应与下方一致。' +
    '本页有两张表，第二张小表用于验证多表格时能选对要导出的那张。</p>' +
    '<h2>表一：订单列表（虚构数据）</h2>' +
    '<table id="orders-table"><thead><tr><th>订单号</th><th>下单日期</th><th>客户</th><th>商品</th>' +
    '<th>数量</th><th>金额</th><th>状态</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="card"><h2>表二：库存概览（小表）</h2>' +
    '<table id="stock-table"><thead><tr><th>仓库</th><th>品类数</th><th>库存件数</th></tr></thead><tbody>' +
    '<tr><td>深圳仓</td><td>128</td><td>4520</td></tr>' +
    '<tr><td>广州仓</td><td>96</td><td>3105</td></tr>' +
    '<tr><td>东莞仓</td><td>64</td><td>1876</td></tr>' +
    '</tbody></table></div>';
  return layout(req, '表格', body, '');
}

function formPage(req) {
  const body =
    '<div class="card"><h1>表单（注册）</h1>' +
    '<p class="hint">验收快速填表单：姓名/手机号/邮箱/身份证号/地址/日期/年龄/下拉/单选/多选/文本域' +
    '应被填入格式合理的测试数据；<strong>验证码输入框不应被填</strong>。提交只做前端提示，不真提交。</p>' +
    '<form id="reg-form">' +
    '<label for="f-name">姓名</label>' +
    '<input id="f-name" name="name" type="text" placeholder="请输入姓名">' +
    '<label for="f-phone">手机号</label>' +
    '<input id="f-phone" name="phone" type="tel" placeholder="请输入手机号">' +
    '<label for="f-email">邮箱</label>' +
    '<input id="f-email" name="email" type="email" placeholder="请输入邮箱">' +
    '<label for="f-idcard">身份证号</label>' +
    '<input id="f-idcard" name="idcard" type="text" placeholder="请输入身份证号">' +
    '<label for="f-address">地址</label>' +
    '<input id="f-address" name="address" type="text" placeholder="请输入地址" style="width:100%">' +
    '<label for="f-date">出生日期</label>' +
    '<input id="f-date" name="birthDate" type="date">' +
    '<label for="f-age">年龄</label>' +
    '<input id="f-age" name="age" type="number" min="1" max="120" placeholder="1-120">' +
    '<label for="f-city">城市（下拉）</label>' +
    '<select id="f-city" name="city"><option value="">请选择</option>' +
    '<option value="shenzhen">深圳</option><option value="guangzhou">广州</option>' +
    '<option value="dongguan">东莞</option><option value="foshan">佛山</option></select>' +
    '<label>性别（单选）</label>' +
    '<label style="font-weight:400"><input type="radio" name="gender" value="male"> 男</label>' +
    '<label style="font-weight:400"><input type="radio" name="gender" value="female"> 女</label>' +
    '<label>爱好（多选）</label>' +
    '<label style="font-weight:400"><input type="checkbox" name="hobby" value="reading"> 阅读</label>' +
    '<label style="font-weight:400"><input type="checkbox" name="hobby" value="sports"> 运动</label>' +
    '<label style="font-weight:400"><input type="checkbox" name="hobby" value="music"> 音乐</label>' +
    '<label for="f-remark">备注（文本域）</label>' +
    '<textarea id="f-remark" name="remark" rows="3" style="width:100%" placeholder="请输入备注"></textarea>' +
    '<label for="f-captcha">验证码</label>' +
    '<input id="f-captcha" name="captcha" type="text" placeholder="请输入验证码（不应被自动填）">' +
    '<p><button type="submit">提交</button> ' +
    '<button type="reset" class="secondary">清空</button></p>' +
    '<p id="form-msg"></p></form></div>';
  const script = `
document.getElementById('reg-form').addEventListener('submit', function (ev) {
  ev.preventDefault(); // 只做前端提示，不真提交
  var name = document.getElementById('f-name').value.trim();
  var msg = document.getElementById('form-msg');
  msg.textContent = '已收到（模拟提交，未发送到服务端）' + (name ? '：' + name : '') + '。';
  msg.className = 'ok';
});`;
  return layout(req, '表单', body, script);
}

function adminPage(req) {
  const body =
    '<div class="card"><h1>权限</h1>' +
    '<p class="hint">验收权限巡检：本页登录后请求 <code>GET /api/admin</code> 并按结果渲染。' +
    '仅 <strong>admin</strong> 角色返回 200 并显示管理区；tester / viewer 返回 403 显示无权限提示；' +
    '未登录返回 401。cookie 与 Bearer token 两种登录态都认。</p>' +
    '<div id="admin-box"><p class="hint">正在请求 /api/admin…</p></div>' +
    '<p><button type="button" id="btn-recheck">重新检查</button> ' +
    '<a class="btn" style="text-decoration:none;display:inline-block" href="/login">去登录页换账号</a></p></div>';
  const script = `
function checkAdmin() {
  var box = document.getElementById('admin-box');
  box.innerHTML = '<p class="hint">正在请求 /api/admin…</p>';
  fetch('/api/admin', { headers: authHeaders() }).then(function (r) {
    return r.json().then(function (data) { return { status: r.status, data: data }; });
  }).then(function (res) {
    if (res.status === 200 && res.data.ok) {
      box.innerHTML = '<h2 class="ok">管理区（仅 admin 可见）</h2>' +
        '<p>当前用户：<strong>' + res.data.name + '（' + res.data.username + '）</strong>，角色：' +
        res.data.role + '</p><p>' + res.data.message + '</p>' +
        '<p class="hint">虚构统计：用户 ' + res.data.stats.users + ' 个，示例商品 ' +
        res.data.stats.items + ' 件。</p>';
    } else if (res.status === 403) {
      box.innerHTML = '<h2 class="err">无权限</h2><p>当前账号（' +
        (res.data.username || '') + '，角色 ' + (res.data.role || '') +
        '）无权访问管理区，/api/admin 返回 403。</p>';
    } else {
      box.innerHTML = '<h2 class="err">未登录</h2><p>/api/admin 返回 ' + res.status +
        '，请先到<a href="/login">登录页</a>登录。</p>';
    }
  }).catch(function (e) {
    box.innerHTML = '<p class="err">请求失败：' + e + '</p>';
  });
}
document.getElementById('btn-recheck').addEventListener('click', checkAdmin);
checkAdmin();`;
  return layout(req, '权限', body, script);
}

// 正常图片用内联 SVG data URI，不依赖外部资源
function svgImg(text, color) {
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="80">' +
    '<rect width="160" height="80" fill="' + color + '"/>' +
    '<text x="80" y="46" font-size="16" fill="#ffffff" text-anchor="middle">' + text + '</text></svg>');
}

function linksPage(req) {
  const body =
    '<div class="card"><h1>死链检查</h1>' +
    '<p class="hint">验收死链检查：本页故意混放正常与异常的链接/图片，' +
    '检查结果应只报出异常项，正常项不误报。链接文字带位置标记（如 [links-顶部]），' +
    '方便核对结果里标注的页面与链接位置。</p>' +
    '<h2>链接</h2><ul>' +
    '<li>[links-顶部] 正常链接：<a href="/">[links-顶部] 首页</a>、' +
    '<a href="/table">[links-顶部] 表格页</a></li>' +
    '<li>[links-顶部] 死链（404）：<a href="/no-such-page-404">[links-顶部] 不存在的页面</a></li>' +
    '<li>[links-中部] 外站链接（全站扫描应跳过跨源）：' +
    '<a href="https://example.com/">[links-中部] example.com 外站</a></li></ul>' +
    '<h2>同源子页（验收全站扫描）</h2>' +
    '<p class="hint">全站扫描从本页出发按同源 BFS 逐页检查（上限 50 页，可中途停止并看进度），' +
    '应扫到下面三个子页并报出各子页的死链/坏图/空 alt，且标注所在页面与链接位置；' +
    '子页之间互相链接成环，同一页不应重复扫。</p><ul>' +
    '<li><a href="/links2">[links-子页入口] 死链子页二 /links2</a></li>' +
    '<li><a href="/links3">[links-子页入口] 死链子页三 /links3</a></li>' +
    '<li><a href="/links4">[links-子页入口] 死链子页四 /links4</a></li></ul>' +
    '<h2>图片</h2>' +
    '<p>[links-图片区] 正常图片（有 alt）：<br><img src="' + svgImg('正常图片', '#0a7d2c') + '" alt="正常图片示例" width="160" height="80"></p>' +
    '<p>[links-图片区] 坏图片（src 404）：<br><img src="/broken-image-404.png" alt="坏图片示例" width="160" height="80"></p>' +
    '<p>[links-图片区] 空 alt 图片：<br><img src="' + svgImg('空 alt', '#b25e09') + '" alt="" width="160" height="80"></p>' +
    '<p>[links-图片区] 无 alt 图片：<br><img src="' + svgImg('无 alt', '#6e3fc0') + '" width="160" height="80"></p>' +
    '</div>';
  return layout(req, '死链', body, '');
}

// 死链子页：每页各有可辨认位置的死链/坏图/空 alt/无 alt，并互链成环，验收全站 BFS 去重与标注
const LINKS_SUBPAGES = {
  2: { next: 3, color: '#b25e09' },
  3: { next: 4, color: '#6e3fc0' },
  4: { next: 2, color: '#0a7d2c' },
};

function linksSubPage(req, n) {
  const info = LINKS_SUBPAGES[n];
  const tag = 'links' + n;
  const body =
    '<div class="card"><h1>死链子页 ' + n + '（/' + tag + '）</h1>' +
    '<p class="hint">全站扫描应扫到本页，并把下面异常项标注为本页（/' + tag + '）及其链接位置。</p>' +
    '<h2>链接</h2><ul>' +
    '<li>[' + tag + '-顶部] 正常链接：<a href="/links">[' + tag + '-顶部] 返回死链页 /links</a>、' +
    '<a href="/links' + info.next + '">[' + tag + '-顶部] 下一子页 /links' + info.next + '</a></li>' +
    '<li>[' + tag + '-中部] 死链（404）：' +
    '<a href="/' + tag + '-dead-404">[' + tag + '-中部] 子页' + n + '不存在的页面</a></li></ul>' +
    '<h2>图片</h2>' +
    '<p>[' + tag + '-图片区] 正常图片（有 alt）：<br><img src="' + svgImg('子页' + n + '正常图', info.color) +
    '" alt="子页' + n + '正常图片示例" width="160" height="80"></p>' +
    '<p>[' + tag + '-图片区] 坏图片（src 404）：<br><img src="/' + tag + '-broken-404.png" alt="子页' + n +
    '坏图片示例" width="160" height="80"></p>' +
    '<p>[' + tag + '-图片区] 空 alt 图片：<br><img src="' + svgImg('空 alt', '#b25e09') + '" alt="" width="160" height="80"></p>' +
    '<p>[' + tag + '-图片区] 无 alt 图片：<br><img src="' + svgImg('无 alt', '#6e3fc0') + '" width="160" height="80"></p>' +
    '<p>[' + tag + '-底部] 正常链接：<a href="/">[' + tag + '-底部] 首页</a></p>' +
    '</div>';
  return layout(req, '死链子页 ' + n, body, '');
}

// 长页面：多段编号内容验收长图拼接；固定定位元素验收长图限制提示；大字块验收 OCR
function longPage(req) {
  const topics = ['需求背景', '测试范围', '用例设计', '数据准备', '执行记录',
    '缺陷跟踪', '回归验证', '性能观察', '兼容检查', '上线清单'];
  let sections = '';
  for (let i = 1; i <= 30; i++) {
    const topic = topics[(i - 1) % topics.length];
    const num = String(i).padStart(2, '0');
    sections +=
      '<div class="card" id="long-sec-' + num + '"><h2>第 ' + num + ' 段 · ' + topic + '</h2>' +
      '<p>这是长页面第 ' + num + ' 段（虚构示例内容），用于验收长图拼接：' +
      '拼接后的长图应按 01 → 30 顺序完整出现本段标题，不重叠、不缺段、不错位。</p>' +
      '<p>段落标记 LONG-SECTION-' + num + '，' + topic + '要点一：先确认前置条件与测试数据；' +
      '要点二：执行后核对页面提示与接口返回；要点三：把结果记录到验收清单对应编号。</p>' +
      '<ul><li>' + topic + '检查项 A（第 ' + num + ' 段）</li>' +
      '<li>' + topic + '检查项 B（第 ' + num + ' 段）</li>' +
      '<li>' + topic + '检查项 C（第 ' + num + ' 段）</li></ul></div>';
  }
  const body =
    // 固定定位元素：长图拼接时可能在每段重复出现，插件应给出限制提示
    '<div id="fixed-bar" style="position:fixed;left:0;right:0;bottom:0;z-index:999;' +
    'background:#1c1c1e;color:#fff;text-align:center;padding:10px 16px;font-size:15px">' +
    '固定定位元素（position: fixed）：长图拼接时我可能重复出现，请看插件的限制提示</div>' +
    '<div id="fixed-badge" style="position:fixed;top:120px;right:16px;z-index:999;' +
    'background:#ff9500;color:#fff;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:600">' +
    '固定徽标 FIXED</div>' +
    '<div class="card"><h1>长页面（截图 / OCR / 长图验收）</h1>' +
    '<p class="hint">本页共 30 段编号内容，足够长，验收：① 点击页面截图后直接框选（QQ 式）、标注；' +
    '② 框选下方大字块做 OCR 提取文字；③ 长图拼接应完整拼出 01 → 30 段。</p>' +
    '<p class="hint">注意：页面底部黑条与右侧橙色徽标是固定定位元素（position: fixed），' +
    '长图拼接时它们可能在每一段重复出现，这是已知限制，插件应给出提示；' +
    '验收时记录实际表现，不要把重复当成拼接错位误判。</p>' +
    '<div style="background:#fff;border:2px solid #1c1c1e;border-radius:12px;padding:24px;text-align:center">' +
    '<p style="font-size:34px;font-weight:700;margin:0 0 8px">OCR 测试文字</p>' +
    '<p style="font-size:26px;margin:0 0 8px">橘猫测试助手 ORANGE CAT 2026</p>' +
    '<p style="font-size:20px;margin:0">框选这一块提取文字，应识别出上面两行</p></div></div>' +
    sections +
    '<div class="card"><h2>长页面结尾</h2>' +
    '<p>这是长页面最后一块（LONG-END）。长图拼接的末尾应出现本块，说明整页拼完了。</p>' +
    '<p><a href="#long-sec-01">回到第 01 段</a> · <a href="/">回首页</a></p></div>' +
    '<div style="height:72px"></div>'; // 给底部固定条留空，避免遮住结尾
  return layout(req, '长页面', body, '');
}

function errorPage(req) {
  const body =
    '<div class="card"><h1>错误收集</h1>' +
    '<p class="hint">验收错误收集：先在插件里打开「错误收集」，再逐个点下面按钮，' +
    '收集列表应逐条出现对应错误（类型、消息、时间），页面本身不崩溃。</p>' +
    '<p><button type="button" id="btn-js-error">触发 JS 报错</button></p>' +
    '<p><button type="button" id="btn-promise">触发未处理 Promise 拒绝</button></p>' +
    '<p><button type="button" id="btn-failed-request">请求不存在的接口（失败请求）</button></p>' +
    '<p id="error-msg" class="hint"></p></div>';
  const script = `
document.getElementById('btn-js-error').addEventListener('click', function () {
  document.getElementById('error-msg').textContent = '已触发 JS 报错（模拟），看插件错误收集列表。';
  throw new Error('模拟 JS 报错：errorPage 按钮触发');
});
document.getElementById('btn-promise').addEventListener('click', function () {
  document.getElementById('error-msg').textContent = '已触发未处理 Promise 拒绝（模拟），看插件错误收集列表。';
  Promise.reject(new Error('模拟未处理 Promise 拒绝'));
});
document.getElementById('btn-failed-request').addEventListener('click', function () {
  var msg = document.getElementById('error-msg');
  msg.textContent = '正在请求 /api/not-exist …';
  fetch('/api/not-exist').then(function (r) {
    msg.textContent = '失败请求完成：GET /api/not-exist 返回 HTTP ' + r.status +
      '，应在请求记录/错误收集里看到这条失败请求。';
  }).catch(function (e) {
    msg.textContent = '失败请求完成：GET /api/not-exist 请求失败（' + e + '）。';
  });
});`;
  return layout(req, '错误', body, script);
}

/* ---------------- API ---------------- */

const ITEMS = [
  { id: 1, name: '示例商品 A', price: 19.9, stock: 100, tags: ['hot', 'new'] },
  { id: 2, name: '示例商品 B', price: 49.0, stock: 0, tags: [] },
  { id: 3, name: '示例商品 C', price: 129.5, stock: 37, tags: ['sale'] },
];

async function handleLogin(req, res) {
  const env = envOf(req);
  const body = await parseBody(req);
  const username = String(body.username || '');
  const password = String(body.password || '');
  const mode = body.mode === 'token' ? 'token' : 'cookie';
  const user = USERS[username];
  if (!user || user.password !== password) {
    sendJson(res, 401, { ok: false, error: '账号或密码不正确（测试账号密码统一 123456）' });
    return;
  }
  const publicUser = { username: user.username, name: user.name, role: user.role };

  if (mode === 'token') {
    const now = Math.floor(Date.now() / 1000);
    const exp = now + TOKEN_TTL_SECONDS;
    const token = signJwt({
      sub: user.username, name: user.name, role: user.role,
      env: env.host, iat: now, exp,
    });
    sendJson(res, 200, {
      ok: true, mode: 'token', token, exp,
      expiresAt: new Date(exp * 1000).toISOString(),
      user: publicUser, env: env.label, host: env.host,
    });
    return;
  }

  // cookie 模式：session 为 HttpOnly，user / login_mode 非 HttpOnly（供页面与插件读取验收）
  const sessionId = crypto.randomBytes(24).toString('hex');
  sessions.set(sessionId, { username: user.username, host: env.host, createdAt: Date.now() });
  const maxAge = TOKEN_TTL_SECONDS;
  sendJson(res, 200,
    { ok: true, mode: 'cookie', user: publicUser, env: env.label, host: env.host },
    {
      'Set-Cookie': [
        'session=' + sessionId + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge,
        'user=' + encodeURIComponent(user.username) + '; Path=/; SameSite=Lax; Max-Age=' + maxAge,
        'login_mode=cookie; Path=/; SameSite=Lax; Max-Age=' + maxAge,
      ],
    });
}

function handleLogout(req, res) {
  const cookies = parseCookies(req);
  if (cookies.session) sessions.delete(cookies.session);
  sendJson(res, 200, { ok: true }, {
    'Set-Cookie': [
      'session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
      'user=; Path=/; SameSite=Lax; Max-Age=0',
      'login_mode=; Path=/; SameSite=Lax; Max-Age=0',
    ],
  });
}

function handleProfile(req, res) {
  const env = envOf(req);
  const auth = currentAuth(req);
  if (!auth) {
    sendJson(res, 401, { ok: false, error: '未登录：需要 cookie 登录态或 Authorization: Bearer <token>' });
    return;
  }
  sendJson(res, 200, {
    ok: true, username: auth.username, name: auth.name, role: auth.role,
    mode: auth.mode, exp: auth.exp || null, env: env.label, host: env.host,
  });
}

// 权限巡检验收：仅 admin 200，tester/viewer 403，未登录 401（cookie 与 Bearer 均认）
function handleAdmin(req, res) {
  const env = envOf(req);
  const auth = currentAuth(req);
  if (!auth) {
    sendJson(res, 401, { ok: false, error: '未登录：需要 cookie 登录态或 Authorization: Bearer <token>' });
    return;
  }
  if (auth.role !== 'admin') {
    sendJson(res, 403, {
      ok: false, error: '无权限：仅 admin 角色可访问',
      username: auth.username, name: auth.name, role: auth.role,
      env: env.label, host: env.host,
    });
    return;
  }
  sendJson(res, 200, {
    ok: true, username: auth.username, name: auth.name, role: auth.role,
    mode: auth.mode, env: env.label, host: env.host,
    message: '管理区数据（虚构示例，仅 admin 可见）',
    stats: { users: Object.keys(USERS).length, items: ITEMS.length },
  });
}

// 性能速测/请求重放验收：延迟 ms 后返回，ms 上限 5000（缺省 800，非法值按 800）
function handleSlow(req, res, url) {
  const env = envOf(req);
  let ms = Number(url.searchParams.get('ms'));
  if (!Number.isFinite(ms)) ms = 800;
  ms = Math.min(5000, Math.max(0, Math.round(ms)));
  setTimeout(() => {
    sendJson(res, 200, {
      ok: true, delayedMs: ms, env: env.label, host: env.host,
      timestamp: new Date().toISOString(),
    });
  }, ms);
}

// 环境切换/接口对比验收：两环境只有 env/host 不同，其余字段一致，便于对比出差异。
// 带 CORS 头，方便在 test1 页面里对比 test2 的本接口；真实接口无 CORS 时跨域对比仍受浏览器限制。
function handleEnvInfo(req, res) {
  const env = envOf(req);
  sendJson(res, 200, {
    ok: true, env: env.label, host: env.host, version: 'mock-1',
    items: ITEMS.length, itemCount: ITEMS.length,
    userCount: Object.keys(USERS).length,
  }, { 'Access-Control-Allow-Origin': '*' });
}

function handleItems(req, res) {
  const env = envOf(req);
  sendJson(res, 200, {
    ok: true, env: env.label, host: env.host,
    timestamp: new Date().toISOString(),
    count: ITEMS.length, items: ITEMS,
    // 回显服务端实际收到的请求头，验收插件改头用
    echoHeaders: req.headers,
  });
}

// 大 JSON 示例（虚构数据）：120 条多字段数组，验收 JSON 格式化搜索。
// 关键词 needle 只出现在 id 为 20/40/60/80/100/120 的 note 里，共 6 处，计数可核对。
function handleBigJson(req, res) {
  const env = envOf(req);
  const categories = ['键盘', '鼠标', '显示器', '耳机', '支架'];
  const statuses = ['在售', '缺货', '下架'];
  const items = [];
  for (let i = 1; i <= 120; i++) {
    items.push({
      id: i,
      sku: 'SKU-' + String(i).padStart(4, '0'),
      name: '示例商品 ' + i,
      category: categories[(i - 1) % categories.length],
      price: Math.round((19.9 + i * 3.7) * 100) / 100,
      stock: (i * 37) % 200,
      status: statuses[(i - 1) % statuses.length],
      tags: i % 3 === 0 ? ['hot', 'sale'] : (i % 3 === 1 ? ['new'] : []),
      owner: { id: 1000 + (i % 5), name: '负责人' + (i % 5 + 1), team: '测试组' },
      createdAt: '2026-12-' + String((i - 1) % 28 + 1).padStart(2, '0') + 'T10:00:00+08:00',
      note: i % 20 === 0
        ? '第 ' + i + ' 条备注：这里藏着搜索关键词 needle，搜它应命中本条。'
        : '第 ' + i + ' 条普通备注（虚构示例）。',
    });
  }
  sendJson(res, 200, {
    ok: true, env: env.label, host: env.host,
    total: items.length, page: 1, pageSize: items.length,
    // 提示里不写关键词本身，避免搜索计数多出一处
    searchHint: '搜索关键词藏在每第 20 条的 note 字段里，共 6 处',
    items,
  });
}

/* ---------------- 路由 ---------------- */

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    const path = url.pathname;

    if (req.method === 'POST' && path === '/api/login') return await handleLogin(req, res);
    if (req.method === 'POST' && path === '/api/logout') return handleLogout(req, res);
    if (req.method === 'GET' && path === '/api/profile') return handleProfile(req, res);
    if (req.method === 'GET' && path === '/api/items') return handleItems(req, res);
    if (req.method === 'GET' && path === '/api/admin') return handleAdmin(req, res);
    if (req.method === 'GET' && path === '/api/slow') return handleSlow(req, res, url);
    if (req.method === 'GET' && path === '/api/env-info') return handleEnvInfo(req, res);
    if (req.method === 'GET' && path === '/api/big-json') return handleBigJson(req, res);

    if (req.method === 'GET') {
      if (path === '/') return sendHtml(res, 200, homePage(req));
      if (path === '/login') return sendHtml(res, 200, loginPage(req));
      if (path === '/date') return sendHtml(res, 200, datePage(req));
      if (path === '/json') return sendHtml(res, 200, jsonPage(req));
      if (path === '/table') return sendHtml(res, 200, tablePage(req));
      if (path === '/form') return sendHtml(res, 200, formPage(req));
      if (path === '/admin') return sendHtml(res, 200, adminPage(req));
      if (path === '/links') return sendHtml(res, 200, linksPage(req));
      if (path === '/links2') return sendHtml(res, 200, linksSubPage(req, 2));
      if (path === '/links3') return sendHtml(res, 200, linksSubPage(req, 3));
      if (path === '/links4') return sendHtml(res, 200, linksSubPage(req, 4));
      if (path === '/long') return sendHtml(res, 200, longPage(req));
      if (path === '/error') return sendHtml(res, 200, errorPage(req));
    }

    sendJson(res, 404, { ok: false, error: 'not found: ' + req.method + ' ' + path });
  } catch (err) {
    sendJson(res, 500, { ok: false, error: String(err && err.message || err) });
  }
});

server.listen(PORT, () => {
  console.log('橘猫测试助手 · 本地模拟验收环境已启动（零依赖，仅本机使用，勿部署公网）');
  console.log('  test1 环境： http://test1.localhost:' + PORT + '/');
  console.log('  test2 环境： http://test2.localhost:' + PORT + '/');
  console.log('  本地直连：   http://127.0.0.1:' + PORT + '/  或  http://localhost:' + PORT + '/');
  console.log('验收提示：');
  console.log('  - 测试账号 admin / tester / viewer，密码统一 123456（登录页有提示）');
  console.log('  - 登录页可切换 cookie 登录 与 localStorage token 登录两种模式');
  console.log('  - 页面顶部蓝色横幅显示当前环境与当前用户，换 test1/test2 时注意核对');
  console.log('  - v0.3.0 验收页：/long（截图/OCR/长图）、/api/big-json（JSON 搜索 needle 共 6 处）、/links 全站死链（含子页 /links2~4）');
  console.log('  - 验收清单见 mock/验收清单.md；按 Ctrl+C 停止服务');
});
