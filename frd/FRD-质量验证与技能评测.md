# agent-engineering-skills 功能需求文档 FRD-P3-质量验证与技能评测 v1.0

> 头部字段表：文档性质（功能需求 SSOT）｜ 版本 v1.0 ｜ 阶段 P3 ｜ 上游 [`../prd/PRD-质量验证与技能评测.md`](../prd/PRD-质量验证与技能评测.md) v1.0 §4 功能需求 ｜ 下游 技能正文 / `scripts/lib/docs-state.mjs` / `scripts/lib/cr.mjs` / `scripts/doc/doc-init.mjs` / 模板与测试 ｜ 约束（只写系统行为规格；编号跨阶段全局唯一）
> 分期约定：FR/FP 编号跨阶段全局唯一、不重置；`批次` 与 `../ROADMAP.md` 阶段一致；本文件只写本阶段行为。

## 1. FR → FP 追溯总表

| PRD FR | FRD FP | 功能点名称 | 批次 |
|---|---|---|---|
| FR-6 | FP-6.1 | CR 工件字段与 G12 机检码 | 第一批（已交付） |
| FR-6 | FP-6.2 | 评审模型精简（`kind=pre` / 风险分档 / 复审收窄） | 第一批（已交付） |
| FR-7 | FP-7.1 | 宿主形态适配与节点契约 | 第一批（已交付） |
| FR-8 | FP-8.1 | 技能触发正反例与行为评测清单 | 第二批 |
| FR-9 | FP-9.1 | 模板 / 门禁一致性检查与迁移评估 | 第二批 |
| FR-10 | FP-10.1 | AI 说明文字审计 | 第三批 |
| FR-11 | FP-11.1 | 保留文字盲测协议与降级路径 | 第三批 |
| FR-12 | FP-12.1 | 追溯可见性与团队 / 平台接入说明 | 批次 B（已交付 v3.9.0） |

反向核对：FR 无 FP = 0；FP 无 FR = 0；例外逐条挂开放项 = 0。

## 2. 功能清单

| FP | 名称 | 所属模块 | 主要角色 | 入口 | 批次 |
|---|---|---|---|---|---|
| FP-6.1 | CR 工件字段与 G12 机检码 | `scripts/lib/cr.mjs` / `scripts/docs-gate.mjs` | 维护者 / 门禁 | `docs-gate check` / `docs-ready check` | 第一批（已交付） |
| FP-6.2 | 评审模型精简 | `skills/project-lifecycle/references/layers.md` / `scripts/docs-ready.mjs` | 维护者 / 评审者 | 评审记录 `kind=pre`、`docs-ready approve` | 第一批（已交付） |
| FP-7.1 | 宿主形态适配与节点契约 | `skills/project-lifecycle/references/host-adapters.md` | 维护者 / 平台编排者 | `host-adapters.md` | 第一批（已交付） |
| FP-8.1 | 技能触发正反例与行为评测清单 | 技能正文与阶段评测工件 | 维护者 / 评测执行者 | `skills/*/SKILL.md` + 评测记录 | 第二批 |
| FP-9.1 | 模板 / 门禁一致性检查与迁移评估 | 模板库 / 门禁脚本 / 测试 | 维护者 / 门禁 | `node --test tests/`、评估记录 | 第二批 |
| FP-10.1 | AI 说明文字审计 | 仓库说明文字（AGENTS / SKILL / 规则） | 维护者 / 审计者 | 审计表 | 第三批 |
| FP-11.1 | 保留文字盲测协议与降级路径 | 阶段评测工件与协议文档 | 维护者 / 评测执行者 | 盲测协议（或降级 A/B） | 第三批 |
| FP-12.1 | 追溯可见性与团队 / 平台接入说明 | `scripts/lib/docs-state.mjs` / `scripts/doc/doc-init.mjs` / `skills/project-lifecycle/references/host-adapters.md` | 维护者 / 团队成员 / 平台编排者 | `docs-ready check` / `doc-init --tier 3 --write` / 接入说明 | 批次 B（已交付 v3.9.0） |

## 3. 全局通用规格

