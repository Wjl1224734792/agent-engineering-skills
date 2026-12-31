/**
 * docs-ready.test.mjs — 文档就绪闭环门的端到端用例（DSH 侧）。
 *
 * 覆盖：
 *   - init / check / approve / status 四条子命令与退出码契约
 *   - 检查矩阵：缺状态、缺阶段目录、缺必填件、占位符、空壳、na 无理由、计划 docsRead
 *   - 收据：评审机读块、评审状态表索引、签发后哈希失效（含 hashExclude 有效）
 *
 * 全部在 os.tmpdir() 下建临时项目，跑真实进程，不 mock。
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';

const SCRIPT = join(import.meta.dirname, '..', 'scripts', 'docs-ready.mjs');
const REVIEW = 'docs/07-治理/评审记录/评审记录-20261116-契约.md';
const STATUS = 'docs/07-治理/评审状态.md';

const REVIEW_BODY = `# 评审记录：契约冻结 ｜ 2026-11-16

## 结论（先行）
可进入开发。

## 一、机械修复项

| # | 位置 | 问题 | 修法 | 状态 |
|---|---|---|---|---|
| 1 | API接口.md:12 | 错误码未列号段 | 补号段表 | 已修 |

<!-- docs-review:begin -->
{"status":"approved","blocking":0,"scope":"feature","kind":"docs","reviewedAt":"2026-11-16T22:40:00+08:00"}
<!-- docs-review:end -->
`;

const API_DOC = `# API 接口契约

## 基础约定

- BaseURL：/api
- 认证：Bearer
- 统一信封：{ code, data, message }

## 错误码号段

| 号段 | 含义 |
|---|---|
| 4001 | 参数校验失败 |
| 4002 | 权限不足 |

## 端点清单

| 方法 | 路径 | 入参 | 出参 | 错误码 | 权限 |
|---|---|---|---|---|---|
| GET | /api/items | q | list | 4001 | read |
| POST | /api/items | body | item | 4002 | write |

说明：权限主体一律从认证凭据解析，不信任请求体。
`;

const DATA_MODEL = `# 数据模型

## ER 总览

- items：主表，含 tenant_id 行级隔离字段
- item_logs：审计表，只追加

## DDL

| 表 | 字段 | 类型 | 约束 |
|---|---|---|---|
| items | id | uuid | pk |
| items | tenant_id | uuid | 非空，行级隔离 |
| items | deleted_at | timestamptz | 软删，进唯一约束 |

## 口径注释

软删与唯一约束组合：unique (tenant_id, code, deleted_at)；审计表只追加不更新。
`;

function project(t) {
  const dir = mkdtempSync(join(tmpdir(), 'docs-ready-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function write(root, rel, text) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, text, 'utf8');
}

function readJson(root, rel) {
  return JSON.parse(readFileSync(join(root, rel), 'utf8'));
}

function patchState(root, mutate) {
  const rel = '.agents/docs-state.json';
  const state = readJson(root, rel);
  mutate(state);
  write(root, rel, `${JSON.stringify(state, null, 2)}\n`);
}

function run(args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
}

/** init（feature 范围只要 03-契约）+ 契约文档 + 评审记录 + 评审状态表。 */
function stageReady(t) {
  const root = project(t);
  const init = run([root, 'init', '--scope', 'feature', '--require', '03-契约', '--write']);
  assert.equal(init.status, 0, init.stderr);
  write(root, 'docs/03-契约/API接口.md', API_DOC);
  write(root, 'docs/03-契约/数据模型.md', DATA_MODEL);
  write(root, STATUS, '# 评审状态\n\n| 阶段 | 最新结论 | 日期 | 评审记录 |\n|---|---|---|---|\n| 契约 | 通过 | 2026-11-16 | 评审记录-20261116-契约.md |\n');
  write(root, REVIEW, REVIEW_BODY);
  return root;
}

test('--help prints usage and exits 0', () => {
  const res = run(['--help']);
  assert.equal(res.status, 0);
  assert.match(res.stdout, /docs-ready\.mjs/);
  assert.match(res.stdout, /init/);
  assert.match(res.stdout, /approve/);
});

test('a missing root exits 2', () => {
  const res = run([join(tmpdir(), 'docs-ready-does-not-exist-xyz'), 'check']);
  assert.equal(res.status, 2);
  assert.match(res.stderr, /根目录不存在/);
});

test('check without a state file reports E-STATE-MISSING and exits 1', (t) => {
  const root = project(t);
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 1);
  const parsed = JSON.parse(res.stdout);
  assert.equal(parsed.ok, false);
  assert.ok(parsed.errors.some((error) => error.id === 'E-STATE-MISSING'), res.stdout);
});

