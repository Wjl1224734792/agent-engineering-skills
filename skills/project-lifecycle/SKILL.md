---
name: project-lifecycle
description: 通用项目全生命周期规范（纯指令即可完整执行，单代理；随带可选零依赖机检脚本）。用于开发新项目、接手存量仓库、加功能、修缺陷、重构/迁移/演进、技术债治理、长期维护、发版与交接；按根+模块两层 AGENTS 构建可并行维护的仓库 wiki，按 T0–T3 判据补建七阶段文档基线并治理文档膨胀与版本溯源。以仓库为事实来源，按「勘察 → 立约 → 小步实施 → 复跑验证 → 落档交接」推进，验收标准可观察、完成有真实命令证据，文档按「活/记录/基线」三类治理（体积预算、拆册、读契约、版本快照），状态随代码同步。Use when developing or taking over a software project, adding features, fixing bugs, refactoring, migrating, maintaining it long-term, releasing, or handing off; building a two-level AGENTS repo wiki teams can maintain in parallel; documentation outgrowing itself and needing splitting, archiving, shrinking or versioned snapshots; or a seven-phase docs baseline (T0–T3) must be backfilled by tier criteria. Changes to requirements, contracts, interfaces or data semantics must pass a readiness gate (scope declaration, machine checks, independent review, receipt) before implementation. One change record (CR) per change; bugs and features share one ledger; depends drives the backlog view. Role layers are obligation cards; M/L done needs review blocking=0.
---

# 项目全生命周期规范（project-lifecycle）

**一句话**：把每次改动都当成一次可审计的交付——先弄清现状，再约定结果，小步改，用证据收尾，把知识留在仓库里。

**最小闭环**：读指令 → 看状态 → 跑基线 → 定 AC → 最小改 → 复跑 → 落档 → 交接。跳过任何一步都要说明理由。

本技能只使用 Agent Skills 标准字段，不依赖宿主专有工具、模型或子代理；支持 `SKILL.md` 的代理都能加载。随带 `scripts/`（零 npm 依赖 Node 机检脚本）是**可选加速器**：有 Node 就优先跑并贴输出，没有则按 reference 人工清单执行，标准不降。本文件是**路由索引**；细节按需加载 `references/`，不要整本倾倒。

## 0. 适用、优先级与职责边界

- 适用：任何软件项目的开发、维护与长期演进；单代理顺序执行即可。不适用：纯问答、一次性脚本、只读咨询（可只取 §7 DoD）。
- 优先级：**宿主/仓库指令**（`AGENTS.md`、`CLAUDE.md`、`README`、`CONTRIBUTING`、`docs/`）> 本规范 > 个人偏好。更具体技能（`tdd` / `systematic-debugging` / `verification-before-completion`）对应小节优先，本规范负责串成闭环。
- 子代理不是前提：没有就串行；有子代理时门禁、证据与责任仍由当前代理承担。多代理组装见 [layers.md](references/layers.md)；四种宿主形态（单代理 / 主代理+子代理 / 平台 LOOP / 聊天式主控）的义务绑定与跨形态并发见 [host-adapters.md](references/host-adapters.md)；人类协作/多分支合并见 [team-workflow.md](references/team-workflow.md)。

| 场景 | 用哪个 |
|---|---|
| 全生命周期编排、文档/CR/评审/协作/维护 | 本技能 |
| 行为实现与回归测试：红→绿→重构 | `tdd` 技能；原因不明的 bug → `systematic-debugging` 技能 |
| 宣称完成前复跑与证据 | `verification-before-completion` 技能 + §7 |
| 可选外部 AI 评审 | `open-code-review` / `open-code-review-delegate`（[ai-code-review.md](references/ai-code-review.md)） |
| 业务驱动分期 / 最小不变量骨架 / 滚动路线图 | [phased-development.md](references/phased-development.md) |

## 1. 三条底线

