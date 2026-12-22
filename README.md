# agent-engineering-skills

> 面向 AI 代理的工程技能集（通用 harness）：四个核心宿主无关纯技能 + 两个可选 Open Code Review 评审技能 + 一套零依赖文档门禁脚本。投进 `.agents/` 就能让**任何**支持 `SKILL.md` 的 harness 与模型按同一套规范接手、维护、交付项目。

简体中文 | [English](README.en.md)

## 这是什么

一套**不绑定任何 harness** 的工程规范与文档流水线，形态是纯目录：

- **技能正文**是 markdown（`SKILL.md` + `references/` + `assets/`），只用 Agent Skills 标准字段；
- **门禁脚本**是零 npm 依赖的单文件 Node 脚本，本地运行、exit code 判定；
- 没有插件清单、没有斜杠命令、没有 hooks、没有子代理名册——因此不需要为每个客户端做一次适配。给 Codex、pi、opencode、Claude Code、ZCode、DSH 或自研 agent 用，都是同一套文件。

## 技能清单

**四个核心技能，一个入口**：

| 技能 | 一句话 | 触发场景 |
|---|---|---|
| `project-lifecycle` | 项目全生命周期：勘察 → 立约 → 小步实施 → 复跑验证 → 落档交接；含 AGENTS 仓库 wiki、七阶段文档树与文档治理、可执行契约、外部评审接线、人类协作工作流 | 接手老项目、从零启动、加功能、修缺陷、维护、重构迁移、发版交接、整理文档 |
| `systematic-debugging` | 复现 → 缩小 → 假设 → 验证 → 根因 | 「这个 bug 说不通」「改了没用」 |
| `tdd` | 红 → 绿 → 重构，测行为不测实现 | 实现新功能、修缺陷要回归测试 |
| `verification-before-completion` | 完成前必须复跑门禁并贴真实输出 | 准备宣称「做完了 / 全绿」之前 |

**两个可选评审技能（Open Code Review，Apache-2.0）**：

| 技能 | 一句话 | 何时用 |
|---|---|---|
| `open-code-review` | OCR native 模式：OCR 自配 LLM 评审 workspace / commit / range / PR，输出逐行 finding 与行为分析 | 已配置 `ocr` provider，想要独立模型/进程的第二遍评审 |
| `open-code-review-delegate` | OCR delegation 模式：OCR 选文件与规则，宿主 agent 用当前模型评审 | 没有 OCR API key，或想复用现有模型；需在独立上下文运行才算独立评审 |

> 两者需要本机安装 `ocr` CLI（`npm i -g @alibaba-group/open-code-review`，Git ≥ 2.41）；native 需配置 LLM provider，delegation 不需要 OCR key；PR 模式额外需要 Python 3 与已登录 `gh`。它们是可选加速器，不装也能完整执行核心流程；接入规范见 `references/ai-code-review.md`。来源与许可见各技能目录 `PROVENANCE.md` / `LICENSE`。

`project-lifecycle` 是唯一入口，按需加载十一套 reference（渐进披露，不占常驻上下文；development / maintenance / verification / memory 四份按场景加载）：

| 能力 | reference | 何时加载 |
|---|---|---|
| AGENTS 仓库 wiki：根 + 一级模块两层，功能表 / schema 映射 / 并行防冲突 R1–R5 | `references/repo-wiki.md` | 建或校验仓库 wiki、多人并行 |
| 七阶段文档树：T0–T3 判据、建树/接手八步、变更联动、机检 → 独立评审 → 收据 | `references/docs-seven-phase.md` | 建文档基线、接手补文档、需求变更 |
| 变更记录（CR）：一变更一文件、bug/feature 同轨、backlog 四视图、存量迁移 | `references/change-records.md` | 建单、决定下一步做什么、清理进度总表 |
| 责任层义务卡：九层职责、单代理兜底、多代理组装、评审分级与收敛 | `references/layers.md` | 配置角色 / 多代理协作、判断能否关单 |
| 宿主形态适配：四种形态×九张义务卡绑定、节点契约、平台路径硬约束、自检清单、跨形态并发 | `references/host-adapters.md` | 接入新宿主、编排平台节点、单代理与平台形态并行改同一仓库 |
| 可执行契约：可机测默认机测、AC `auto/gate/manual`、稳定 ID 双向追溯、规范落门禁与反例、删条文前先红 | `references/executable-contracts.md` | 写 AC / 测试方案、把规范变成机检 |
| 外部 AI 评审接线：OCR native/delegation、claim 核实、severity 映射、独立性与降级 | `references/ai-code-review.md` | 接入 OCR、处理外部 finding |
| 人类协作工作流：单人开发 vs 团队成员分工、所有权、多分支并行与合并、冲突处置、main 常绿 | `references/team-workflow.md` | 自己开发或与团队成员分工、多分支并行合并、评审交接 |
| 业务驱动分期：滚动路线图、最小不变量骨架、业务价值纵切、每期架构腐化检查、业务定制型最小文档集 | `references/phased-development.md` | 业务定制型项目、一期一期开发、没有长期完整形态 |
| 文档三类治理：体积预算、拆册、读契约、版本快照、收缩与删除 | `references/documentation.md` | 文档越写越长、要做快照或归档 |
| 七阶段写作规范与 24 件模板（ROADMAP / PRD / FRD / ARCHITECTURE-SKELETON / API / DATA-MODEL / RUNTIME-FLOW / TEST-PLAN / CHANGE-RECORD …） | `references/doc-pipeline/` | 写具体文档时查条款与模板；分期路线图与 `prd/`、`frd/` 目录规范 |