test('init is dry-run by default and idempotent with --write', (t) => {
  const root = project(t);
  const dry = run([root, 'init', '--scope', 'new', '--json']);
  assert.equal(dry.status, 0);
  assert.equal(JSON.parse(dry.stdout).written, false);
  assert.equal(existsSync(join(root, '.agents/docs-state.json')), false, 'dry-run must not write');

  const first = run([root, 'init', '--scope', 'new', '--write', '--json']);
  assert.equal(first.status, 0);
  const parsed = JSON.parse(first.stdout);
  assert.equal(parsed.written, true);
  assert.equal(parsed.required.length, 8, 'scope=new requires all eight phase entries');

  const state = readJson(root, '.agents/docs-state.json');
  const governance = state.phases.find((phase) => phase.id === '07-治理');
  assert.deepEqual(
    governance.exact,
    ['开放项.md', '评审状态.md', 'ADR-索引.md', '变更/README.md'],
    'T3 治理阶段必填新四件',
  );
  assert.ok(state.hashExclude.includes('docs/07-治理/变更/'), 'CR 状态翻转不得让收据失效');
  assert.ok(state.hashExclude.includes('docs/07-治理/开放项.md'), '待拍板台账变动不得让收据失效');
  assert.ok(state.hashExclude.includes('docs/02-架构/运行链路/'), '运行链路册变动不得让收据失效');
  const before = JSON.stringify(state);
  const second = run([root, 'init', '--scope', 'feature', '--write', '--json']);
  assert.equal(second.status, 0);
  assert.equal(JSON.parse(second.stdout).skipped, true);
  assert.equal(JSON.stringify(readJson(root, '.agents/docs-state.json')), before, 'init must never overwrite');
});

test('init rejects an unknown --scope and an unknown --require id', (t) => {
  const root = project(t);
  assert.equal(run([root, 'init', '--scope', 'bogus']).status, 2);
  assert.equal(run([root, 'init', '--scope', 'feature', '--require', '99-不存在']).status, 2);
});

test('feature scope marks the untouched phases na with a reason', (t) => {
  const root = project(t);
  assert.equal(run([root, 'init', '--scope', 'feature', '--require', '03-契约', '--write']).status, 0);
  const state = readJson(root, '.agents/docs-state.json');
  const contract = state.phases.find((phase) => phase.id === '03-契约');
  assert.equal(contract.status, 'required');
  const requirements = state.phases.find((phase) => phase.id === '01-需求');
  assert.equal(requirements.status, 'na');
  assert.ok(requirements.reason.trim() !== '', 'na needs a reviewable reason');
});

test('check reports a missing phase directory', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '03-契约', '--write']);
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 1);
  assert.ok(JSON.parse(res.stdout).errors.some((error) => error.id === 'E-PHASE-DIR'), res.stdout);
});

test('check catches a required doc pattern that matches nothing', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '03-契约', '--write']);
  write(root, 'docs/03-契约/API接口.md', API_DOC);
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 1);
  const parsed = JSON.parse(res.stdout);
  assert.ok(parsed.errors.some((error) => error.id === 'E-DOC-MISSING' && /数据模型/.test(error.message)), res.stdout);
});

test('check catches template placeholders and empty shells', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '03-契约', '--write']);
  write(root, 'docs/03-契约/API接口.md', `${API_DOC}\nTODO(拍板) 这个号段还没定。\n`);
  write(root, 'docs/03-契约/数据模型.md', '# 数据模型\n\n待补\n');
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 1);
  const ids = JSON.parse(res.stdout).errors.map((error) => error.id);
  assert.ok(ids.includes('E-DOC-PLACEHOLDER'), res.stdout);
  assert.ok(ids.includes('E-DOC-THIN'), res.stdout);
});

test('check catches an na phase without a reason', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '03-契约', '--write']);
  patchState(root, (state) => {
    state.phases.find((phase) => phase.id === '01-需求').reason = '   ';
  });
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 1);
  assert.ok(JSON.parse(res.stdout).errors.some((error) => error.id === 'E-NA-REASON'), res.stdout);
});

test('check validates plan docsRead: empty, missing path, and a phase marked na', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '03-契约', '--write']);
  write(root, 'docs/03-契约/API接口.md', API_DOC);
  write(root, 'docs/03-契约/数据模型.md', DATA_MODEL);
  // 01 在 feature 范围里是 na；计划却引用了它，必须冲突。
  write(root, 'docs/01-需求/PRD-演示.md', '# PRD 演示\n\n本文件只用于验证「计划引用 na 阶段」这条判定。\n');
  write(root, 'run/03-plan.json', JSON.stringify({
    tasks: [
      { id: 'T1', role: 'backend-dev', docsRead: [] },
      { id: 'T2', role: 'backend-dev', docsRead: ['docs/03-契约/不存在.md'] },
      { id: 'T3', role: 'backend-dev', docsRead: ['docs/01-需求/PRD-演示.md'] },
    ],
  }));
  const res = run([root, 'check', '--plan', 'run/03-plan.json', '--json']);
  assert.equal(res.status, 1);
  const ids = JSON.parse(res.stdout).errors.map((error) => error.id);
  assert.ok(ids.includes('E-PLAN-DOCSREAD'), res.stdout);
  assert.ok(ids.includes('E-PLAN-NA-CONFLICT'), res.stdout);
});

test('approve requires an existing review record with an approved machine block', (t) => {
  const root = stageReady(t);
  const missing = run([root, 'approve', '--review', 'docs/07-治理/评审记录/无此记录.md', '--json']);
  assert.equal(missing.status, 1);
  assert.match(missing.stdout, /E-REVIEW-MISSING/);

  write(root, REVIEW, '# 评审记录\n\n结论：修复后可。\n');
  const noBlock = run([root, 'approve', '--review', REVIEW, '--json']);
  assert.equal(noBlock.status, 1);
  assert.match(noBlock.stdout, /E-REVIEW-NOT-APPROVED/);

  write(root, REVIEW, REVIEW_BODY.replace('"approved"', '"changes-requested"'));
  const rejected = run([root, 'approve', '--review', REVIEW, '--json']);
  assert.equal(rejected.status, 1);
  assert.match(rejected.stdout, /E-REVIEW-NOT-APPROVED/);
});

