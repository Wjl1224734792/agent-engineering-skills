# 来源说明（open-code-review-delegate）

- 上游：<https://github.com/alibaba/open-code-review>
- 技能路径：`skills/open-code-review-delegate/`
- 同步提交：`398f4349cfa8be58c25c0a988ad5db1def5bd528`（2026-11-22）
- 同步日期：2026-12-17
- 许可证：Apache-2.0（见同目录 `LICENSE`）
- 修改：正文原样引入，未改动；如上游更新，整目录替换并更新本文件。

运行前提：本机需安装 `ocr` CLI（`npm install -g @alibaba-group/open-code-review`）；delegation 模式不要求 OCR 自己的 LLM key，由宿主 agent 用当前模型评审 OCR 选出的文件与规则。
