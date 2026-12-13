# exam-quiz — 手机刷题

打开 <https://brucewayne0107.github.io/exam-quiz/>，选书、按章节 / 没做过的 / 错题本 / 随机刷选择题，答完看解析。进度存在本机浏览器（可导出 / 导入）。

- 题库：`data/*.bin`（gzip + 简单加扰，挡爬虫），由私有项目「知识卡片」的 `WIP/pages/export_quiz.py` 从书里导出，**不要手改**。
- 图解：`data/viz.json` 列出有图解的书，`data/<书>.viz.bin`（同样 gzip + 加扰）是 {题号: 图解}，由 `viz.js` 画成卡片（判断路径 / 时间线 / 计算 / 拆分 / 对比 / 分录 / 公式 + 要背）。四本书（TCP、AUD、FAR、REG）都有。源文件和生成脚本在私有项目文件 `tcp-viz/`，**不要手改 bin**。
- 许可：题目与解析 `data/` 按 CC BY-SA 4.0（见 `data/LICENSE.md`）；网页代码按 AGPL-3.0（见 `LICENSE`）。