test('approve accepts kind=docs and kind=pre, and the status command stays unaffected', (t) => {
  const root = stageReady(t);
  const docs = run([root, 'approve', '--review', REVIEW, '--json']);
  assert.equal(docs.status, 0, docs.stdout || docs.stderr);
  assert.equal(JSON.parse(docs.stdout).ok, true);

  write(root, REVIEW, REVIEW_BODY.replace('"kind":"docs"', '"kind":"pre"'));
  const pre = run([root, 'approve', '--review', REVIEW, '--json']);
  assert.equal(pre.status, 0, pre.stdout || pre.stderr);
  assert.equal(JSON.parse(pre.stdout).ok, true);
  assert.equal(run([root, 'status', '--json']).status, 0);
});

test('approve rejects kind=change, kind=plan and a record without kind', (t) => {
  const root = stageReady(t);
  for (const kind of ['change', 'plan']) {
    write(root, REVIEW, REVIEW_BODY.replace('"kind":"docs"', `"kind":"${kind}"`));
    const res = run([root, 'approve', '--review', REVIEW, '--json']);
    assert.equal(res.status, 1, `kind=${kind} 不得签发：${res.stdout}`);
    assert.match(res.stdout, /E-REVIEW-NOT-APPROVED/);
    assert.match(res.stdout, /kind=docs\|pre/);
  }
  write(root, REVIEW, REVIEW_BODY.replace(',"kind":"docs"', ''));
  const missing = run([root, 'approve', '--review', REVIEW, '--json']);
  assert.equal(missing.status, 1, missing.stdout);
  assert.match(missing.stdout, /E-REVIEW-NOT-APPROVED/);
  assert.match(missing.stdout, /kind=docs\|pre/);
  assert.equal(run([root, 'status', '--json']).status, 1, '未签发时 status 仍应报未就绪');
});

test('approve refuses when the record is not listed in 评审状态.md', (t) => {
  const root = stageReady(t);
  write(root, STATUS, '# 评审状态\n\n| 阶段 | 最新结论 | 日期 | 评审记录 |\n|---|---|---|---|\n');
  const res = run([root, 'approve', '--review', REVIEW, '--json']);
  assert.equal(res.status, 1);
  assert.match(res.stdout, /E-REVIEW-UNINDEXED/);
});

test('approve issues a receipt, status reports READY, and a doc edit turns it stale', (t) => {
  const root = stageReady(t);
  const ok = run([root, 'approve', '--review', REVIEW, '--json']);
  assert.equal(ok.status, 0, ok.stderr);
  const issued = JSON.parse(ok.stdout);
  assert.equal(issued.ok, true);
  assert.match(issued.docsHash, /^sha256:[0-9a-f]{64}$/);

  const state = readJson(root, '.agents/docs-state.json');
  assert.equal(state.ok, true);
  assert.equal(state.review.status, 'approved');
  assert.equal(state.docsHash, issued.docsHash);

  assert.equal(run([root, 'status', '--json']).status, 0);

  write(root, 'docs/03-契约/API接口.md', `${API_DOC}\n新增一条口径变更。\n`);
  const stale = run([root, 'check', '--json']);
  assert.equal(stale.status, 1);
  assert.ok(JSON.parse(stale.stdout).errors.some((error) => error.id === 'E-STATE-STALE'), stale.stdout);
  assert.equal(run([root, 'status', '--json']).status, 1, 'status must fail while stale');
});

test('docs/历史/ archive edits do not invalidate the receipt', (t) => {
  const root = stageReady(t);
  write(root, 'docs/历史/README.md', '# 历史文档归档（只读追溯）\n\n旧体系文档，不作现行依据。\n');
  write(root, 'docs/历史/旧接口.md', '# 旧接口\n\n旧口径。\n');
  assert.equal(run([root, 'approve', '--review', REVIEW]).status, 0);
  write(root, 'docs/历史/旧接口.md', '# 旧接口\n\n改了一行历史归档。\n');
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 0, `改历史归档不应让收据失效：${res.stdout}`);
  assert.equal(JSON.parse(res.stdout).ok, true);
});

test('CR status flips and open-item edits do not invalidate the receipt; spec edits do', (t) => {
  const root = stageReady(t);
  assert.equal(run([root, 'approve', '--review', REVIEW]).status, 0);
  write(root, 'docs/07-治理/变更/CR-20261116-impl-fix.md', `---
title: 修复导入幂等
type: bug
affects: impl
status: doing
priority: P1
size: M
updated: 2026-11-16
---

## 问题与影响

重复导入。

## 验证证据

\`node --test\` 全绿。
`);
  write(root, 'docs/07-治理/开放项.md', '# 开放项\n\n| 编号 | 问题 | 状态 |\n|---|---|---|\n| OP-01 | 审批人口径 | 待拍板 |\n');
  write(root, STATUS, `${readFileSync(join(root, STATUS), 'utf8')}| 契约 | 通过（复核） | 2026-11-16 | 评审记录-20261116-契约.md |\n`);
  const tolerated = run([root, 'check', '--json']);
  assert.equal(tolerated.status, 0, `变更台账/开放项/评审状态变动不应失效：${tolerated.stdout}`);
  assert.equal(run([root, 'status', '--json']).status, 0);

  write(root, 'docs/03-契约/API接口.md', `${API_DOC}\n新增一条口径变更。\n`);
  const stale = run([root, 'check', '--json']);
  assert.equal(stale.status, 1, '改口径文档必须失效');
  assert.ok(JSON.parse(stale.stdout).errors.some((error) => error.id === 'E-STATE-STALE'), stale.stdout);
});