- 文档语言：中文（与仓库文档一致）；代码/路径/命令使用反引号。
- 路径分隔符在脚本输出与文档中统一 `/`；Windows 下内部解析兼容 `\`。
- 错误/警告 id 大写 short code；退出码：0 通过/跳过，1 有 error，2 用法/目录错误。
- 模板占位符沿用 `{{...}}` / `TODO(拍板)` / `待补` 等既有检测口径；真正的路线图/PRD/FRD 内容不使用占位符。
- 编号：FR/FP/AC 编号跨阶段全局唯一、不复用；新阶段继续递增。

## 4. 功能点详设

### FP-6.1 CR 工件字段与 G12 机检码

- 目标与前置：把 CR 文档联动声明、bug 复现与红绿证据、评审 `head` 指纹落成仓库工件与 G12 机检码（第一批 v3.7.0 / v3.8.0 已交付）。
- 触发与入口：`scripts/docs-gate.mjs <root>`（`scripts/lib/cr.mjs`）、`scripts/docs-ready.mjs <root>`；CR 位于 `docs/07-治理/变更/`，评审记录位于 `docs/07-治理/评审记录/`。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | CR `docs` | 文本 | 否 | 逗号分隔路径（可带 `#anchor`）或 `none` | 路径存在；`affects=spec` 不得 `none`（`E-CR-DOCS-SPEC`） |
  | CR `docsReason` | 文本 | 条件 | `docs: none` 时必填 | 非空（`W-CR-DOCS-REASON`） |
  | CR / 评审记录 `head` | 文本 | 条件 | 提交 sha 字符串 | 双方一致（`E-CR-REVIEW-HEAD`）；单边/缺失给对应 warning |
  | CR `repro` / `red` / `green` | 文本 | 条件 | `type: bug` 的 `doing` / `done` | `repro` 缺失给 `W-CR-REPRO`；`done` 缺 `red`/`green` 给 `W-CR-REDGREEN` |
  | 评审记录 `kind` | 枚举 | 条件 | 新记录必填；`docs` / `pre` / `change` / `plan`；旧式无 `kind` 按 `docs` 兼容 | 新记录必须写 `kind`；G12 对缺 `kind` 的旧式评审记录按 `docs` 兼容（`cr.mjs` 接受 `docs` / `pre` / 缺省）；`docs-ready approve` 只接受 `docs` / `pre`，缺 `kind` 拒签 |
  | `docsGovernance.strict` | 布尔 | 否 | 默认 `false` | `true` 时指定 warning 升 error |
- 处理规则：G12 输出 `W-CR-DOCS`、`E-CR-DOCS-PATH`、`W-CR-DOCS-REASON`、`E-CR-DOCS-SPEC`、`W-CR-PLAN-REVIEW`、`E-CR-PRE-BLOCK`、`E-CR-REVIEW-HEAD`、`W-CR-HEAD-PARTIAL`、`W-CR-HEAD-MISSING`、`W-CR-REPRO`、`W-CR-REDGREEN`；旧式 CR 无新字段默认只告警，指定 warning 在 `--strict` 或 `docsGovernance.strict: true` 下升 error。
- 状态与流转：门禁层任意 `status` 缺 `docs` 均告警（`W-CR-DOCS`，`--strict` 升 error）；流程上进入 `doing` 前应已完成声明；bug 需 `repro`；`done` 需评审结论与证据；关闭清单核对 CR 与评审 `head` 一致。
- 输出与副作用：门禁 exit code 与 `--json` 输出；检查只读，不改写 CR/评审记录。
- 权限与数据范围：仓库维护者维护 CR 与评审记录；门禁只读。
- 异常与错误码：路径不存在 `E-CR-DOCS-PATH`；`affects=spec` 写 `none` `E-CR-DOCS-SPEC`；`head` 不一致 `E-CR-REVIEW-HEAD`；M/L 的 `plan|pre` 记录未通过 `E-CR-PRE-BLOCK`。
- 并发 / 幂等：只读幂等；`head` 只做字符串比对，不调用 git。
- AC 与验证：AC-007 [gate]（`tests/docs-gate.test.mjs`、`tests/docs-ready.test.mjs`）。

