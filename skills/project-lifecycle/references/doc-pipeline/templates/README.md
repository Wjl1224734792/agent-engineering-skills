<!-- 来源：eng-doc-pipeline templates.md（2026-10-28 快照）；改编记录见 ../PROVENANCE.md -->

# 文档模板索引（完整库）

> 所有模板只做「骨架 + 填空」，不写教程。落位以七阶段树为准；docTier<3 **不要**为了完整而建空目录。

## 文档落位速查

| 文档类型 | 落位 |
|---|---|
| 路线图（分期阶段/范围/退出标准） | `docs/01-需求/ROADMAP.md`（支持 P1/P2 或 Now/Next/Later/暂不做滚动） |
| PRD | `docs/01-需求/prd/PRD-<阶段>-<主题>.md` |
| FRD（功能需求） | `docs/01-需求/frd/FRD-<阶段>-<主题>.md` |
| 架构骨架（一页纸 / 最小不变量骨架） | `docs/02-架构/架构骨架.md` |
| 业务流程、领域参数清单 | `docs/01-需求/` |
| 架构设计总纲、{X}工程化.md（架构对象 + **横切域**：安全/可观测性…）、**运行链路（核心场景动态视图）** | `docs/02-架构/` |
| 部署工程化（环境矩阵/晋级回滚/本地门禁清单） | `docs/02-架构/`（⑥ 主产物） |
| 数据模型/ER、API 与协议、外部集成 | `docs/03-契约/` |
| 算法 / AI-Agent / 领域规则专项 | `docs/04-专项/`（名字按项目定） |
| 页面设计（IA/路由/页面↔GT）· 页面布局稿（区域/栅格/断点/四态/滚动归属）· 页面详设-{端}（逐页/组件清单） | `docs/05-页面/` |
| 视觉规范 DESIGN.md + 主题参考稿（有界面项目必有） | `.agents/designs/DESIGN.md` 或 `.agents/designs/theme/DESIGN.md`（视觉与设计规范唯一权威，与 rules 同属规范层） |
| 测试方案（金字塔/黄金集/NFR 映射/门禁清单） | `docs/06-测试/` |
| ADR、变更记录（CR）、开放项、评审记录 | `docs/07-治理/` |
| 历史文档 / 旧体系归档（只读追溯，不进现行索引） | `docs/历史/`（或各域 `history/`、`**/archive/`） |

## 模板清单

| 模板 | 文件 | 用途 |
|---|---|---|
| 路线图 | `ROADMAP.md` | 分期开发路线图：阶段/视角目标/范围/退出标准/依赖/PRD·FRD 指针（不是任务清单；支持滚动回写） |
| PRD | `PRD.md` | 为什么做 / 给谁做 / 本期做成什么样算成功；落 `01-需求/prd/` |
| FRD | `FRD.md` | 把 PRD 的 FR 展开成功能点级行为规格；落 `01-需求/frd/` |
| 架构骨架 | `ARCHITECTURE-SKELETON.md` | 一页纸架构骨架：平台型完整北极星 / 业务定制型最小不变量骨架（不变量/扩展点/假设与技术债） |
| {X}工程化 | `ENGINEERING.md` | 每个架构对象一份（后端/前端/部署/AI/数据…） |
| 运行链路 | `RUNTIME-FLOW.md` | 核心场景动态视图：触发 → 业务步骤 → 实现链路 → 事务/幂等/补偿 → 失败分支 → 文件锚点 |
| 可观测性工程化 | `OBSERVABILITY.md` | 日志/trace/指标/告警的横切 SSOT |
| 部署工程化 | `DEPLOYMENT.md` | 部署单元/环境矩阵/晋级回滚/本地门禁/runbook |
| API 契约 | `API.md` | 端点、错误码号段、权限注入、专项接口 |
| 数据模型 | `DATA-MODEL.md` | ER/DDL/软删/审计/ORM schema 权威口径 |
| 黄金集 | `GOLDEN-SET.md` | 领域硬规则逐条，期望写死数字边界 |
| 页面设计 | `PAGE-DESIGN.md` | IA / 路由表 / 页面↔验收锚点 |
| 页面布局稿 | `PAGE-LAYOUT.md` | 逐页区域/栅格/断点/四态/滚动归属 |
| 页面详设 | `PAGE-DETAIL.md` | 逐页区块/交互/硬阻断/GT/组件清单 |
| DESIGN | `DESIGN.md` | 视觉 token / 主题 / 布局框架唯一权威 |
| 前端层级规范 | `FRONTEND-RULES.md` | `.agents/rules/frontend.md` 骨架 |
| ADR | `ADR.md` | 选型/边界决策的追加日志 |
| 评审记录 | `REVIEW-RECORD.md` | 结论先行；Findings 分级；轮次与终止；实现前轻量形状；kind=pre/docs/plan/change |
| 变更记录 | `CHANGE-RECORD.md` | 一变更一文件：问题/AC/非目标/影响面/证据/回滚；状态与 depends 驱动 backlog |
| 测试方案 | `TEST-PLAN.md` | 测试金字塔/黄金集/NFR 映射/门禁清单 |
| 提交前自检 | `PRE-COMMIT-CHECKLIST.md` | 24 项打印版检查表 |
| 受理与澄清 | `01-REQUIREMENT.md` | T2 变更包：原始需求 + 第一性原理四问 + 假设/问题台账 |
| 变更证据 | `04-EVIDENCE.md` | T2 变更包：verify/baseline/browser 证据索引 |
| 变更记录 | `05-RECORD.md` | T2 变更包：改了什么/为什么/文档更新/决策/遗留 |