test('runtime flow docs under 02-架构/运行链路/ do not invalidate the receipt', (t) => {
  const root = stageReady(t);
  assert.equal(run([root, 'approve', '--review', REVIEW]).status, 0);

  write(root, 'docs/02-架构/运行链路/下单.md', '# 运行链路：下单\n\n> 触发：提交订单。\n\n1. 校验 → 2. 锁库存 → 3. 落单。\n');
  const added = run([root, 'check', '--json']);
  assert.equal(added.status, 0, `新增运行链路不应失效：${added.stdout}`);

  write(root, 'docs/02-架构/运行链路/下单.md', '# 运行链路：下单\n\n> 触发：提交订单。\n\n1. 校验 → 2. 锁库存 → 3. 落单 → 4. 支付回调。\n');
  const updated = run([root, 'check', '--json']);
  assert.equal(updated.status, 0, `更新运行链路不应失效：${updated.stdout}`);

  write(root, 'docs/03-契约/API接口.md', `${API_DOC}\n新增一条口径变更。\n`);
  const stale = run([root, 'check', '--json']);
  assert.equal(stale.status, 1, '改口径文档仍必须失效');
  assert.ok(JSON.parse(stale.stdout).errors.some((error) => error.id === 'E-STATE-STALE'), stale.stdout);
});

test('a legacy state that still requires the old two governance docs stays green', (t) => {
  const root = stageReady(t);
  patchState(root, (state) => {
    const phase = state.phases.find((item) => item.id === '07-治理');
    phase.status = 'required';
    phase.exact = ['执行步骤.md', '开发顺序.md', 'ADR-索引.md'];
  });
  write(root, 'docs/07-治理/执行步骤.md', '# 执行步骤\n\n> 已弃用：内容迁至 变更/。\n');
  write(root, 'docs/07-治理/开发顺序.md', '# 开发顺序\n\n> 已弃用：依赖写 CR 的 depends。\n');
  write(root, 'docs/07-治理/ADR-索引.md', '# ADR 索引\n\n> 暂无决策。\n');
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 0, `旧状态文件 + 旧件在库应保持绿灯：${res.stdout}`);
});

test('a legacy state without the new hash excludes still tolerates CR and open-item edits', (t) => {
  const root = stageReady(t);
  patchState(root, (state) => {
    state.hashExclude = ['docs/07-治理/执行步骤.md', 'docs/07-治理/评审状态.md', 'docs/07-治理/评审记录/'];
  });
  assert.equal(run([root, 'approve', '--review', REVIEW]).status, 0);
  write(root, 'docs/07-治理/变更/CR-20261116-impl-fix.md', `---
title: 演示变更
type: bug
affects: impl
status: doing
updated: 2026-11-16
---

## 问题与影响

无。
`);
  write(root, 'docs/07-治理/开放项.md', '# 开放项\n\n| 编号 | 问题 | 状态 |\n|---|---|---|\n| OP-01 | 待拍板 | 待定 |\n');
  write(root, STATUS, `${readFileSync(join(root, STATUS), 'utf8')}| 契约 | 通过（复核） | 2026-11-16 | 评审记录-20261116-契约.md |\n`);
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 0, `旧 hashExclude 必须 union 默认项：${res.stdout}`);
});

test('FR↔FP traceability is a warning by default and an error under --strict', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '01-需求', '--write']);
  write(root, 'docs/01-需求/PRD-导出.md', `# PRD 导出

## 背景与痛点

运营每周手工整理导出数据，平均耗时 3 小时，且口径不一致导致对账差异；目标是让业务方自助导出，把口径收敛到服务端一处。

## 角色与权限

| 角色 | 可导出范围 | 备注 |
|---|---|---|
| 运营 | 本租户全量 | 需审批后放开大文件 |
| 财务 | 本租户对账子集 | 只读 |
| 管理员 | 本租户全量 | 可配置上限 |

## 功能需求

- FR-1 按筛选条件导出 CSV，单次上限 10 万行
- FR-2 按筛选条件导出 XLSX，单次上限 5 万行

## 验收标准

- AC1 导出接口返回 200 且文件可被 Excel 打开
- AC2 超出上限返回错误码 4101，且不产生部分文件

## 范围与非目标

本期做筛选导出与上限校验；本期不做定时导出、不做邮件推送、不做跨租户导出。

## 成功指标

- 运营手工整理耗时从 3 小时降到 10 分钟以内
- 对账差异工单数量下降 50%
`);
  write(root, 'docs/01-需求/FRD-导出.md', `# FRD 导出

## 追溯总表

| FR | FP | 说明 |
|---|---|---|
| FR-1 | FP-1.1 | CSV 导出过滤与分页 |

## 逐功能点

### FP-1.1 CSV 导出

- 输入：筛选条件（时间区间、状态）、目标行数上限
- 校验：上限 100000，超出返回错误码 4101，不落半成品文件
- 处理规则：先校验再取数，取数走流式，避免一次性载入内存
- 输出：CSV 文件流，字段顺序固定，表头使用中文列名
- 权限与数据范围：按认证凭据解析租户与角色，行级过滤，不信任请求体
- 异常与错误码：4101 超上限；4102 筛选条件非法；4103 无导出权限

### FP-2.1 XLSX 导出

- 输入：同 FP-1.1
- 校验：上限 50000
- 输出：XLSX 文件，首行冻结，数值列保持数字类型
- 异常与错误码：复用 4101–4103

## 跨功能约束

导出任务必须可审计：记录操作人、筛选条件、行数、结果状态。
`);
  const loose = run([root, 'check', '--json']);
  assert.equal(loose.status, 0, loose.stdout);
  assert.ok(JSON.parse(loose.stdout).warnings.some((warning) => warning.id === 'W-TRACE-FR'), loose.stdout);

  const strict = run([root, 'check', '--strict', '--json']);
  assert.equal(strict.status, 1);
  assert.ok(JSON.parse(strict.stdout).errors.some((error) => error.id === 'E-TRACE-FR'), strict.stdout);
});

