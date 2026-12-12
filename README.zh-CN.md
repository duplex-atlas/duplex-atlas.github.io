# Duplex Atlas · 全双工语音评测图谱

[English](./README.md) · 简体中文

Duplex Atlas 汇集公开论文和厂商报告中的全双工语音评测结果。中英文首页均展示 Atlas 综合榜，网站默认语言为英文。[Atlas 综合榜](https://duplex-atlas.github.io/zh/) · [FDB 独立榜](https://duplex-atlas.github.io/zh/?board=fdb#leaderboard) · [七项能力实测矩阵](https://duplex-atlas.github.io/zh/?board=capabilities#leaderboard) · [场景评测](https://duplex-atlas.github.io/zh/#explore) · [英文首页](https://duplex-atlas.github.io/)

## 发布模型排行榜

默认主榜有 **72 个发布模型系列**，来自 146 条符合条件且有分数的配置，30 个系列可展开。代表行采用一条完整配置，尺寸、思考档位和可归属的单项评测均可查阅。明确区分的发布版本保留各自的排名。

研究区可检索 93 条记录，包含研究专用后端、参数扫描、评测组装系统、版本未明的记录和基线。模型资料库及作者原表保留底层证据，发布审计列出了分组改动原因与所有名次变化。 [研究记录](https://duplex-atlas.github.io/zh/#records) · [榜单动态](https://duplex-atlas.github.io/zh/#news) · [排名变动](./reviews/2026.12.12.1-rank-changes.csv)

## 新模型与新评测如何入榜

每周一、周四核查作者渠道，对照原表并确认受测部署。优先采用匹配的实测。新增跨榜推算需有共同模型、可对齐的行为定义与独立研究验证。每版保留弃权、分研究误差、纯实测排名和预测登记，本版冻结了 8 项等待后续实测的预测。 [验证协议](./research/protocol.md) · [版本化结果](./research/releases/2026.12.12.1.json)

## 访问统计与捐赠

支持页提供中英文共用的访问计数、关闭计数和来源纠错入口。暂未开通收款。开通自己控制的 GitHub Sponsors 或其他公开收款主页后，核对其 HTTPS 链接，将其填入 atlas-community.js 的 atlasSupport.donationUrl，发布并检查两种语言的按钮。 [支持项目](https://duplex-atlas.github.io/zh/#support) · [GitHub Sponsors](https://docs.github.com/en/sponsors/receiving-sponsorships-through-github-sponsors/setting-up-github-sponsors-for-your-personal-account)

## 12 月 11 日主榜复核

上一个版本复核七项能力后，曾为以下配置计分： **207 个受测配置**。补录 OpenMOSS 对照、BRIDGE 与 Dong 的分行为实测，以及 Gander 和 Kyutai 的独立配置。每项推算标明来源与验证误差。HalluFDB 分开列打断行为与停声延迟，只有单一案例的已播内容回忆保留定性说明。[分数及完整名次变动](./reviews/2026.12.11.2.md) · [HalluFDB 原表](https://duplex-atlas.github.io/zh/?sourceTable=hallufdb-en-behavior#published) · [打断回放口径](https://duplex-atlas.github.io/zh/#hallu-interruption)

## 12 月 10 日公开评测更新

12 月 10 日版本的独立 AmphionLive 9B 为 **20.6 分，第 16 名**。下方列出七项实测对总分的贡献，以及相同模型跨数据集推算的误差。新增 AsyncVoiceBench、DuplexWorld-Omni、AV-DuplexBench、MOSS-Live 和 Sophon 29B 的公开结果。Venus 作者确认旧工具子集使用离线提示词，本站将其与流式测评分别展示。[本次核查与原始来源](./reviews/2026.12.10.3.md) · [9B 的逐项分数与交叉推算](https://duplex-atlas.github.io/zh/#amphion-audit)

## AmphionLive 首次计分修订（2026.12.10.2）

AmphionLive-1.0 的四个规模都有实测。0.6B、1.7B、4B 和 9B 在 FDB v3 严格工具调用测试中的通过率依次为 **0%、24%、38%、52%**。在作者的实时测试中，9B 在成功及时接话的样本上平均 1.00 秒播出首词，遇到真实打断平均 0.99 秒停声。模型每 0.08 秒判断一次是否该换人说话。[Atlas 排名](https://duplex-atlas.github.io/zh/?q=AmphionLive#leaderboard) · [FDB 工具调用原表](https://duplex-atlas.github.io/zh/?sourceTable=amphion-fdb3#published) · [技术报告](https://arxiv.org/html/2612.13684v1)

委派后端的成绩按配置单列。论文表 6 中，9B 搭配 DeepSeek V4.1 Flash，在相同的 99 项语音服务任务上完成了 51.6%。项目官网图表列出 52.7%，作者尚未说明差异。Atlas 保留两份原始记录，该配置按论文同场实测计分。[论文表 6](https://arxiv.org/html/2612.13684v1#S5.T6) · [官网图表对照](https://duplex-atlas.github.io/zh/?sourceTable=amphion-site-tau2#published)

本次逐项核查修正了 9B 的总分。六项打断、续讲和话轮实测现在进入对应的表现项，连同 FDB v3 工具调用共取得 **17.03 分实测表现分**。五项能力的背书贡献 3.57 分，估算贡献 0 分。9B 从 **5.3 分、第 40 名**升至 **20.6 分、第 15 名**。背景人声中的续讲率 13% 与自然停顿中的等待率 60.2% 均按实测计分。将它们换算成参考 FDB 口径，留一模型的平均绝对误差分别为 26.67 和 18.37 个百分点。[六项原始读数、锚点与误差](./reviews/2026.12.10.2.md) · [中文评分说明](https://duplex-atlas.github.io/zh/#amphion-method)

## 12 月 7 日更新

12 月 7 日的主榜共有 111 个已排名配置。Cekura 和 Speko 的实测保留了服务配置、任务范围与延迟的起止事件。Sophon 的 FDB v1 四任务均值为可确认的 4B 配置提供话轮和打断两项实测背书，每项最多 5/7 分；分项表现仍需各自的读数。Sophon-Realtime v2（29B）的 Big Bench Audio 成绩另列为作者报告。[榜单变动与来源核查](./reviews/2026.12.07.2.md) · [Cekura 配置](https://duplex-atlas.github.io/zh/?sourceTable=cekura-ck-task#published) · [Sophon v2](https://duplex-atlas.github.io/zh/?run=sophon-v2-bba&metric=sophonBbaReported#explore)

DuplexAct 复测显示，使用同一批求助和危险提示，提前开口能否得分取决于评分窗口。另收录 RightNow 的首声与实际答案延迟，以及 MiniCPM-o 4.5 在单卡 L20X 上的服务和语音质量实测。[同一批录音的两套评分](https://duplex-atlas.github.io/zh/?sourceTable=bridge-cue-audit#published) · [RightNow 首声与答案](https://duplex-atlas.github.io/zh/?sourceTable=rightnow-bba#published) · [L20X 实测](https://duplex-atlas.github.io/zh/?sourceTable=minicpm-l20x-seedtts#published)

## Atlas 综合分涵盖什么

七项能力共覆盖 22 种计分行为，其中三种属于「多模态与情感能力」。主榜另以秒显示交互延迟并注明测试条件。[行为清单与评分规则](https://duplex-atlas.github.io/zh/#atlas-method)

| 评价方面 | 子指标衡量的行为 |
| --- | --- |
| 真实打断处理 | 回应打断后的新请求，多人交谈时分辨该不该让出话轮。 |
| 抗误打断 | 遇到听者附和、用户与旁人交谈、背景人声时分别能否继续原话题。 |
| 话轮时机 | 窗口内开口、自然停顿时不抢话、在真实话轮结束后接话、等过插入的停顿后回答、辨认多人话轮交接。 |
| 对话质量 | 依据前文回答追问，准确口头交付工具结果。 |
| 任务执行 | 工具任务一次完整执行、多工具首次调用成功、处理变更或撤回的请求，以及端到端完成语音服务任务。 |
| 主动交互与指令控制 | 按要求保持静默、情境需要时主动开口、作为听者适时附和。 |
| 交互延迟 | 分别看停声、回复或首段音频起声、交付工具结果的耗时与测试条件。 |
| 多模态与情感能力 | 视觉理解、情绪感知和情绪生成。点开模型单元格可查看每项任务、实测值和来源。 |

**多模态与情感能力**可按能力分排序，三项行为等权。视听问答优先使用 Daily-Omni 的音视频正确率，缺项时采用 WorldSense 音视频正确率。情绪感知使用 StreamingBench 的视听情绪识别准确率。情绪生成使用 ESD 语音转换实验，三位裁判评判同一批生成语音的目标情绪匹配率，等权平均后计一次。其他能对应到受测版本的专项实测可为整栏提供一次背书。例如 MELD 的原表未说明汇总口径，原值可在详情查看。[计分细则](https://duplex-atlas.github.io/zh/#extension-method) · [实测登记表](./atlas-extensions.js)

主榜满分 100 分，**95 分看具体表现，5 分看有几项能力得到直接实测背书**。七项能力各占 5/7 分。任一认可的公开测试直接测过该版本模型的某项能力，该能力就拿满约 0.71 分。实测为零也算。其他报告再测同一能力，只补充证据，不重复加背书分。七项都有实测时，背书合计最多贡献 5 分。能力详情列出支持它的原始报告。

以 VITA-1.5 为例，WorldSense 音视频问答准确率为 36.9%，StreamingBench 情绪识别准确率为 42.8%，情绪生成缺测。因此该栏为 `5 + (95/3) × (0.369 + 0.428) ≈ 30.24` 分，为 Atlas 总分贡献 **4.32 分**。没有匹配证据的模型也使用相同的七项分母。当前暂无通过验证的多模态与情感能力跨评测估算。[查看 VITA-1.5](https://duplex-atlas.github.io/zh/?q=VITA-1.5#leaderboard) · [全部配置的新旧分数和名次](./reviews/2026.12.05.17.md)

每项能力有 95/7 分表现分（约 13.57 分），各行为等分。每个行为按预先公布的顺序取一项合格实测，保留零分。四种重叠语音行为优先采用参考 FDB。其中打断应答与听者附和其次可用 InteractionBench。再依次采用 Raon 和 AmphionLive 的对应实测。CANDOR 自然停顿和真实话尾按参考 FDB、Raon、AmphionLive 的顺序取值。不同评分器的结果可在明细中对照。[评分方法](https://duplex-atlas.github.io/zh/#amphion-method)

同一指标有多份可比的独立实测时，主榜默认采用最近公开的那次评测，也可切换到各报告等权平均。Moshi 两次打断应答率分别为 50% 和 61%，听者附和后继续说话的比例分别为 6% 和 26%。默认取 61% 和 26%，均值为 55.5% 和 16%。[默认排名](https://duplex-atlas.github.io/zh/#leaderboard) · [完整榜单（按报告平均）](https://duplex-atlas.github.io/zh/?repeats=mean#leaderboard)

GPT-Live-1 可搭配不同推理后端。展开模型行可查看各报告确认的受测配置，每个配置分别计算表现、能力背书和配置名次。InteractionBench 用 GPT-5.5，OpenAI 的 FDB v3 工具测试用 Terra 低推理档，Joi 用 GPT-5.6-Terra，Sierra 用 GPT-6 Astra 中推理档。MultiPartyTurnBench 记录了由模型自行控制话轮的 Marin 会话，未披露推理后端，该报告的成绩单列。[查看 GPT-Live-1 的受测配置](https://duplex-atlas.github.io/zh/?q=GPT-Live-1#leaderboard) · [InteractionBench 配置](https://arxiv.org/html/2611.02430v1#S5.T3) · [MultiPartyTurnBench 配置](https://arxiv.org/html/2610.20172v1#A7.T33)

比较初版与 1.1，可以直接看同条件实测。搭配 GPT-6 Sol 低推理档，两代在 Cekura 上的任务完成率分别为 81.9% 和 83.8%。CellCog 在开场即提问的实验中记录到，两代分别成功转交 134/160 和 91/160 个问题。把首次提问推迟到第 10 秒，两者都是 48/60。[Cekura 原表](https://benchmarks.cekura.ai/speech-to-speech/real-calls) · [并排查看 CellCog 两代成绩](https://duplex-atlas.github.io/zh/?run=cellcog-live-11&metric=cellDirect&a=gptlive&b=gptlive11&pair=cellcog-live-11#compare)

Qwen-Audio-3.0 在听者附和、旁人交谈和背景人声下的续答率是 98%、82%、26%，分别贡献约 4.43、3.71、1.18 分，按未舍入值相加，抗误打断的表现分为 **9.32/13.57**。Google 披露 Gemini 4 Live 在 Tau Voice v2 上取得 79.6%，为“端到端任务完成”贡献 **2.70/3.39 分**，同时为任务执行能力提供一次实测背书。[Qwen 表 10](https://arxiv.org/html/2609.25176v1#S6.T10) · [Google 原始报告](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/)

Sierra 在六语言 Tau Voice v2 评测中报告 GPT Live 1 中等推理档为 79.9%，已按该配置单独收录。Sierra 的 Gemini 3.8 Live 68.5% 明确采用扩展思考档，Google 的 65.1% 未披露对应档位。两份成绩保留各自的设置。[Sierra 原始报告](https://sierra.ai/blog/tau-i18n) · [已收录的 Sierra 实测](https://duplex-atlas.github.io/zh/?run=tau-i18n&metric=tau#explore)

## 跨数据集估计

总分带 **≈** 表示至少使用了一项估计。每行列出实测和推算项数，点开总分可看每项的权重、来源与公式。目标指标实测优先，用来推算它的来源成绩只作为一次依据。切换「仅实测」后，沿用全套固定权重重新计算分数和名次。[估计方法与回测](https://duplex-atlas.github.io/zh/#transfer-method)

- **Lychee-FD 在 Candor 真实对话中的停顿抢话率。** 公开的合成语音抢话率为 10%。七个共同模型中，来源成绩最接近的三个换到 Candor 后，抢话率分别上升 7.2、9.7、10.2 个百分点。加上中位差得到 **19.7%**，越低越好。七次留一回测平均误差为 **6.61 个百分点**，最大为 21.6。直接沿用来源分数的平均误差为 7.49 个百分点。此估计假设 Lychee 使用 FDB 推荐的停顿评分器。[查看估计明细](https://duplex-atlas.github.io/zh/?axis=turn&measure=transferCandorFromSynthetic#leaderboard)
- **Grok Voice 3.0 和 Gemini 3.8 Live 在 FDB v3 单步题上的通过率。** 两者的 Joi 单工具题均为 96.67%。共同模型 GPT-Realtime-1.5 在 Joi 上为 100%，在 FDB 单步题上为 75%，所以两者都估为 **约 72%**。目前只有一个参照，这两项预测仅作探索展示，主榜表现分均为零。[查看两项探索性估计](https://duplex-atlas.github.io/zh/?axis=tools&measure=transferFdbEasyFromJoiSingle#leaderboard)

维护时在 `transferSpecs` 登记两套数据、具体指标、原表、模型版本和适用条件。网站根据原始观测生成估计，目标实测收录后会自动优先展示实测。[跨数据集计算代码](./atlas-transfer.js)

## 工具能力推算结果

五个 Joi-Bench 系统可从原表还原 140 题的首次通过率。GPT-Live-1 分别通过 60 道单工具题和 71 道多工具题，合计 **131/140，即 93.57%**。结合 FDB 表 2 与表 4 还可以还原各难度的通过题数。按 Joi 的 60:80 题型占比，为 GPT-Realtime-1.5 的 FDB 单步和较复杂任务重新加权，结果为 **61.61%**。点开数值可查看公式、来源和适用范围。[查看推算值](https://duplex-atlas.github.io/zh/?axis=tools&measure=joiPassPooled#leaderboard) · [方法与跨报告回测](https://duplex-atlas.github.io/zh/#estimation-method)

14 个版本有公开 FDB v3 工具严格通过率。OpenAI 报告中 GPT-Live-1 搭配 Terra 低推理档，实测 **87%**。其 InteractionBench 成绩来自 GPT-5.5 后端，两种配置分别展示。GPT-Realtime-2 在 Qwen 和 OpenAI 报告中分别为 56% 和 58%。开放权重的 NemotronLabs VoiceChat-11B 在 NVIDIA 自身评测中为 33%。[OpenAI 发布评测](https://openai.com/index/introducing-gpt-live-1-in-the-api/#gpt-live-card-6) · [Qwen 表 11](https://arxiv.org/html/2609.25176v1#S6.T11) · [NVIDIA 表 4](https://arxiv.org/html/2609.21967v2#S5.T4)

## 怎样核对可比条件

选择两个系统，可以逐项看同一报告，也可以为两侧各选一份来源及指标。页面解释行为、样本、统计量及运行配置的差异，并提供原表。选单项时可按来源查看同一实验内的结果。[同一张 H100 上的停声行为](https://duplex-atlas.github.io/zh/?a=mini&b=vuns&pair=multi-latency&run=multi-latency&metric=mptStopP50#compare) · [两份报告中的停声用时](https://duplex-atlas.github.io/zh/?a=freeze&b=rt2&pairMode=reports&runA=f15-orig&metricA=stop&runB=f15-qwen&metricB=stop#compare) · [比较条件说明](https://duplex-atlas.github.io/zh/#comparison-method)

能力成绩优先配对同一部署测得的延迟。例如，MultiPartyTurnBench 中 MiniCPM-o 4.5 面对真实打断时，在 1.5 秒窗口内让出话轮的比例为 **1.4%**，从打断注入到当前发言结束的中位时间为 **8.6 秒**。两项实测来自同一套单卡 H100 部署，论文未披露这次推理使用的数值精度。[查看这组实测](https://duplex-atlas.github.io/zh/?a=mini&b=mini&pairMode=reports&runA=multi&metricA=yield&runB=multi-latency&metricB=mptStopP50#compare) · [能力原表](https://arxiv.org/html/2610.20172v1#S6.T4) · [计时原表与实验条件](https://arxiv.org/html/2610.20172v1#A7.SS2)

硬件换算工具默认从所选能力成绩出发。要推算另一台设备上的耗时，需要核实该项能力实测所用的权重版本、推理精度、量化方案、运行时、负载，并为所要推算的计时指标找到实测校准。独立的流式处理测试中，llama.cpp-omni FP16 在 RTX 4090 和 DGX Spark 上的实时因子分别为 0.27 和 0.46，处理 10 秒媒体约需 2.7 秒和 4.6 秒。上述 H100 打断实验缺少把这个倍率用于停声延迟的依据。[硬件换算工具](https://duplex-atlas.github.io/zh/#hardware-calibration) · [硬件实测 · 表 12](https://arxiv.org/html/2604.27393v1#S7.T12)

两种 vLLM-Omni 部署运行 MiniCPM-o 4.5，在同样的两张 H200 上以 10 路并发回答相同的 1,197 道 Daily-Omni 题，两者正确率均为 64.83%。两阶段和三阶段部署返回首个音频包的平均时间分别为 16.17 秒、3.24 秒，报告未披露推理精度和量化设置。[部署实测对照](https://duplex-atlas.github.io/zh/#daily-omni) · [硬件与成绩原表](https://github.com/vllm-project/vllm-omni/pull/5228#issuecomment-5067234382) · [评测配置](https://github.com/vllm-project/vllm-omni/blob/ad3a162eb8a843c734b48f8462ecb63abbf4df9b/recipes/OpenBMB/MiniCPM-o-4_5.md#performance-comparison)

在作者的 InstructS2S-Eval 实验中，百聆 BayLing-Duplex 在 **100%** 的打断样本上能在两秒内停声，随后对新问题的回答质量为 **3.27/5**。在独立的英语 HumDial-FDBench 测试中，发布版遇到真实打断的让话率为 **76.0%**，遇到听者附和的误停率为 **79.5%**。两份报告各自列出样本和判定规则。[百聆的主榜结果](https://duplex-atlas.github.io/zh/?q=BayLing#leaderboard) · [作者论文表 2](https://arxiv.org/html/2606.14528v1#S4.T2) · [HumDial 独立评测](https://arxiv.org/html/2610.35581v4#S5.T2)

## FDB 三项综合分

**FDB 是 Full-Duplex-Bench 的缩写**，指全双工语音评测基准。v1.5 测重叠语音，v3 测口头工具任务。Duplex Atlas 使用这两项评测的公开结果，自行定义三项综合分的公式和权重。[FDB v1.5](https://arxiv.org/html/2507.23159v4#S3.T2) · [FDB v3](https://arxiv.org/html/2604.04847v1#S4.T2) · [查看公式与算例](https://duplex-atlas.github.io/zh/#fdb-method)

模型库含 110 个具名模型资料和 26 个研究或人类基线。4 个模型版本具备配套的 FDB 三项综合分。

FDB 综合分取真实打断应答率、抗误打断率和工具任务严格通过率 Pass@1 的等权平均。抗误打断率取附和、旁人交谈、背景人声三项继续率的等权平均。五个输入百分比须来自同一模型版本，并在同一报告系列的 FDB v1.5 与 v3 实验中匹配。例如，Qwen-Audio-3.1-Realtime 的综合分为 `(84.5 + (96.94 + 96 + 87) / 3 + 54) / 3`，保留一位小数后为 77.3。[重叠语音原表](https://arxiv.org/html/2609.25176v1#S6.T10) · [工具任务原表](https://arxiv.org/html/2609.25176v1#S6.T11)

跨报告排名为暂列顺序，评测设置可能有差异。切换到报告内排名，可查看同一份报告中的对比。显示分数保留一位小数，相同分数共享名次。七项能力矩阵同时收录只有部分数据的模型，点开实测结果可查看指标定义、条件和出处。空项表示本站尚未收录该行为的数值，实测零值正常显示。[评分方法](https://duplex-atlas.github.io/zh/#methodology)

## 按场景查看和对比结果

1. **从「场景评测」选择对话场景。** 试试打断模型，再切换到它说话时轻声附和。前者看模型多少秒后停声，后者看模型听到附和后继续说话的比例。[查看停声时间](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=stop#explore) · [查看附和结果](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=bc#explore)
2. **在一张表里读同一份报告。** 点列头可将该指标移到模型名旁边。页面会说明何时可按数值浏览、何时保留原表顺序。描述性时延分布保留正负号。「未收录」表示缺少数值，实测零值显示为 0。手机端可展开「更换报告、排序与筛选」调整选项。
3. **直接勾选两行模型进行对比。** 打开对比即可并排查看两个版本在该报告里的成绩。遇到不同测试条件时，可对照模型快照、计时方式、推理设置和原始出处。[对比 GPT-4o Realtime 与 Nova Sonic v1 在 FDB v1.5 中的表现](https://duplex-atlas.github.io/zh/?run=f15-orig&metric=stop&a=gpt4o&b=sonic&pair=f15-orig#compare)

## 话轮预测组件与语音网关回放

TurnBench v2 在留出对话上比较独立检测器。双方静音 0.2 秒时，VAP 区分换人和续说的 AUC 为 0.822，语音活动基线为 0.718。双方重叠发声 0.2 秒时，WavLM Large Anchor 区分打断和附和的 AUC 最高，为 0.812。这两个时点都是评测器读取预测的时刻。12 月 3 日的审计发现，旧版允许检测器等对方已经开口再报出换人。[换人／续说表](https://duplex-atlas.github.io/zh/?sourceTable=turnbench-v2-eot#published) · [打断／附和表](https://duplex-atlas.github.io/zh/?sourceTable=turnbench-v2-int#published) · [评分审计](https://arxiv.org/html/2612.05869v1)

Qwen Audio Agent 2.2.0 文档说明 Qwen Audio 3.1 Live 和 GPT-Live 1 共用任务网关。回放时，原回答何时停播、委派的任务如何结束、哪一版结果真正播出，各自都有对应的测量依据。[回放方法与两份接入说明](https://duplex-atlas.github.io/zh/#gateway-method)

## 模型资料

模型资料列出各版本的输入输出、训练资料、权重和使用许可，并链接到原始文档。[浏览模型资料](https://duplex-atlas.github.io/zh/#library)

## 数据与维护

每周一、周四按来源清单检查作者网站、结果仓库、正式投稿和论文修订。可使用 `python scripts/audit-fdb.py`、`python scripts/audit-speech-sources.py` 与 `python scripts/audit-published.py` 对支持逐格比对的原表复核。主榜点击列名可切换排序方向。延迟显示计时事件和单位，点击可追溯至该次实测。[作者原表](https://duplex-atlas.github.io/zh/#published) · [FDB 渠道](./reviews/sources-fdb.json) · [对话评测渠道](./reviews/sources-conversation.json) · [语音评测渠道](./reviews/sources-speech.json) · [服务与视听评测渠道](./reviews/sources-serving.json) · [情绪评测渠道](./reviews/sources-affect.json) · [话轮组件与语音网关渠道](./reviews/sources-components.json)

每周一、周四更新时检查 DuplexAct-Bench 的作者结果页、该页的 Git 提交记录和 arXiv 修订。作者官网表 1、表 2 对应论文表 2、表 3，两处发布的是同一组 12 个系统的成绩。8 个系统测了中英两种语言，另外 4 个只测英语。运行 `python scripts/audit-duplexact.py` 可逐格对照本站和作者官网，也可以传入保存的作者页面 HTML，复核特定快照。[Atlas 行为正确率](https://duplex-atlas.github.io/zh/?run=act&metric=userN#explore) · [Atlas 内容与时机](https://duplex-atlas.github.io/zh/?run=act-content-timing&metric=actUserContent#explore) · [作者结果页](https://alitaxky.icu/DuplexAct-Bench/#results) · [官网修改记录](https://github.com/Alita-xky/DuplexAct-Bench/commits/main/index.html) · [论文版本](https://arxiv.org/abs/2609.39446)

仓库内有两项维护技能，均附可直接运行的只读 Node.js 核查脚本。用 `$duplex-atlas-estimates` 判断一项缺失结果能否从共同模型推算，并核对回测误差。用 `$duplex-atlas-scoring` 从原始实测追溯各行为的权重、Atlas 名次和独立的 FDB 分数。两项技能都附了公开算例和复算命令。[缺项估算](./.agents/skills/duplex-atlas-estimates/SKILL.md) · [评分与排名](./.agents/skills/duplex-atlas-scoring/SKILL.md)

版本 `2026.12.12.1` 收录 145 张场景表的 4,887 个数值，以及 197 张作者原表。两种视图的部分测量重叠。 [本版复核](./reviews/2026.12.12.1.md) · [数据文件](./atlas-data.js)

维护时只收录能追溯到公开原始来源的评测结果。先在 `sources` 登记论文表格或官方报告，再在 `runs` 记录受测版本、实验条件和指标。每行 `values` 按该组 `metrics` 的顺序填写，缺失项用 `null`。同一协议的不同复测分别建组，并在更新时同步维护 `asOf`、`revision` 和 `changes`。中文版从 [atlas-zh.js](./atlas-zh.js) 读取译文，与英文版共用数值和来源链接。

站点由静态 HTML、CSS 和 JavaScript 组成。在本地用浏览器打开 [zh/index.html](./zh/index.html) 即可预览中文版。

两个语言版本共用一套排名计算。补录时标明具体行为、单位、分母或计时起止点，以及数据所在原表。同一论文的汇总与细项分别保存。用于计分的数据应符合该列指定的协议和指标定义。新增 FDB 报告时，先核对受测版本与评测条件，再登记可匹配的两组实验。[排名计算与指标映射](./atlas-ranking.js)

网站字体随站点一同提供。字体授权见 [Source Serif 4](./fonts/source-serif-4-OFL.txt) 和 [Source Sans 3](./fonts/source-sans-3-OFL.txt)。