### FP-6.2 评审模型精简（`kind=pre` / 风险分档 / 复审收窄）

- 目标与前置：实现前评审合并为 `kind=pre`（一次覆盖口径与方案），终审只判已冻结 AC、契约与判别证据；轮次按风险分档（第一批 v3.8.0 已交付）。
- 触发与入口：`references/layers.md` §5.3 / §5.5 / §5.7、`references/docs-seven-phase.md` §5、`scripts/docs-ready.mjs approve`、`scripts/lib/cr.mjs`。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 评审记录 `kind` | 枚举 | 是 | `docs` / `pre` / `change` / `plan` | `docs-ready approve` 只接受 `docs` / `pre` |
  | `status` / `blocking` | 枚举 / 数字 | 是 | `approved` / `changes-requested`；0 及以上 | 签发要求 `approved` 且 `blocking=0` |
  | 高风险信号 | 判据 | 否 | 数据迁移 / 权限 / 资金 / 不可逆操作；跨 2+ 模块契约变更；本轮 finding ≥ 5；`affects=spec` 且 `size=L` | 人工判档，机检不拦 |
  | OCR 预审结果 | claim | 否 | 独立评审来源或预审扫描 | 预审扫描不占轮次；写入评审记录并承担 blocking 判定才计一轮 |
- 作用域说明：本表按 `docs-ready approve` 签发口径（缺 `kind` 拒签）；G12 侧对缺 `kind` 的旧式记录按 `docs` 兼容，见 FP-6.1。
- 处理规则：默认收口 = 未决 blocking=0 且最近一轮无新增 blocking；命中高风险信号要求最近连续两轮（含首轮）无新增；复审只复核「上轮 findings 处置 + 本次改动 hunk + 判别证据」，不重新通读全量；补偿条件保留（每条 blocking 配判别测试、返工后复核改动 hunk、non-blocking 当场记账且同一 id 在 3 个 CR 重复升 blocking、连续 3 轮新增 blocking 走升级阀）；风险分档决策见 `adr/ADR-0001-评审轮次按风险分档.md`。
- 状态与流转：`changes-requested` 回执行层返工；`approved` 且 `blocking=0` 可签发就绪收据（`kind=docs|pre`）；连续 3 轮新增 blocking 触发升级阀。
- 输出与副作用：`ADR-0001`、`REVIEW-RECORD.md` 轻量实现前形状、`docs-ready approve` 拒签提示、`E-CR-PRE-BLOCK`。
- 权限与数据范围：独立评审者在全新只读上下文评审；维护者落档。
- 异常与错误码：`E-REVIEW-NOT-APPROVED`（缺机读块 / `kind` 不符 / 非 approved / blocking>0）；`E-CR-PRE-BLOCK`；`W-CR-PLAN-REVIEW`（完全无记录，`--strict` 升 error）。
- 并发 / 幂等：只读判定幂等；同一基线文档版本 bump 串行。
- AC 与验证：AC-007 [gate]（`tests/docs-ready.test.mjs`、`tests/docs-gate.test.mjs`、`adr/ADR-0001-评审轮次按风险分档.md`）。

### FP-7.1 宿主形态适配与节点契约

- 目标与前置：同一义务在单代理 / 主代理+子代理 / 平台 LOOP / 平台聊天式主控下由谁承担、缺了怎么显式缺省、什么必须机检有统一说明。
- 触发与入口：新宿主接入、平台节点编排、两形态并行改同一仓库时阅读 `references/host-adapters.md`。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 宿主形态 | 枚举 | 是 | 单代理 / 主代理+子代理 / 平台 LOOP / 平台聊天式主控 | 绑定表逐格写承担者 + 缺省声明 |
  | 义务卡 | 编号 | 是 | `layers.md` §2 九张义务卡 | 每格对应承担者与缺省 |
  | 节点契约 | 表 | 是 | 节点 / 类型 / 输入工件 / 输出工件 / 退出条件 / 失败去向 / 是否消耗评审轮次 / 人工闸门 | 类型限 Agent / Script / 人工闸门 / 子流程 |
  | 失败去向 | 文本 | 是 | 目标义务 + 重跑输入 | 不写节点编号 |
  | 是否消耗评审轮次 | 布尔 + 条件 | 是 | 是：仅独立审查节点且不同上下文、产出评审记录并承担 blocking 判定；否：自查、重试、脚本节点、同上下文 | 以约定为准 |
