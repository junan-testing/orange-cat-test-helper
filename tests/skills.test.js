const { test } = require("node:test");
const assert = require("node:assert");
const SKILLS = require("../src/lib/skills.js");

const EXPECTED = ["读需求出测试点", "生成接口用例", "设计功能用例", "分析自动化失败",
  "整理缺陷报告", "生成测试报告", "检查用例质量", "写性能测试方案",
  "批量提禅道 Bug", "批量提 Jira Bug", "重复操作转 Skills"];

test("11 个模板齐全且命名定稿", () => {
  assert.strictEqual(SKILLS.length, 11);
  assert.deepStrictEqual(SKILLS.map((s) => s.name), EXPECTED);
});

test("每个模板字段完整", () => {
  for (const s of SKILLS) {
    assert.ok(s.id && /^[a-z0-9-]+$/.test(s.id), s.name + " id");
    assert.ok(s.subtitle, s.name + " subtitle");
    assert.ok(Array.isArray(s.fields) && s.fields.length >= 2, s.name + " fields");
    assert.ok(s.fields.some((f) => f.key === "spec"), s.name + " 含我的规范字段");
    assert.ok(s.defaultSpec && s.defaultSpec.length > 20, s.name + " defaultSpec");
    assert.ok(s.prompt && s.prompt.includes("{{spec}}"), s.name + " prompt 含 {{spec}}");
    for (const f of s.fields) assert.ok(s.prompt.includes("{{" + f.key + "}}"), s.name + " prompt 含 {{" + f.key + "}}");
    assert.ok(Array.isArray(s.workflow) && s.workflow.length >= 3, s.name + " workflow");
  }
});

test("每个模板使用说明完整", () => {
  for (const s of SKILLS) {
    const u = s.usage || {};
    for (const k of ["applicable", "notApplicable", "preparation", "promptSteps", "skillSteps",
      "workflowSteps", "fieldGuide", "inputExample", "outputExample", "advanced"]) {
      assert.ok(u[k] && String(u[k]).length > 10, s.name + " usage." + k);
    }
    assert.ok(Array.isArray(u.reviewPoints) && u.reviewPoints.length >= 2, s.name + " reviewPoints");
    assert.ok(Array.isArray(u.pitfalls) && u.pitfalls.length >= 2, s.name + " pitfalls");
    assert.match(u.skillSteps, /SKILL\.md/, s.name + " skillSteps 写明 SKILL.md");
  }
});

test("可执行型模板含安全关卡", () => {
  for (const name of ["批量提禅道 Bug", "批量提 Jira Bug", "重复操作转 Skills"]) {
    const s = SKILLS.find((x) => x.name === name);
    const all = s.prompt + JSON.stringify(s.usage) + s.workflow.join("");
    assert.match(all, /环境变量/, name + " 凭据走环境变量");
    assert.match(all, /HAR/, name + " HAR");
    assert.match(all, /脱敏|不得提交|不进仓库|删除/, name + " HAR 安全");
    assert.match(all, /预览|确认/, name + " 预览确认");
  }
});
