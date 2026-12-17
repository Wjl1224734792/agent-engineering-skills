# agent-engineering-skills 功能需求文档 FRD-P2-路线图与分期文档支持 v1.0

> 头部字段表：文档性质（功能需求 SSOT）｜ 版本 v1.0 ｜ 阶段 P2 ｜ 上游 [`../prd/PRD-路线图与分期文档支持.md`](../prd/PRD-路线图与分期文档支持.md) v1.0 §4 功能需求 ｜ 下游 技能正文 / `scripts/lib/docs-state.mjs` / 模板与测试 ｜ 约束（只写系统行为规格；编号跨阶段全局唯一）
> 分期约定：FR/FP 编号跨阶段全局唯一、不重置；`批次` 与 `../ROADMAP.md` 阶段一致；本文件只写本阶段行为。

## 1. FR → FP 追溯总表

| PRD FR | FRD FP | 功能点名称 | 批次 |
|---|---|---|---|
| FR-1 | FP-1.1 | ROADMAP 模板结构与字段 | P2 |
| FR-2 | FP-2.1 | PRD/FRD 分期目录与模板字段 | P2 |
| FR-3 | FP-3.1 | docs-state 递归扫描与跳过目录 | P2 |
| FR-3 | FP-3.2 | traceability 递归合并与路线图 warning | P2 |
| FR-4 | FP-4.1 | 模板/规范/README/AGENTS 同步 | P2 |
| FR-5 | FP-5.1 | 本仓库根级分期文档与索引 | P2 |

反向核对：FR 无 FP = 0；FP 无 FR = 0；例外逐条挂开放项 = 0。

## 2. 功能清单

| FP | 名称 | 所属模块 | 主要角色 | 入口 | 批次 |
|---|---|---|---|---|---|
| FP-1.1 | ROADMAP 模板结构与字段 | `project-lifecycle/references/doc-pipeline` | 维护者 / 团队成员 | `templates/ROADMAP.md` | P2 |
| FP-2.1 | PRD/FRD 分期目录与模板字段 | 同上 | 维护者 / 团队成员 | `templates/PRD.md`、`templates/FRD.md` | P2 |
| FP-3.1 | docs-state 递归扫描与跳过目录 | `scripts/lib/docs-state.mjs` | 维护者 / 门禁 | `docs-ready check` | P2 |
| FP-3.2 | traceability 递归合并与路线图 warning | 同上 | 维护者 / 评审 | `docs-ready check --json` | P2 |
| FP-4.1 | 模板/规范/README/AGENTS 同步 | 文档与技能 | 维护者 | `SKILL.md`、`README.md` 等 | P2 |
| FP-5.1 | 本仓库根级分期文档与索引 | 本仓库 | 维护者 | 根 `ROADMAP.md`、`prd/`、`frd/`、`AGENTS.md` | P2 |

## 3. 全局通用规格

