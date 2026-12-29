const { test } = require("node:test");
const assert = require("node:assert");
const U = require("../src/lib/utils.js");

test("域名通配匹配", () => {
  assert.ok(U.ruleMatches("test*.example.com", "http://test1.example.com/a"));
  assert.ok(U.ruleMatches("test*.example.com", "https://test.example.com/"));
  assert.ok(!U.ruleMatches("test*.example.com", "http://prod.example.com/"));
  assert.ok(!U.ruleMatches("test*.example.com", "http://test1.sub.example.com/"));
  assert.ok(U.ruleMatches("example.com", "https://example.com/x"));
  assert.ok(!U.ruleMatches("example.com", "https://www.example.com/"));
  assert.ok(U.ruleMatches("*.example.com", "https://a.example.com/"));
});

test("端口规则", () => {
  assert.ok(U.ruleMatches("localhost:*", "http://localhost:8080/"));
  assert.ok(U.ruleMatches("localhost:8080", "http://localhost:8080/"));
  assert.ok(!U.ruleMatches("localhost:8080", "http://localhost:3000/"));
  assert.ok(U.ruleMatches("127.0.0.1:*", "http://127.0.0.1:5173/"));
  assert.ok(U.ruleMatches("test*.localhost", "http://test1.localhost:8080/"));
});

test("规则转权限 origins", () => {
  // Chrome match pattern 不允许半段通配，test* 段须整段换成 *
  assert.deepStrictEqual(U.ruleToOrigins("test*.example.com"),
    ["http://*.example.com/*", "https://*.example.com/*"]);
  assert.deepStrictEqual(U.ruleToOrigins("test*.localhost"),
    ["http://*.localhost/*", "https://*.localhost/*"]);
  assert.deepStrictEqual(U.ruleToOrigins("localhost:8080"),
    ["http://localhost:8080/*", "https://localhost:8080/*"]);
});

test("生产域名判定", () => {
  assert.ok(U.isProductionLike("www.example.com"));
  assert.ok(!U.isProductionLike("test1.example.com"));
  assert.ok(!U.isProductionLike("dev.example.com"));
  assert.ok(!U.isProductionLike("localhost"));
  assert.ok(!U.isProductionLike("test1.localhost"));
  assert.ok(!U.isProductionLike("192.168.1.10"));
});

test("JWT 解码与过期", () => {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const token = b64({ alg: "HS256", typ: "JWT" }) + "." + b64({ sub: "1", name: "管理员", exp: 1893456000 }) + ".sig";
  const d = U.decodeJwt("Bearer " + token);
  assert.strictEqual(d.payload.name, "管理员");
  assert.strictEqual(U.jwtExpiry(token).getTime(), 1893456000 * 1000);
  assert.strictEqual(U.decodeJwt("not-a-jwt"), null);
  assert.ok(U.looksLikeJwt(token));
  assert.ok(!U.looksLikeJwt("abc"));
});

test("日期范围", () => {
  const now = new Date(2026, 0, 15, 12, 0, 0); // 2026-01-15
  assert.strictEqual(U.fmtDate(U.dateRange("today", now).start, "YYYY-MM-DD"), "2026-01-15");
  assert.strictEqual(U.fmtDate(U.dateRange("yesterday", now).start, "YYYY-MM-DD"), "2026-01-14");
  assert.strictEqual(U.fmtDate(U.dateRange("last7", now).start, "YYYY-MM-DD"), "2026-01-09");
  assert.strictEqual(U.fmtDate(U.dateRange("last30", now).start, "YYYY-MM-DD"), "2025-12-17");
  assert.strictEqual(U.fmtDate(U.dateRange("thisMonth", now).start, "YYYY-MM-DD"), "2026-01-01");
  assert.strictEqual(U.fmtDate(U.dateRange("lastMonth", now).end, "YYYY-MM-DD"), "2025-12-31");
});

test("时间戳互转", () => {
  assert.strictEqual(U.tsToDate(1767225600).getTime(), 1767225600000);
  assert.strictEqual(U.tsToDate(1767225600000).getTime(), 1767225600000);
  assert.strictEqual(U.tsToDate("abc"), null);
});

test("身份证校验位", () => {
  for (let i = 0; i < 200; i++) assert.ok(U.isValidIdCard(U.randomIdCard()));
  assert.ok(!U.isValidIdCard("110101199001011234"));
  assert.ok(U.isValidIdCard("110101199001010015"));
});

test("测试数据格式", () => {
  assert.match(U.randomPhone(), /^1[3-9]\d{9}$/);
  assert.match(U.randomEmail(), /^test_.+@example\.com$/);
  assert.match(U.randomUuid(), /^[0-9a-f-]{36}$/);
  assert.ok(U.randomName().length >= 2);
});

