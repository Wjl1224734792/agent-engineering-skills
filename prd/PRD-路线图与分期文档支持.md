# agent-engineering-skills 产品需求文档 PRD-P2-路线图与分期文档支持 v1.0

> 阶段：P2（对应 `../ROADMAP.md`）｜ 版本：v1.0 ｜ 日期：2026-12-17 ｜ 状态：基线 ｜ 定位：本阶段研发/测试/验收统一依据
> 例外说明：本仓库不维护目标项目的完整七阶段 `docs/` 树，因此按根级 `prd/`、`frd/` 组织；技能推荐的目标项目结构仍是 `docs/01-需求/ROADMAP.md` + `docs/01-需求/prd/` + `docs/01-需求/frd/`。

一句话定义：**路线图 + 分期 PRD/FRD 目录规范 + 递归机检 = 让技能集与目标项目都能按阶段开发。**

## 1. 文档概述

### 1.1 项目背景

现有文档流水线的 `docs/01-需求/` 只约定 PRD 与 FRD 两份文档，实际项目（如多期交付的业务系统）会同时存在多个阶段的 PRD/FRD，平铺在一个目录会迅速膨胀且难以看清「先做哪期、每期交付什么、什么算完成」。同时技能集缺少路线图模板，目标项目无法把阶段目标、范围、退出标准与对应 PRD/FRD 关联起来；用户也难以判断下一步该做哪一期。

### 1.2 产品目标

1. **分期可表达**：项目可以用一份 `ROADMAP.md` 描述阶段目标、范围、退出标准、依赖和每期 PRD/FRD 指针，阶段边界清晰。
2. **目录可扩展**：PRD/FRD 分别落 `docs/01-需求/prd/` 与 `docs/01-需求/frd/`，一阶段可有多份（按主题拆分），存量平铺目录继续工作。
3. **机检可验证**：`docs-ready` 递归识别子目录中的 PRD/FRD，跳过 `history/`、`archive/`、`_draft/` 等非现版目录；多个 PRD 缺路线图时给出 warning；追踪校验覆盖子目录。
4. **本仓库可分期**：本仓库自身有 `ROADMAP.md` + `prd/` + `frd/`，后续阶段按同一套结构推进。

### 1.3 范围

**In：**
- 新增 `ROADMAP.md` 模板（阶段总览、阶段说明、依赖/风险、变更规则、非目标），模板库 22 → 23 件。
- 规定 PRD/FRD 推荐路径 `docs/01-需求/prd/PRD-<阶段>-<主题>.md`、`docs/01-需求/frd/FRD-<阶段>-<主题>.md`；PRD/FRD 模板增加阶段与路线图指针（可选字段，兼容单期项目）。
- `docs-state` 递归扫描 `docs/01-需求`（跳过 `history/`、`archive/`、`_draft/`、`变更/`、`评审记录/`、`adr/`、`templates/`、`assets/`），PRD/FRD 按 basename 匹配；`checkTraceability` 递归合并；多个 PRD 缺路线图给 `W-ROADMAP-MISSING` warning（不阻断）。
- `doc-init` 创建 `docs/01-需求/prd/`、`docs/01-需求/frd/` 骨架；`doc-pipeline/README.md`、`templates/README.md`、`docs-seven-phase.md`、`SKILL.md`、README、AGENTS 同步。
- 本仓库根级 `ROADMAP.md`、`prd/`、`frd/` 项目文档与根 AGENTS 索引。

**Out：**
- 不强制存量项目迁移平铺 PRD/FRD；不改 `docs-gate` G1–G12 结构门禁。
- 不新增技能、不引入 npm 依赖、不生成 CI 配置。
- 不实现路线图/文档自动生成、不实现按阶段自动排期或任务拆分。
- 不提前编写 P3/P4 阶段的 PRD/FRD 细节。

### 1.4 目标用户 / 角色