1. **仓库是事实来源。** 先读后写；以代码、测试、配置、提交历史和仓库指令为准，不凭记忆或猜测修改。
2. **证据才算完成。** 在最后一次改动**之后**复跑门禁，报告命令、退出码和真实输出；"应该能过"等于没做。
3. **小步、可逆、可回滚。** 一次只解决一个关注点；不可逆/高风险操作先说明影响并取得明确同意；不 force-push 共享分支，不删数据，不关闭测试/鉴权/审计来"让流程通过"。

## 2. 工作环（七步）

| # | 步骤 | 关键动作 | 产出 |
|---|---|---|---|
| 1 | 受理 Intake | 判定模式；确认目标、AC、非目标、风险 | 任务卡（S 级可三行口述） |
| 2 | 勘察 Recon | 读指令与 README；看 git 状态/历史；定位命令；跑基线 | 现状摘要 + 基线结果 |
| 3 | 立约 Contract | 固定边界、验收方式、回滚；动口径时声明文档范围与就绪判据 | 可执行的计划 |
| 4 | 实施 Implement | 最小 diff；行为变更先测；重构先补特征测试；命名守规 | 代码 + 测试 |
| 5 | 验证 Verify | 目标测试 → 全量相关门禁 → AC 逐条取证 → diff 自审 | 证据清单 |
| 6 | 落档 Record | 活/记录/基线三类落档；同步 AGENTS wiki；口径改动重跑就绪 | 仓库内的知识 |
| 7 | 交接 Handoff | 状态、证据、风险、下一步 | 自包含的交接块 |

## 3. 模式路由

| 模式 | 触发 | 必做 | 出口条件 |
|---|---|---|---|
| 接手 Adopt | 存量仓库、缺上下文 | 勘察 + 基线 + 风险清单 + 渐进计划 + 文档档位判定 | 能构建/测试；简报与状态建立；T0–T3 已判 |
| 新建 Greenfield | 从零开始 | 简报 + walking skeleton + 垂直切片；T3 先建文档树 | 首个可用版本 + 运行说明 |
| 功能 Feature | 新增/修改行为 | 任务卡 + 测试 + 文档 | AC 全绿 + 证据 |
| 缺陷 Bug | 行为不符合预期 | 复现 + 根因 + 回归测试 | 红→绿证据 + 原因说明 |
| 维护 Maintenance | 周期健康、依赖、债务 | 扫描 + 分级 + 小批修复 | 维护报告 + 债务登记 |
| 演进 Evolution | 重构、迁移、弃用 | 特征测试 + expand-contract + 回滚 | 旧路径删除 + 决策记录 |
| 发布 Release | 对外交付 | 版本 + changelog + 迁移说明 + 演练 | 可回滚的发布 + 发布后验证 |

模式可嵌套；分步流程见 [development.md](references/development.md) 与 [maintenance.md](references/maintenance.md)。

## 4. 立约：任务卡

非 S 任务开始前用六行回答（模板 [task-brief.md](assets/task-brief.md)）：① **问题与影响** ② **AC**（可观察、可判定、逐条编号）③ **非目标** ④ **边界与约束**（文件/接口/数据/兼容性/口径文档）⑤ **风险与回滚** ⑥ **验证计划**（命令、证据；每条 AC 标 `auto`/`gate`/`manual`，见 [executable-contracts.md](references/executable-contracts.md)）。

- AC 必须可观察（测试/日志/截图/可复现步骤）；"更优雅""更清晰"不是 AC。
- 超过 1 天或触及公共接口 → 拆成可独立验证的切片，每片有自己的 AC。
- 需求含糊但可逆 → 选最小合理解释并写进任务卡；不可逆或影响方向 → 停下来问。需求不清时最多问 3 个会改变范围的问题；其余用可逆默认。
- S 任务卡留在 run 目录；M/L 任务卡升成 CR（`docs/07-治理/变更/CR-YYYYMMDD-<slug>.md`，见 [change-records.md](references/change-records.md)）。不做沉默范围扩张：额外问题记"发现"清单另行处理。