test('a stale receipt can be re-issued after a legitimate document edit', (t) => {
  const root = stageReady(t);
  assert.equal(run([root, 'approve', '--review', REVIEW]).status, 0);

  write(root, 'docs/03-契约/API接口.md', `${API_DOC}\n新增一条口径变更。\n`);
  assert.equal(run([root, 'check']).status, 1, 'check must report the stale receipt');
  assert.equal(run([root, 'status']).status, 1);

  // approve replaces the receipt; staleness of the old one must not deadlock it.
  const reissue = run([root, 'approve', '--review', REVIEW, '--json']);
  assert.equal(reissue.status, 0, reissue.stdout);
  assert.equal(run([root, 'status', '--json']).status, 0);
});

test('prd/ 与 frd/ 子目录被递归识别，history / archive / _draft 被跳过', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '01-需求', '--write']);
  write(root, 'docs/01-需求/ROADMAP.md', `# 路线图

## 阶段总览

| 阶段 | 目标 | 范围 | 状态 | PRD | FRD | 退出标准 |
|---|---|---|---|---|---|---|
| P1 导出 | 自助导出 | 筛选导出 | active | prd/PRD-P1-导出.md | frd/FRD-P1-导出.md | 导出功能通过验收 |

阶段目标、范围与退出标准以本文件为准；任务拆解与进度不写进路线图。
`);
  write(root, 'docs/01-需求/prd/PRD-P1-导出.md', `# PRD-P1-导出

## 背景与痛点

运营每周手工整理导出数据，平均耗时三小时且口径不一致，导致对账差异重复出现；本期希望业务方能够自助完成筛选导出，把口径收敛到服务端一处。

## 功能需求

- FR-1 按筛选条件导出 CSV，单次上限十万行，超出上限时拒绝请求且不产生部分文件
- FR-2 导出任务记录操作人、筛选条件、行数与结果状态，便于后续审计与复核

## 验收标准

- AC1 导出接口返回成功并生成可打开的文件
- AC2 超过上限返回明确错误码且不产生半成品文件
`);
  write(root, 'docs/01-需求/frd/FRD-P1-导出.md', `# FRD-P1-导出

## 追溯总表

| FR | FP | 说明 |
|---|---|---|
| FR-1 | FP-1.1 | CSV 筛选导出与分页 |
| FR-2 | FP-2.1 | 导出审计记录 |

## 逐功能点

### FP-1.1 CSV 筛选导出

- 输入：时间区间、状态、目标行数上限
- 校验：上限十万行，超出返回错误码，不落半成品文件
- 处理规则：先校验再取数，取数走流式处理，避免一次性载入内存
- 输出：CSV 文件流，字段顺序固定，表头使用中文列名

### FP-2.1 导出审计记录

- 输入：操作人、筛选条件、导出行数、结果状态
- 处理规则：导出完成后追加一条审计记录，失败也记录失败原因
`);
  // 历史快照 / 归档 / 草稿不应被当作现版需求文档检查（含占位符也不报错）
  write(root, 'docs/01-需求/history/PRD-old.md', '# 旧版\n\n{{PLACEHOLDER}}\n');
  write(root, 'docs/01-需求/archive/PRD-archive.md', '# 归档\n\nTBD\n');
  write(root, 'docs/01-需求/历史/PRD-legacy.md', '# 历史归档\n\n{{PLACEHOLDER}}\n');
  write(root, 'docs/01-需求/prd/_draft/PRD-draft.md', '# 草稿\n\n{{TBD}}\n');
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 0, res.stdout);
  const parsed = JSON.parse(res.stdout);
  assert.ok(!parsed.errors.some((e) => /PLACEHOLDER|THIN|MISSING/.test(e.id)), res.stdout);
  assert.ok(!parsed.warnings.some((w) => w.id === 'W-ROADMAP-MISSING'), res.stdout);
});

