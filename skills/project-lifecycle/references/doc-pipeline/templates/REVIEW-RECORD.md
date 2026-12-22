<!-- 来源：eng-doc-pipeline templates.md（2026-10-28 快照）；改编记录见 ../PROVENANCE.md -->

<!-- 模板：REVIEW-RECORD.md -->

## 评审记录模板（`docs/07-治理/评审记录/评审记录-YYYYMMDD-<主题>.md`）

> 一份记录同时服务四类评审：`kind=docs`（文档就绪，跨文档；口径部分，供 `docs-ready approve`）、`kind=pre`（实现前评审：口径可否冻结 + 方案可否批准，推荐；供 `docs-ready approve` 与 G12）、`kind=change`（终审，M/L 的 `done` 供 G12）与 `kind=plan`（方案批准，M/L 的 `doing` / `done` 供 G12；**已废弃但仍接受**）。判据归位见 [layers.md §5.7](../../layers.md)，分级、轮次与终止条件见 [layers.md §5](../../layers.md)。

### 终审记录形状（`kind=change`，完整形状不变）

```markdown
# 评审记录：<主题> ｜ YYYY-MM-DD

## 结论（先行）
<可 / 修复后可 / 不可>。评审范围：<N 份文档 / 本次变更 diff>；独立性：<独立上下文 / 同上下文（不计轮）>。

## 一、Findings

| id | severity | 位置（file:line） | 问题 | 根因 | 处置 | 判别证据 | 来源 |
|---|---|---|---|---|---|---|---|
| F1 | critical/high/medium/low | <file:line> | <问题> | <根因> | 修 / 需拍板 / 延（OP-01） / 接受（理由） | 红：<命令与失败断言>；绿：<命令> | human / agent / ocr-native / ocr-delegate |

> critical/high = blocking。medium/low 必须落 `开放项.md` 或 S 级 CR 的 id；无 id 不算延期。

## 二、需拍板项（仅处置 = 需拍板）

| id | 分歧 | 选项 A/B 与影响 | 拍板结果 |
|---|---|---|---|

## 三、轮次

| 轮次 | 日期 | 独立性 | 新增 blocking | 已修 | 延期 | 未决 blocking |
|---|---|---|---|---|---|---|
| R1 | YYYY-MM-DD | 独立 / 同上下文 | 0 | 0 | 0 | 0 |

> 终止：未决 blocking=0，且最近一轮新增 blocking=0（高风险信号要求最近连续两轮含首轮无新增，见 layers.md §5.3）。

## 四、关键数字清点
<实体数 / 模块数 / 用例数 / 参数值 —— 各文档间是否一致>

## 五、遗留开放项
<只引用 `开放项.md` 的 OP 编号，不复制正文>

<!-- 机读块：docs-ready approve 只接受 kind=docs|pre；docs-gate G12 接受 docs|pre|change|plan。status 只有 approved / changes-requested，blocking 必须等于未决 critical+high 数；head 与 CR 的 head 一致（不一致 E-CR-REVIEW-HEAD） -->
<!-- docs-review:begin -->
{"status":"<approved|changes-requested>","blocking":<数字>,"scope":"<new|takeover|feature>","kind":"<docs|pre|change|plan>","head":"<提交 sha>","reviewedAt":"<ISO8601>"}
<!-- docs-review:end -->
```

### 实现前评审形状（轻量，`kind=pre` / `docs` / `plan`）

> 实现前评审 = 结论（口径可否冻结 / 方案可否批准，各一句）+ 需拍板项 + blocking findings + 机读块；**不要求**完整 findings 表与轮次表。判据归位见 [layers.md §5.7](../../layers.md)。`kind=pre` 合并口径与方案；`kind=docs` 仅口径、`kind=plan` 仅方案（旧格式兼容）。

```markdown
# 评审记录：<主题> ｜ YYYY-MM-DD

## 结论（先行）
- 口径可否冻结：<可 / 修复后可 / 不可 / 不适用>
- 方案可否批准：<可 / 修复后可 / 不可 / 不适用>
独立性：<独立上下文 / 同上下文（不计轮）>。

## 需拍板项（仅处置 = 需拍板）

| id | 分歧 | 选项 A/B 与影响 | 拍板结果 |
|---|---|---|---|

## Blocking findings

| id | severity | 位置（file:line） | 问题 | 处置 | 判别证据 | 来源 |
|---|---|---|---|---|---|---|
| F1 | critical/high | <file:line> | <问题> | 修 / 需拍板 / 延（OP-01） / 接受（理由） | 红：<命令与失败断言>；绿：<命令> | human / agent / ocr-native / ocr-delegate |

## 遗留开放项
<只引用 `开放项.md` 的 OP 编号，不复制正文>

<!-- 机读块：docs-ready approve 只接受 kind=docs|pre；G12 接受 docs|pre|change|plan；head 与 CR 的 head 一致（不一致 E-CR-REVIEW-HEAD） -->
<!-- docs-review:begin -->
{"status":"<approved|changes-requested>","blocking":<数字>,"scope":"<new|takeover|feature>","kind":"<pre|docs|plan>","head":"<提交 sha>","reviewedAt":"<ISO8601>"}
<!-- docs-review:end -->
```