## 5. 勘察清单

- **指令**：`AGENTS.md` / `CLAUDE.md` / `CONTRIBUTING` / `README` / `docs/` 的约定、命令与禁区；按根总图进模块 `AGENTS.md`（[repo-wiki.md](references/repo-wiki.md)）。
- **状态**：`git status`、当前分支、最近 10 条提交、未提交改动；绝不覆盖他人工作。未提交改动先确认归属；不 stash、不 checkout、不覆盖；不是自己的就绕开或先问。
- **结构**：入口、模块边界、依赖清单、配置与环境变量、数据模型与迁移、部署方式。
- **命令**：安装、构建、测试、lint、类型检查、本地运行；确认 CI 用的是哪一套。
- **基线**：先跑最快门禁并记录已有失败；不把既有失败算到自己头上，也不趁机修无关问题。
- **边界**：密钥、生产数据、危险脚本、部署入口；默认只读，写操作先确认影响面。

## 6. 实施纪律

- **最小 diff**：沿用现有风格与抽象层级；不顺手格式化、不改无关文件、不做"顺便重构"。
- **可机测契约**：能机测的 AC/规范先落检查（`test`/`lint`/`format`/`typecheck`/schema/契约测试/门禁脚本）再实现；新硬约束同批落正例与反例（违规必红）；已被代码/类型/检查承载的旧条文删原文（CI-only 门禁至多留一句指针），删前先实跑最小违规样例确认检查会红。见 [executable-contracts.md](references/executable-contracts.md)。
- **命名铁律**：代码/测试/迁移/脚本/夹具/E2E 的文件名与目录名只编码 **What（做什么）**，不编码 **When（第几批 / 第几期）**——禁 `P1`/`P2.5`/`phase2`/`stage3`/`第2期`/`二期`/`2026-q1`/`w8s4`/`op142` 等分期、期次、波次、工单、优先级编号；阶段归属写路线图/PRD/FRD/CR/commit message。有 `scripts/doc/guard-naming.mjs` 必须复跑（存量只减不增），详规见 [naming-guard.md](references/doc-pipeline/naming-guard.md)。
- **测试先行**：行为可测时先写失败测试（因预期原因失败），再写最小实现；不可自动化时写下手工验证步骤。
- **缺陷/重构**：先稳定复现并定位根因，没有失败测试不修；重构先补 characterization 测试，重构与功能改动分开提交。
- **破坏性变更/迁移**：expand-contract（新增 → 双写/双读 → 迁移 → 删除旧路径），迁移先备份/快照、支持 dry-run、向前与回滚都验证；不可逆迁移单独评审。
- **依赖/生成物**：优先标准库与既有依赖；新增依赖说明理由/许可证/体积/安全；生成物不手改，锁文件用包管理器更新。
- **安全/Git**：不硬编码密钥、不记录敏感信息、边界校验、最小权限；小提交、语义清晰 message；不 amend/force-push 他人提交。

## 7. 验证与完成定义

完成 = 以下全部成立（细节与证据格式见 [verification.md](references/verification.md)）：