test('多个 PRD 缺路线图给 W-ROADMAP-MISSING warning，补 ROADMAP 后消失', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '01-需求', '--write']);
  const prd = (fr, title) => `# ${title}

## 背景与痛点

现有流程需要人工重复整理数据，每周耗费大量时间并且口径不统一，导致业务复核困难；本期希望通过系统化能力把流程固化下来，减少人工操作与对账差异。运营团队每周需要处理多个批次的导入导出任务，每次都要手工核对字段顺序、数量上限与权限范围，出错后很难定位原因，也没有统一的审计记录可以复核。

## 功能需求

- ${fr} ${title} 的核心行为必须可被测试验证，边界条件明确写出错误码与可观察结果；超过上限、格式非法、权限不足等异常路径都要有明确响应，不得产生部分成功的数据残留。
- ${fr} 的操作过程需要记录操作人、时间、输入摘要与结果状态，便于后续审计与问题追查。

## 验收标准

- AC1 正常输入返回预期结果，异常输入被明确拒绝，操作可追溯、可复核
- AC2 超过上限或权限不足时不产生副作用，并返回可操作的错误信息
`;
  write(root, 'docs/01-需求/prd/PRD-P1-导出.md', prd('FR-1', '导出'));
  write(root, 'docs/01-需求/prd/PRD-P2-导入.md', prd('FR-2', '导入'));
  write(root, 'docs/01-需求/frd/FRD-P1-P2.md', `# FRD 导出与导入

## 追溯总表

| FR | FP | 说明 |
|---|---|---|
| FR-1 | FP-1.1 | 导出 |
| FR-2 | FP-2.1 | 导入 |

## 逐功能点

### FP-1.1 导出

输入筛选条件并输出文件，校验失败返回错误码，处理规则与权限范围明确，输出可审计。导出前先校验行数上限与筛选条件，再按固定字段顺序流式输出，避免一次性载入全部数据造成内存压力；操作人、筛选条件、行数与结果状态写入审计记录。

### FP-2.1 导入

输入文件并校验格式，失败时回滚，成功时写入并记录操作日志，权限与数据范围明确。导入按批次逐行校验，任意一行失败时整批回滚并返回错误行号与原因，成功时写入数据并追加操作日志，确保重复提交不会产生重复记录。
`);
  const before = run([root, 'check', '--json']);
  assert.equal(before.status, 0, before.stdout);
  assert.ok(JSON.parse(before.stdout).warnings.some((w) => w.id === 'W-ROADMAP-MISSING'), before.stdout);

  write(root, 'docs/01-需求/ROADMAP.md', `# 路线图

## 阶段总览

| 阶段 | 目标 | 范围 | 状态 | PRD | FRD | 退出标准 |
|---|---|---|---|---|---|---|
| P1 导出 | 自助导出 | 筛选导出 | done | prd/PRD-P1-导出.md | frd/FRD-P1-P2.md | 导出可用 |
| P2 导入 | 批量导入 | 文件导入 | planned | prd/PRD-P2-导入.md | frd/FRD-P1-P2.md | 导入可用 |
`);
  const after = run([root, 'check', '--json']);
  assert.equal(after.status, 0, after.stdout);
  assert.ok(!JSON.parse(after.stdout).warnings.some((w) => w.id === 'W-ROADMAP-MISSING'), after.stdout);
});

test('非 01-需求 阶段不递归：运行链路占位不阻断，嵌套文件不能顶替必填件', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '02-架构', '--write']);
  const arch = `# 架构总纲

分层为接入层、领域层、数据层三层，依赖方向自上而下，禁止反向依赖与循环依赖；外部系统通过适配器接入，领域层不依赖具体框架与数据库实现，所有跨层调用都通过明确接口完成，便于替换与测试。认证与权限收口在接入层完成，数据访问统一经过仓储层，错误码与日志字段遵循全局契约，部署形态保持可水平扩展，关键路径具备可观测性与回滚方案。跨模块协作只通过公开接口和领域事件进行，模块内部实现可以独立重构；数据模型以 schema 为唯一事实来源，迁移脚本按顺序管理，禁止手改已应用迁移；所有外部依赖集中封装在适配器层，便于测试替换与故障隔离。
`;
  const eng = `# 工程化

项目采用统一的构建与检查命令：安装、启动、测试、静态检查与类型检查均可本地执行；目录结构按模块划分，配置通过环境变量注入，不在代码里硬编码密钥；关键路径有可观测日志与错误码约定。开发默认配置面向本地可运行，生产标准配置面向可扩展与可运维；依赖升级与安全审计按周期执行，生成物不手改，锁文件由包管理器维护，变更通过同一批文档与测试同步落档。测试分层覆盖单元、集成与关键路径端到端场景，新增行为先写失败测试再实现；提交前执行统一门禁并粘贴真实输出，失败不得跳过或弱化断言，环境问题与代码缺陷分开记录，确保持续可维护。
`;
  write(root, 'docs/02-架构/架构总纲.md', arch);
  write(root, 'docs/02-架构/工程化.md', eng);
  // 运行链路是派生命中子目录：即使含占位符也不该被 docs-ready 当成现版必填文档扫描
  write(root, 'docs/02-架构/运行链路/订单链路.md', '# 运行链路\n\n待补\n');
  const ok = run([root, 'check', '--json']);
  assert.equal(ok.status, 0, ok.stdout);
  assert.ok(!JSON.parse(ok.stdout).errors.some((e) => e.id === 'E-DOC-PLACEHOLDER'), ok.stdout);

  // 删掉顶层架构总纲，用嵌套的「架构-链路补充.md」不能顶替 *架构*.md 必填件
  rmSync(join(root, 'docs/02-架构/架构总纲.md'));
  write(root, 'docs/02-架构/运行链路/架构-链路补充.md', arch);
  const bad = run([root, 'check', '--json']);
  assert.equal(bad.status, 1, bad.stdout);
  assert.ok(JSON.parse(bad.stdout).errors.some((e) => e.id === 'E-DOC-MISSING'), bad.stdout);
});