## 与七阶段产物的关系

- **T2 受理**：`01-REQUIREMENT.md` 是 Stage 0 的落盘模板；M/L/二义需求先过第一性原理四问与最多 3 个 P0 提问预算（技能 Stage 0.1），S 级不追问、直接按默认推进。
- **分期开发**：先写 `docs/01-需求/ROADMAP.md` 定阶段/视角与退出标准，再按阶段在 `prd/` 与 `frd/` 各写一份（多主题可拆多份）；FR/FP 编号全局唯一。存量平铺 `01-需求/PRD-*.md`、`FRD-*.md` 继续兼容，不强制迁移。业务定制型项目先写 `02-架构/架构骨架.md` 的最小不变量骨架，每期结束做形态对齐与架构腐化检查；方法见 [phased-development.md](../../phased-development.md)。
- **代码产物命名**：分期名/阶段号/期次只允许出现在文档名、ROADMAP、CR 元数据与 commit message；源码/测试/迁移/脚本文件名只编码 What，不带 `P1`/`P2.5`/`phase2`/`第2期`/`2026-q1`（见 `../naming-guard.md` 与 `skill` §6 命名铁律）。
- **PRD/FRD 的验收条目**最终收敛到 `02-spec.md` 的 AC，由 `docs-ready check` 机检；模板里的 AC 只做来源追溯，不另立第二套验收口径。
- **RUNTIME-FLOW 是派生活文档**：从代码回填，不进口径指纹；② 架构阶段写场景、业务步骤与失败分支，④ 实现阶段回填文件锚点与测试映射；模块 `AGENTS.md` 功能表只放指针，不复制链路正文。
- **PAGE-LAYOUT 的验收脚本**交给浏览器验收环节，判定证据写 `browser-evidence.json`；四项证据（入口/观察/截图/对照基准 + 工具）是该文件的补充检查清单。
- **TEST-PLAN 的门禁**用项目自己的命令（flaky 用重复运行确认）；不要另写一套门禁配置。
- **DEPLOYMENT 的「本地门禁清单」**只列本地命令（lint/typecheck/test/build），不生成 `.github/workflows`；需要提交前拦截时用可选 git hook。
- **PRE-COMMIT-CHECKLIST 的「落门禁」**指本地脚本/lint，不是 CI（对比说明）。
- **T2 变更包**目录是 `tmp/<run>/`；`04-EVIDENCE.md` / `05-RECORD.md` 在交付时落盘。
- **M/L 变更**落 `docs/07-治理/变更/CR-YYYYMMDD-<slug>.md`（`CHANGE-RECORD.md`）；S 级不建 CR，CHANGELOG 一行 + run 任务卡。CR 只放指针，规格正文仍在 01–06 阶段文档。
