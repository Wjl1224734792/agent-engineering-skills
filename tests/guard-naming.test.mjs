/**
 * guard-naming.test.mjs — 代码产物命名守卫契约（fixture 临时目录，真实进程）。
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const SCRIPT = join(import.meta.dirname, '..', 'scripts', 'doc', 'guard-naming.mjs');

function write(root, rel, content = '') {
  const full = join(root, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

function newProject(t) {
  const root = mkdtempSync(join(tmpdir(), 'guard-naming-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

function run(args) {
  const res = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
  let json = null;
  try { json = JSON.parse(res.stdout); } catch { /* 人读输出 */ }
  return { code: res.status, out: `${res.stdout ?? ''}${res.stderr ?? ''}`, json };
}

test('合法命名通过：业务词含 p/s 数字、文档目录分期名不误伤', (t) => {
  const root = newProject(t);
  write(root, 'src/p2p-client.ts');
  write(root, 'src/web3-wallet.ts');
  write(root, 'src/test-s3.ts');
  write(root, 'src/approval-batch.ts');
  write(root, 'src/salary-export.ts');
  write(root, 'src/q1-report.ts');
  write(root, 'docs/01-需求/prd/PRD-P1-导出.md');
  write(root, 'docs/01-需求/frd/FRD-P2-导出.md');
  const r = run([root, '--json']);
  assert.equal(r.code, 0, r.out);
  assert.equal(r.json.fresh.length, 0, JSON.stringify(r.json.fresh));
});

test('分期 / 期次 / P几 命名的代码产物被拦截（文件与目录）', (t) => {
  const root = newProject(t);
  write(root, 'src/p3-salary.ts');
  write(root, 'src/p2.5-薪资/calc.ts');
  write(root, 'tests/phase2-export.test.ts');
  write(root, 'src/二期-导出.ts');
  write(root, 'src/用户二期迁移.ts');
  write(root, 'scripts/对账第三批.py');
  write(root, 'src/结算第2期.ts');
  write(root, 'scripts/2026-q1-report.mjs');
  write(root, 'src/stage3/worker.ts');
  const r = run([root, '--json']);
  assert.equal(r.code, 1, r.out);
  const ids = new Set(r.json.fresh.flatMap((v) => v.hits));
  for (const id of ['PRIORITY', 'BATCH', 'BATCH_ZH', 'QUARTER']) {
    assert.ok(ids.has(id), `应命中 ${id}：${JSON.stringify(r.json.fresh)}`);
  }
  assert.ok(r.json.fresh.some((v) => v.path === 'src/p3-salary.ts'));
  assert.ok(r.json.fresh.some((v) => v.path === 'src/p2.5-薪资/'));
});

test('基线 [BURN-DOWN]：存量登记后放行，新违规仍失败，失效条目报 stale', (t) => {
  const root = newProject(t);
  write(root, 'src/p1-legacy.ts');
  const init = run([root, '--init', '--json']);
  assert.equal(init.code, 0, init.out);
  const after = run([root, '--json']);
  assert.equal(after.code, 0, after.out);
  assert.equal(after.json.fresh.length, 0);

  write(root, 'src/p2-new.ts');
  const fresh = run([root, '--json']);
  assert.equal(fresh.code, 1, fresh.out);
  assert.ok(fresh.json.fresh.some((v) => v.path === 'src/p2-new.ts'));

  rmSync(join(root, 'src/p1-legacy.ts'));
  const stale = run([root, '--json']);
  assert.equal(stale.code, 1, stale.out);
  assert.ok(stale.json.stale.includes('src/p1-legacy.ts'));
});

test('根目录不存在 exit 2', () => {
  const r = run([join(tmpdir(), 'guard-naming-missing-' + Date.now())]);
  assert.equal(r.code, 2, r.out);
});