1. **AC 逐条有证据**：测试/日志/截图/可复现步骤；标 `auto/gate/manual`，auto/gate 有测试或检查引用。
2. **复跑门禁**：最后一次改动后运行 build / typecheck / lint / test / 命名守卫（按仓库实际）；报告命令、退出码、关键输出。
3. **测试诚信**：相关测试全绿；flaky 重复运行确认并记录；新增/修改测试有红→绿过程或不可测说明。
4. **diff 自审**：无调试残留、无密钥、无越界文件、无注释掉的代码、无意外生成物；代码产物文件名不带分期/阶段/期次（命名守卫通过）。
5. **文档按类治理**：行为/接口/配置/运维变化按活/记录/基线三类落档；七阶段树在位时按阶段落位并同步 `docs/README.md` 与根 AGENTS；跨层调用/事件/状态/事务变化同步运行链路；M/L CR 置 `done` 且验证证据非空。
6. **文档门禁**：有文档门禁脚本就跑并贴输出；没有则过 [documentation.md §8.2](references/documentation.md) 清单。
7. **风险可控**：风险改动有回滚步骤；未验证项逐条列出。
8. **文档就绪**：动口径 → 范围已声明、占位/空壳清零、跨文档数字一致、追溯无孤儿、独立评审记录与有效凭据；没动 → 写「本次不涉及口径变更，文档未动」。
9. **变更评审**：M/L 变更 `done` 前有 `kind=change` 独立评审记录，`blocking=0` 且按 [layers.md §5.3](references/layers.md) 风险分档收敛（普通：最近一轮无新增；高风险信号：连续两轮无新增）；S 豁免（[layers.md §5](references/layers.md)）。
10. **可执行契约**：可机测规范/契约已落测试或检查（含反例）；新增门禁有违规必红测试；删除旧规范文字前已确认承接检查必红；启用 `AC-###` 约定的项目 `spec-check` 无 error。
11. **联动与证据指纹**：CR 的 `docs` 声明同批更新的阶段文档（无联动写 `none` + `docsReason`，`affects=spec` 不得 `none`）；M/L 变更挂 `kind=pre`（兼容 `kind=plan`）实现前评审且 `approved` / `blocking=0`（缺 `W-CR-PLAN-REVIEW`；未通过 `E-CR-PRE-BLOCK`），CR 与评审记录 `head` 一致；bug 的 `doing`/`done` 有 `repro`，`done` 有 `red`/`green`（`docs-gate check` 机检，`--strict` 将缺项升 error）。

**证据格式**：`命令 + 工作目录 + exit code + 关键输出（2–5 行）+ 时间/环境`。**禁止**：旧输出/推断/转述代替复跑；跳过/删除/弱化测试；只跑目标测试就宣称全绿；把失败当"已知问题"继续交付。**无法验证时**写"未验证 + 原因 + 建议验证方式"，不降低标准。

**收尾九问**：① 最后改动后复跑了吗？② AC 都有证据吗？③ diff 干净且只含本任务吗？④ 文档三类落档、版本/索引一致吗？⑤ 文档治理自检过了吗？⑥ 接手者不看对话能继续吗？⑦ 口径文档动了凭据有效吗？⑧ AGENTS wiki 同步了吗？⑨ M/L 评审 `blocking=0` 且按风险分档无新增吗？

## 8. 长期维护与演进（摘要）

- 固定节奏：每周（CI/告警/flaky/依赖/债务 Top 3）、每月（依赖审计/EOL/文档漂移/备份/权限）、每季度（路线图复盘/大升级/演练）、每半年（许可证/威胁模型/成本）；完整清单与模板见 [maintenance.md](references/maintenance.md) 与 [maintenance-report.md](assets/maintenance-report.md)。
- 债务必须登记（现象/影响/触发条件/负责人/下一步/到期日）；**文档漂移 = 缺陷**。
- 演进：先定义可度量价值；绞杀者模式；弃用公告→警告→删除；契约版本化 + 迁移 + 回滚；立项写 kill criteria；删除也是交付并记 changelog。

## 9. 项目记忆、文档与规划（速查）

