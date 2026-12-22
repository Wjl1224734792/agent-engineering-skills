# PR 描述模板

> 团队协作时每个 CR 一分支/PR；单人可直接用作提交说明。规则见 `references/team-workflow.md`。

## 关联

- CR：`docs/07-治理/变更/CR-YYYYMMDD-<slug>.md`（S 级写任务卡/CHANGELOG）
- AC：AC-### / 任务卡编号
- spec 指针：`docs/...`（有口径变更时）

## 改了什么 / 为什么

<2–4 行摘要；不复制规格正文>

## 验证证据

- 命令：`<完整命令>`（工作目录：`<路径>`）
- 结果：exit 0 / 失败（如实写）
- 关键输出：<2–5 行>
- AC 逐条：AC-### → auto/gate/manual 证据
- 时间/环境：<YYYY-MM-DD HH:mm> / <本地或 CI / 版本>

## 文档与影响面

- 更新的文档：<README / AGENTS wiki / 契约 / CHANGELOG / 其他>
- 兼容性与迁移：<无 / 说明>
- 越界文件：<无 / 说明>

## 风险与回滚

<最坏情况、触发条件、回滚步骤；低风险写「无」>

## 评审

- 评审记录：`docs/07-治理/评审记录/评审记录-YYYYMMDD-<主题>.md`
- 评审方式：<独立上下文 / 未独立评审（单上下文）>
- blocking：<数字>；轮次：<R1/R2/...>

## 合并前检查

- [ ] 已 rebase 到最新 main，无未解决冲突；解冲突后已重跑门禁
- [ ] `test` / `lint` / `format` / `typecheck` / `docs-gate`（启用了 AC 约定时含 `spec-check`）在最新提交通过
- [ ] AC 证据、文档 / CHANGELOG / CR / AGENTS wiki 同批更新；口径变更就绪凭据有效
- [ ] 评审已完成：M/L 的 blocking=0 且按 layers.md §5.3 分档收敛（普通最近一轮无新增；高风险连续两轮；独立或单上下文如实记录）
- [ ] 合并后确认 main 仍绿；清理分支与临时状态