- 文档语言：中文（与仓库文档一致）；代码/路径/命令使用反引号。
- 路径分隔符在脚本输出与文档中统一 `/`；Windows 下内部解析兼容 `\`。
- 错误/警告 id 大写 short code；退出码：0 通过/跳过，1 有 error，2 用法/目录错误。
- 模板占位符沿用 `{{...}}` / `TODO(拍板)` / `待补` 等既有检测口径；真正的路线图/PRD/FRD 内容不使用占位符。

## 4. 功能点详设

### FP-1.1 ROADMAP 模板结构与字段

- 目标与前置：为分期项目提供阶段路线图骨架，位于 `skills/project-lifecycle/references/doc-pipeline/templates/ROADMAP.md`。
- 触发与入口：维护者在 `docs/01-需求/ROADMAP.md` 复制模板填写。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 阶段 id | 文本 | 是 | `P1`… 或 `Now/Next/Later` | 与 PRD/FRD 文件名阶段一致 |
  | 目标 Outcome | 文本 | 是 | — | 结果导向，不是任务列表 |
  | 范围 In/Out | 文本 | 是 | — | 明确不做什么 |
  | 状态 | 枚举 | 是 | `planned/active/done/paused/dropped` | 非法值在评审打回 |
  | PRD / FRD | 路径 | 是 | 相对 `01-需求/` | 文件真实存在 |
  | 退出标准 | 文本 | 是 | — | 可观察/可验证 |
  | 依赖 | 文本 | 否 | 阶段/外部依赖 | 引用阶段存在 |
- 处理规则：阶段总览表一行一阶段；阶段说明只写目标/范围/里程碑交付物/退出标准/风险/PRD·FRD 指针；不写任务清单与无依据日期；阶段边界变化走 CR（`affects: spec`）。
- 状态与流转：`planned → active → done | paused | dropped`；`done` 必须有退出标准证据；`paused/dropped` 必须写原因与重开条件。
- 输出与副作用：模板文件新增，模板库 23 件；相关 README/索引/计数同步。
- 权限与数据范围：文档维护由仓库维护者负责；目标项目由项目负责人维护。
- 异常与错误码：缺阶段 PRD/FRD 指针或退出标准时在评审中作为 finding（不新增机检 error）；路线图写成任务清单按反模式处理。
- 并发 / 幂等：路线图是活文档，同一时刻只允许一个 owner 更新版本；阶段内需求变化不改路线图结构。
- AC 与验证：AC-001 [gate]；模板存在与计数由测试/检查核对；评审核对字段完整性。

### FP-2.1 PRD/FRD 分期目录与模板字段

- 目标与前置：让多阶段 PRD/FRD 不再平铺冲突，同时兼容存量项目。
- 触发与入口：`docs/01-需求/prd/PRD-<阶段>-<主题>.md` 与 `docs/01-需求/frd/FRD-<阶段>-<主题>.md`；本仓库根级 `prd/`、`frd/`。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 阶段 | 文本 | 否 | `<P1>` 或单期可省略 | 分期项目建议填写 |
  | 路线图 / 上游 PRD 指针 | 路径 | 否 | 相对路径 | 存在且阶段一致 |
  | FR/FP 编号 | 编号 | 是 | `FR-<数字>` / `FP-<数字>` | 跨阶段全局唯一、不复用 |
  | AC 编号与验证方式 | 编号 + 枚举 | 是 | `AC-###` + `auto/gate/manual` | 与 `executable-contracts.md` 一致 |
- 处理规则：PRD 头部增加阶段与路线图指针；FRD 头部增加阶段与上游 PRD 指针；模板行保留旧平铺路径说明为兼容，不作为唯一推荐；FRD 追溯表批次与 ROADMAP 阶段一致。
- 状态与流转：PRD/FRD 版本随口径变更 bump；阶段完成不改文档编号。
- 输出与副作用：PRD/FRD 模板更新、落位速查与规范路径更新。
- 权限与数据范围：按项目角色权限，沿用既有 PRD/FRD 规则。
- 异常与错误码：平铺旧文件继续通过；若同阶段 PRD/FRD 缺失对应文件由 `docs-ready` 既有 `E-DOC-MISSING` 处理。
- 并发 / 幂等：同一基线文档版本 bump 串行；后到分支 rebase 重算增量。
- AC 与验证：AC-002 [gate]；`templates/README.md` 与 `doc-pipeline/README.md` 路径更新由评审/断链测试核对。

### FP-3.1 docs-state 递归扫描与跳过目录

- 目标与前置：`docs-ready` 在 `docs/01-需求/` 子目录存在时仍能正确检查阶段产物。
- 触发与入口：`scripts/lib/docs-state.mjs` 的 `checkPhase`；`docs-ready check/init/approve`。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 阶段目录 | 路径 | 是 | `docs/01-需求` | 存在且为目录 |
  | 递归文件列表 | 字符串数组 | 是 | 相对路径 | 仅 `.md`，跳过隐藏文件 |
  | 跳过目录 | 集合 | 是 | `history/archive/_draft/变更/评审记录/adr/templates/assets` | 不扫描 |
  | groups 匹配 | glob | 是 | `PRD*.md` / `FRD*.md` | 同时匹配相对路径与 basename |