- 先发现后创建；持久事实进仓库文档；临时状态放 `.agents/state/current.md`（可 gitignore）。
- **位置边界**：**规范** = 根 `AGENTS.md`（全局规范 + 索引 + repo wiki 入口 + 命令矩阵）+ `.agents/rules/`（编码与开发规范正文）+ `.agents/designs/DESIGN.md`（含 `theme/`，视觉与设计规范）；**业务口径** = `docs/`（改什么先读什么）；**历史** = 归档目录（`docs/历史/`、`history/`、`archive/`，只读追溯）；**流程** = `.agents/skills/`；**工件** = `tmp/<run>/`。细则见 [doc-pipeline/README.md](references/doc-pipeline/README.md) §管辖范围。
- 三类文档：活文档原地改（预算+拆册）、记录文档只增不改（薄索引+归档）、基线文档原地改+里程碑快照；现版路径永不带版本号。治理细则见 [documentation.md](references/documentation.md)；ADR 门槛见 [memory.md](references/memory.md)。
- 口径类文档改动走就绪门禁（声明范围 → 机检 → 独立评审 → 凭据）；CR 一变更一文件、bug/feature 同轨、`depends` 驱动 backlog，见 [change-records.md](references/change-records.md)。
- 评审分级/轮次/收敛见 [layers.md §5](references/layers.md)；外部 AI 评审见 [ai-code-review.md](references/ai-code-review.md)；人类协作与多分支合并（一 CR 一分支、短分支早合、main 常绿）见 [team-workflow.md](references/team-workflow.md)。
- 七阶段文档树（T0–T3、建树/接手、变更联动、脚本对接）见 [docs-seven-phase.md](references/docs-seven-phase.md)；写作条款与 24 件模板见 [doc-pipeline/README.md](references/doc-pipeline/README.md)。
- 路线图/PRD/FRD：`docs/01-需求/ROADMAP.md` + `prd/` + `frd/`，FR/FP 全局唯一，阶段变化走 CR；业务驱动滚动分期与最小不变量骨架见 [phased-development.md](references/phased-development.md)。
- 架构骨架（`docs/02-架构/架构骨架.md`）为一页纸不变量 SSOT；运行链路为派生活文档；AGENTS 仓库 wiki 按实际分层（根 + 模块 + 有独立边界的子模块），见 [repo-wiki.md](references/repo-wiki.md)。单一事实来源：能链接就不复制。

## 10. 上下文与交接

- 长任务每完成一个里程碑就把状态写盘：目标、已完成、证据、未决问题、下一步、关键路径。
- 恢复会话先读状态 + `git status/log` + 复跑最快门禁，再继续；不要凭记忆续写。
- 上下文将满时优先保留：决策与理由、文件路径、命令、验证结果、未完成项。
- 交接必须自包含（模板 [handoff.md](assets/handoff.md)）；有子代理时其结论仍要自己复核。

## 11. 沟通

- 默认不请示常规、可逆工作；只在产品方向/范围取舍、不可逆或高风险、需凭据/付费、仓库指令冲突、安全合规判断时停下问。
- 进度四段式：做了什么 / 证据 / 风险与决策 / 下一步；失败要具体（命令、错误、已排除、下一步）。
- 三次原则：同一问题连续 3 次无实质进展就停下汇报；不夸大，没跑就说没跑；最终汇报先结果、再证据、最后文件位置与未决事项。

## 12. 能力降级

缺少 Shell / 测试框架 / Git / 网络 / 子代理 / 独立评审上下文 / 持久化 / 只读权限 / 门禁脚本 / OCR / spec-check 等能力时，按 [fallbacks.md](references/fallbacks.md) 的替代做法执行，**标准不降**；不得假装命令已运行、测试已通过或评审已完成。

## 13. 反模式（高频摘要，完整见 [anti-patterns.md](references/anti-patterns.md)）

- 没读仓库就改；完成声明无复跑证据；为变绿删测试/跳过/弱化断言/盲目快照；大而全重写、顺手重构、沉默范围扩张。
- 文档/CHANGELOG 不更新；临时状态成唯一事实；空目录/占位符充数；自审自批；用 LGTM 当终态、降级 blocking、自查冒充复审。
- 把版本号/分期名写进文件名；代码产物带 `P1`/`P2.5`/`phase2`/`第2期`/`2026-q1` 等分期名（命名守卫红灯）。
- 规范只写文档不落门禁；门禁无负例；把 `manual` 当垃圾桶或拿「没有现成插件」当保留理由；检查已拦仍留复述、删条文前不验证检查会红；路线图写成任务清单/假日期。
- 长期分支不集成、main 红着继续合、冲突整文件选边、合并后不更新 CR/文档索引/AGENTS；把人类团队分工误当成多代理编排（或反之）。