- 处理规则：四形态×九张义务卡绑定表；节点契约模板；LOOP / 聊天式路径硬约束（提示词只放 `layers.md §2.x` 指针、脚本节点只认 exit code、人工闸门四处、落库改动必有 CR 或 S 级任务卡 + 门禁证据）；形态自检清单指向 `fallbacks.md` 降级；反模式与跨形态并发（版本钉死仓库、一 CR 一分支与 `owner`、共享热点串行、开工前检查、统一 `--strict`）；形态自检清单后补统一门禁接入说明（团队与平台 LOOP 统一加 `--strict`，本地可选 `pre-commit` / `pre-push` hook，做法沿用 `scripts/doc/README.md`，不新增 CI 配置）。
- 状态与流转：无状态文档；接入时逐项回答自检清单，任一「否」写缺省声明。
- 输出与副作用：新增 `references/host-adapters.md`，并在 `SKILL.md`、模块 wiki、README 索引挂指针。
- 权限与数据范围：仓库维护者维护；平台编排者按节点契约配置。
- 异常与错误码：能力缺失走 `fallbacks.md` 对应降级并在 `AGENTS.md` / CR 写缺省声明；无第二上下文如实写「未独立评审（单上下文）」，不得伪造轮次或 `blocking=0`。
- 并发 / 幂等：跨形态并发按五条约定执行；文档维护幂等。
- AC 与验证：AC-008 [gate]（`tests/skills-integrity.test.mjs` 链接检查、索引/README 核对）。

### FP-8.1 技能触发正反例与行为评测清单

- 目标与前置：证明技能「加载后确实改变行为」，并为每个技能建立可复跑的触发与行为评测清单（第二批待交付）。
- 触发与入口：阶段第二批执行；输入为 `skills/*/SKILL.md` 与 `references/`、真实 harness 与固定模型版本。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 技能名 | 文本 | 是 | 六个技能目录名之一 | 与 `SKILL.md` 一致 |
  | 触发正例 | 任务集 | 是 | 应加载该技能的场景 | 至少覆盖典型场景 |
  | 触发反例 | 任务集 | 是 | 不应加载该技能的场景 | 覆盖易误触边界 |
  | 行为评测项 | 清单 | 是 | 观察点 + 通过判据 | 判据可观察、可复核 |
  | 运行环境 | 文本 | 是 | harness + 模型版本 | 记录实际值 |
  | 评测结果与复现步骤 | 文本 | 是 | 结果 + 命令/步骤 | 可复跑、不伪造 |
- 处理规则：逐技能维护清单；按固定环境运行并落档结果；失败项回到技能正文或机检；未运行不得写成已验证。
- 状态与流转：清单与结果落档后随技能修订更新；阶段退出标准逐条核对。
- 输出与副作用：阶段评测记录工件（落盘位置随项目约定）；不改变技能运行行为。
- 权限与数据范围：仓库维护者 / 评测执行者；仓库内技能与评测记录。
- 异常与错误码：无可用 harness 或模型时标注「未验证」与证据等级，不伪造评测结果。
- 并发 / 幂等：评测按技能隔离运行；同技能同时修改评测记录需串行。
- AC 与验证：AC-009 [manual]（人工核对清单、结果与复现步骤）。

### FP-9.1 模板 / 门禁一致性检查与迁移评估