- 处理规则：`listPhaseFiles` 递归收集；`matchAny` 同时匹配相对路径与 basename；`E-PHASE-EMPTY`、占位符、空壳、必填件检查使用相对路径；旧 state 快照不变仍可工作。
- 状态与流转：无状态；每次 check 计算。
- 输出与副作用：错误/警告的 `file` 字段包含相对子目录路径（如 `docs/01-需求/prd/PRD-P1.md`）。
- 权限与数据范围：只读。
- 异常与错误码：目录不存在 `E-PHASE-DIR`；空目录 `E-PHASE-EMPTY`；占位 `E-DOC-PLACEHOLDER`；空壳 `E-DOC-THIN`；缺失必填件 `E-DOC-MISSING`。
- 并发 / 幂等：只读幂等。
- AC 与验证：AC-003 [auto]（`tests/docs-ready.test.mjs` 子目录用例）。

### FP-3.2 traceability 递归合并与路线图 warning

- 目标与前置：多阶段/子目录 PRD/FRD 的 FR↔FP 追溯仍生效，并提醒多 PRD 项目补路线图。
- 触发与入口：`checkTraceability` 与 `checkPhase`（01-需求 分支）。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | PRD 文件集合 | 文件列表 | 是 | 递归 `01-需求`（跳过目录外） | basename 含 `PRD` |
  | FRD 文件集合 | 文件列表 | 是 | 同上 | basename 含 `FRD` |
  | 路线图文件 | 文件列表 | 否 | basename `ROADMAP*.md` 或含 `路线图` | 多 PRD 缺则 warning |
- 处理规则：递归收集 PRD/FRD 文本合并匹配 `FR-x` / `FP-x`；PRD 数 > 1 且无路线图时 push `W-ROADMAP-MISSING`（warning，不阻断）。
- 状态与流转：无状态。
- 输出与副作用：`--strict` 时追溯 warning 升 error；`W-ROADMAP-MISSING` 不随 strict 阻断（advisory）。
- 权限与数据范围：只读。
- 异常与错误码：`W-TRACE-FR` / `W-TRACE-FP`（`--strict` 升 `E-`）；`W-ROADMAP-MISSING`。
- 并发 / 幂等：只读幂等。
- AC 与验证：AC-004 [auto]（`tests/docs-ready.test.mjs` 多 PRD warning 用例）。

### FP-4.1 模板/规范/README/AGENTS 同步

- 目标与前置：避免模板、规范、索引、计数漂移。
- 触发与入口：文档维护命令与评审。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 模板计数 | 数字 | 是 | 23 | README/SKILL/AGENTS 一致 |
  | 断链 | 相对链接 | 是 | 全部可达 | `tests/skills-integrity.test.mjs` |
  | 投放一致性 | 文件集合 | 是 | `install.mjs --check` | 无差异 |
- 处理规则：同批更新 `templates/README.md`、`doc-pipeline/README.md`、`docs-seven-phase.md`、`SKILL.md`、`README.md`、`README.en.md`、`skills/AGENTS.md`、`skills/project-lifecycle/AGENTS.md`、`CHANGELOG.md`。
- 状态与流转：版本 bump（仓库 3.5.0 → 3.6.0；技能 1.7.0 → 1.8.0）。
- 输出与副作用：文档与测试同步。
- 权限与数据范围：仓库维护者。
- 异常与错误码：断链/计数不一致由测试失败拦截。
- 并发 / 幂等：文档修改幂等。
- AC 与验证：AC-005 [gate]（全量测试、wiki-check、投放演练）。

### FP-5.1 本仓库根级分期文档与索引