test('跨 PRD/FRD 重复 FR/FP 编号给 W-TRACE-DUP，strict 升 E-TRACE-DUP', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '01-需求', '--write']);
  write(root, 'docs/01-需求/ROADMAP.md', '# 路线图\n\n| 阶段 | 目标 | 状态 |\n|---|---|---|\n| P1 | 导出 | active |\n| P2 | 导入 | planned |\n');
  const long = (title, id) => `# ${title}

## 背景与痛点

现有流程需要人工重复整理数据，每周耗费大量时间且口径不统一，导致业务复核困难；本期希望通过系统化能力把流程固化下来，并补齐异常路径与审计记录，便于后续核对。运营团队每周需要处理多个批次的导入导出任务，每次都要手工核对字段顺序、数量上限与权限范围，出错后很难定位原因，也没有统一的审计记录可以复核。

## 功能需求

- ${id} 核心行为可被测试验证，边界条件明确写出错误码与可观察结果，超过上限或权限不足时不得产生部分成功的数据残留；重复提交、并发修改与失败回滚都要保持幂等并可追溯。

## 验收标准

- AC1 正常输入返回预期结果，异常输入被明确拒绝，操作可追溯、可复核。
- AC2 超过上限或权限不足时不产生副作用，并返回可操作的错误信息。
`;
  write(root, 'docs/01-需求/prd/PRD-P1-导出.md', long('PRD-P1-导出', 'FR-1'));
  write(root, 'docs/01-需求/prd/PRD-P2-导入.md', long('PRD-P2-导入', 'FR-1'));
  const frd = (title) => `# ${title}

## 追溯总表

| FR | FP | 说明 |
|---|---|---|
| FR-1 | FP-1.1 | 核心流程 |

## 逐功能点

### FP-1.1 核心流程

输入必要参数并校验边界，失败返回错误码，成功写入结果并记录审计日志；权限与数据范围按认证凭据解析，重复提交保持幂等，输出可复核。导出前先校验行数上限与筛选条件，再按固定字段顺序流式输出，避免一次性载入全部数据造成内存压力；操作人、筛选条件、行数与结果状态写入审计记录。
`;
  write(root, 'docs/01-需求/frd/FRD-P1-导出.md', frd('FRD-P1-导出'));
  write(root, 'docs/01-需求/frd/FRD-P2-导入.md', frd('FRD-P2-导入'));

  const loose = run([root, 'check', '--json']);
  assert.equal(loose.status, 0, loose.stdout);
  const looseIds = JSON.parse(loose.stdout).warnings.map((w) => w.id);
  assert.ok(looseIds.includes('W-TRACE-DUP'), loose.stdout);
  assert.ok(JSON.parse(loose.stdout).warnings.some((w) => /FR-1/.test(w.message)), loose.stdout);

  const strict = run([root, 'check', '--strict', '--json']);
  assert.equal(strict.status, 1, strict.stdout);
  assert.ok(JSON.parse(strict.stdout).errors.some((e) => e.id === 'E-TRACE-DUP'), strict.stdout);
});

test('跨期引用（非定义位）不触发 W-TRACE-DUP', (t) => {
  const root = project(t);
  run([root, 'init', '--scope', 'feature', '--require', '01-需求', '--write']);
  write(root, 'docs/01-需求/ROADMAP.md', '# 路线图\n\n| 阶段 | 目标 | 状态 |\n|---|---|---|\n| P1 | 导出 | done |\n| P2 | 导入 | active |\n');
  write(root, 'docs/01-需求/prd/PRD-P1-导出.md', `# PRD-P1-导出

## 背景与痛点

运营团队每周需要人工整理导出数据，平均耗时数小时且口径不统一，导致对账差异反复出现；本期需要把筛选导出能力固化到服务端，统一字段顺序、数量上限与权限校验，并留下可复核的审计记录，减少人工操作与跨团队沟通成本。

## 功能需求

- FR-1 按筛选条件导出数据，返回可打开的文件并记录审计日志；超过上限时拒绝且不产生部分文件，错误码与提示语明确，权限范围按认证凭据解析，重复提交保持幂等，操作可追溯。
`);
  write(root, 'docs/01-需求/prd/PRD-P2-导入.md', `# PRD-P2-导入

## 背景与痛点

业务方需要批量导入既有数据，手工录入容易出错且难以回溯；本期需要提供可校验、可回滚、可审计的导入能力，任何一行失败时整批回滚并返回明确行号，成功时写入数据并记录操作日志，重复提交不能产生重复记录。

## 功能需求

- FR-2 导入文件并校验格式，失败时整批回滚并返回错误行号；成功时写入数据并记录操作日志，权限与数据范围明确，重复提交保持幂等。

## 跨期依赖

复用 P1 已交付的 FR-1 导出能力与数据契约，不重复定义；本文件只定义 P2 的导入行为。
`);
  write(root, 'docs/01-需求/frd/FRD-P1-导出.md', `# FRD-P1-导出

## 追溯总表

| FR | FP | 说明 |
|---|---|---|
| FR-1 | FP-1.1 | 导出 |

## 逐功能点

### FP-1.1 导出

输入筛选条件并输出文件，校验失败返回错误码，处理规则与权限范围明确，输出可审计。导出前先校验行数上限与筛选条件，再按固定字段顺序流式输出，避免一次性载入全部数据造成内存压力；操作人、筛选条件、行数与结果状态写入审计记录，权限与数据范围按认证凭据解析，重复提交保持幂等。
`);
  write(root, 'docs/01-需求/frd/FRD-P2-导入.md', `# FRD-P2-导入

## 追溯总表

| FR | FP | 说明 |
|---|---|---|
| FR-2 | FP-2.1 | 导入 |

## 逐功能点

### FP-2.1 导入

输入文件并校验格式，失败时回滚，成功时写入并记录操作日志，权限与数据范围明确。导入按批次逐行校验，任意一行失败时整批回滚并返回错误行号与原因；成功时写入数据并追加操作日志，重复提交不会产生重复记录，权限不足时在写入前拒绝并返回可操作提示。

## 跨期依赖

导入流程复用 P1 的 FP-1.1 导出格式约定，仅引用不复用编号定义。
`);
  const res = run([root, 'check', '--json']);
  assert.equal(res.status, 0, res.stdout);
  assert.ok(!JSON.parse(res.stdout).warnings.some((w) => w.id === 'W-TRACE-DUP'), res.stdout);
});