- 目标与前置：把模板、规范正文与门禁之间的漂移变成可机检项，并评估存量迁移检查脚本的落地价值（第二批待交付）。
- 触发与入口：模板/规范/门禁变更时运行 `node --test tests/`；迁移评估产出结论记录。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 模板 / 规范 / 门禁集合 | 文件集合 | 是 | `templates/`、`references/`、`scripts/` | 模板计数与索引一致 |
  | 一致性检查用例 | 测试 | 是 | 正例 + 反例 | 违规样例必须红、合规样例必须绿 |
  | 存量项目样本 | 仓库样本 | 否 | 真实或等价夹具 | 评估结论须有依据 |
  | 迁移检查脚本评估结论 | 文本 | 是 | 做 / 不做 + 理由 | 不自动改存量项目 |
- 处理规则：新增一致性检查同批补正反例；与既有门禁不重复检查同一规则；迁移脚本只做评估与结论记录。
- 状态与流转：随第二批交付记录；不自动迁移存量项目。
- 输出与副作用：一致性检查与测试、迁移评估结论记录。
- 权限与数据范围：仓库维护者；目标项目不在未授权时修改。
- 异常与错误码：只有正例的检查视为无效门禁；测试失败按对应门禁码与退出码处理。
- 并发 / 幂等：测试只读幂等；评估记录可重复。
- AC 与验证：AC-010 [gate]（`node --test tests/`、技能脚本测试、评估记录人工核对）。

### FP-10.1 AI 说明文字审计

- 目标与前置：给面向 AI 的非结构化说明文字建立可复核的审计与剪枝路径（第三批待交付）。
- 触发与入口：阶段第三批对 `AGENTS.md` / `CLAUDE.md` / `SKILL.md` / 路径规则 / 架构流程说明逐条审计。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 条文 | 文本 | 是 | 原文与位置 | 可定位到文件/行 |
  | 三分类 | 枚举 | 是 | 代码/类型已承载 \| 可机械化 \| 只剩判断 | 逐条给出且附依据 |
  | 承接检查 | 文本 | 条件 | 被删条文的检查命令/位置 | 最小违规样例实跑必红 |
  | 删前/删后字节与行数 | 数字 | 是 | 实测值 | 与文件一致 |
  | `manual` 理由 | 文本 | 条件 | 现有工具为何拦不住 | 不得写「没有现成插件」 |
- 处理规则：逐条输出三分类表；已被代码/类型/检查承载的条文删原文，检查旁不留复述，CI-only 门禁至多留一句指针；删除前先确认承接检查会红并记录。
- 状态与流转：审计表随第三批落档；删文字走正常变更与评审。
- 输出与副作用：审计表（三分类、字节行数、被删条文与承接检查清单）。
- 权限与数据范围：仓库维护者 / 审计者；被审计文档所在仓库。
- 异常与错误码：承接检查未确认必红不得删除原文；`manual` 理由不成立则不得保留在 `manual` 类。
- 并发 / 幂等：审计与删除按文档串行；审计表可复核。
- AC 与验证：AC-011 [manual]（人工核对审计表与承接检查记录）。

### FP-11.1 保留文字盲测协议与降级路径

- 目标与前置：用隔离盲测裁决「哪些给 AI 看的文字值得保留」，无基础设施时可降级并标注证据等级（第三批待交付）。
- 触发与入口：阶段第三批；输入为只差被测试文字的干净提交、预注册剪枝规则、评测 harness。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | 剪枝规则 | 文本 | 是 | 跑前写死：没过线或关键指标回退即删 | 跑前预注册，不可事后改 |
  | 评测臂 | 集合 | 是 | A 全量说明+技能 / B 仅领域说明 / C 最小根说明+零技能；降级为 A vs 最小根说明 | 隔离运行 |
  | 复现次数 | 数字 | 是 | 三臂各 ≥3 次；降级按实际标注 | 记录次数 |
  | transcript 审计 | 文本 | 是 | 实际打开文件、泄漏/跨条件读 | 自动拍针并核对 |
  | 成对评委 | 文本 | 条件 | 盲化 + 交换顺序 | 无基础设施时标注降级 |
  | 记分卡与证据等级 | 文本 | 是 | 判分结果 + 证据等级 | 不得以单次或非盲冒充三臂 |