- 目标与前置：本仓库自身按同一套方法分期开发。
- 触发与入口：根 `ROADMAP.md`、`prd/`、`frd/`、根 `AGENTS.md`。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 路线图阶段 | 表格 | 是 | P1–P4 | 状态与当前版本一致 |
  | PRD / FRD | 文件 | 是 | 各至少一份 P2 | 链接可达 |
  | AGENTS 索引 | 行 | 是 | 文档索引表 | 指向三份文档 |
- 处理规则：根 `ROADMAP.md` 声明本仓库根级结构为例外（不维护完整七阶段 `docs/` 树）；PRD/FRD 使用与技能模板相同的字段口径但落根级目录；不虚构产品市场内容。
- 状态与流转：P2 active；阶段完成时更新状态与退出标准证据。
- 输出与副作用：新增三份根级文档与 AGENTS 索引行。
- 权限与数据范围：仓库维护者。
- 异常与错误码：链接死链由断链测试/人工核对拦截。
- 并发 / 幂等：文档维护幂等。
- AC 与验证：AC-006 [manual]（根 AGENTS 索引与文档一致性人工核对）。

## 5. 跨功能约束

- 文档路径与链接：所有新增相对链接必须可达（`tests/skills-integrity.test.mjs`）。
- 编号唯一性：本文件中的 FR/FP 编号与后续阶段 PRD/FRD 不冲突；新阶段编号继续递增。
- 单一正文：模板规范只在 `doc-pipeline/` 保留正文，本仓库根级文档只引用不复刻模板全文。
- 测试完整性：每个新增行为至少一个正例和一个反例/边界用例。

## 6. 权限与数据范围矩阵（操作级）

| 角色 | FP | 允许操作 | 数据范围 | 附加限制 |
|---|---|---|---|---|
| 仓库维护者 | FP-1.1–FP-5.1 | 增/改/查/发布 | 全仓库 | 遵守门禁与评审 |
| 团队成员 | FP-1.1–FP-3.2 | 按阶段修改文档/代码/测试 | 授权阶段 | 不改无关阶段基线 |
| 技能消费者 | FP-1.1–FP-3.1 | 在目标项目按模板落文档并运行脚本 | 目标项目 | 不改 `.agents/` 门禁脚本逻辑 |

## 7. 验收映射

| FP | AC | 验证方式（auto/gate/manual） | GT 编号 | 契约落点（端点 / 表，③ 回填） | 页面落点（⑤ 回填） | 测试用例（⑤ 回填） |
|---|---|---|---|---|---|---|
| FP-1.1 | AC-001 | gate | — | `templates/ROADMAP.md` | — | 模板存在与计数检查 / `docs-ready` 测试 |
| FP-2.1 | AC-002 | gate | — | `templates/PRD.md`、`templates/FRD.md`、README | — | `tests/skills-integrity.test.mjs` 链接检查 |
| FP-3.1 | AC-003 | auto | — | `scripts/lib/docs-state.mjs` | — | `tests/docs-ready.test.mjs`「prd/ 与 frd/ 子目录」 |
| FP-3.2 | AC-004 | auto | — | `scripts/lib/docs-state.mjs` | — | `tests/docs-ready.test.mjs`「多个 PRD 缺路线图」 |
| FP-4.1 | AC-005 | gate | — | 文档与脚本全套 | — | `node --test tests/`、技能脚本测试、`wiki-check`、投放演练 |
| FP-5.1 | AC-006 | manual | — | 根 `ROADMAP.md`、`prd/`、`frd/`、`AGENTS.md` | — | 根 AGENTS 索引核对 |

## 8. 待定与批次外事项

- 无新增开放项；P3/P4 阶段需求在阶段启动时再建 PRD/FRD 与开放项。

## 9. 联动义务

改 FR / 规则 / 字段 / 状态 → PRD 追溯表 + 本 FP + 契约 + 黄金集；新增 FP → 追溯表 + CR（batch 字段）；口径分歧 → 评审记录拍板后回填。
