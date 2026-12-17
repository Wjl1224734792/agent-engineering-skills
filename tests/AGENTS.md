# tests AGENTS.md

> 定位：本仓库的契约测试套件（零依赖、临时目录端到端）。全局红线见根 [AGENTS.md](../AGENTS.md)（不复制）。

## 服务与功能（本模块 wiki 索引）

| 测试文件 | 一句话职责 | 入口 | 关键依赖 | 详细文档 |
|---|---|---|---|---|
| `dropin-skills.test.mjs` | 投放集完整性、Agent Skills frontmatter 契约、第三方 LICENSE/PROVENANCE、门禁脚本零 npm 依赖 | `dropin-skills.test.mjs` | `skills/`、`scripts/` | `skills/AGENTS.md` |
| `skills-integrity.test.mjs` | 技能 markdown 相对链接可达、脚本目录可解析、frontmatter 只用标准键 | `skills-integrity.test.mjs` | `skills/` | `skills/AGENTS.md` |
| `docs-gate.test.mjs` | `docs-gate.mjs` G1–G12 / init / fix / backlog 与 `doc-snapshot.mjs` 端到端 | `docs-gate.test.mjs` | `scripts/docs-gate.mjs`、`scripts/doc-snapshot.mjs` | `scripts/AGENTS.md` |
| `docs-ready.test.mjs` | 文档范围声明 / 机检 / 评审批准 / 收据签发与失效、CR 与运行链路排除 | `docs-ready.test.mjs` | `scripts/docs-ready.mjs` | `scripts/AGENTS.md` |
| `doc-check.test.mjs` | T1 文档检查、索引与死链检查 | `doc-check.test.mjs` | `scripts/doc/doc-check.mjs` | `scripts/AGENTS.md` |
| `install.test.mjs` | 投放器幂等、`--check` / `--only` / `--create`、旧技能 EXTRA 告警、OCR 技能投放 | `install.test.mjs` | `install.mjs` | `README.md` |
| `package.test.mjs` | npm 包版本 = CHANGELOG、bin 目标存在、files 含 skills/scripts、无运行时依赖 | `package.test.mjs` | `package.json` | `README.md` |
| `spec-check.test.mjs` | opt-in `AC-###` ↔ `@ac` 追溯机检：跳过、通过、缺验证、孤儿引用、manual 无理由、禁用 | `spec-check.test.mjs` | `scripts/spec-check.mjs` | `skills/project-lifecycle/references/executable-contracts.md` |

## 局部目录与依赖方向

```text
tests/
├── AGENTS.md              # 本页（模块 wiki）
├── dropin-skills.test.mjs # 投放集与 frontmatter 契约
├── skills-integrity.test.mjs
├── docs-gate.test.mjs / docs-ready.test.mjs / doc-check.test.mjs
├── install.test.mjs / package.test.mjs
└── spec-check.test.mjs    # 新增机检脚本的正反例
```

测试用 `node:test` + `os.tmpdir()` 临时项目跑真实进程；不 mock 文件系统、不依赖网络、不修改仓库内真实文档。

## 局部命令

```bash
node --test tests/                                  # 全量契约测试（唯一门禁）
node --test skills/project-lifecycle/scripts/tests/ # 技能自带脚本测试
```

## 局部红线

- 新增门禁脚本 / 规则必须同批补**正例 + 反例**测试（违规必须红，合规必须绿）。
- 新增 / 删除技能必须同步 `DROPIN_SKILLS`、README 技能表与投放测试。
- 测试不得依赖网络、真实密钥或仓库外绝对路径；临时目录用完即清理。
- 修改技能正文 / 断链规则后，运行全量测试与投放演练（见根 `AGENTS.md` DoD）。
