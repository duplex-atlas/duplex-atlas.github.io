# Duplex Atlas · 全双工语音评测图谱

[English](./README.md) · 简体中文

Duplex Atlas 汇集公开论文和厂商报告中的全双工语音评测结果。你可以查看模型在用户插话后多久停声、听到“嗯哼”时是否继续说话，以及它能否在对话中完成任务。首页默认展示真实插话后的停声时间。[打开中文网站](https://duplex-atlas.github.io/zh/) · [英文首页](https://duplex-atlas.github.io/)

## 按场景查看和对比结果

1. **选择对话场景。** 试试打断模型，再切换到它说话时轻声附和。前者看模型多少秒后停声，后者看模型听到附和后继续说话的比例。[查看停声时间](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=stop#explore) · [查看附和结果](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=bc#explore)
2. **在一张表里读同一份报告。** 每行是一个受测模型版本，每个指标各占一列。点列头可按该指标排序，箭头标明越高越好或越低越好。切换报告可以查看另一次评测及其实验条件。「未收录」表示缺少数值，实测的零值显示为 0。手机端可展开「更换报告、排序与筛选」来调整这些选项。
3. **直接勾选两行模型进行对比。** 打开对比即可并排查看两个版本在该报告里的成绩。遇到不同测试条件时，可对照模型快照、计时方式、推理设置和原始出处。[对比 GPT-4o Realtime 与 Nova Sonic v1 在 FDB v1.5 中的表现](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=stop&a=gpt4o&b=sonic&pair=f15-orig#compare)

## 模型资料

模型资料列出各版本的输入输出、训练资料、权重和使用许可，并链接到原始文档。[浏览模型资料](https://duplex-atlas.github.io/zh/#library)

## 数据与维护

`2026.12.04.1` 快照收录 6 个核心评测协议，连同扩展评测和厂商披露共 15 组实验、35 个模型版本与基线条目、306 个数值。数据版本和修订记录见 [atlas-data.js](./atlas-data.js)。

维护时只收录能追溯到公开原始来源的评测结果。先在 `sources` 登记论文表格或官方报告，再在 `runs` 记录受测版本、实验条件和指标。每行 `values` 按该组 `metrics` 的顺序填写，缺失项用 `null`。同一协议的不同复测分别建组，并在更新时同步维护 `asOf`、`revision` 和 `changes`。中文版从 [atlas-zh.js](./atlas-zh.js) 读取译文，与英文版共用数值和来源链接。

站点由静态 HTML、CSS 和 JavaScript 组成。在本地用浏览器打开 [zh/index.html](./zh/index.html) 即可预览中文版。

网站字体随站点一同提供。字体授权见 [Source Serif 4](./fonts/source-serif-4-OFL.txt) 和 [Source Sans 3](./fonts/source-sans-3-OFL.txt)。
