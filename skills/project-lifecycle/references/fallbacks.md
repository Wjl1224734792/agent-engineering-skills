# 能力降级（任何 harness 都能用）

> 由 [SKILL.md](../SKILL.md) 拆出的能力降级表；缺少某项能力时按本表替代，**标准不降**。不得假装命令已运行、测试已通过或评审已完成。

| 缺少的能力 | 替代做法 | 不得 |
|---|---|---|
| Shell / 命令执行 | 用文件工具编辑；把命令与预期输出写进交接，请用户执行 | 假装命令已运行 |
| 测试框架 | 最小冒烟脚本或手工清单，记录步骤与结果 | 宣称"测试通过" |
| Git | 改动前带时间戳备份，手工生成 diff | 覆盖无法恢复的文件 |
| 网络 | 标注"外部事实未核实"；优先仓库锁文件与本地文档 | 编造版本号或 API 行为 |
| 子代理 | 串行执行全部阶段 | 伪造并行或委派 |
| 独立评审上下文 | 新开只读会话 / 外部评审 / 人工复核；都没有就如实记录「未独立评审（单上下文）」 | 自查冒充复审轮次，或伪造 blocking=0 |
| 持久化 | 结束时输出完整交接块 | 把关键决策留在对话里 |
| 只读权限 | 产出计划、补丁建议与验证步骤 | 声称已修改或已验证 |
| 文档门禁脚本 | 按 [documentation.md §8.2](documentation.md) 的清单人工逐项核对 | 跳过核对就宣称"文档没问题" |
| 文档就绪门禁脚本 | 按 [documentation.md §8.1](documentation.md) 逐项人工核对 + 独立评审记录 + 自写凭据（状态 / 指纹 / 评审链接 / 时间） | 跳过核对就宣称"文档就绪" |
| 七阶段建树 / 治理脚本 | 按 [docs-seven-phase.md §3](docs-seven-phase.md) 八步人工建树、§6 的人工核对清单 | 建空目录充数，或宣称跑过没装的脚本 |
| 机检脚本（wiki-check / docs-check / guard-naming） | 按 [repo-wiki.md §7](repo-wiki.md)、[documentation.md §8.2](documentation.md)、[doc-pipeline/naming-guard.md](doc-pipeline/naming-guard.md) 的人工清单逐项核对，把结论写进交付记录 | 因为没跑脚本就少查一项，或假装跑过 |
| 变更台账 / backlog 视图 | 按 [change-records.md §6](change-records.md) 人工读 `变更/*.md` 的 `status` / `priority` / `depends`，自己排序 | 手写一份进度总表充数 |
| 外部评审器（OCR 等） | 用独立上下文/人工评审清单；输出当 claim 逐条核实后写 REVIEW-RECORD | 假装跑过 OCR；把输出直接当 blocking=0 |
| 追溯机检（spec-check） | 按 [executable-contracts.md §2–§5](executable-contracts.md) 人工核对 AC 与测试/检查映射 | 跳过核对就宣称可机测已覆盖 |
| frontmatter / 元数据 | 用文档头部一张表等价承载 read / version / status | 假装元数据存在 |
