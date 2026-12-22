# skills AGENTS.md

> 定位：四个宿主无关技能的正文源，纯 `SKILL.md + references/assets/scripts` 目录形态。全局红线见根 [AGENTS.md](../AGENTS.md)（不复制）。

## 服务与功能（本模块 wiki 索引）

| 技能 | 一句话职责 | 入口 | 关键依赖 | 详细文档 |
|---|---|---|---|---|
| `project-lifecycle` | 项目全生命周期规范：接手/新建/功能/缺陷/维护/演进/发布 + AGENTS 仓库 wiki + 七阶段文档树（T0–T3）+ 变更记录（CR）+ 责任层义务卡 + 文档三类治理 + 可执行契约 + 外部评审接线 + 人类协作工作流 | `project-lifecycle/SKILL.md` | `project-lifecycle/scripts/wiki-check.mjs`、`project-lifecycle/scripts/docs-check.mjs` | `project-lifecycle/references/docs-seven-phase.md`、`project-lifecycle/references/change-records.md`、`project-lifecycle/references/layers.md`、`project-lifecycle/references/host-adapters.md`、`project-lifecycle/references/executable-contracts.md`、`project-lifecycle/references/ai-code-review.md`、`project-lifecycle/references/team-workflow.md` |
| `systematic-debugging` | 系统化调试纪律：复现 → 缩小 → 假设 → 验证 → 根因 | `systematic-debugging/SKILL.md` | 无 | — |
| `tdd` | 测试先行纪律：红 → 绿 → 重构，测行为不测实现 | `tdd/SKILL.md` | 无 | — |
| `verification-before-completion` | 完成前验证纪律：必须复跑门禁并贴真实输出 | `verification-before-completion/SKILL.md` | 无 | — |
| `open-code-review` | 上游 Open Code Review native 模式：OCR 自配 LLM 评审 workspace / commit / range / PR，输出 finding 与行为分析（Apache-2.0，需 `ocr` CLI） | `open-code-review/SKILL.md` | `open-code-review/scripts/review_pr.py`（仅 PR 模式，Python 标准库 + `gh`） | `open-code-review/PROVENANCE.md` |
| `open-code-review-delegate` | 上游 Open Code Review delegation 模式：OCR 选文件/规则，宿主模型评审（无需 OCR LLM key） | `open-code-review-delegate/SKILL.md` | `ocr` CLI | `open-code-review-delegate/PROVENANCE.md` |

> 投放后脚本路径变成 `.agents/scripts/...`；本表按仓库根相对路径书写，便于机检。

> 子模块页：`project-lifecycle/` 的目录、references / assets / scripts 细分见 [project-lifecycle/AGENTS.md](project-lifecycle/AGENTS.md)。

## 局部目录与依赖方向

```text
skills/
├── <技能>/SKILL.md          # 唯一入口，frontmatter 只含 name/description（可带 license/compatibility/metadata）
├── project-lifecycle/AGENTS.md  # 子模块页：references / assets / scripts 索引
├── project-lifecycle/scripts/  # 技能自带机检脚本（随技能一起投放）
└── project-lifecycle/references/doc-pipeline/  # 七阶段写作规范与 24 件模板，其它位置只引用不复刻
```

依赖方向：技能正文 → 本技能 `references/`（按需加载）→ 目标仓 `.agents/scripts/`（可选门禁脚本）。技能之间不互相引用正文；同一规范只有一份正文，其余位置只留指针。

## 局部命令

```bash
node --test tests/dropin-skills.test.mjs      # 投放清单与 frontmatter 契约
node --test tests/skills-integrity.test.mjs   # 断链与脚本 import
node --test skills/project-lifecycle/scripts/tests/   # 技能自带机检脚本
```

## 局部红线

- 新增技能必须同时：建目录、写 SKILL.md、登记 `tests/dropin-skills.test.mjs`、更新根 README 技能表。
- 技能正文不得出现宿主专有名词（`steward` / 插件名 / 斜杠命令 / 子代理名册），由 `tests/dropin-skills.test.mjs` 机检。
- `project-lifecycle/references/doc-pipeline/` 是七阶段写作规范与模板的唯一副本；其他位置只写指针，不复制正文。
- 第三方引入的技能（`open-code-review` / `open-code-review-delegate`）整目录保持上游原样，附 `LICENSE` 与 `PROVENANCE.md`；升级时整目录替换并更新来源提交 SHA，不在本地改正文。
