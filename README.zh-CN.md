# Duplex Atlas · 全双工语音评测图谱

[English](./README.md) · 简体中文

Duplex Atlas 汇集公开论文和厂商报告中的全双工语音评测结果。中英文首页均展示 Atlas 综合榜，网站默认语言为英文。[Atlas 综合榜](https://duplex-atlas.github.io/zh/) · [FDB 独立榜](https://duplex-atlas.github.io/zh/?board=fdb#leaderboard) · [七项能力实测矩阵](https://duplex-atlas.github.io/zh/?board=capabilities#leaderboard) · [场景评测](https://duplex-atlas.github.io/zh/#explore) · [英文首页](https://duplex-atlas.github.io/)

## 怎样读主榜

**版本 2026.12.26.1** · 66 个上榜系列 · 138 条有分配置 · [30 个配置待核验](https://duplex-atlas.github.io/zh/#verification) · 10 个系列待补可比成绩 · 678 张来源表 · 106 条研究记录

| 入口 | 可以查看什么 |
| --- | --- |
| [综合榜](https://duplex-atlas.github.io/zh/) | 筛选开放方式，或用 `AmphionLive9B`、`百聆` 等名称搜索。点系列名可展开配置，手机点「详情」查看全部能力和延迟。按能力排序时保留当前指标，名次仍是全榜综合名次。 |
| [按发布机构查自报](https://duplex-atlas.github.io/zh/#publishers) | 可按署名或提交的团队筛选。[同数据集有对照](https://duplex-atlas.github.io/zh/?check=matched#leaderboard)包含背书项。[优先采用第三方](https://duplex-atlas.github.io/zh/?check=paired#leaderboard)列出同配置有独立实测可用的系列。 |
| [六轴雷达图](https://duplex-atlas.github.io/zh/?versus=gem31,qAudio31Plus&vsView=radar#leaderboard) · [相对刻度](https://duplex-atlas.github.io/zh/?versus=gem31,qAudio31Plus&vsView=radar&radarScale=relative#leaderboard) | 在主表点「雷达图」，或选中两行，点「对比」再点「雷达图」。可显示全榜均值、切换七轴、查看原始分和各轴参照数，点读数查来源。 |
| [申请上榜](https://duplex-atlas.github.io/zh/#get-listed) · [GPT-Live-1 排名卡](https://duplex-atlas.github.io/zh/?candidate=gptlive#get-listed) | 对比榜首、查看补测清单、下载带日期的排名卡，或提交公开结果。 |
| [必备能力多选](https://duplex-atlas.github.io/zh/?access=open&needs=interrupt,continuation,tools#leaderboard) | 点「能力多选」要求**同一配置**同时满足多项条件。数字显示加选某项后剩余的系列数。默认每项至少有一个行为计入表现分，该项不含推算，实测零分也算。可切换到允许推算，或放宽到有实测背书即可。 |
| [按能力选型](https://duplex-atlas.github.io/zh/?column=control&evidence=measured#leaderboard) · [按实验查](https://duplex-atlas.github.io/zh/?axis=control&measure=duplexActions%2FdaAffirmativeI#leaderboard) | 选一列排序后，可按当前展示配置区分实测表现分、含推算、仅背书和暂无分数。切到「按实验查」可核对某个原始指标。若该项没有匹配值，页面会列出同一能力下有实测的其他指标。 |
| [尺寸和受测设置](https://duplex-atlas.github.io/zh/?record=amphion-live-1-0#records) | 搜 `9B` 会排除 `29B`。输入 [GPT-Realtime-2](https://duplex-atlas.github.io/zh/?q=GPT-Realtime-2#leaderboard) 等完整版本名，优先显示该版本，点「展开相关结果」可扩大搜索范围。系列记录页可打开各配置的复算明细，或与主榜代表直接对比。名次属于系列，研究专用设置只在档案中展示。 |
| [分享视图与下载 CSV](https://duplex-atlas.github.io/zh/?column=control&access=open#leaderboard) | 「分享 / CSV」生成的链接保留搜索词、筛选、排序、计分选项和勾选配置。链接展示最新数据，版本变化时会提示。CSV 保留下载当时的展示行、配置 ID、必备能力、证据类型、全榜名次对应的代表配置和分数，以及以秒为单位的计时口径，展开的子行不重复导出。按延迟排序时，同一文件内按计时组分别列出。 |
| [复算分数](https://duplex-atlas.github.io/zh/?example=qAudio31Plus#score-example) | 先选系列，再选受测配置。逐项查看表现分、实测背书和计入综合分的分值。点能力名能回查原始证据。横线表示缺项，实测为零显示 0，总分使用未舍入数值计算。[GPT-Live-1](https://duplex-atlas.github.io/zh/?example=gptlive-openmoss#score-example) 还列出单独归档的 IndicFDB 接口结果和 3 项仅供查阅的实验。 |
| [双模型对比](https://duplex-atlas.github.io/zh/?versus=gem31,mini&vsView=evidence#leaderboard) | 按同场同条件、跨报告、仅一方有结果和其他情况筛选计分证据。Gemini 3.1 和 MiniCPM-o 4.5 有 2 项来自不同报告的直接结果，没有一项计分结果能确认同场同条件。 |
| [核对可比条件](https://duplex-atlas.github.io/zh/?versus=gem31,rt21&vsView=joint&vsStatus=matched#leaderboard) | 点「协议匹配」仅看同一实验、同一指标且已核实可比条件的实测。其他结果旁会列出限制、条件差异或缺少的证据。可以只看计时或指定实验，点数值查原始结果，浏览器返回时恢复对比。 |
| [仅实测](https://duplex-atlas.github.io/zh/?basis=measured#leaderboard) · [含推算的系列](https://duplex-atlas.github.io/zh/?coverage=estimated#leaderboard) | 区分实测表现、推算值、未知项和一次性实测背书。 |
| [权重试算](https://duplex-atlas.github.io/zh/?weight=tools&factor=2&wView=switched#weight-simulator) · [可靠性](https://duplex-atlas.github.io/zh/#reliability) | 沿用当前计分依据和复测方式，每次调整一项权重，在全榜试算。可搜索系列或只看名次、代表配置变化的系列。点击名称查看原分、同一配置按新权重的分数和新代表配置的分数。「分享试算」保留试算条件和搜索词。试算不改变主榜。 |
| [作者原表](https://duplex-atlas.github.io/zh/#published) · [研究记录](https://duplex-atlas.github.io/zh/#records) | 查找公开结果与研究条件。可复制单表链接，或在 GitHub 打开预填了表名、作者原文链接和数据版本的纠错草稿。由你检查后决定是否提交。请只提供公开资料。 |
| [计分准入](https://duplex-atlas.github.io/zh/#protocol-audit) · [打断停声时间](https://duplex-atlas.github.io/zh/?clock=stop#leaderboard) | 逐项查看 23 个行为、27 个条件和 77 个候选指标的取用顺序。最右列支持十种计时口径，每次只看一种，统一用秒。缺测留空。 |
| [榜单动态](https://duplex-atlas.github.io/zh/#news) · [待核验](https://duplex-atlas.github.io/zh/?change=held#news) · [全部系列](reviews/2026.12.26.1-rank-changes.csv) | 点击名次箭头查看本次更新。点击来源数，查看四种口径的排名、调整协议顺序和撤去来源的影响。 |

多选必备能力时，先筛选配置，再从同系列中选出同时达标的最高分配置。[Qwen3.5-Omni Realtime 的 Plus 档](https://duplex-atlas.github.io/zh/?series=q35FlashRealtime&needs=interrupt,tools#leaderboard)已有打断和任务执行表现分。若要求[主动交互与任务执行](https://duplex-atlas.github.io/zh/?series=q35FlashRealtime&needs=control,tools#leaderboard)，前者只有 Flash 有表现分，后者只有 Plus 有表现分，没有配置同时达标。按「Atlas 综合分」对当前展示的分数排序，按「名次」对系列的全榜名次排序。

同一版本占一行，按未舍入综合分选出最高分的合格配置。表现和背书都只取该配置。45 个系列可展开，查看其他尺寸、设置或局部测试。筛选后保留系列全榜名次，可以显示其他符合要求的配置。上榜系列共有 138 条有分配置和 112 条补充记录。[另外 10 个系列](https://duplex-atlas.github.io/zh/?coverage=credit#leaderboard)只有背书，14 条记录保留原始实测入口，暂不排位。

**Gemini 3.1 Flash Live Preview** 以 48.8 分列第一，**GPT-Realtime-1.5** 以 48.5 分列第二，**Gemini 3.8 Live** 以 46.5 分列第三。四种口径的前三名相同。

### 如何核对自报成绩

自报逐项核验，纯自报与混合来源遵守同一规则。每一项都需要同一模型、具名数据集和指标的独立第三方原始实测。另一配置只能提供对照，不能借分。同一配置上有合格第三方实测，就优先采用第三方结果。未通过的自报可保留一次能力背书。若没有可用表现分，原始自测及试算列入[待核验](https://duplex-atlas.github.io/zh/#verification)。

[机构档案](https://duplex-atlas.github.io/zh/#publishers)涵盖 34 个自报发布方。全部可参排配置有 **9 条自报计分实测**，9 条均有同数据集对照。另有 40 对优先采用第三方结果，106 条自报仅用于暂缓配置的试算。公开对照不代表复现成功。公司规模、机构类别和转载次数都不加分。

例如，[Qwen Audio 3.0 未注明档位的配置](https://duplex-atlas.github.io/zh/?example=qao30#score-example)原有 8 项自报，其中只有自然停顿和完整话轮能由 [Shen 等表 5](https://arxiv.org/html/2610.11299v1#S5.T5)对照。两项按该配置自身数值计算。其他 6 项保持原始记录。该配置与 Plus、Flash 分开。[ALICE-Live](https://duplex-atlas.github.io/zh/?review=aliceLive-fdb#verification) 的 7 项 FDB 结果仍待核验。

## 12 月 26 日更新

- **归并同配置的报告。** 核对了 8 组档位并保留旧链接。互补测试可填不同的行为。同一行为按预先规定的协议顺序取值。同协议复测先处理官方更正和转引，再对独立原始报告等权平均。另有 92 对记录需分开，见[配置复核](research/setting-separations.json)。
- **Qwen Audio 3.0 从第 13 降至第 24。** Plus 同档位的完整 FDB 优先于 AA 子集。3.1 Plus 保持第 35。两者各有 9 个第三方实测输入，使用的任务和协议仍有差异。[逐项对照](https://duplex-atlas.github.io/zh/?versus=qwen30PlusMoss,qAudio31Plus&vsView=evidence#leaderboard)
- **全榜复算。** 默认榜 34 个系列上升、10 个下降、22 个名次不变，22 个系列分数改变。新增 11 张来源表、90 行数据。Shen 的 12 组条件另行核对。实现保留了现行能力权重、实测背书预算和核心短板扣分。

[复核说明](reviews/2026.12.26.1.md) · [全部排名变化](reviews/2026.12.26.1-rank-changes.csv) · [四种口径](reviews/2026.12.26.1-views.csv) · [逐项准入](reviews/2026.12.26.1-rule-replay.csv) · [分步回测](reviews/2026.12.26.1-attribution.csv)

<details>
<summary>历史版本与发布当时的算例</summary>

## 12 月 25 日主榜资格复核

- **32 个配置待核验，涉及 22 个系列。** 先逐配置检查，再选最高分合格配置。15 个系列暂离主榜，包括 ALICE-Live、MOSS-Live 和 MiniCPM-o 5.5。实测和计算明细保留在[待核验区](https://duplex-atlas.github.io/zh/#verification)。新公开对照经审核后，按同一条件重新判定。
- **3 个系列更换代表。** Qwen Audio 3.1 从第 4 到第 35，Qwen Audio 3.0 从第 7 到第 13，GPT-Live-1.1 从第 49 到第 62。其余 63 个在榜系列分数不变，名次上升。
- **复算范围。** 四种计分口径均核对全部 303 条有实测的公开配置。原始数据、表现分、背书分、推算和 FDB 专项分保持不变。

[复核与原始来源](reviews/2026.12.25.2.md) · [全部名次变化](reviews/2026.12.25.2-rank-changes.csv) · [四种榜单](reviews/2026.12.25.2-views.csv) · [逐配置回测](reviews/2026.12.25.2-rule-replay.csv)


## 12 月 25 日计分复核

- **限定同一配置**。实测背书只计给参加该测试的配置。实测为零仍可获背书并参与排名。只有背书的记录保留在证据页。
- **区分两类附和**。说话过程中出现简短回应，以及在目标时机表达肯定，各占听者反馈原有份额的一半。Gemini 3.1 在两项上分别为 50% 和 2%，两项考察的行为不同。拆分后减少 0.98 分，背书规则另减 0.71 分。
- **固定数据回测**。公开实测、七项权重、两项已采用的推算和独立 FDB 分数保持不变。91 个系列中，30 个上升，16 个下降，35 个名次不变，10 个待补可比成绩。MiniCPM-o 4.5 从第 10 升至第 9，MOSS-Live 从第 9 降至第 10。切换到最新独立复测时，MiniCPM-o 4.5 排第 14。
- **读懂覆盖和稳定性**。实测百分比按直接计分项覆盖的名义权重计算，推算与仅背书项均不计入。四种口径的名次范围反映结果对推算和复测取舍的敏感程度，不能当作统计置信区间。

[复核与原始来源](reviews/2026.12.25.1.md) · [全部名次变化](reviews/2026.12.25.1-rank-changes.csv) · [四种榜单](reviews/2026.12.25.1-views.csv) · [逐配置回测](reviews/2026.12.25.1-rule-replay.csv)

## 12 月 24 日公开实测更新

- **什么情况取新值？** Fish Audio 修复了客户端因回复编号复用而漏收回答的问题。[更正后的原表](https://duplex-atlas.github.io/zh/?sourceTable=fish-b2#published)将 Higgs Realtime 1.5 的打断应答率由 86% 更正为 91%。两种复测模式都采用 91%，旧值留档。
- **什么情况取均值？** MiniCPM-o 4.5 有六份独立打断应答报告，均值为 64.86%。其中 [LiveAct](https://duplex-atlas.github.io/zh/?sourceTable=liveact-fdb15#published) 和 [AnchorSpeech](https://duplex-atlas.github.io/zh/?sourceTable=anchor-fdb15#published) 同为最新日期，分别为 74% 和 39%。切换至[最新复测](https://duplex-atlas.github.io/zh/?repeats=latest#leaderboard)后这项取 56.5%。默认综合分 44.0，排第 10。按各项最新报告计算为 42.2，排第 16。
- **什么情况单列？** [NextDuplex](https://duplex-atlas.github.io/zh/?sourceTable=next-overlap#published) 测 1.5 秒内是否让话，[AnchorBench](https://duplex-atlas.github.io/zh/?sourceTable=anchor-counting#published) 测能否追踪说到哪一步，[CK-Turn 第二版](https://duplex-atlas.github.io/zh/?sourceTable=ck-turn2-public#published) 改变了通话样本和计时方式。这些结果可查原表，暂不并入综合分。

Fish Audio Realtime1-Mini 从第 67 升至第 8，Sophon-Realtime v2（29B）从第 55 升至第 21，LiveAct 首次入榜排第 32。MiniCPM-o 5.5 仍为 25.7 分，从第 45 变为第 50。本轮权重、计分公式和推算参照均保持不变。

[复核与来源](reviews/2026.12.24.2.md) · [名次变化](reviews/2026.12.24.2-rank-changes.csv) · [四种视图](reviews/2026.12.24.2-views.csv) · [原表复核脚本](scripts/audit-december-24.py)

## 12 月 24 日计分更新（2026.12.24.1）

- **全双工核心占表现分 60%。** 双向决策要兼顾两种正确率。MiniCPM-o 4.5 在多人 STOP 测试中，正确让出率 1.4%，正确保持率 100%。原表平衡准确率为 50.7%，这一行为按调和平均计 2.76 分，其他打断结果单独保留。[分数明细](https://duplex-atlas.github.io/zh/?example=mini#score-example)
- **官方修订取新，独立复测取均值。** 仅在版本、配置、协议、指标都相同时，采用已核实的最新官方修订。独立复测按原始报告等权。[切换至最新复测](https://duplex-atlas.github.io/zh/?repeats=latest#leaderboard)
- **MiniCPM-o 5.5** 首次上榜，25.7 分、第 45。[官方 API 发布说明](https://github.com/OpenBMB/MiniCPM-o/tree/8d312b75aca6bc913717a15c08832d866511647b#minicpm-o-55)和[全双工实测表](https://duplex-atlas.github.io/zh/?sourceTable=mini55-duplex#published)给出了 FDB v1.5 四项平均 88.3% 和 FDB v3 Pass@1 60%。视听片段测试保留在单工配置中。[对照两代模型](https://duplex-atlas.github.io/zh/?versus=mini,mini55-duplex#leaderboard)

固定上一版 88 个系列的数据，MiniCPM-o 4.5 已从第 1 变为第 9。新版榜单另做了 418 次逐项遮挡，固定其他输入时，没有一次因隐藏结果而涨分。详情分别列出原始结果和名义覆盖率。新旧总分使用的规则不同。

[复核与来源](reviews/2026.12.24.1.md) · [分步回测](reviews/2026.12.24.1-scoring.csv) · [名次变化](reviews/2026.12.24.1-rank-changes.csv) · [四种视图](reviews/2026.12.24.1-views.csv)




## 12 月 21 日公开评测更新

补入 [Sage-Interaction 表 2](https://arxiv.org/html/2612.02084v1#S5.T2) 的复测后，MiniCPM-o 4.5 从第 4 升至第 1，Gander 从第 12 升至第 8，Realtime-Venus 从第 14 降至第 22。Qwen3.5-Omni Realtime 的代表从 Flash 换为 Plus，升至并列第 27。Qwen3.8-Omni-Flash-Realtime 升至第 48，两项续说率的实测零分均保留。七项能力的权重、背书上限和推算参照未变。

[ALICE-Live](https://duplex-atlas.github.io/zh/?example=aliceLive-fdb#score-example) 首次上榜排第 5。旁谈与背景人声各 100 条，合计正常续说 167 次，按 83.5% 合计计入 7.555 分，单项值保持未知。语音推理、日语回放和远程任务各自保留配置。Sage-Interaction 排第 24，Rime Prism 并列第 86，目前只有测试背书。[Speko 新通话](https://duplex-atlas.github.io/zh/?sourceTable=speko-s2s#published)和 [AICC 限时答对率](https://duplex-atlas.github.io/zh/?sourceTable=aicc-fixed#published)可逐行核对。

在 [μ-Bench 多人对话测试](https://duplex-atlas.github.io/zh/?sourceTable=moss-mu-bench#published)中，MOSS-Live-1.1 的工具增强任务成功率为 63.5%。任务执行新增一次背书，得分从 24.2 升至 24.9，名次从第 19 升至第 16。另可查阅 [CK-EQ 情绪理解与表达](https://duplex-atlas.github.io/zh/?sourceTable=cekura-eq-components#published)、[CK-Red 规则遵守](https://duplex-atlas.github.io/zh/?sourceTable=cekura-red-audit#published)和 [Fish 实验推理模式](https://duplex-atlas.github.io/zh/?sourceTable=fish-tws-timing#published)。

[Listen-Write-Speak](https://duplex-atlas.github.io/zh/?sourceTable=lws-voicebench#published) 首次上榜第 53。SD-QA 采用口语字段的 48.23%，包含书面回复的 52.41% 保留在原表。[TASTE2](https://duplex-atlas.github.io/zh/?sourceTable=taste-fdb1#published) 首次上榜第 59，展开可查看两种英文 8B 权重。[Higgs Realtime Duplex 预览](https://duplex-atlas.github.io/zh/?sourceTable=higgs-preview#published) 等待确认服务端点，目前仅展示原表。

[C3 完整榜](https://duplex-atlas.github.io/zh/?sourceTable=c3-full#published)含 1,079 题。两套[自动评测](https://duplex-atlas.github.io/zh/?sourceTable=c3-vllm#published)都去掉了 34 道听评题。MiniCPM-o 4.5 的[单张昇腾 910C 回放](https://duplex-atlas.github.io/zh/?sourceTable=mini-910c-stream#published)在四路并发时平均首包更快，但实时率的 p99 变差。时延仍独立展示。

[本版复核及未采纳结果](reviews/2026.12.21.1.md) · [88 个系列的分数、名次与代表配置](reviews/2026.12.21.1-rank-changes.csv) · [四种视图逐行回测](reviews/2026.12.21.1-views.csv) · [论文和项目渠道](reviews/sources-2026-12-21.json)

## 12 月 20 日计分更新（当日快照）

四种榜单视图分别回测三项规则的八种组合，覆盖全部 83 个系列。默认榜上 31 个系列涨分，6 个更换代表配置。18 个上升，60 个下降，5 个名次不变。6,820 个原始观测值、各项权重和 4 个完整配对 FDB 分数均未修改。

| 系列 | 名次 | Atlas 综合分 |
| --- | ---: | ---: |
| [Gemini 3.1 Flash Live Preview](https://duplex-atlas.github.io/zh/?example=gem31#score-example) | 1 → 1 | 35.0 → 35.7 |
| [Gemini 3.8 Live](https://duplex-atlas.github.io/zh/?example=gem38#score-example) | 25 → 2 | 18.6 → 35.4 |
| [GPT-Realtime-1.5](https://duplex-atlas.github.io/zh/?example=rt15#score-example) | 28 → 3 | 17.7 → 33.6 |
| [Grok Voice 3.0](https://duplex-atlas.github.io/zh/?example=grok3#score-example) | 38 → 13 | 10.5 → 27.4 |
| [GPT-Live-1](https://duplex-atlas.github.io/zh/?example=gptlive-openmoss#score-example) | 12 → 15 | 26.2 → 26.9 |
| [GPT-Live-1.2](https://duplex-atlas.github.io/zh/?example=gptlive12-high#score-example) | 37 → 20 | 10.6 → 23.8 |
| [Eleven Realtime v1](https://duplex-atlas.github.io/zh/?example=elevenRtMini-aa-mini#score-example) | 52 → 23 | 6.8 → 22.9 |
| [GPT-Live-1.1](https://duplex-atlas.github.io/zh/?example=gptlive11-release#score-example) | 40 → 26 | 9.0 → 22.4 |
| [GPT-Live-1.2 Quip](https://duplex-atlas.github.io/zh/?example=gptlive12quip-release#score-example) | 59 → 44 | 5.3 → 15.9 |

1. **合并指标取有依据的最低贡献。** [OpenAI](https://openai.com/index/introducing-gpt-live-1-2/) 公布的 GPT-Live-1.2 打断应答和附和后续讲均值为 95.5%。按公布精度，两个百分数之和为 191，按不同权重计算后合计至少贡献 10.699 分。旁话和背景语音均值 94%，等权合计贡献 8.505 分。任一分项已有实测就不再计合并结果，实测为零也优先。两个分项的成功率均保留未知。
2. **同版不同配置只共享一次背书。** 仅限明确核实的同版配置，每项能力可获得一次 5/7 分。表现、推算、响应速度和必备能力筛选仍取自当前配置。仅凭系列相同不能共享。
3. **纳入六项独立评测实测。** [Artificial Analysis](https://artificialanalysis.ai/methodology/speech-to-speech-benchmarking) 提供四项交互子集成绩，题量和评分器版本未披露。[CK-Task](https://benchmarks.cekura.ai/speech-to-speech/real-calls/methodology) 采用主任务完成率，[CK-Turn](https://benchmarks.cekura.ai/speech-to-speech/turn-bench) 采用安静环境正式入榜端点的完整话轮接话率。六项均在已有对应实测缺失时采用，不叠加，不用于跨榜推算。

**为什么 GPT-Live-1.2 排第 20？** [高推理配置](https://duplex-atlas.github.io/zh/?example=gptlive12-high#score-example) 的六个实测输入贡献 19.487 分，再加 4.286 分背书，其中 0.714 分来自同版另一配置的视频实测。[发布表配置](https://duplex-atlas.github.io/zh/?example=gptlive12-release#score-example) 单独得 23.489 分，[中推理 CK-Task 配置](https://duplex-atlas.github.io/zh/?example=gptlive12-ck-task#score-example) 单独得 5.821 分。90.5% 任务完成率留给中推理配置，95.5% 合并均值留给发布表配置。主榜选取合格配置中的最高总分。

[发布复核](reviews/2026.12.20.1.md) · [全部 83 个系列的变化](reviews/2026.12.20.1-rank-changes.csv) · [四种视图、八种组合及两组撤除实验](reviews/2026.12.20.1-rule-replay.csv) · [上一版复核](reviews/2026.12.19.2.md) · [更新渠道](reviews/sources-december.json)

### 12 月 18 日更正

**Atlas 录反了两列停顿抢话率。** [Bridge-Duplex 表 10](https://arxiv.org/pdf/2612.23558v1#page=24) 的停顿处理先列合成语音，再列 Candor 自然语音。更正后，F-Actor 从并列第 42 降至第 44，Gemini Live 1 得分不变，从第 44 升至第 43。前十名次、两项在榜推算和 FDB 三项综合分均未变。[复核结果](reviews/2026.12.18.1.md#本次更正) · [查看原表](https://duplex-atlas.github.io/zh/?sourceTable=bridge-duplex-fdb1#published)

### 12 月 17 日新增评测

**新增 5 个系列，以下为 12 月 18 日更正后的名次。** MOSS-Live-1.1 第 14，Higgs Realtime 1.5 第 20，Gemini Live Duplex 1 第 39，Gemini Live 1 第 43，LingX-Live-1 第 47。[Fish Audio](https://arxiv.org/html/2612.21921v1#S5.T4) 单测了 Gemini 4 Live 快速档。该档与高推理档分列，成为系列代表配置，系列从第 44 升至第 23。[Bridge-Duplex](https://arxiv.org/html/2612.23558v1#A3.T10) 补充了停顿与打断复测，PersonaPlex 从第 8 升至第 5。

**任务分取哪一列？** [Artificial Analysis](https://artificialanalysis.ai/speech-to-speech/) 网页上 Agentic performance 列的 29 个非空值都与旧版字段一致。本版只从明确标注的 `tauVoiceV2.score` 读取 2.0 成绩，共 31 个配置有值。其中 30 个可匹配语音配置，[Salesforce 的轮流对话模型](https://huggingface.co/salesforce-sovereign-intelligence/SOV-Omni-1-Mini)只留原表。[原表并列展示两个字段](https://duplex-atlas.github.io/zh/?sourceTable=aa-speech#published)。12 月 17 日的这项纠正影响了 6 个已有系列的分数。七项权重和缺项处理规则不变。

### 12 月 12 日计分更新（以下名次为当日快照）

**语音问答与端到端任务。** 72 个系列中，有对话表现分的从 14 个增至 40 个。客服任务分开计算原版 τ-Voice 和 2.0。只有背书的能力格从 147 个降至 117 个。新实测和权重调整使 46 个系列分数变化、57 个系列名次变化，其中 22 个分数不变、名次变化。[本版复核与限制](reviews/2026.12.12.5.md) · [全榜变动](reviews/2026.12.12.5-rank-changes.csv)

**MiniCPM-o 4.5 从第 5 到第 2。** [语音事实题 51/100](https://arxiv.org/html/2612.13684v1#S5.T4) 和[语音推理 36%](https://arxiv.org/html/2606.09186v1#S4.T1) 使对话质量得 `5 + 0.95 × (51 + 36)/6 = 18.775` 分。[原版客服任务 278 题成功率 10.1%](https://arxiv.org/html/2612.13684v1#S5.T5)，任务执行得 6.199 分。这些实测均未换算成 FDB 预估值。

**MOSS-Live 从第 7 到第 6。** 口头交付工具结果得 83 分，[语音推理为 88.4%](https://github.com/OpenMOSS/MOSS-Live/blob/de618ada5845bb3b2018d4c74ce47d3445cda4b7/README.md#big-bench-audio)，对话质量得 45.28 分。原报告的 τ-Voice 成功率为 57.93%，未说明版本。任务执行保留一次背书。试算去掉三组未单列题量的问答结果时，MiniCPM 排第 3，MOSS-Live 排第 9。[计分说明](https://duplex-atlas.github.io/zh/#native-evidence)

**GPT-Live-1 得 26.2 分，排第 12。** [IndicFDB 表 2](https://arxiv.org/html/2609.31967v1#S5.T2) 汇报十种语言的结果。[文献 13](https://arxiv.org/html/2609.31967v1#bib.bib12) 和[作者代码](https://github.com/3bk47sbkf7b/indicfdb/blob/ec60a3977546785397a9fcf320ec4ff988fe0285/scripts/summarize_evaluations.py#L23-L54) 均确认接口为 `gpt-live-1`。90 个数值已归到[一个独立 API 记录](https://duplex-atlas.github.io/zh/?example=gptlive-indic#score-example)。具体推理后端、思考档位和会话配置仍未披露。四项能力各获一次背书，合计 **4 × 5/7 = 2.86 分**。仅凭起声和时长无法判断模型是否答对新请求。主榜代表仍为 OpenMOSS 配置。[IndicFDB 复核](reviews/2026.12.12.4.md)

</details>

### 能力雷达图和延迟

点「雷达图」查看六项语音能力，可切换至七轴，加入多模态与情感。原始刻度沿用主榜 0–100 的能力分，包含实测背书。虚线是各轴算术平均值。按当前计分口径和复测规则，在筛选前每个系列只取一个综合榜代表。每轴只统计有表现输入的系列，保留实测零分，缺测和仅背书的轴留空。空心点含推算。读数表显示各轴参照系列数。

**原表内也可以比较。** 打开 [MiniCPM-o 4.5 与 MOSS-Live 的雷达图](https://duplex-atlas.github.io/zh/?versus=mini,mossLive&vsView=radar#leaderboard)，点击对话或任务分数，再展开表内名次。两款模型共可查看九张表的 18 个指标，按原表单位和优劣方向排序。仅描述频率的数字不排名。

每个名次只在对应测试的参评配置内有效。相同成绩并列，下一名按排在前面的配置数确定。AmphionLive 的 278 题完整卷与 100 题子集分开。HalluFDB 英语内容表保留全部十个系统，未能确认版本的名称只出现在原表中。OpenMOSS 未完整披露对比系统的 API 设置，名次仅供该报告内参考。表内名次不另加分。复算明细标出采用的实测。每项能力只获得一次实测背书，对综合分贡献 5/7 分。

「相对刻度」参考 [LLM Bench](https://llmbench.app/methodology.html)，计算为 `50 + 20 ×（原始分 − 均值）÷ 总体标准差`。Atlas 要求至少 4 个参照系列且标准差大于零。条件不足时只列原始分，图上留空。仅绘图范围限制在 0–100，表格保留超界值。两种刻度都不改变七项综合排名。**延迟**单列在主表最右侧，统一以秒展示，耗时本身不计分。

### V1 评测来源和 V2 规划

点击模型旁的来源标签，可以分开查看计入表现分的实测、用于推算的原始测量及其他背书，展开团队还能查看指标和原表。[V1 来源复核页](https://duplex-atlas.github.io/zh/#evidence-policy) 并列展示待复核差异、双方出处与计分处理。CSV 同步注明来源类型、复核编号和已复现指标。

厂商自测与第三方实测按同一公式计分。即便同一配置有其他第三方成绩，每一项自报仍须单独取得同数据集、同指标的独立对照。以 [OpenMOSS 原表](https://github.com/OpenMOSS/MOSS-Live/blob/de618ada5845bb3b2018d4c74ce47d3445cda4b7/README.md#fdb-v1) 为例，[同一实验](https://duplex-atlas.github.io/zh/?run=moss-fdb1#explore) 中自家模型和其他团队的模型有不同来源标签。提交类标签只说明提交方。作者重叠、测评方未确认会分别标出。多篇报告引用同一成绩不会获得独立复现认证。认证只针对具体实测项，不加分。

[V2 规划](ROADMAP.md#中文) 拟使用私有留出测试集，按统一条件直接评测公开版本。尚无 V2 成绩。V1 继续只使用可追溯的公开数据。

### 申请上榜或提交新评测

[上榜指南](https://duplex-atlas.github.io/zh/#get-listed) 说明公开评测的收录条件。任何人均可使用[公开复核表单](https://github.com/duplex-atlas/duplex-atlas.github.io/issues/new?template=public-evidence.yml)。请注明测评方和利益关系、发布版本或接口 ID、协议、设置、失败样本及原始表格，缺失条件标明未披露。开放权重和托管 API 采用相同规则。研究专用配置和身份待核实的模型保留在[研究记录](https://duplex-atlas.github.io/zh/#records)。资助和提交次数都不影响排名。

选择系列可与榜首对比，展开尚无直接表现分的行为，点击示例查看公开测试。排名卡始终使用默认全榜，显示并列状态、代表记录、证据状态、日期和版本。分享 PNG 时可附上核对链接。新增报告可能使分数升高或降低。

### 一份报告能改变第一名吗？

打开[逐来源复核](https://duplex-atlas.github.io/zh/#source-check)，或选择 [Qwen Audio 3.1 Realtime](https://duplex-atlas.github.io/zh/?candidate=qaudio#source-check)、[GPT-Realtime-2.1](https://duplex-atlas.github.io/zh/?candidate=rt21#source-check)、[GPT-Live-1](https://duplex-atlas.github.io/zh/?candidate=gptlive#source-check)。每次移除一个系列在一份来源中的全部结果和已登记的转载，重选合格代表配置，与其他系列的原分比较。表内模拟结果不影响正式排名。

[逐来源复核](https://duplex-atlas.github.io/zh/#source-check)检查了 66 个系列、477 个系列与来源组合。35 个代表配置仅有一个直接表现来源。每次撤去一个来源后复算所有相关配置并重选代表，18 个系列可能失去排名资格，10 个系列可能升分。

项目将送测申请、公开证据和独立复测分开核查。提交材料请标明实际测评方、与模型团队的关系、版本、失败与超时、试验选取规则以及可复核的公开依据。争议结果应先核查来源，不能只凭申请获得背书或成为推算依据。[复核流程](research/protocol.md#review-provenance-and-high-impact-claims) · [复算脚本](scripts/audit-source-dependence.cjs) · [机器可读结果](atlas-source-audit.js)

### 12 月 12 日的早期版本

版本 2026.12.12.3 补入 53 张来源表、51 组评测。新增 Human-1、KAME、AURA、L3Voice-4B、Hydra 1.1、Fullplex 1 与 Amazon Nova 2.5 Sonic，Qwen3.5-Omni 的 Flash 和 Plus 档可在同一系列下展开。原有系列中有 53 个名次变化、16 个代表分数变化。[AdaptDuplex 表 18](https://arxiv.org/html/2609.29217v3#A5.T18) 该版中，MiniCPM-o 4.5 默认排第 5，按独立报告等权平均排第 3。DuplexOmni 升至第 28。[上版复核](reviews/2026.12.12.3.md) · [历次记录](reviews/)

### 跨榜推算是否可靠？

**12 月 26 日。** 七个参照保持冻结。10 份后续研究的 39 组配置中，36 组可回测。按研究与谱系汇总的平均绝对误差为 **9.662 个百分点**，直接沿用来源为 10.531，使用训练目标均值为 23.442。Shen 等的 5 组新样本中 4 组可回测，Qwen 的自然停顿抢话率推算值为 14.6%，实测为 27.8%。保留实测，推算仅供误差分析。混合榜和仅实测榜中，BayLing-Duplex 分别排第 51 和第 55，Lychee-FD 均排第 47。[复核记录](research/replication-study.md)

## Atlas 综合分涵盖什么

七项能力共覆盖 23 种计分行为，其中三种属于「多模态与情感能力」。主榜另以秒显示交互延迟并注明测试条件。[行为清单与评分规则](https://duplex-atlas.github.io/zh/#atlas-method)

| 评价方面 | 子指标衡量的行为 |
| --- | --- |
| 真实打断处理 | 回应打断后的新请求，多人交谈时分辨该不该让出话轮。 |
| 抗误打断 | 遇到听者附和、用户与旁人交谈、背景人声时分别能否继续原话题。 |
| 话轮时机 | 窗口内开口、自然停顿时不抢话、在真实话轮结束后接话、等过插入的停顿后回答、辨认多人话轮交接。 |
| 对话质量 | 依据前文回答追问、口头交付工具结果、语音问答。事实题（SD-QA）和推理题（Big Bench Audio）各占问答的一半。 |
| 任务执行 | 严格工具调用、多工具首次成功、处理变更请求和语音服务任务。最后一项由原版 τ-Voice 和现代服务任务（先 τ-Voice 2.0，再 CK-Task）各占一半。 |
| 主动交互与指令控制 | 按要求保持静默、情境需要时主动开口、作为听者适时附和。附和中简短回应与表达肯定各占一半。 |
| 交互延迟 | 每次仅显示一种计时口径，默认是 FDB 轮末应答。单位统一为秒，延迟不计分。 |
| 多模态与情感能力 | 视觉理解、情绪感知和情绪生成。点开模型单元格可查看每项任务、实测值和来源。 |

**多模态与情感能力**可按能力分排序，三项行为等权。视听问答优先使用 Daily-Omni 的音视频正确率，缺项时采用 WorldSense 音视频正确率。情绪感知使用 StreamingBench 的视听情绪识别准确率。情绪生成使用 ESD 语音转换实验，三位裁判评判同一批生成语音的目标情绪匹配率，等权平均后计一次。其他能对应到受测版本的专项实测可为整栏提供一次背书。例如 MELD 的原表未说明汇总口径，原值可在详情查看。[计分细则](https://duplex-atlas.github.io/zh/#extension-method) · [实测登记表](./atlas-extensions.js)

主榜满分 100 分，**95 分看表现，5 分看直接实测背书**。每项能力在该配置上有一次合格实测即可得 5/7 分，零分也算。其他配置的实测仅作参考。上榜至少要有一项合格表现输入。各能力列显示该项表现乘 0.95，加上该项实测背书 5 分。跨能力均值在各列分别展示可保证的下界，计分明细只分配一次联合下界。

按上表顺序跳过延迟，用 I、R、T、D、K、C、E 表示七项 0–100 表现，用 A 表示所选配置直接获得实测背书的能力数。综合分的公式为

`0.95 × [0.16 × (I + R + T) + 0.12 × min(I,R,T) + 0.15 × D + 0.10 × K + 0.10 × C + 0.05 × E] + 5 × A / 7`

三项核心能力各从 20% 中拿出 4 个百分点，合计 12% 由最弱项决定。权重表达实时语音场景的偏好，不按当期参评阵容或论文基线归一化。

同一能力的行为平分名义覆盖权重，条件再平分行为，已知部分测试按实测比例折算（36/100、200/553、500/1,000、100/1,000 或 100/278）。取第一项合格实测，实测零值也优先于推算。从 0 到 100 逐层看达标权重 c，逐层累加 `2c/(1+c)`。缺测保留未知，不贡献表现。单项满分且仅覆盖 1/3 时，可获得该能力一半的表现分。[23 个行为及来源优先级](.agents/skills/duplex-atlas-scoring/references/scoring-rules.md)

**FDB 选哪个版本？** [作者分别定义](https://github.com/DanielLin94144/Full-Duplex-Bench#overview) v1.0 话轮、v1.5 重叠语音、v3 工具调用，互补任务都保留。确认是官方修订时只替换同一格，增量更新中缺失的值沿用此前记录，转引只算一次。相同协议下各独立复测报告等权。Freeze-Omni 的打断应答率为 72%、27%、83%，均值为 **60.67%**。附和后续讲率为 80%、63%、77%，均值为 **73.33%**。只看最新复测时，两项分别为 83% 和 77%。[AnchorSpeech 表 2](https://arxiv.org/html/2609.05592v2#S5.T2) · [原始 FDB](https://arxiv.org/html/2507.23159v1#S4.T2) · [Lychee 复测](https://arxiv.org/pdf/2607.06540v5#page=8)

GPT-Live-1 的不同后端分别核算。主榜展开显示合格的受测配置。InteractionBench 的 GPT-5.5、FDB v3 的 Terra 低推理档、Joi 的 GPT-5.6-Terra 和 Sierra 的 GPT-6 Astra 中推理档均保留在研究记录。[主榜配置](https://duplex-atlas.github.io/zh/?q=GPT-Live-1#leaderboard) · [研究专用配置](https://duplex-atlas.github.io/zh/?record=gptlive#records) · [InteractionBench](https://arxiv.org/html/2611.02430v1#S5.T3)

比较初版与 1.1，可以直接看同条件实测。搭配 GPT-6 Sol 低推理档，两代在 Cekura 上的任务完成率分别为 81.9% 和 83.8%。CellCog 在开场即提问的实验中记录到，两代分别成功转交 134/160 和 91/160 个问题。把首次提问推迟到第 10 秒，两者都是 48/60。[Cekura 原表](https://benchmarks.cekura.ai/speech-to-speech/real-calls) · [并排查看 CellCog 两代成绩](https://duplex-atlas.github.io/zh/?run=cellcog-live-11&metric=cellDirect&a=gptlive&b=gptlive11&pair=cellcog-live-11#compare)

[Qwen Audio 3.0 Plus](https://duplex-atlas.github.io/zh/?example=qwen30PlusMoss#score-example) 在附和、旁谈、背景语音下的继续说话率为 36.73%、1%、0%。背书前的抗误打断表现为 **0.5 × 36.73 + 0.3 × 1 + 0.2 × 0 = 18.665**。计入该能力的 5 分背书后显示 22.7。Gemini 4 Live 高推理档的 τ-Voice 2.0 用独立实测 79.0%，在该配置贡献 **0.95 × 0.10 × 79 × 2/9 ≈ 1.668** 分。[OpenMOSS 表 2](https://github.com/OpenMOSS/MOSS-Live/blob/de618ada5845bb3b2018d4c74ce47d3445cda4b7/README.md#fdb-v15) · [OpenAI 评测](https://openai.com/index/introducing-gpt-live-1-2/)

Sierra 在六语言 Tau Voice v2 评测中报告 GPT Live 1 中等推理档为 79.9%，已按该配置单独收录。Sierra 的 Gemini 3.8 Live 68.5% 明确采用扩展思考档，Google 的 65.1% 未披露对应档位。两份成绩保留各自的设置。[Sierra 原始报告](https://sierra.ai/blog/tau-i18n) · [已收录的 Sierra 实测](https://duplex-atlas.github.io/zh/?run=tau-i18n&metric=tau#explore)

## 跨数据集估计

总分带 **≈** 表示至少使用了一项估计。每行列出实测和推算项数，点开总分可看每项的权重、来源与公式。目标指标实测优先，用来推算它的来源成绩只作为一次依据。切换「仅实测」后，沿用全套固定权重重新计算分数和名次。[估计方法与回测](https://duplex-atlas.github.io/zh/#transfer-method)

- **Lychee-FD 的 19.7% 仅供研究。** Diffuplex 转引作者的 10% 合成停顿抢话率。缺少独立对照，按相邻样本中位差加上 9.7 个百分点的推算不进榜。
- **BayLing-Duplex** 的合成停顿成功率为 72.2%，取补数得到 27.8% 的抢话率。预测的自然停顿抢话率为 **37.5%**。移除推算后，它由第 51 降至第 55，Lychee-FD 仍为第 47。[D2 表 1](https://arxiv.org/html/2610.17124v1#S4.T1)
- **Grok Voice 3.0 和 Gemini 3.8 Live 在 FDB v3 单步题上的通过率。** 两者的 Joi 单工具题均为 96.67%。共同模型 GPT-Realtime-1.5 在 Joi 上为 100%，在 FDB 单步题上为 75%，所以两者都估为 **约 72%**。目前只有一个参照，这两项预测仅作探索展示，主榜表现分均为零。[查看两项探索性估计](https://duplex-atlas.github.io/zh/?axis=tools&measure=transferFdbEasyFromJoiSingle#leaderboard)

维护时在 `transferSpecs` 登记两套数据、具体指标、原表、模型版本和适用条件。网站根据原始观测生成估计，目标实测收录后会自动优先展示实测。[跨数据集计算代码](./atlas-transfer.js)

## 工具能力推算结果

五个 Joi-Bench 系统可从原表还原 140 题的首次通过率。GPT-Live-1 分别通过 60 道单工具题和 71 道多工具题，合计 **131/140，即 93.57%**。结合 FDB 表 2 与表 4 还可以还原各难度的通过题数。按 Joi 的 60:80 题型占比，为 GPT-Realtime-1.5 的 FDB 单步和较复杂任务重新加权，结果为 **61.61%**。点开数值可查看公式、来源和适用范围。[查看推算值](https://duplex-atlas.github.io/zh/?axis=tools&measure=joiPassPooled#leaderboard) · [方法与跨报告回测](https://duplex-atlas.github.io/zh/#estimation-method)

OpenAI 报告中 GPT-Live-1 搭配 Terra 低推理档，实测 **87%**。其 InteractionBench 成绩来自 GPT-5.5 后端，两种配置分别展示。GPT-Realtime-2 在 Qwen 和 OpenAI 报告中分别为 56% 和 58%。开放权重的 NemotronLabs VoiceChat-11B 在 NVIDIA 自身评测中为 33%。[OpenAI 发布评测](https://openai.com/index/introducing-gpt-live-1-in-the-api/#gpt-live-card-6) · [Qwen 表 11](https://arxiv.org/html/2609.25176v1#S6.T11) · [NVIDIA 表 4](https://arxiv.org/html/2609.21967v2#S5.T4)

## 怎样核对可比条件

选择两个系统，可以逐项看同一报告，也可以为两侧各选一份来源及指标。页面解释行为、样本、统计量及运行配置的差异，并提供原表。选单项时可按来源查看同一实验内的结果。[同一张 H100 上的停声行为](https://duplex-atlas.github.io/zh/?a=mini&b=vuns&pair=multi-latency&run=multi-latency&metric=mptStopP50#compare) · [两份报告中的停声用时](https://duplex-atlas.github.io/zh/?a=freeze&b=rt2&pairMode=reports&runA=f15-orig&metricA=stop&runB=f15-qwen&metricB=stop#compare) · [比较条件说明](https://duplex-atlas.github.io/zh/#comparison-method)

能力成绩优先配对同一部署测得的延迟。例如，MultiPartyTurnBench 中 MiniCPM-o 4.5 面对真实打断时，在 1.5 秒窗口内让出话轮的比例为 **1.4%**，从打断注入到当前发言结束的中位时间为 **8.6 秒**。两项实测来自同一套单卡 H100 部署，论文未披露这次推理使用的数值精度。[查看这组实测](https://duplex-atlas.github.io/zh/?a=mini&b=mini&pairMode=reports&runA=multi&metricA=yield&runB=multi-latency&metricB=mptStopP50#compare) · [能力原表](https://arxiv.org/html/2610.20172v1#S6.T4) · [计时原表与实验条件](https://arxiv.org/html/2610.20172v1#A7.SS2)

硬件换算工具默认从所选能力成绩出发。要推算另一台设备上的耗时，需要核实该项能力实测所用的权重版本、推理精度、量化方案、运行时、负载，并为所要推算的计时指标找到实测校准。独立的流式处理测试中，llama.cpp-omni FP16 在 RTX 4090 和 DGX Spark 上的实时因子分别为 0.27 和 0.46，处理 10 秒媒体约需 2.7 秒和 4.6 秒。上述 H100 打断实验缺少把这个倍率用于停声延迟的依据。[硬件换算工具](https://duplex-atlas.github.io/zh/#hardware-calibration) · [硬件实测 · 表 12](https://arxiv.org/html/2604.27393v1#S7.T12)

两种 vLLM-Omni 部署运行 MiniCPM-o 4.5，在同样的两张 H200 上以 10 路并发回答相同的 1,197 道 Daily-Omni 题，两者正确率均为 64.83%。两阶段和三阶段部署返回首个音频包的平均时间分别为 16.17 秒、3.24 秒，报告未披露推理精度和量化设置。[部署实测对照](https://duplex-atlas.github.io/zh/#daily-omni) · [硬件与成绩原表](https://github.com/vllm-project/vllm-omni/pull/5228#issuecomment-5067234382) · [评测配置](https://github.com/vllm-project/vllm-omni/blob/ad3a162eb8a843c734b48f8462ecb63abbf4df9b/recipes/OpenBMB/MiniCPM-o-4_5.md#performance-comparison)

在作者的 InstructS2S-Eval 实验中，百聆 BayLing-Duplex 在 **100%** 的打断样本上能在两秒内停声，随后对新问题的回答质量为 **3.27/5**。在独立的英语 HumDial-FDBench 测试中，发布版遇到真实打断的让话率为 **76.0%**，遇到听者附和的误停率为 **79.5%**。两份报告各自列出样本和判定规则。[百聆的主榜结果](https://duplex-atlas.github.io/zh/?q=BayLing#leaderboard) · [作者论文表 2](https://arxiv.org/html/2606.14528v1#S4.T2) · [HumDial 独立评测](https://arxiv.org/html/2610.35581v4#S5.T2)

## FDB 三项综合分

**FDB 是 Full-Duplex-Bench 的缩写**，指全双工语音评测基准。v1.5 测重叠语音，v3 测口头工具任务。Duplex Atlas 使用这两项评测的公开结果，自行定义三项综合分的公式和权重。[FDB v1.5](https://arxiv.org/html/2507.23159v4#S3.T2) · [FDB v3](https://arxiv.org/html/2604.04847v1#S4.T2) · [查看公式与算例](https://duplex-atlas.github.io/zh/#fdb-method)

模型库含 149 个具名模型资料和 26 个研究或人类基线。4 个模型版本具备配套的 FDB 三项综合分。

FDB 综合分取真实打断应答率、抗误打断率和工具任务严格通过率 Pass@1 的等权平均。抗误打断率取附和、旁人交谈、背景人声三项继续率的等权平均。五个输入百分比须来自同一模型版本，并在同一报告系列的 FDB v1.5 与 v3 实验中匹配。例如，Qwen-Audio-3.1-Realtime 的综合分为 `(84.5 + (96.94 + 96 + 87) / 3 + 54) / 3`，保留一位小数后为 77.3。[重叠语音原表](https://arxiv.org/html/2609.25176v1#S6.T10) · [工具任务原表](https://arxiv.org/html/2609.25176v1#S6.T11)

跨报告排名为暂列顺序，评测设置可能有差异。切换到报告内排名，可查看同一份报告中的对比。显示分数保留一位小数，相同分数共享名次。七项能力矩阵同时收录只有部分数据的模型，点开实测结果可查看指标定义、条件和出处。空项表示本站尚未收录该行为的数值，实测零值正常显示。[评分方法](https://duplex-atlas.github.io/zh/#methodology)

## 按场景查看和对比结果

在「跨实验搜索」中试试 [HalluFDB Gemini 停声](https://duplex-atlas.github.io/zh/?findReport=HalluFDB%20Gemini%20%E5%81%9C%E5%A3%B0#explore)。所有关键词都要能在同一份报告、同一指标和同一个有实测值的模型上匹配。点结果或用方向键和回车查看同场数据。「筛选本表」仅限当前报告。回到主榜时保留原筛选、排序和勾选配置。单表分享链接与 GitHub 纠错草稿都不含个人搜索词。

1. **从「场景评测」选择对话场景。** 试试打断模型，再切换到它说话时轻声附和。前者看模型多少秒后停声，后者看模型听到附和后继续说话的比例。[查看停声时间](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=stop#explore) · [查看附和结果](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=bc#explore)
2. **在一张表里读同一份报告。** 点列头可将该指标移到模型名旁边。页面会说明何时可按数值浏览、何时保留原表顺序。描述性时延分布保留正负号。「未收录」表示缺少数值，实测零值显示为 0。手机端可展开「更换报告、排序与筛选」调整选项。
3. **直接勾选两行模型进行对比。** 打开对比即可并排查看两个版本在该报告里的成绩。遇到不同测试条件时，可对照模型快照、计时方式、推理设置和原始出处。[对比 GPT-4o Realtime 与 Nova Sonic v1 在 FDB v1.5 中的表现](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=stop&a=gpt4o&b=sonic&pair=f15-orig#compare)

## 话轮预测组件与语音网关回放

TurnBench v2 有 23 个换人检测结果、22 个打断检测结果。MaAI-v3 large 在双方静音 0.2 秒时区分换人和续说的测试集 AUC 为 0.9173，在重叠发声 0.2 秒时区分打断和附和的 AUC 为 0.9072，两项均领先。0.2 秒是读取预测的时点。整机停声耗时另测，组件不参加整机排名。[换人／续说表](https://duplex-atlas.github.io/zh/?sourceTable=turnbench-v2-eot#published) · [打断／附和表](https://duplex-atlas.github.io/zh/?sourceTable=turnbench-v2-int#published) · [评分审计](https://arxiv.org/html/2612.05869v1)

Qwen Audio Agent 2.2.0 文档说明 Qwen Audio 3.1 Live 和 GPT-Live 1 共用任务网关。回放时，原回答何时停播、委派的任务如何结束、哪一版结果真正播出，各自都有对应的测量依据。[回放方法与两份接入说明](https://duplex-atlas.github.io/zh/#gateway-method)

## 模型资料

模型资料列出各版本的输入输出、训练资料、权重和使用许可，并链接到原始文档。[浏览模型资料](https://duplex-atlas.github.io/zh/#library)

## 访问统计与支持

[支持页](https://duplex-atlas.github.io/zh/#support) 提供补充评测和来源纠错入口。中英文共用 [Hits](https://hits.sh/) 今日及累计页面加载计数，刷新可能重复计入，无法据此推断独立访客人数。线上页面向 Hits 发起请求时不携带来源页。用户可在设备上关闭计数，网站也会尊重浏览器的 Do Not Track 和 Global Privacy Control 信号。本地预览不计数。

捐赠暂未开通。开通 [GitHub Sponsors](https://docs.github.com/en/sponsors/receiving-sponsorships-through-github-sponsors/setting-up-github-sponsors-for-your-personal-account) 或其他已核实的公开主页后，把 [atlas-community.js](atlas-community.js) 中的 `atlasSupport.donationUrl` 设为该主页的 HTTPS 地址。网站不保存支付凭证。部署后核对两种语言的链接，改回 `null` 可关闭。

## 数据与维护

版本 `2026.12.26.1` 整理了 105 个场景协议族、300 组评测的 7,527 个数值。678 张来源表与场景数据有重叠。每周一和周四核查论文修订、官网、参赛提交、模型卡和项目更新。[维护流程](research/protocol.md) 说明如何发现遗漏、接入新模型和评测、验证推算、保存预测、发布和核对线上结果。[渠道登记](reviews/) · [新增来源](reviews/sources-2026-12-24-reports.json) · [推算取舍](research/candidate-decisions.json) · [候选筛查](research/releases/2026.12.26.1-screen.json)

只读核查使用 Node.js 24，浏览器检查另需 Chrome 或 Edge。去掉第一条命令的 `--browser` 可只做数值和发布文件检查。

```sh
node scripts/audit-provenance.cjs --json
node scripts/audit-reported-means.cjs
node scripts/audit-protocols.cjs --json
node scripts/audit-december-25.cjs
node scripts/test-head-to-head.cjs
node scripts/check-release.cjs --browser
node scripts/test-pages.cjs https://duplex-atlas.github.io/
```

每周复核先运行 [公开项目发现脚本](scripts/discover-public.py)，再检查登记的 846 个渠道。`node scripts/replicate-transfer.cjs` 用冻结规则检验新收录的成对实测。下载和检索缓存保存在仓库以外。

新增模型时运行 `node scripts/review-intake.cjs`。新增评测时运行 `node scripts/scan-overlaps.cjs --json`，核对来源与适用范围再决定如何计分。[缺项估算技能](.agents/skills/duplex-atlas-estimates/SKILL.md) 说明哪些结果能推算、后续实测如何替代预测。[评分技能](.agents/skills/duplex-atlas-scoring/SKILL.md) 说明实测、上榜范围、固定权重和独立 FDB 榜的规则。中英文共用[数据](atlas-data.js)、[计算逻辑](atlas-ranking.js)和来源链接。英文版更新时同步修改[中文译文](atlas-zh.js)。

本地可直接预览 [zh/index.html](zh/index.html)。字体随站点提供。[Source Serif 4 授权](fonts/source-serif-4-OFL.txt) · [Source Sans 3 授权](fonts/source-sans-3-OFL.txt)