test("动态 id/class 识别", () => {
  assert.ok(U.isDynamicIdent("ember1234"));
  assert.ok(U.isDynamicIdent("item12345"));
  assert.ok(U.isDynamicIdent("a1b2c3d4-e5f6-7890"));
  assert.ok(!U.isDynamicIdent("login-btn"));
  assert.ok(!U.isDynamicIdent("submitOrder"));
});

test("定位生成优先级与唯一性", () => {
  const counts = { "#login": 1, '[data-testid="ok"]': 1, "button.primary": 3, "button.primary.big": 1 };
  const countFn = (s) => counts[s] || 0;
  assert.strictEqual(U.buildLocator({ tag: "button", id: "login", classes: ["primary"] }, countFn, () => "path"), "#login");
  assert.strictEqual(U.buildLocator({ tag: "button", id: "ember1234", testid: "ok", classes: [] }, countFn, () => "path"), '[data-testid="ok"]');
  assert.strictEqual(U.buildLocator({ tag: "button", classes: ["primary", "big"] }, countFn, () => "path"), "button.primary.big");
  const xp = '//button[text()="登录"]';
  assert.strictEqual(
    U.buildLocator({ tag: "button", classes: ["x"], text: "登录" }, (s) => (s === xp ? 1 : 5), () => "path"), xp);
  assert.strictEqual(U.buildLocator({ tag: "div", classes: [] }, () => 0, () => "body > div"), "body > div");
});

test("凭证格式生成", () => {
  const f = U.credentialFormats({
    url: "http://test1.localhost:8080/home",
    cookies: [{ name: "session", value: "abc", domain: "test1.localhost", path: "/", httpOnly: true }],
    token: "tok123",
    storage: { token: "tok123" }
  });
  assert.strictEqual(f.cookie, "session=abc");
  assert.strictEqual(f.bearer, "Authorization: Bearer tok123");
  assert.match(f.curl, /Cookie: session=abc/);
  assert.match(f.curl, /Authorization: Bearer tok123/);
  const postman = JSON.parse(f.postman);
  assert.ok(postman.values.some((v) => v.key === "token" && v.value === "tok123"));
  const pw = JSON.parse(f.playwright);
  assert.strictEqual(pw.cookies[0].name, "session");
  assert.strictEqual(pw.origins[0].origin, "http://test1.localhost:8080");
  assert.match(f.jmeter, /Cookie: session=abc/);
  assert.strictEqual(U.maskValue("abcdefghijklmnop"), "abcd••••••mnop");
});