- **仓库维护者（单人开发）**：用路线图规划版本阶段，用 PRD/FRD 记录当前阶段范围与验收标准。
- **团队成员（多人分工）**：按阶段 PRD/FRD 分工，按阶段退出标准合并与验收，避免同时改同一需求基线。
- **技能消费者（目标项目）**：在 `docs/01-需求/` 使用同一套路线图 + `prd/` + `frd/` 结构，由 `docs-ready` 机检与评审收口。

## 2. 术语与技术选型基线

| 术语 | 含义 |
|---|---|
| ROADMAP | 分期路线图：阶段目标、范围、退出标准、依赖与 PRD/FRD 指针；不是任务清单/甘特图 |
| PRD | 产品需求文档：回答为什么做、给谁做、本阶段做成什么样算成功 |
| FRD | 功能需求文档：把 PRD 的 FR 展开成功能点级行为规格，供研发与测试使用 |
| 阶段（Phase） | 一次可独立验收交付的范围单元，用 `P1/P2/...` 或 `Now/Next/Later` 表示 |
| 全局编号 | FR/FP 编号跨阶段唯一、不因新阶段重置，保证跨期追溯链不断裂 |

技术基线：纯 Agent Skills 正文 + 零 npm 依赖 Node 脚本；复用现有 `docs-ready` / `docs-gate` / `doc-check` 与 `tests/` 契约测试；不绑定宿主。

## 3. 角色与权限矩阵

| 角色 | 核心权限 | 数据范围 |
|---|---|---|
| 仓库维护者 | 更新 ROADMAP/PRD/FRD、模板与脚本、跑测试与发布 | 整个仓库 |
| 团队成员 | 按阶段 PRD/FRD 开发、提交变更、按门禁复跑 | 授权阶段与分支范围 |
| 技能消费者 | 在目标项目按模板创建/维护文档，运行门禁脚本 | 目标项目 `.agents/` 与 `docs/` |

## 4. 功能需求

### FR-1 路线图模板与阶段结构
- 输入：项目愿景、成功标准、阶段划分与每期目标/范围/退出标准。
- 规则：模板包含阶段总览表（阶段｜目标｜范围 In-Out｜状态｜PRD｜FRD｜退出标准｜依赖｜依据）、阶段说明、跨阶段依赖与风险、变更规则、非目标；状态枚举固定；不写任务清单与无依据日期。
- 异常：阶段缺 PRD/FRD 指针或退出标准时在评审中打回（人工/评审项，不新增硬门禁错误）。
- AC-001 [gate]：模板库存在 `ROADMAP.md` 且模板计数为 23；模板包含阶段总览与退出标准/依赖/指针字段。

### FR-2 PRD/FRD 分期目录与模板字段
- 输入：某阶段的 PRD/FRD 内容。
- 规则：PRD 推荐路径 `docs/01-需求/prd/PRD-<阶段>-<主题>.md`，FRD 推荐路径 `docs/01-需求/frd/FRD-<阶段>-<主题>.md`；PRD/FRD 头部可填阶段与路线图/PRD 指针（可选，单期项目可省略）；FR/FP 编号全局唯一。
- 异常：平铺旧文件 `docs/01-需求/PRD-*.md`、`FRD-*.md` 继续兼容，不强制迁移。
- AC-002 [gate]：文档规范与模板落位说明包含 `prd/`、`frd/` 路径；模板旧平铺路径不再作为唯一推荐。

### FR-3 docs-ready 递归扫描与兼容
- 输入：`docs/01-需求/` 及其子目录的 markdown 文件、`.agents/docs-state.json`。
- 规则：递归扫描阶段目录，跳过 `history/`、`archive/`、`_draft/`、`变更/`、`评审记录/`、`adr/`、`templates/`、`assets/`；PRD/FRD 匹配按 basename；追溯校验递归合并 PRD/FRD；多个 PRD 且缺路线图时输出 `W-ROADMAP-MISSING` warning，不阻断。
- 异常：旧 state 快照仍按初始化时的 groups 检查，不回溯报错；单个 PRD 项目不因缺路线图告警。
- AC-003 [auto]：子目录 PRD/FRD 能通过 `docs-ready check`，history/archive/_draft 中的占位内容不报错。
- AC-004 [auto]：两个 PRD 缺路线图时 warning 包含 `W-ROADMAP-MISSING`，补 `ROADMAP.md` 后 warning 消失。

