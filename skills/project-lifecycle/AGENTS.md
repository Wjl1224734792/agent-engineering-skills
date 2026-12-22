# project-lifecycle AGENTS.md

> 定位：项目全生命周期技能正文与按需参考；本页是 `skills/` 下的子模块 wiki。全局红线见根 [AGENTS.md](../../AGENTS.md)（不复制），兄弟模块见 [skills/AGENTS.md](../AGENTS.md)。

## 服务与功能（本模块 wiki 索引）

| 入口 / 能力 | 一句话职责 | 入口文件 / 目录 | 关键依赖 | 详细文档 |
|---|---|---|---|---|
| 技能入口 | 七步工作环、模式路由、任务卡、完成定义、能力降级、反模式 | `SKILL.md` | 无（纯指令） | `SKILL.md` |
| 文档治理与就绪 | 活/记录/基线三类、预算、拆册、快照、就绪门禁 | `references/documentation.md` | 文档门禁脚本 | `references/documentation.md` |
| 七阶段文档树 | T0–T3 判档、建树/接手、变更联动、评审闭环 | `references/docs-seven-phase.md` | `docs-gate.mjs` / `docs-ready.mjs` | `references/docs-seven-phase.md` |
| 变更记账（CR） | 一变更一文件、状态机、backlog、存量迁移 | `references/change-records.md` | `docs-gate.mjs` | `references/change-records.md` |
| 责任层与评审 | 九层义务卡、severity、判别证据、轮次收敛 | `references/layers.md` | 评审记录模板 | `references/layers.md` |
| 宿主形态适配 | 四种形态×九张义务卡绑定、节点契约模板、平台路径硬约束、自检清单、跨形态并发 | `references/host-adapters.md` | 无 | `references/host-adapters.md` |
| 可执行契约 | 可机测默认机测、AC 分类、追溯、规范落门禁与反例、删条文前先红 | `references/executable-contracts.md` | `spec-check.mjs`（opt-in） | `references/executable-contracts.md` |
| 外部 AI 评审 | OCR native/delegation 接线、claim 核实、独立性与降级 | `references/ai-code-review.md` | `open-code-review*` 技能、`ocr` CLI | `references/ai-code-review.md` |
| 人类协作工作流 | 单人 / 团队分工、多分支并行合并、冲突处置、main 常绿 | `references/team-workflow.md` | 无 | `references/team-workflow.md` |
| 业务驱动分期 | 滚动路线图、最小不变量骨架、业务价值纵切、每期腐化检查、业务定制最小文档集 | `references/phased-development.md` | `doc-pipeline/templates/` | `references/phased-development.md` |
| 仓库 wiki | 根 + 模块 + 子模块页、功能表、数据资产、R1–R5 防冲突 | `references/repo-wiki.md` | `wiki-check.mjs` | `references/repo-wiki.md` |
| 七阶段写作规范与模板 | SSOT 地图、必含项、24 件模板（含 ROADMAP / PRD / FRD / ARCHITECTURE-SKELETON） | `references/doc-pipeline/README.md` | `references/doc-pipeline/templates/` | `references/doc-pipeline/README.md` |
| 模板资产 | 任务卡、决策记录、维护报告、交接、项目简报、PR 描述 | `assets/` | 无 | `assets/task-brief.md` |
| 降级 / 反模式 / 变更历史 | 能力降级表、完整反模式清单、规范版本记录（SKILL 主文件瘦身后的下沉参考） | `references/fallbacks.md`、`references/anti-patterns.md`、`references/skill-changelog.md` | 无 | `references/fallbacks.md` |
| 机检脚本 | 仓库 wiki 结构检查、文档治理检查 | `scripts/wiki-check.mjs`、`scripts/docs-check.mjs` | 零 npm 依赖（`scripts/lib.mjs`） | `scripts/tests/` |

## 局部目录与依赖方向

```text
project-lifecycle/
├── SKILL.md                  # 唯一入口；正文只留指针与底线
├── AGENTS.md                 # 本页（子模块 wiki）
├── references/               # 按需加载的规范正文；doc-pipeline/ 是写作规范与模板唯一副本
├── assets/                   # 任务卡 / ADR / 交接 / 维护报告 / PR 描述模板
└── scripts/                  # wiki-check / docs-check + 自带测试（零 npm 依赖）
```

依赖方向：`SKILL.md` → `references/` 按需加载 → 目标仓 `.agents/scripts/`（可选门禁）。技能之间不互相复制正文；同一规范只保留一份正文，其余位置只留指针。

## 局部命令

```bash
node --test tests/                                         # 仓库契约测试（含本技能断链/投放契约）
node --test skills/project-lifecycle/scripts/tests/        # wiki-check / docs-check 自带测试
node skills/project-lifecycle/scripts/wiki-check.mjs .      # 本仓库 wiki 结构检查
node skills/project-lifecycle/scripts/docs-check.mjs .      # 本仓库文档治理检查（适用时）
```

## 局部红线

- 本技能正文只用 Agent Skills 标准 frontmatter（`name` / `description`），不放宿主插件格式或宿主专有名词。
- `references/doc-pipeline/` 是七阶段写作规范与模板的唯一副本；其他位置只写指针。
- 新增 reference/模板必须同步 `SKILL.md` §16 索引，并保持相对链接可达（`tests/skills-integrity.test.mjs` 机检）。
- 脚本保持零 npm 依赖（只 `node:` 内置模块），改规则必须同批补正反例测试。