自带零依赖机检脚本（可选加速器；没有 Node 就按 reference 的人工清单执行，标准不降）：

```bash
node .agents/skills/project-lifecycle/scripts/wiki-check.mjs <仓库根>   # AGENTS wiki 结构检查
node .agents/skills/project-lifecycle/scripts/docs-check.mjs <仓库根>   # 文档治理：死链/预算/frontmatter/版本/快照哈希/孤儿页
node .agents/skills/project-lifecycle/scripts/docs-check.mjs <仓库根> fix        # 重建 docs/README.md 索引区块
node .agents/skills/project-lifecycle/scripts/docs-check.mjs <仓库根> snapshot <doc> --next vX.Y   # 基线快照
```

## 安装

### npx 安装（npm）

```bash
npx agent-engineering-skills --dest <目标仓库>          # 项目级
npx agent-engineering-skills --user                    # 用户级
npx agent-engineering-skills --dest <目标仓库> --check  # 只检查差异，不写盘
```

包名 `agent-engineering-skills`；参数与 `install.mjs` 完全一致，npx 拉取的版本与仓库 `skills/` 同源。

### skills.sh（Agent Skills 目录）

```bash
npx skills add Wjl1224734792/agent-engineering-skills
```

只装一个技能：

```bash
npx skills add Wjl1224734792/agent-engineering-skills --skill project-lifecycle
```

### 本地投放（推荐）

```bash
# 项目级：装进 <目标仓库>/.agents/
node install.mjs --dest <目标仓库>

# 用户级：装进 ~/.agents/（该机器所有项目生效）
node install.mjs --user

# 只装部分技能
node install.mjs --dest <目标仓库> --only project-lifecycle,tdd

# 只检查差异，不写盘（有差异 exit 1，适合 CI/钩子）
node install.mjs --dest <目标仓库> --check

# 目标目录还不存在时（新建仓库、演练目录）显式加 --create
node install.mjs --dest <新目录> --create
```

投放结果：

```text
<目标仓库>/.agents/
├── skills/<六个技能>/
└── scripts/            # docs-ready / docs-gate / doc-snapshot / take-over / spec-check / doc/ / templates/ / lib/
```

（目标仓库自身的 `AGENTS.md` 与仓库 wiki 页不投放；`--only` 里有写错的技能名会给警告，不会静默跳过。）

`install.mjs` 幂等：逐文件比内容，一致就跳过；不删目标侧多余文件——整目录残留技能会以 `EXTRA` 报告，`--check` 会 exit 1。

### 手工复制（不用 Node 也能装）

```powershell
# PowerShell，项目级
$src = "<本仓库>"; $dst = "<目标仓库>\.agents"
New-Item -ItemType Directory -Force "$dst\skills","$dst\scripts" | Out-Null
Copy-Item "$src\skills\*" "$dst\skills" -Recurse -Force
Copy-Item "$src\scripts\*" "$dst\scripts" -Recurse -Force
```

```bash
# bash，用户级
repo="<本仓库>"; dst="$HOME/.agents"
mkdir -p "$dst/skills" "$dst/scripts"
cp -r "$repo"/skills/* "$dst/skills/"
cp -r "$repo"/scripts/* "$dst/scripts/"
```

### 各 harness 的技能目录