test('docTier=3 未启用 traceability.enabled 时给 W-TRACE-OFF advisory，--strict 不升级', (t) => {
  const root = stageReady(t);
  write(root, '.agents/docs.config.json', `${JSON.stringify({ docTier: 3 }, null, 2)}\n`);

  const human = run([root, 'check']);
  assert.equal(human.status, 0, human.stdout + human.stderr);
  assert.match(human.stdout, /W-TRACE-OFF/);

  const loose = run([root, 'check', '--json']);
  assert.equal(loose.status, 0, loose.stdout);
  assert.ok(JSON.parse(loose.stdout).warnings.some((w) => w.id === 'W-TRACE-OFF'), loose.stdout);

  write(root, '.agents/docs.config.json', `${JSON.stringify({ docTier: 3, traceability: { enabled: false } }, null, 2)}\n`);
  const explicitOff = run([root, 'check', '--json']);
  assert.equal(explicitOff.status, 0, explicitOff.stdout);
  assert.ok(JSON.parse(explicitOff.stdout).warnings.some((w) => w.id === 'W-TRACE-OFF'), explicitOff.stdout);

  const strict = run([root, 'check', '--strict', '--json']);
  assert.equal(strict.status, 0, strict.stdout);
  const parsed = JSON.parse(strict.stdout);
  assert.ok(parsed.warnings.some((w) => w.id === 'W-TRACE-OFF'), strict.stdout);
  assert.ok(!parsed.errors.some((e) => /TRACE-OFF/.test(e.id)), strict.stdout);
});

test('traceability.enabled=true 或非 docTier=3 时不给 W-TRACE-OFF', (t) => {
  const enabled = stageReady(t);
  write(enabled, '.agents/docs.config.json', `${JSON.stringify({ docTier: 3, traceability: { enabled: true } }, null, 2)}\n`);
  const on = run([enabled, 'check', '--json']);
  assert.equal(on.status, 0, on.stdout);
  assert.ok(!JSON.parse(on.stdout).warnings.some((w) => /W-TRACE-OFF/.test(w.id)), on.stdout);

  const lowerTier = stageReady(t);
  write(lowerTier, '.agents/docs.config.json', `${JSON.stringify({ docTier: 2 }, null, 2)}\n`);
  const off = run([lowerTier, 'check', '--json']);
  assert.equal(off.status, 0, off.stdout);
  assert.ok(!JSON.parse(off.stdout).warnings.some((w) => /W-TRACE-OFF/.test(w.id)), off.stdout);
});

test('无 .agents/docs.config.json 时不给 W-TRACE-OFF，--strict 同样不提示', (t) => {
  const root = stageReady(t);
  assert.equal(existsSync(join(root, '.agents/docs.config.json')), false);
  assert.equal(existsSync(join(root, '.agents/docs-state.json')), true);
  assert.equal(readJson(root, '.agents/docs-state.json').scope, 'feature');

  const human = run([root, 'check']);
  assert.equal(human.status, 0, human.stdout + human.stderr);
  assert.doesNotMatch(human.stdout + human.stderr, /W-TRACE-OFF/);

  const json = run([root, 'check', '--json']);
  assert.equal(json.status, 0, json.stdout);
  assert.ok(!JSON.parse(json.stdout).warnings.some((w) => /W-TRACE-OFF/.test(w.id)), json.stdout);

  const strict = run([root, 'check', '--strict', '--json']);
  assert.equal(strict.status, 0, strict.stdout);
  assert.ok(!JSON.parse(strict.stdout).warnings.some((w) => /W-TRACE-OFF/.test(w.id)), strict.stdout);
});

test('an unknown subcommand exits 2', (t) => {
  const root = project(t);
  const res = run([root, 'bogus']);
  assert.equal(res.status, 2);
  assert.match(res.stderr, /未知子命令/);
});