test("表格转 CSV/Markdown 带来源", () => {
  const rows = [["订单号", "金额"], ["A001", "10,000"], ["A002", '他说"你好"']];
  const source = { title: "订单列表", url: "http://test1.localhost/orders" };
  const csv = U.tableToCsv(rows, source);
  assert.match(csv, /# 来源：订单列表 http:\/\/test1\.localhost\/orders/);
  assert.match(csv, /"10,000"/);
  assert.match(csv, /"他说""你好"""/);
  const md = U.tableToMarkdown(rows, source);
  assert.match(md, /<!-- 来源：订单列表/);
  assert.match(md, /\| 订单号 \| 金额 \|/);
});

test("JSON 比对与 JSONPath", () => {
  const diffs = U.jsonDiff({ a: 1, b: { c: 2 } }, { a: 1, b: { c: 3 }, d: 4 });
  assert.strictEqual(diffs.length, 2);
  assert.ok(diffs.some((d) => d.path === "$.b.c"));
  const obj = { data: { list: [{ id: 1 }, { id: 2 }] } };
  assert.deepStrictEqual(U.jsonPath(obj, "$.data.list[*].id"), [1, 2]);
  assert.deepStrictEqual(U.jsonPath(obj, "$..id"), [1, 2]);
  assert.deepStrictEqual(U.jsonPath(obj, "$.data.list[0].id"), [1]);
  assert.throws(() => U.jsonPath(obj, "data.list"));
});

test("文本行对比", () => {
  const d = U.lineDiff("a\nb\nc", "a\nx\nc");
  assert.deepStrictEqual(d.map((x) => x.type), ["same", "del", "add", "same"]);
});

test("Cron 解析", () => {
  assert.match(U.describeCron("0 9 * * 1-5"), /09:00/);
  assert.match(U.describeCron("* * * * *"), /每分钟/);
  assert.throws(() => U.describeCron("0 9 * *"));
  assert.throws(() => U.describeCron("99 9 * * *"));
  const next = U.nextCronRuns("0 9 * * *", 3, new Date(2026, 0, 1, 10, 0, 0));
  assert.strictEqual(next.length, 3);
  assert.strictEqual(next[0].getHours(), 9);
  assert.strictEqual(next[0].getDate(), 2);
  const step = U.nextCronRuns("*/15 * * * *", 2, new Date(2026, 0, 1, 10, 7, 0));
  assert.strictEqual(step[0].getMinutes(), 15);
});

test("快捷链接模板", () => {
  assert.strictEqual(
    U.renderLinkTemplate("https://{host}/zentao?env={env}", { host: "test1.example.com", env: "test1" }),
    "https://test1.example.com/zentao?env=test1");
  assert.strictEqual(U.envOfHost("test2.example.com"), "test2");
  assert.strictEqual(U.envOfHost("www.example.com"), "");
});

test("配置脱敏", () => {
  const cfg = { rules: [{ pattern: "test*.x.com", accounts: [{ name: "a", password: "secret", snapshot: { cookies: [] } }] }] };
  const out = U.redactConfig(cfg);
  assert.strictEqual(out.rules[0].accounts[0].password, "");
  assert.strictEqual(out.rules[0].accounts[0].snapshot, null);
  assert.strictEqual(cfg.rules[0].accounts[0].password, "secret"); // 原对象不被改
});

test("buildCurl 生成 cURL", () => {
  // GET 无 body：不加 -X、不加 -d/--data-raw
  assert.strictEqual(
    U.buildCurl({ method: "GET", url: "http://test1.localhost:8080/api/users?page=1", headers: { Accept: "application/json" } }),
    "curl 'http://test1.localhost:8080/api/users?page=1' -H 'Accept: application/json'");
  // method 缺省按 GET；空 headers/body 不产生多余参数
  assert.strictEqual(U.buildCurl({ url: "http://a.com/x", headers: {}, body: "" }), "curl 'http://a.com/x'");
  // 非 GET 加 -X，body 字符串加 --data-raw
  assert.strictEqual(
    U.buildCurl({ method: "post", url: "http://a.com/login", headers: { "Content-Type": "application/json" }, body: '{"u":"admin"}' }),
    `curl -X POST 'http://a.com/login' -H 'Content-Type: application/json' --data-raw '{"u":"admin"}'`);
  assert.match(U.buildCurl({ method: "DELETE", url: "http://a.com/x/1" }), /^curl -X DELETE /);
  // 单引号转义：URL、header、body 三处
  const q = U.buildCurl({ method: "POST", url: "http://a.com/it's", headers: { "X-Name": "o'brien" }, body: "a'b" });
  assert.strictEqual(q, `curl -X POST 'http://a.com/it'\\''s' -H 'X-Name: o'\\''brien' --data-raw 'a'\\''b'`);
});

test("diffReport 文本差异报告", () => {
  assert.strictEqual(U.diffReport({ a: 1 }, { a: 1 }, "环境A", "环境B"), "环境A 与 环境B 一致，无差异");
  assert.match(U.diffReport([1, 2], [1, 2]), /一致/); // label 缺省
  const r = U.diffReport({ a: 1, b: { c: 2 }, gone: "x" }, { a: 9, b: { c: 2 }, added: true }, "test1", "test2");
  assert.match(r, /test1 与 test2 共 3 处差异/);
  assert.match(r, /- \$\.a：test1 = 1，test2 = 9/);
  assert.match(r, /- \$\.gone：test1 = "x"，test2 = （无）/);
  assert.match(r, /- \$\.added：test1 = （无），test2 = true/);
  assert.match(U.diffReport(1, 2), /共 1 处差异/); // 非对象也能比
});

test("expiryStatus 到期状态", () => {
  const now = 1767225600000, day = 86400000;
  assert.deepStrictEqual(U.expiryStatus(null, now, 7), { state: "unknown", daysLeft: null });
  assert.deepStrictEqual(U.expiryStatus(undefined, now, 7), { state: "unknown", daysLeft: null });
  assert.deepStrictEqual(U.expiryStatus("", now, 7), { state: "unknown", daysLeft: null });
  assert.strictEqual(U.expiryStatus(now - day, now, 7).state, "expired");
  assert.strictEqual(U.expiryStatus(now - day, now, 7).daysLeft, -1);
  assert.strictEqual(U.expiryStatus(now, now, 7).state, "expired"); // 恰好到期算过期
  assert.deepStrictEqual(U.expiryStatus(now + 3 * day, now, 7), { state: "soon", daysLeft: 3 });
  assert.strictEqual(U.expiryStatus(now + 7 * day, now, 7).state, "soon"); // 恰好等于 remindDays
  assert.strictEqual(U.expiryStatus(now + 7 * day + 1, now, 7).state, "ok");
  assert.deepStrictEqual(U.expiryStatus(now + 30 * day, now, 7), { state: "ok", daysLeft: 30 });
  assert.deepStrictEqual(U.expiryStatus(now + 12 * 3600000, now, 7), { state: "soon", daysLeft: 1 }); // 不足 1 天记 1
  assert.strictEqual(U.expiryStatus(now + day, now, 0).state, "ok"); // remindDays=0 不提前提醒
});

test("shouldRemind 每日只提醒一次", () => {
  const day = 86400000;
  const now = new Date(2026, 0, 15, 10, 0, 0).getTime(); // 本地 2026-01-15
  assert.ok(U.shouldRemind(now + 3 * day, now, 7, "2026-01-14")); // soon 且今天未提醒
  assert.ok(!U.shouldRemind(now + 3 * day, now, 7, "2026-01-15")); // 今天已提醒
  assert.ok(U.shouldRemind(now + 3 * day, now, 7, "")); // 从未提醒
  assert.ok(U.shouldRemind(now - day, now, 7, null)); // 已过期也要提醒
  assert.ok(!U.shouldRemind(now - day, now, 7, "2026-01-15"));
  assert.ok(!U.shouldRemind(now + 30 * day, now, 7, "")); // ok 不提醒
  assert.ok(!U.shouldRemind(null, now, 7, "")); // unknown 不提醒
});

test("stepsToText 步骤清单", () => {
  const text = U.stepsToText([
    { action: "click", locator: "#login-btn", label: "登录按钮" },
    { action: "input", locator: "#username", value: "admin", label: "用户名" },
    { action: "input", locator: "#password", value: "（密码占位）", label: "密码" },
    { action: "select", locator: "#city", value: "深圳", label: "城市" }
  ]);
  const lines = text.split("\n");
  assert.strictEqual(lines.length, 4);
  assert.strictEqual(lines[0], "1. 点击 登录按钮（定位：#login-btn）");
  assert.match(lines[1], /2\. 输入 用户名（定位：#username），值：admin/);
  assert.match(lines[2], /值：（密码占位）/);
  assert.match(lines[3], /4\. 选择 城市（定位：#city），值：深圳/);
  assert.strictEqual(U.stepsToText([]), "");
  assert.strictEqual(U.stepsToText(null), "");
  assert.strictEqual(U.stepsToText([{ action: "click", locator: "button.ok" }]), "1. 点击（定位：button.ok）"); // 无 label/value
});

test("perfSummary 性能简报", () => {
  const resources = [
    { name: "http://test1.localhost/static/app.js", duration: 800, transferSize: 102400 },
    { name: "http://test1.localhost/api/users", duration: 1500, transferSize: 2048 },
    { name: "style.css", duration: 100, transferSize: 10240 }
  ];
  const s = U.perfSummary({ duration: 2345.6, domContentLoaded: 1200, loadEventEnd: 2300 }, resources);
  assert.match(s, /页面加载耗时：2346 ms（正常，越小打开越快）/);
  assert.ok(!/DOM|load 事件|资源数|资源总大小/.test(s)); // 简报不出现术语
  assert.match(s, /最慢接口：\/api\/users — 1500 ms（它最拖慢页面，先查它）/);
  assert.match(s, /请求总数：3 个（越多页面越容易卡）/);
  assert.match(s, /页面总大小：112\.0 KB（越大打开越费流量越慢）/); // (102400+2048+10240)/1024
  assert.match(s, /最慢请求 Top3（第 1 名最慢，按耗时从慢到快）：/);
  const slowLines = s.split("\n").slice(-3);
  assert.match(slowLines[0], /第1名（最慢） .*api\/users — 1500 ms/); // 第 1 名最慢，降序
  assert.match(slowLines[1], /第2名 .*app\.js — 800 ms（100\.0 KB）/);
  // Top5 截断 + 长名称截短
  const many = Array.from({ length: 8 }, (_, i) => ({
    name: "http://test1.localhost/very/long/path/segment/that/keeps/going/file" + i + ".js?token=abcdef",
    duration: (i + 1) * 100, transferSize: 1024
  }));
  const s2 = U.perfSummary({}, many);
  assert.match(s2, /页面加载耗时：未知/); // nav 无字段
  assert.strictEqual(s2.split("\n").filter((l) => /^第\d+名/.test(l)).length, 5);
  assert.ok(!s2.includes("token=abcdef")); // 长 URL 只留文件名
  assert.match(s2, /…\/file7\.js/);
  // 无资源
  const s3 = U.perfSummary({ loadEventEnd: 500 }, []);
  assert.match(s3, /页面加载耗时：500 ms（很快，越小打开越快）/); // duration 缺失时用 loadEventEnd
  assert.match(s3, /请求总数：0 个/);
  assert.match(s3, /最慢请求 Top5（第 1 名最慢）：无/);
  assert.match(U.perfSummary(null, null), /页面总大小：0\.0 KB/);
  // perfData 结构化：排名/评级/最快对照/状态
  const d = U.perfData({ duration: 6200 }, [
    { name: "http://a.com/slow", duration: 900, transferSize: 1024, initiatorType: "fetch", responseStatus: 200 },
    { name: "http://a.com/fast", duration: 30, transferSize: 512, initiatorType: "img" }
  ]);
  assert.strictEqual(d.grade.label, "很慢");
  assert.deepStrictEqual(d.slowest.map((r) => [r.rank, r.duration]), [[1, 900], [2, 30]]);
  assert.strictEqual(d.slowest[0].status, 200);
  assert.strictEqual(d.fastest.duration, 30);
  assert.strictEqual(U.perfData({ duration: 3000 }, []).grade.label, "偏慢");
  assert.strictEqual(U.perfData({}, []).grade.label, "未知");
});

test("swapHost 只换 host", () => {
  assert.strictEqual(
    U.swapHost("http://test1.localhost:8080/orders/list?page=2#top", "test2.localhost:9090"),
    "http://test2.localhost:9090/orders/list?page=2#top");
  assert.strictEqual(U.swapHost("https://www.example.com/a?b=c", "test1.example.com"), "https://test1.example.com/a?b=c");
  assert.strictEqual(U.swapHost("http://localhost:3000/", "127.0.0.1:8080"), "http://127.0.0.1:8080/");
  assert.strictEqual(U.swapHost("not a url", "test2.localhost"), null);
  assert.strictEqual(U.swapHost("http://a.com/", ""), null);
  assert.strictEqual(U.swapHost("http://a.com/", null), null);
  assert.strictEqual(U.swapHost("http://a.com/", "bad host"), null);
  assert.strictEqual(U.swapHost("http://a.com/", "test*.localhost"), null); // 通配符不是合法 host
  assert.strictEqual(U.swapHost("http://a.com/", "test2.localhost:99999"), null); // 端口越界
});

test("deriveEnvironments 候选环境", () => {
  assert.deepStrictEqual(U.deriveEnvironments("test*.localhost", "www.example.com"),
    ["test1.localhost", "test2.localhost"]);
  assert.deepStrictEqual(U.deriveEnvironments("test*.localhost", "test1.localhost"), ["test2.localhost"]); // 不含当前
  assert.deepStrictEqual(U.deriveEnvironments("test*.localhost", "TEST2.LOCALHOST"), ["test1.localhost"]); // 大小写不敏感
  assert.deepStrictEqual(U.deriveEnvironments("example.com", "example.com"), []); // 无 * 返回 []
  assert.deepStrictEqual(U.deriveEnvironments("", "a.com"), []);
  assert.deepStrictEqual(U.deriveEnvironments(null, "a.com"), []);
  assert.deepStrictEqual(U.deriveEnvironments("test*.localhost:8080", "test1.localhost"), ["test2.localhost:8080"]); // 保留明确端口
  assert.deepStrictEqual(U.deriveEnvironments("*.example.com", "a.example.com"), ["1.example.com", "2.example.com"]);
});

test("patrolVerdict 巡检判定", () => {
  assert.strictEqual(U.patrolVerdict(200, "http://test1.localhost/home"), "可达");
  assert.strictEqual(U.patrolVerdict(204, "http://a.com/"), "可达");
  assert.strictEqual(U.patrolVerdict(301, "http://a.com/new"), "重定向");
  assert.strictEqual(U.patrolVerdict(302, "http://a.com/login?next=/home"), "跳登录");
  assert.strictEqual(U.patrolVerdict(200, "http://a.com/Login"), "跳登录"); // 大小写不敏感
  assert.strictEqual(U.patrolVerdict(200, "http://a.com/signin", "/signin"), "跳登录"); // loginHint 子串命中
  assert.strictEqual(U.patrolVerdict(200, "http://a.com/auth", true), "跳登录"); // loginHint 布尔
  assert.strictEqual(U.patrolVerdict(401, "http://a.com/api"), "无权限");
  assert.strictEqual(U.patrolVerdict(403, "http://a.com/login"), "无权限"); // 401/403 优先于跳登录
  assert.strictEqual(U.patrolVerdict(500, "http://a.com/"), "异常(500)");
  assert.strictEqual(U.patrolVerdict(404, "http://a.com/"), "异常(404)");
  assert.strictEqual(U.patrolVerdict(0, "http://a.com/"), "请求失败");
  assert.strictEqual(U.patrolVerdict(null, ""), "请求失败");
  assert.strictEqual(U.patrolVerdict(undefined, "http://a.com/login"), "请求失败"); // 无响应不判跳登录
});

test("classifyLink 死链判定", () => {
  assert.strictEqual(U.classifyLink(200, false), "正常");
  assert.strictEqual(U.classifyLink(301, false), "正常");
  assert.strictEqual(U.classifyLink(399, false), "正常");
  assert.strictEqual(U.classifyLink(404, false), "死链");
  assert.strictEqual(U.classifyLink(410, false), "死链");
  assert.strictEqual(U.classifyLink(0, true), "无法判定"); // opaque 响应 status 为 0
  assert.strictEqual(U.classifyLink(200, true), "无法判定");
  assert.strictEqual(U.classifyLink(0, false), "请求失败");
  assert.strictEqual(U.classifyLink(403, false), "异常(403)");
  assert.strictEqual(U.classifyLink(500, false), "异常(500)");
});

/* ---------- v0.3.0 ---------- */
test("findJsonMatches 高亮匹配键和值、计数与上限", () => {
  const text = JSON.stringify({ Needle: "a needle here", list: [{ name: "needle" }] }, null, 2);
  const r = U.findJsonMatches(text, "needle");
  assert.equal(r.total, 3);
  assert.equal(r.matches.length, 3);
  assert.equal(text.slice(r.matches[0].index, r.matches[0].index + 6).toLowerCase(), "needle");
  assert.equal(U.findJsonMatches(text, "").total, 0);
  assert.equal(U.findJsonMatches(text, "不存在的词").total, 0);
  const many = U.findJsonMatches("x".repeat(2000), "x", 100);
  assert.equal(many.total, 2000);
  assert.equal(many.matches.length, 100);
  assert.equal(many.truncated, true);
});

test("longShotPlan 分段与末段裁剪", () => {
  const one = U.longShotPlan({ scrollHeight: 800, viewportHeight: 900, dpr: 2 });
  assert.deepEqual(one.segments, [{ scrollY: 0, cropTopCss: 0, heightCss: 800 }]);
  assert.equal(one.truncated, false);
  const plan = U.longShotPlan({ scrollHeight: 2500, viewportHeight: 1000, dpr: 1 });
  assert.deepEqual(plan.segments, [
    { scrollY: 0, cropTopCss: 0, heightCss: 1000 },
    { scrollY: 1000, cropTopCss: 0, heightCss: 1000 },
    { scrollY: 1500, cropTopCss: 500, heightCss: 500 }
  ]);
  assert.equal(plan.segments.reduce((a, s) => a + s.heightCss, 0), 2500);
  const capped = U.longShotPlan({ scrollHeight: 99999, viewportHeight: 1000, dpr: 2, maxHeight: 30000 });
  assert.equal(capped.totalHeightCss, 15000);
  assert.equal(capped.truncated, true);
});

test("normalizeCrawlUrl 只留同源并去 hash", () => {
  assert.equal(U.normalizeCrawlUrl("/a#x", "http://test1.localhost:8080/"), "http://test1.localhost:8080/a");
  assert.equal(U.normalizeCrawlUrl("http://evil.com/a", "http://test1.localhost/"), null);
  assert.equal(U.normalizeCrawlUrl("mailto:a@b.c", "http://test1.localhost/"), null);
  assert.equal(U.normalizeCrawlUrl("javascript:alert(1)", "http://test1.localhost/"), null);
});

test("deadLinkReport 按页面分组标注位置", () => {
  const report = U.deadLinkReport([
    { pageUrl: "http://t/links", kind: "链接", text: "旧活动页", url: "http://t/gone", status: 404, verdict: "死链" },
    { pageUrl: "http://t/links", kind: "链接", text: "首页", url: "http://t/", status: 200, verdict: "正常" },
    { pageUrl: "http://t/links2", kind: "图片", text: "", url: "http://t/bad.png", status: 404, verdict: "死链" }
  ], { title: "死链页", url: "http://t/links" });
  assert.match(report, /扫描页面 2 个，检测 3 个地址，问题 2 个/);
  assert.match(report, /页面：http:\/\/t\/links\n- \[死链\] 链接「旧活动页」 → http:\/\/t\/gone（HTTP 404）/);
  assert.match(report, /页面：http:\/\/t\/links2/);
  assert.doesNotMatch(report, /首页/);
  assert.match(U.deadLinkReport([], {}), /全部正常/);
});


test("截图选区几何：norm/clamp/move/resize 八手柄", () => {
  assert.deepEqual(U.normRect({ x: 50, y: 60 }, { x: 10, y: 20 }), { x: 10, y: 20, w: 40, h: 40 });
  assert.deepEqual(U.clampRect({ x: -5, y: 90, w: 50, h: 50 }, 100, 100), { x: 0, y: 50, w: 50, h: 50 });
  assert.deepEqual(U.moveRect({ x: 10, y: 10, w: 20, h: 20 }, 500, -500, 100, 100), { x: 80, y: 0, w: 20, h: 20 });
  const r = { x: 20, y: 20, w: 40, h: 40 };
  assert.deepEqual(U.resizeRect(r, "se", 10, 5, 200, 200), { x: 20, y: 20, w: 50, h: 45 });
  assert.deepEqual(U.resizeRect(r, "nw", 10, 10, 200, 200), { x: 30, y: 30, w: 30, h: 30 });
  assert.deepEqual(U.resizeRect(r, "e", -100, 0, 200, 200), { x: 20, y: 20, w: 8, h: 40 }); // 最小尺寸
  assert.deepEqual(U.resizeRect(r, "w", -100, 0, 200, 200), { x: 0, y: 20, w: 60, h: 40 }); // 钳视口
  assert.deepEqual(U.resizeRect(r, "n", 0, 5, 200, 200), { x: 20, y: 25, w: 40, h: 35 });
});

test("智能选窗 pickElementRect 挑最小包含矩形", () => {
  const rects = [
    { x: 0, y: 0, w: 1000, h: 800 },       // 近全屏，排除
    { x: 0, y: 0, w: 400, h: 300 },
    { x: 50, y: 50, w: 100, h: 80 },
    { x: 500, y: 500, w: 5, h: 5 }         // 太小，排除
  ];
  assert.deepEqual(U.pickElementRect(rects, 60, 60, 1000, 800), { x: 50, y: 50, w: 100, h: 80 });
  assert.deepEqual(U.pickElementRect(rects, 300, 200, 1000, 800), { x: 0, y: 0, w: 400, h: 300 });
  assert.equal(U.pickElementRect(rects, 900, 700, 1000, 800), null);
});

test("颜色格式与序号与工具栏位置", () => {
  assert.equal(U.rgbToHex(255, 59, 48), "#FF3B30");
  assert.equal(U.rgbToHex(0, 122, 255), "#007AFF");
  assert.deepEqual(U.formatColor(0, 122, 255), { hex: "#007AFF", rgb: "RGB(0, 122, 255)" });
  assert.equal(U.nextSeq([]), 1);
  assert.equal(U.nextSeq([{ tool: "rect" }, { tool: "seq" }, { tool: "seq" }]), 3);
  const below = U.toolbarPos({ x: 100, y: 100, w: 200, h: 100 }, 1000, 800, 600, 90);
  assert.equal(below.top, 210);
  const above = U.toolbarPos({ x: 100, y: 600, w: 200, h: 150 }, 1000, 800, 600, 90);
  assert.equal(above.top, 500); // 下方放不下 -> 上方
  const clamped = U.toolbarPos({ x: 900, y: 100, w: 90, h: 100 }, 1000, 800, 600, 90);
  assert.equal(clamped.left, 394); // 横向钳制 1000-600-6
});


test("stepsToPlaywright 定位优先级与动作转换", () => {
  const code = U.stepsToPlaywright({
    name: "登录下单", url: "http://test1.localhost:8080/login",
    steps: [
      { action: "input", locator: "#user", label: "用户名", value: "admin", role: "textbox", accName: "用户名", labelText: "用户名" },
      { action: "input", locator: "#pwd", label: "密码", value: "（密码占位）", inputType: "password", labelText: "密码" },
      { action: "click", locator: "//button[text()='登录']", label: "登录", testid: "login-btn", role: "button", accName: "登录" },
      { action: "select", locator: "#city", label: "城市", value: "深圳", role: "combobox", accName: "城市" },
      { action: "click", locator: "//a[text()='旧页面']", label: "旧页面" },
      { action: "input", locator: "#agree", label: "同意协议", value: "勾选", role: "checkbox", accName: "同意协议" }
    ]
  });
  assert.match(code, /import \{ test, expect \} from '@playwright\/test';/);
  assert.match(code, /await page\.goto\("http:\/\/test1\.localhost:8080\/login"\);/);
  assert.match(code, /getByRole\("textbox", \{ name: "用户名" \}\)\.fill\("admin"\)/);
  assert.match(code, /getByLabel\("密码"\)\.fill\(process\.env\.TEST_PASSWORD/);
  assert.match(code, /getByTestId\("login-btn"\)\.click\(\)/); // testid 优先于 role
  assert.match(code, /getByRole\("combobox", \{ name: "城市" \}\)\.selectOption\(\{ label: "深圳" \}\)/);
  assert.match(code, /page\.locator\("xpath=\/\/a\[text\(\)='旧页面'\]"\)\.click\(\)/); // 旧录制兜底 xpath
  assert.match(code, /getByRole\("checkbox", \{ name: "同意协议" \}\)\.check\(\)/);
  assert.match(code, /\/\/ 第 1 步：输入「用户名」/);
  assert.doesNotMatch(code, /密码占位.*fill\("（/); // 密码不写明文占位
});

test("stepsToPlaywright 自动等待与长间隔注释（无硬 sleep）", () => {
  const code = U.stepsToPlaywright({
    name: "下单", url: "http://test1.localhost:8080/",
    steps: [
      { action: "click", label: "提交", role: "button", accName: "提交", gapMs: 5200 },
      { action: "select", label: "城市", value: "深圳", role: "combobox", accName: "城市", gapMs: 800 }
    ]
  });
  assert.match(code, /await expect\(page\.getByRole\("button", \{ name: "提交" \}\)\)\.toBeVisible\(\);\n  await page\.getByRole\("button", \{ name: "提交" \}\)\.click\(\);/);
  assert.match(code, /await expect\(page\.getByRole\("combobox", \{ name: "城市" \}\)\)\.toBeVisible\(\);/);
  assert.match(code, /录制时这一步前等了约 5 秒/);
  assert.match(code, /\/\/ await page\.waitForLoadState\('networkidle'\);/);
  assert.doesNotMatch(code, /waitForTimeout/); // 不生成 sleep 硬等
  assert.match(code, /TODO: 还没有断言/); // 无断言留 TODO
});

test("stepsToPlaywright 断言步生成与 stepsToText 标记", () => {
  const steps = [
    { action: "click", label: "保存", role: "button", accName: "保存" },
    { action: "assert", label: "成功提示", expectText: "保存成功", role: "heading", accName: "保存成功" },
    { action: "assert", label: "结果表格", locator: "#result" }
  ];
  const code = U.stepsToPlaywright({ name: "保存校验", url: "http://a/", steps });
  assert.match(code, /await expect\(page\.getByRole\("heading", \{ name: "保存成功" \}\)\)\.toContainText\("保存成功"\);/);
  assert.match(code, /await expect\(page\.locator\("#result"\)\)\.toBeVisible\(\);/);
  assert.doesNotMatch(code, /TODO: 还没有断言/);
  const text = U.stepsToText(steps);
  assert.match(text, /2\. ✓ 断言 成功提示，期望包含文字：保存成功/);
  assert.match(text, /3\. ✓ 断言 结果表格，期望元素可见/);
});

test("stepsToPlaywright 带登录态 storageState 与跳过登录步", () => {
  const steps = [
    { action: "input", label: "用户名", value: "admin", labelText: "用户名" },
    { action: "input", label: "密码", value: "（密码占位）", inputType: "password", labelText: "密码" },
    { action: "click", label: "登录", role: "button", accName: "登录" },
    { action: "click", label: "新建", role: "button", accName: "新建" }
  ];
  assert.equal(U.hasLoginSteps(steps), true);
  assert.equal(U.stripLoginSteps(steps).removed, 3);
  assert.equal(U.stripLoginSteps([{ action: "click", label: "新建" }]).removed, 0);
  const code = U.stepsToPlaywright({ name: "新建", url: "http://a/", steps, storageState: true, skipLogin: true });
  assert.match(code, /test\.use\(\{ storageState: "auth\.json" \}\);/);
  assert.match(code, /切勿提交到仓库/);
  assert.match(code, /\/\/ auth\.json/); // .gitignore 建议行
  assert.doesNotMatch(code, /TEST_PASSWORD/); // 登录步已删
  assert.match(code, /getByRole\("button", \{ name: "新建" \}\)\.click\(\)/);
  const plain = U.stepsToPlaywright({ name: "新建", url: "http://a/", steps });
  assert.doesNotMatch(plain, /storageState/);
  assert.match(plain, /TEST_PASSWORD/);
});
