/**
 * spec-check.test.mjs — opt-in AC ↔ @ac 追溯机检的端到端用例。
 *
 * 全部在 os.tmpdir() 下建临时项目，跑真实进程，断言退出码与输出。
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';

const SCRIPT = join(import.meta.dirname, '..', 'scripts', 'spec-check.mjs');

function run(args) {
  const res = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
  return { code: res.status, out: `${res.stdout ?? ''}${res.stderr ?? ''}`, stdout: res.stdout ?? '' };
}

function write(root, rel, content) {
  const full = join(root, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

function newProject(t) {
  const root = mkdtempSync(join(tmpdir(), 'spec-check-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

test('未发现 AC-### 约定时跳过并 exit 0（opt-in）', (t) => {
  const root = newProject(t);
  write(root, 'docs/01-需求/PRD.md', '# PRD\n\n- [ ] AC1 旧写法\n');
  const r = run([root]);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /skipped/);
});

test('可机测 AC 有 @ac 引用 + manual 有理由 → 通过', (t) => {
  const root = newProject(t);
  write(root, 'docs/01-需求/PRD.md', '# PRD\n\n- AC-001 重复提交只创建一单\n- AC-002 [manual] 视觉验收需浏览器截图\n');
  write(root, 'tests/order.test.mjs', '// @ac AC-001\ntest("duplicate", () => {});\n');
  const r = run([root, '--json']);
  assert.equal(r.code, 0, r.out);
  const j = JSON.parse(r.stdout);
  assert.equal(j.status, 'pass');
  assert.equal(j.specCount, 2);
  assert.equal(j.testableCount, 1);
  assert.equal(j.manualCount, 1);
});

test('可机测 AC 无引用 → E-AC-NO-VERIFY exit 1', (t) => {
  const root = newProject(t);
  write(root, 'docs/01-需求/PRD.md', '- AC-001 重复提交只创建一单\n');
  const r = run([root]);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /E-AC-NO-VERIFY/);
});

test('@ac 引用不存在的 AC → E-AC-ORPHAN-REF exit 1', (t) => {
  const root = newProject(t);
  write(root, 'docs/01-需求/PRD.md', '- AC-001 行为\n');
  write(root, 'tests/a.test.mjs', '// @ac AC-001 AC-999\n');
  const r = run([root]);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /E-AC-ORPHAN-REF/);
  assert.match(r.out, /AC-999/);
});

test('manual 不写理由 → E-AC-MANUAL-NO-REASON exit 1', (t) => {
  const root = newProject(t);
  write(root, 'docs/01-需求/PRD.md', '- AC-002 [manual]\n');
  const r = run([root]);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /E-AC-MANUAL-NO-REASON/);
});

test('history/、archive/ 与 历史/ 不参与 AC 扫描；config enabled=false 可关闭', (t) => {
  const root = newProject(t);
  write(root, 'docs/01-需求/history/old.md', '- AC-777 旧基线\n');
  write(root, 'docs/07-治理/变更/archive/2026/old.md', '- AC-778 已归档\n');
  write(root, 'docs/历史/old.md', '- AC-779 旧体系归档\n');
  write(root, 'docs/01-需求/历史/old.md', '- AC-780 阶段内历史归档\n');
  const r1 = run([root]);
  assert.equal(r1.code, 0, r1.out);
  assert.match(r1.out, /skipped/);

  write(root, 'docs/01-需求/PRD.md', '- AC-001 行为\n');
  write(root, '.agents/docs.config.json', '{"traceability":{"enabled":false}}\n');
  const r2 = run([root]);
  assert.equal(r2.code, 0, r2.out);
  assert.match(r2.out, /enabled=false|disabled/);
});

test('用法错误 exit 2', () => {
  assert.equal(run([]).code, 2);
  assert.equal(run(['Z:/definitely-not-exist-xyz']).code, 2);
});