- 处理规则：先预注册剪枝规则；三臂 A/B/C 各 ≥3 次隔离复现，核对 transcript 实际打开文件与泄漏/跨条件读，自动拍针 + 盲化独立评委成对比较（交换顺序），按记分卡剪枝；重复失败模式转测试/类型/lint 而非再加文字；无多模型/盲评基础设施时降级 A/B（全量说明 vs 最小根说明）并标注证据等级。
- 状态与流转：协议与结果随第三批落档；剪枝结论驱动文档删改。
- 输出与副作用：盲测协议（或降级 A/B 协议）与判分记录。
- 权限与数据范围：仓库维护者 / 评测执行者。
- 异常与错误码：未达隔离/盲化条件只能走降级路径并明确标注；不得宣称完成三臂盲测。
- 并发 / 幂等：各臂运行隔离；结果按预注册规则裁决，不重复挑选有利运行。
- AC 与验证：AC-012 [manual]（人工核对协议、复现次数、transcript 审计与证据等级）。

### FP-12.1 追溯可见性与团队 / 平台接入说明

- 目标与前置：`docTier=3` 项目未启用 AC↔`@ac` 追溯时给出可见提示，并统一团队 / 平台 `--strict` 接入说明（批次 B v3.9.0 已交付）。
- 触发与入口：`scripts/docs-ready.mjs check`（`scripts/lib/docs-state.mjs` `checkReadiness`）、`scripts/doc/doc-init.mjs --tier 3 --write`、`skills/project-lifecycle/references/host-adapters.md` §4.1 / `documentation.md` §8.3 / `README.md` / `README.en.md`。
- 输入字段：
  | 字段 | 类型 | 必填 | 取值域 / 默认 | 校验规则 |
  |---|---|---|---|---|
  | `.agents/docs.config.json` `docTier` | 数字 | 否 | 只认 `docTier === 3`；无 config 文件按 `docTier=1` 处理、不提示 | 与 `docs-gate` 既有口径一致 |
  | `traceability.enabled` | 布尔 | 否 | 仅 `true` 视为已启用 | 非 `true` 时给 `W-TRACE-OFF` |
  | `doc-init --tier 3 --write` 提示 | 文本 | 否 | human 输出一行启用建议 | 不自动写配置、不改变投放结果 |
  | 团队 / 平台接入说明 | 文本 | 是 | 统一 `--strict` + 可选本地 `pre-commit` / `pre-push` hook | 不新增 CI 配置 |
- 处理规则：`docs-ready check` 在 `.agents/docs.config.json` 的 `docTier === 3` 且 `traceability.enabled !== true` 时给 `W-TRACE-OFF` advisory warning（AC↔`@ac` 追溯未机检）；不阻断（exit 0）、`--strict` 下不升级为 error（避免用门禁间接强制启用 `spec-check`，与「不改 opt-in 默认」一致）；无 config 文件时按 `docTier=1` 处理、不提示；`doc-init --tier 3 --write` 提示在 `.agents/docs.config.json` 启用 `traceability.enabled` 但不写配置；`host-adapters.md` §4.1、`documentation.md` §8.3、`README.md` / `README.en.md` 给团队 / 平台统一 `--strict` 与可选本地 hook 接入说明。
- 状态与流转：随批次 B（v3.9.0）交付；是否启用 `traceability.enabled` 由项目自行决定。
- 输出与副作用：`W-TRACE-OFF` warning（`--json` 进 warnings 数组）；`doc-init` human 一行提示；接入说明文档。
- 权限与数据范围：仓库维护者 / 团队成员 / 平台编排者在目标项目按说明接入；检查只读，不调用 git。
- 异常与错误码：无 `.agents/docs.config.json`、`docTier ≠ 3` 或 `traceability.enabled: true` 时不报 `W-TRACE-OFF`；不得把 `W-TRACE-OFF` 升级为 error。
- 并发 / 幂等：`docs-ready check` 只读幂等；`doc-init --write` 幂等且不覆盖既有文件。
- AC 与验证：AC-013 [gate]（`tests/docs-ready.test.mjs`、`tests/doc-check.test.mjs`、`tests/skills-integrity.test.mjs`）。

