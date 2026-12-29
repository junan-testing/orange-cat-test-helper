/* 静态校验：manifest 合法性、引用文件存在、JS 语法、禁用文案 */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const root = path.join(__dirname, "..");
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? "✔ " : "✖ ") + msg); if (!cond) fail++; };

const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
ok(manifest.manifest_version === 3, "manifest_version = 3");
ok(manifest.version === "0.6.4", "version = 0.6.4");
const refs = [manifest.background.service_worker,
  ...Object.values(manifest.icons),
  ...manifest.web_accessible_resources.flatMap((r) => r.resources)];
for (const r of refs) ok(fs.existsSync(path.join(root, r)), "引用存在：" + r);
ok(!manifest.host_permissions, "无常驻 host_permissions（按需申请）");
ok(Array.isArray(manifest.optional_host_permissions), "optional_host_permissions 已声明");

const jsFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".git") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".js")) jsFiles.push(p);
  }
})(root);
for (const f of jsFiles) {
  try { execSync("node --check " + JSON.stringify(f), { stdio: "pipe" }); ok(true, "语法：" + path.relative(root, f)); }
  catch (e) { ok(false, "语法：" + path.relative(root, f)); }
}

const banned = ["开源免费", "二维码生成", "SQL 查询", "sql查询"];
for (const f of jsFiles.filter(f=>!f.endsWith("scripts/check.js")).concat([path.join(root, "manifest.json")])) {
  const text = fs.readFileSync(f, "utf8");
  for (const b of banned) ok(!text.includes(b), "无禁用文案「" + b + "」：" + path.relative(root, f));
}
console.log(fail ? "\n校验失败 " + fail + " 项" : "\n全部校验通过");
process.exit(fail ? 1 : 0);
