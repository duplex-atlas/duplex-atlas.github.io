# Duplex Atlas · 全双工语音评测图谱

[English](./README.md) · 简体中文

Duplex Atlas 汇集公开论文和厂商报告中的全双工语音评测结果。中英文首页均展示 Atlas 综合榜，网站默认语言为英文。[Atlas 综合榜](https://duplex-atlas.github.io/zh/) · [FDB 独立榜](https://duplex-atlas.github.io/zh/?board=fdb#leaderboard) · [六项能力实测矩阵](https://duplex-atlas.github.io/zh/?board=capabilities#leaderboard) · [场景评测](https://duplex-atlas.github.io/zh/#explore) · [英文首页](https://duplex-atlas.github.io/)

## 跨评测的 Atlas 综合分

Atlas 评估真实打断处理、抗误打断、话轮时机、交互延迟、对话质量与任务执行。31 个模型版本中，28 个至少有一项能力可以估分，17 个达到综合排名门槛。每行都列出六项能力，点开分数可查原始实测、换算过程、评测协议和来源。只有原始记录、尚不能换算的项目，与没有实测记录的项目分别标注。

每项能力先对一组实验所需的指标取平均，再在同一协议内平均多次实验结果，最后让每种协议等权。时延按同一实验、同一指标、同一计时条件下的中位数换算。至少三项能力有分、且证据来自至少两种评测协议时，才计算综合分，取已覆盖能力的等权平均。切换到单项能力排序，可以查看有该项估分但尚无综合名次的模型。按开放方式筛选会保留全榜名次。

例如，Gemini 3.1 Flash Live Preview 的话轮时机为 77、对话质量为 82、任务执行为 54，得到 **71.0 分，覆盖 3/6 项**。若其余三项全取 0 或全取 100，六项平均的两个端点分别是 35.5 和 85.5。不同模型参与的任务、覆盖的能力和测试条件可能不同，比较名次时应同时查看覆盖范围。[评分公式、指标映射与算例](https://duplex-atlas.github.io/zh/#atlas-method)

## FDB 三项综合分

**FDB 是 Full-Duplex-Bench 的缩写**，指全双工语音评测基准。v1.5 测重叠语音，v3 测口头工具任务。Duplex Atlas 使用这两项评测的公开结果，自行定义三项综合分的公式和权重。[FDB v1.5](https://arxiv.org/html/2507.23159v4#S3.T2) · [FDB v3](https://arxiv.org/html/2604.04847v1#S4.T2) · [查看公式与算例](https://duplex-atlas.github.io/zh/#fdb-method)

当前快照包含 31 个模型版本，其中 12 个开放权重、19 个托管 API，6 个具备计算 FDB 三项综合分所需的完整数据。徽章标明受测版本的开放方式，按开放方式筛选会保留所选排名范围内的分数和名次。另有 4 个研究基线或人类参照，可在场景评测与模型资料中查看。

FDB 综合分取真实打断应答率、抗误打断率和工具任务严格通过率 Pass@1 的等权平均。抗误打断率取附和、旁人交谈、背景人声三项继续率的等权平均。五个输入百分比须来自同一模型版本，并在同一报告系列的 FDB v1.5 与 v3 实验中匹配。例如，Qwen-Audio-3.1-Realtime 的综合分为 `(84.5 + (96.94 + 96 + 87) / 3 + 54) / 3`，保留一位小数后为 77.3。[重叠语音原表](https://arxiv.org/html/2609.25176v1#S6.T10) · [工具任务原表](https://arxiv.org/html/2609.25176v1#S6.T11)

跨报告排名为暂列顺序，评测设置可能有差异。切换到报告内排名，可查看同一份报告中的对比。显示分数保留一位小数，相同分数共享名次。六项能力矩阵同时收录只有部分数据的模型，点开实测结果可查看原始单位、条件和出处。没有数值时保留缺测状态，实测零值正常显示。[评分方法](https://duplex-atlas.github.io/zh/#methodology)

## 按场景查看和对比结果

1. **从「场景评测」选择对话场景。** 试试打断模型，再切换到它说话时轻声附和。前者看模型多少秒后停声，后者看模型听到附和后继续说话的比例。[查看停声时间](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=stop#explore) · [查看附和结果](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=bc#explore)
2. **在一张表里读同一份报告。** 每行是一个受测模型版本，每个指标各占一列。点列头可按该指标排序，箭头标明越高越好或越低越好。切换报告可以查看另一次评测及其实验条件。「未收录」表示缺少数值，实测的零值显示为 0。手机端可展开「更换报告、排序与筛选」来调整这些选项。
3. **直接勾选两行模型进行对比。** 打开对比即可并排查看两个版本在该报告里的成绩。遇到不同测试条件时，可对照模型快照、计时方式、推理设置和原始出处。[对比 GPT-4o Realtime 与 Nova Sonic v1 在 FDB v1.5 中的表现](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=stop&a=gpt4o&b=sonic&pair=f15-orig#compare)

## 模型资料

模型资料列出各版本的输入输出、训练资料、权重和使用许可，并链接到原始文档。[浏览模型资料](https://duplex-atlas.github.io/zh/#library)

## 数据与维护

`2026.12.04.1` 快照收录 6 个核心评测协议，连同扩展评测和厂商披露共 15 组实验、35 个模型版本与基线条目、306 个数值。数据版本和修订记录见 [atlas-data.js](./atlas-data.js)。

维护时只收录能追溯到公开原始来源的评测结果。先在 `sources` 登记论文表格或官方报告，再在 `runs` 记录受测版本、实验条件和指标。每行 `values` 按该组 `metrics` 的顺序填写，缺失项用 `null`。同一协议的不同复测分别建组，并在更新时同步维护 `asOf`、`revision` 和 `changes`。中文版从 [atlas-zh.js](./atlas-zh.js) 读取译文，与英文版共用数值和来源链接。

站点由静态 HTML、CSS 和 JavaScript 组成。在本地用浏览器打开 [zh/index.html](./zh/index.html) 即可预览中文版。

两个语言版本共用一套排名计算。新增指标时，按其实际测量的行为归入相应能力；新增 FDB 报告时，先核对受测版本与评测条件，再登记可匹配的两组实验。[排名计算与指标映射](./atlas-ranking.js)

网站字体随站点一同提供。字体授权见 [Source Serif 4](./fonts/source-serif-4-OFL.txt) 和 [Source Sans 3](./fonts/source-sans-3-OFL.txt)。