| Harness | 读哪里 | 说明 |
|---|---|---|
| Codex CLI | `<repo>/.agents/skills/`、`~/.agents/skills/` | 从启动目录逐级向上扫到仓库根；`~/.codex/skills` 是废弃旧路径 |
| pi | `<repo>/.agents/skills/`、`~/.agents/skills/` | 项目级需先 trust 该仓库；也读 `.pi/skills/` |
| opencode | `<repo>/.agents/skills/`、`~/.agents/skills/` | 也读 `.opencode/skills`、`.claude/skills`；`@技能名` 显式加载 |
| Claude Code | `.claude/skills/`、`~/.claude/skills/` | 不读 `.agents/`；软链或复制过去即可 |
| ZCode | `.agents/skills/`、`~/.agents/skills/`、`.zcode/skills/` | 同名技能按发现顺序首个生效 |
| DSH | `.agents/skills/`、`~/.agents/skills/` | 原生两条发现根 |
| 其它 | 按该 harness 的「技能目录」约定 | 只要认 `SKILL.md`，目录搬过去就能用 |

> 下表前六行是各 harness 的公开约定，会随其版本变化——以官方文档为准；`.agents/skills/` 是当前多数 harness 共同支持的路径。

> **接入后建议**：团队与平台 LOOP 场景对同一仓库统一给门禁命令加 `--strict`（如 `docs-gate.mjs <root> --strict`、`docs-ready.mjs <root> check --strict`），避免「一边 warning 一边 error」造成「本地过、平台不过」；本地可选加 `pre-commit` / `pre-push` hook 复跑同一组命令（做法见 `scripts/doc/README.md`「可选 git hook」），不新增 CI 配置。

## 门禁脚本怎么用

脚本全部零 npm 依赖，在**目标项目根**跑：

```bash
# 文档档位配置（缺省 1；3 = 启用七阶段文档树）
# <目标仓库>/.agents/docs.config.json
{ "docTier": 3, "docsGovernance": { "budgets": { "agents": 100 }, "strict": false } }

node .agents/scripts/doc/doc-init.mjs <root> --tier 3 --write   # 建 01..07 树 + 规则/设计目录（幂等）
node .agents/scripts/docs-gate.mjs <root> init                  # 治理分层 + 自动索引区块
node .agents/scripts/docs-gate.mjs <root>                       # G1–G12 治理门禁
node .agents/scripts/docs-gate.mjs <root> backlog [--topo] [--stale N] [--conflicts]   # 变更待办 / 依赖拓扑
node .agents/scripts/spec-check.mjs <root>                      # opt-in AC↔@ac 追溯（未发现 AC-### 自动跳过）
node .agents/scripts/doc/doc-check.mjs <root>                   # T1 / 索引 / 死链
node .agents/scripts/docs-ready.mjs <root> init --scope new --write   # 声明文档范围
node .agents/scripts/docs-ready.mjs <root> check                # 就绪机检
node .agents/scripts/docs-ready.mjs <root> approve --review <评审记录>  # 签发收据
node .agents/scripts/doc-snapshot.mjs <doc> --next v1.1 --note "..."   # 基线快照（幂等）
```

全部支持 `--json`；exit 0 = 通过（允许 warning）/ 1 = 有 error / 2 = 用法错误。

## 不做的事

- 不做 CI/CD：门禁一律本地跑，产物是 exit code 与收据文件。
- 不注册角色、不派子代理：技能是规范与流程，执行者是当前代理；宿主能派子代理就用，没有就串行。角色到义务的映射见 `references/layers.md`，不按角色名写死。
- 不生成第二份正文：同一规范只在一处定义，其它位置只留指针。

## 开发本仓库

```bash
node --test tests/                                  # 投放集契约 + 断链 + 门禁脚本端到端 + 投放器
node --test skills/project-lifecycle/scripts/tests/  # 技能自带机检脚本
```

仓库结构与红线见 [AGENTS.md](AGENTS.md)；路线图与分期文档见 [ROADMAP.md](ROADMAP.md)、[prd/](prd/)、[frd/](frd/)；变更记录见 [CHANGELOG.md](CHANGELOG.md)。

## 许可

MIT，见 [LICENSE](LICENSE)。`skills/open-code-review/` 与 `skills/open-code-review-delegate/` 为上游 Open Code Review 技能原样引入，Apache-2.0，见各目录 `LICENSE` 与 `PROVENANCE.md`。