## 5. 跨功能约束

- 文档路径与链接：新增相对链接必须可达（`tests/skills-integrity.test.mjs` 根级文档链接检查）。
- 编号唯一性：本文件中的 FR/FP 编号与后续阶段 PRD/FRD 不冲突；新阶段编号继续递增；`prd/` 与 `frd/` 定义位不重复。
- 单一正文：模板与规范只在权威位置保留正文，其它位置只留指针。
- 测试完整性：每个新增检查/行为至少一个正例和一个反例/边界用例。
- opt-in 兼容：`spec-check.mjs` 未发现 `AC-###` 自动跳过、exit 0；`W-TRACE-OFF` 仅 advisory，不随 `--strict` 升级，且只认 `.agents/docs.config.json` 的 `docTier === 3`（无 config 文件按 `docTier=1` 处理、不提示）。

## 6. 权限与数据范围矩阵（操作级）

| 角色 | FP | 允许操作 | 数据范围 | 附加限制 |
|---|---|---|---|---|
| 仓库维护者 | FP-6.1–FP-12.1 | 增/改/查/发布 | 全仓库 | 遵守门禁与评审 |
| 团队成员 | FP-6.1–FP-9.1、FP-12.1 | 按阶段修改文档/代码/测试 | 授权阶段 | 不改无关阶段基线 |
| 技能消费者 | FP-6.1 / FP-7.1 / FP-8.1 / FP-12.1 | 在目标项目按模板/技能使用门禁 | 目标项目 | 不改 `.agents/` 门禁脚本逻辑 |

## 7. 验收映射

| FP | AC | 验证方式（auto/gate/manual） | GT 编号 | 契约落点（端点 / 表，③ 回填） | 页面落点（⑤ 回填） | 测试用例（⑤ 回填） |
|---|---|---|---|---|---|---|
| FP-6.1 | AC-007 | gate | — | `scripts/lib/cr.mjs`、`scripts/lib/docs-state.mjs` | — | `tests/docs-gate.test.mjs`、`tests/docs-ready.test.mjs` |
| FP-6.2 | AC-007 | gate | — | `skills/project-lifecycle/references/layers.md`、`adr/ADR-0001-评审轮次按风险分档.md` | — | `tests/docs-ready.test.mjs`、`tests/docs-gate.test.mjs` |
| FP-7.1 | AC-008 | gate | — | `skills/project-lifecycle/references/host-adapters.md` | — | `tests/skills-integrity.test.mjs` 链接检查 / 索引核对 |
| FP-8.1 | AC-009 | manual | — | 阶段评测记录（第二批落档） | — | 人工核对清单、评测结果与复现步骤 |
| FP-9.1 | AC-010 | gate | — | 模板 / 门禁测试与评估记录 | — | `node --test tests/`、技能脚本测试 |
| FP-10.1 | AC-011 | manual | — | AI 说明文字审计表（第三批落档） | — | 人工核对三分类表与承接检查清单 |
| FP-11.1 | AC-012 | manual | — | 盲测 / 降级 A/B 协议（第三批落档） | — | 人工核对剪枝规则、复现与证据等级 |
| FP-12.1 | AC-013 | gate | — | `scripts/lib/docs-state.mjs`、`scripts/doc/doc-init.mjs`、`skills/project-lifecycle/references/host-adapters.md` / `documentation.md` | — | `tests/docs-ready.test.mjs`、`tests/doc-check.test.mjs`、`tests/skills-integrity.test.mjs` |

## 8. 待定与批次外事项

- 第二批、第三批的评测记录、审计表与盲测协议作为阶段交付产物落档；本文件不写无依据日期。
- 存量项目迁移检查脚本评估结论在第二批记录（做 / 不做与理由）。
- P4 阶段需求在 P4 启动时再建 PRD/FRD 与开放项。

## 9. 联动义务

改 FR / 规则 / 字段 / 状态 → PRD 追溯表 + 本 FP + 契约 + 黄金集；新增 FP → 追溯表 + CR（batch 字段）；口径分歧 → 评审记录拍板后回填。