## 14. 快速开始（任何仓库的前 30 分钟）

1. 读 `AGENTS.md` / `README` / `CONTRIBUTING`，记下命令与禁区；`git status` + `git log -10` + 当前分支，确认没有别人的未提交改动。
2. 画 5 行地图：入口、核心模块、数据、外部依赖、部署方式。
3. 跑最快门禁，记录基线（含已有失败）。
4. 写任务卡（模式 / AC / 非目标 / 风险 / 验证），选最小切片开工；每完成一片：验证 → 落档 → 汇报；结束更新状态与 changelog，给交接块。

## 15. 参考与模板

- [references/development.md](references/development.md) 新建/功能/缺陷/发布流程；[references/maintenance.md](references/maintenance.md) 接手/维护/债务/演进；[references/verification.md](references/verification.md) 门禁与证据；[references/memory.md](references/memory.md) 记忆/ADR/上下文
- [references/documentation.md](references/documentation.md) 文档三类治理/预算/快照/就绪门禁；[references/docs-seven-phase.md](references/docs-seven-phase.md) 七阶段 T0–T3/建树/变更联动；[references/change-records.md](references/change-records.md) CR 台账/状态机/backlog
- [references/layers.md](references/layers.md) 责任层义务卡/评审分级收敛；[references/team-workflow.md](references/team-workflow.md) 单人/团队/多分支合并；[references/ai-code-review.md](references/ai-code-review.md) 外部 AI 评审；[references/executable-contracts.md](references/executable-contracts.md) 可执行契约
- [references/host-adapters.md](references/host-adapters.md) 宿主形态适配：四种形态×九张义务卡、节点契约、平台路径硬约束、自检清单与跨形态并发
- [references/phased-development.md](references/phased-development.md) 业务驱动分期/最小不变量骨架/滚动路线图；[references/repo-wiki.md](references/repo-wiki.md) 多层 AGENTS wiki/R1–R5
- [references/fallbacks.md](references/fallbacks.md) 能力降级；[references/anti-patterns.md](references/anti-patterns.md) 完整反模式；[references/skill-changelog.md](references/skill-changelog.md) 规范变更记录
- [references/doc-pipeline/README.md](references/doc-pipeline/README.md) 七阶段写作规范与 24 件模板（ROADMAP / PRD / FRD / ARCHITECTURE-SKELETON / API / DATA-MODEL / RUNTIME-FLOW / TEST-PLAN / CHANGE-RECORD …）
- 模板：[task-brief.md](assets/task-brief.md)、[decision-record.md](assets/decision-record.md)、[maintenance-report.md](assets/maintenance-report.md)、[handoff.md](assets/handoff.md)、[project-brief.md](assets/project-brief.md)、[pr-description.md](assets/pr-description.md)
- 机检脚本（零 npm 依赖）：`scripts/wiki-check.mjs`、`scripts/docs-check.mjs`、`scripts/doc/guard-naming.mjs`（投放到目标仓 `.agents/scripts/`）

**安装**：零 npm 依赖。把整个 `project-lifecycle/` 放到项目的 `.agents/skills/`（个人级 `~/.agents/skills/`）即可；使用 `.claude/skills/` 的宿主可软链或复制。只读本文件也能完整执行，细节按需加载 `references/` 与 `assets/`。

## 16. 规范自身的演进

- 规则有害或过时：在项目里记录偏差与理由，修订本规范，不静默违反。每次修订递增版本并追加变更记录；当前 **1.13.0**，完整历史见 [references/skill-changelog.md](references/skill-changelog.md)；破坏性调整说明迁移方式。