### FR-4 模板、规范与仓库文档同步
- 输入：本次模板/规范/脚本变更。
- 规则：`templates/README.md`、`doc-pipeline/README.md`、`docs-seven-phase.md`、`SKILL.md`、`README.md`、`README.en.md`、`skills/AGENTS.md`、`skills/project-lifecycle/AGENTS.md` 同步模板计数（23）与目录规范；本仓库根级 `ROADMAP.md`、`prd/`、`frd/` 文档与根 `AGENTS.md` 索引更新。
- 异常：任一断链/计数不一致由 `tests/skills-integrity.test.mjs`、`tests/dropin-skills.test.mjs` 或 `wiki-check` 拦截。
- AC-005 [gate]：`node --test tests/` 全绿；`wiki-check` 0 error/0 warning；投放演练 `--check` 一致。

### FR-5 本仓库分期文档落地
- 输入：本仓库当前阶段 P2 的范围与验收标准。
- 规则：根级 `ROADMAP.md` 记录 P1–P4 阶段与 P2 当前状态；`prd/PRD-路线图与分期文档支持.md` 与 `frd/FRD-路线图与分期文档支持.md` 建立 FR→FP→AC 映射；明确本仓库根级结构的例外原因。
- 异常：不虚构市场/用户故事；未启动阶段只写方向与退出标准，不提前写细节 PRD/FRD。
- AC-006 [manual]：根 `AGENTS.md` 文档索引包含路线图/PRD/FRD 指针，且三份文档内容与本次实现一致（人工/评审核对）。

## 5. 非功能需求

- **兼容性**：不破坏存量平铺 PRD/FRD 项目；旧 `.agents/docs-state.json` 不报错。
- **可维护性**：模板与规范只在 `doc-pipeline/` 保留一份正文，其它位置只放指针。
- **零依赖**：不新增 npm 依赖；脚本只用 `node:` 内置模块。
- **可验证性**：新增行为均有正例/反例测试；模板/文档变更随测试与投放演练验证。

## 6. 核心业务流程

1. 维护者在 `ROADMAP.md` 增/改阶段，写清目标、范围、退出标准与 PRD/FRD 指针。
2. 按阶段在 `docs/01-需求/prd/`、`docs/01-需求/frd/` 写 PRD/FRD（或本仓库根级 `prd/`、`frd/`）。
3. `docs-ready init/check` 递归扫描并校验必填件、占位/空壳、追溯与路线图 warning。
4. 独立评审 → 签发收据 → 按阶段实现与验证 → 阶段 `done` 时更新路线图状态与退出标准证据。
5. 阶段边界/范围变化更新路线图 + PRD/FRD + CR，并重跑就绪检查。

## 7. 验收 Checklist（一票否决）

- [ ] 模板库新增 `ROADMAP.md`，文档与 README/AGENTS 计数同步为 23。
- [ ] `docs/01-需求/prd/` 与 `docs/01-需求/frd/` 规范、模板头部字段与旧平铺兼容说明齐全。
- [ ] `docs-state` 递归扫描、跳过目录、basename 匹配、traceability 递归、`W-ROADMAP-MISSING` 均有测试覆盖且全绿。
- [ ] 本仓库根级 `ROADMAP.md`、`prd/`、`frd/` 与根 AGENTS 索引同步。
- [ ] `node --test tests/`、技能脚本测试、`wiki-check`、投放演练全部通过。

## 8. 分期路线

- P1：已完成（v3.5.0 工程化基线）。
- P2：本 PRD 覆盖（v3.6.0 分期开发文档体系）。
- P3/P4：按 `../ROADMAP.md` 规划，待阶段启动时再写对应 PRD/FRD。
