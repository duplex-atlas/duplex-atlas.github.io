"use strict";

// Text for the Chinese edition. Both editions use the same results and source URLs.
(() => {
  const text = {
    "sources": {
      "dactTiming": {"name":"DuplexAct-Bench · 内容、延迟与附和时机（表 3）"},
      "dactSnapshot": {"name":"DuplexAct-Bench · 作者站两张结果表的固定修订"},
      "vita15Card": {"name":"VITA 团队 · VITA-1.5 权重与模型卡"},
      "vita15License": {"name":"VITA 团队 · VITA-1.5 代码与权重许可"},
      "vita15Paper": {"name":"VITA-1.5 · 模型与训练报告"},
      "cascadeCard": {"name":"SB Intuitions · DuplexCascade 权重发布"},
      "cascadePaper": {"name":"DuplexCascade · 系统结构与训练"},
      "nem3Service": {"name":"NVIDIA · Nemotron 3 VoiceChat 开发者预览"},
      "d2Fdb": {"name":"D2 · Full-Duplex-Bench（表 1）"},
      "d2Voice": {"name":"D2 · VoiceBench（表 2）"},
      "d2Site": {"name":"D2 · 评测结果与延迟口径"},
      "humWindow": {"name":"窗口似然研究 · HumDial-FDBench（表 2）"},
      "humWindowCounts": {"name":"窗口似然研究 · 有效试次数（表 6）"},
      "duplexActions": {"name":"DuplexAct · 八项交互动作（表 4）"},
      "duplexVersions": {"name":"DuplexAct · 权重与 API 版本（表 14）"},
      "m3Chat": {"name":"M3-DuplexBench · 日常对话结果（表 9）"},
      "m3Main": {"name":"M3-DuplexBench · 自生成历史条件下的接话时机（表 5）"},
      "m3Qa": {"name":"M3-DuplexBench · 口语问答（表 10）"},
      "m3Repo": {"name":"M3-DuplexBench · 模型配置与原表"},
      "baylingInteraction": {"name":"BayLing-Duplex · InstructS2S-Eval 接话与打断（表 2）"},
      "baylingQa": {"name":"BayLing-Duplex · 口语问答（表 1）"},
      "baylingMethod": {"name":"BayLing-Duplex · 评测协议（第 4.2 节）"},
      "baylingCard": {"name":"BayLing 团队 · 模型卡与最终版权重成绩"},
      "baylingWeights": {"name":"BayLing 团队 · 公开权重文件"},
      "baylingName": {"name":"中科院计算所 · 百聆（BayLing）模型家族"},
      "baylingLicense": {"name":"BayLing 团队 · GLM-4-Voice 权重许可"},
      "f10original": {"name":"FDB v1.0 · 停顿与话尾接话原始结果（表 III）"},
      "f10PauseCode": {"name":"FDB · 停顿任务抢话率评分代码"},
      "dgslmCode": {"name":"Meta · dGSLM 实现与权重"},
      "nem10": {"name":"NemotronLabs VoiceChat · FDB 官方协议及话轮结果（表 1）"},
      "dfPause": {"name":"Diffuplex · 停顿与话尾接话结果（表 2）"},
      "lycheePaper": {"name":"Lychee-FD · 交互评测原始结果（表 2）"},
      "lycheeCard": {"name":"HIT-TMG · Lychee-FD 权重"},
      "awakenPause": {"name":"Awaken · 停顿与话尾接话结果（表 2）"},
      "awakenOverlap": {"name":"Awaken · FDB v1.5 重叠语音结果（表 3）"},
      "awakenCard": {"name":"Awaken · 权重及许可说明"},
      "lfm3fdCard": {"name":"MAdel121 · LFM3 全双工适配器及 FDB 实测"},
      "persCheckpoints": {"name":"NVIDIA · PersonaPlex 实验版与发布版（表 2、表 6）"},
      "raonPause": {"name":"Raon-Speech · 自定义评分器的句内停顿结果（表 6）"},
      "raonScorer": {"name":"Raon-Speech · 评分器差异（附录 G）"},
      "raonCard": {"name":"KRAFTON · Raon-SpeechChat-9B 权重"},
      "f15": {"name":"FDB v1.5 · 原论文表 2"},
      "f3": {"name":"FDB v3 · 原论文表 2"},
      "nemCard": {"name":"NVIDIA · NemotronLabs VoiceChat-11B 模型卡"},
      "nem15": {"name":"NemotronLabs VoiceChat · FDB v1.5 用户附和（表 2）"},
      "nem3": {"name":"NemotronLabs VoiceChat · FDB v3 工具任务（表 4）"},
      "f3times": {"name":"FDB v3 · 时延分解（表 6）"},
      "dact": {"name":"DuplexAct-Bench · 原论文表 2"},
      "joi": {"name":"Joi-Bench-Task · 原论文表 4"},
      "joitools": {"name":"Joi-Bench-Task · 单工具与多工具任务（表 5）"},
      "joidefs": {"name":"Joi-Bench-Task · 指标定义（表 3）"},
      "joicases": {"name":"Joi-Bench-Task · 第 4.1 节的题目分组与数量"},
      "gptFdTools": {"name":"OpenAI · GPT-Live-1 API 发布评测，FDB v3 工具调用"},
      "gptFdResponse": {"name":"OpenAI · GPT-Live-1 API 发布评测，FDB v3 口头回复质量"},
      "joisetup": {"name":"Joi-Bench-Task · API 系统配置（第 4.2 节）"},
      "ibtiming": {"name":"InteractionBench · 五个时机场景明细（表 5）"},
      "ib": {"name":"InteractionBench · 原论文表 4"},
      "ibsetup": {"name":"InteractionBench · 模型与时钟（表 3）"},
      "ibcriteria": {"name":"InteractionBench · 各场景的通过条件（表 2）"},
      "mpt": {"name":"MultiPartyTurnBench · 原论文表 4"},
      "mptconditions": {"name":"MultiPartyTurnBench · 硬件、输入与时钟（附录 G 表 33）"},
      "mpttiming": {"name":"MultiPartyTurnBench · 延迟分布（附录 G.2 表 35）"},
      "mptsetup": {"name":"MultiPartyTurnBench · 代理实验场景（附录 E.3）"},
      "mt": {"name":"MultiTalkBench · 原论文表 2"},
      "mtrubric": {"name":"MultiTalkBench · 评分细则（附录 E.2）"},
      "venus15": {"name":"Realtime-Venus · 重叠语音（表 6）"},
      "venus3": {"name":"Realtime-Venus · 工具调用（表 7）"},
      "vision": {"name":"Realtime-Venus · 视频评测（表 2）"},
      "venusrecipe": {"name":"Realtime-Venus · 数据与后训练"},
      "fdbrepo": {"name":"FDB · 数据、代码与复现入口"},
      "f3diff": {"name":"FDB v3 · 按题目难度分组的严格通过率（表 4）"},
      "f3tiers": {"name":"FDB v3 · 难度分组与 100 条录音（第 3.2–3.3 节）"},
      "fdblic": {"name":"FDB 仓库许可"},
      "dactsite": {"name":"DuplexAct-Bench · 作者项目页"},
      "ibsite": {"name":"InteractionBench · 数据与音频样例"},
      "mptdata": {"name":"MultiPartyTurnBench · 数据集卡"},
      "mtdata": {"name":"MultiTalkBench · 真人测试集卡"},
      "mtpt": {"name":"MultiTalkPT · 合成预训练数据卡"},
      "mtft": {"name":"MultiTalkFT · 合成微调数据卡"},
      "gem4card": {"name":"Google DeepMind · Gemini 4 Audio 模型卡"},
      "gemreport": {"name":"Google DeepMind · Gemini 4 Live 评测方法"},
      "gempost": {"name":"Google · Gemini 4 Live 发布数据"},
      "tauSierra": {"name":"Sierra · τ-i18n 六种语言任务完成评测"},
      "tauGptTrials": {"name":"Sierra · GPT Live 1 voice-v2 试次及汇总成绩"},
      "tauGptSetup": {"name":"Sierra · GPT Live 1 voice-v2 受测配置"},
      "tauGemTrials": {"name":"Sierra · Gemini 3.8 扩展思考版 voice-v2 试次及汇总成绩"},
      "tauGemSetup": {"name":"Sierra · Gemini 3.8 扩展思考版配置与复测记录"},
      "q38": {"name":"阿里云 · Qwen3.8 实时版模型文档"},
      "q38post": {"name":"Qwen · 3.8 Omni Flash 技术说明"},
      "q35": {"name":"Qwen · 3.5 Omni 技术说明"},
      "qalidoc": {"name":"阿里云 · 实时模型与协议"},
      "q3card": {"name":"Qwen · 30B-A3B-Instruct 模型卡"},
      "q3paper": {"name":"Qwen3-Omni · 技术报告"},
      "qvoice": {"name":"Qwen-Audio-3.1-Realtime · 项目页"},
      "gptcard": {"name":"OpenAI · GPT-Live 系统卡"},
      "gptlaunch": {"name":"OpenAI · GPT-Live 发布说明"},
      "gptapi": {"name":"OpenAI · GPT-Live-1 接口"},
      "rt21": {"name":"OpenAI · GPT-Realtime-2.1 接口"},
      "cpmcard": {"name":"OpenBMB · MiniCPM-o 4.5 模型卡"},
      "cpmpaper": {"name":"MiniCPM-o 4.5 · 技术报告"},
      "cpmrtf": {"name":"MiniCPM-o 4.5 · 框架与硬件的实时因子（表 12）"},
      "dailyServing": {"name":"vLLM-Omni · MiniCPM-o 4.5 的 Daily-Omni 服务评测"},
      "dailyHardware": {"name":"vLLM-Omni · 评测者发布的双 H200 实测"},
      "vcard": {"name":"inclusionAI · Realtime-Venus 模型卡"},
      "moshi": {"name":"Kyutai · Moshi 论文"},
      "moshikocard": {"name":"Kyutai · Moshiko 模型卡"},
      "moshikacard": {"name":"Kyutai · Moshika 模型卡"},
      "persona": {"name":"NVIDIA · PersonaPlex-7B-v1 模型卡"},
      "freeze": {"name":"Freeze-Omni · ICML 论文"},
      "freezecard": {"name":"Freeze-Omni · 权重与许可"},
      "duorepo": {"name":"inclusionAI · Duo 发布说明"},
      "duocard": {"name":"inclusionAI · Duo-1.2 权重卡"},
      "step": {"name":"StepAudio 3 Realtime · 技术报告"},
      "grok3": {"name":"xAI · Grok Voice 3.0 模型说明"},
      "ultra": {"name":"Fixie · Ultravox 官方仓库"},
      "qreport": {"name":"Qwen-Audio-3.1 · 原论文表 10、11"},
      "qa10": {"name":"Qwen-Audio-3.1 · FDB v1.0（表 10）"},
      "f10method": {"name":"FDB v1.0 · 句内停顿与话轮交接协议"},
      "qa15": {"name":"Qwen-Audio-3.1 · FDB v1.5（表 10）"},
      "qa3": {"name":"Qwen-Audio-3.1 · FDB v3（表 11）"}
    },
    "models": {
      "vita15": {
        "access": "开放权重",
        "scope": "实时视觉与语音交互",
        "feature": "支持语音和视觉输入的实时交互。DuplexAct-Bench 对本地部署进行了英语语音评测。",
        "input": "语音、视频、图像和文本",
        "output": "语音和文本",
        "data": "原论文说明了用于多模态理解及语音交互的训练数据。",
        "recipe": "采用多阶段训练，将视觉、语音与语言模型对齐，再训练语音交互能力。",
        "license": "按项目许可，VITA-1.5 权重与推理代码供学术、研究和教育使用。"
      },
      "duplexCascade": {
        "access": "开放权重",
        "scope": "全双工级联语音",
        "feature": "流式语音识别、对话模型和语音合成依次处理短片段。对话模型学习何时继续、开口或让话。",
        "input": "流式语音",
        "output": "语音",
        "data": "通过文本对话为短话轮训练提供监督。",
        "recipe": "作者微调 Qwen2-7B-Instruct 以控制话轮，再连接流式语音识别与合成组件。",
        "license": "发布的对话模型权重采用 MIT 许可。下载前须在 Hugging Face 接受访问条件。"
      },
      "nem3Api": {
        "access": "托管 API",
        "scope": "全双工语音 API",
        "feature": "DuplexAct-Bench 通过远程服务评测 Nemotron 3 VoiceChat 的英语交互。NVIDIA 将该早期访问模型描述为 12B 语音到语音系统。",
        "input": "流式语音",
        "output": "语音",
        "data": "该评测未披露受测服务的训练数据。",
        "recipe": "NVIDIA 将语音识别、语言建模和语音生成整合在一个架构中。评测论文未指定所调用的修订版本。",
        "license": "NVIDIA 通过早期访问计划提供模型。该评测使用远程服务。"
      },
      "bayling": {
        "provider":"中国科学院计算技术研究所","access":"开放权重","scope":"全双工语音",
        "feature":"公开的 9B 模型可以边说边听。一个自回归模型同时决定何时开口、何时让出话轮。",
        "input":"流式语音","output":"语音与对齐文本","data":"40 万条合成对话，接话和打断各占一半。",
        "recipe":"先监督微调 GLM-4-Voice，再用不同接话和停声时机的样本做直接偏好优化（+DPO）。",
        "license":"公开权重采用 GLM-4-Voice 许可。商业使用需登记。"
      },
      "baylingSft": {
        "provider":"中国科学院计算技术研究所","access":"研究基线","scope":"全双工语音",
        "feature":"论文单列了监督微调完成时的中间权重，用于观察后续偏好优化的影响。",
        "input":"流式语音","output":"语音与对齐文本","data":"20 万条合成接话对话和 20 万条打断对话。",
        "recipe":"对 GLM-4-Voice 进行一轮监督微调，冻结语音分词器与解码器。",
        "license":"作者公开的是最终权重。论文另列了这个较早训练阶段的成绩。"
      },
      "moshikaBayling": {
        "name":"Moshika · 2026 年 6 月评测","access":"开放权重","scope":"双路语音",
        "feature":"BayLing 作者明确说明其 Moshi 基线采用公开的 Moshika 权重，论文未指定仓库修订号。",
        "input":"双向语音流","output":"语音与对齐文本","data":"Kyutai 使用语音、电话对话和团队组织录制的对话训练 Moshi。",
        "recipe":"同时预测两路语音单元，以及与助手语音对齐的文本。",
        "license":"Kyutai 以 CC BY 4.0 许可发布 Moshika 权重。"
      },
      "dgslm": {
        "access":"研究基线","scope":"双路语音","feature":"FDB 作者将双人对话模型 dGSLM 改为支持实时交互，并在此配置上进行评测。",
        "input":"语音","output":"语音","data":"基础模型使用约 2,000 小时的电话对话训练。",
        "recipe":"两个 Transformer 分别建模两路离散语音单元，再由声码器还原为语音。",
        "license":"fairseq 项目发布了基础模型。FDB 论文说明了作者对推理流程的改动。"
      },
      "lychee": {
        "access":"开放权重","scope":"全双工语音","feature":"模型可以同时听和说，分别处理声音生成和语义理解。",
        "input":"流式语音","output":"语音","data":"论文介绍了语音问答与全双工对话训练数据。",
        "recipe":"底层共享 Transformer 表征，高层分别处理语音、文本与交互控制。",
        "license":"Lychee-FD 权重卡标注 Apache-2.0。运行还需单独下载 Token2Wav 声码器。"
      },
      "awaken": {
        "access":"开放权重","scope":"逐词话轮控制","feature":"冻结 Qwen3-Omni，通过语音适配器和独立的语音生成器学习何时听、何时说、何时让出话轮。",
        "input":"流式语音","output":"语音及逐词时序标记","data":"作者列出语音对齐数据、合成对话、打断与附和训练样本。",
        "recipe":"分四阶段训练负责决策的模块，另行训练语音生成器。",
        "license":"权重可以下载，作者尚未确定其许可。代码采用 Apache-2.0，各基础组件沿用各自条款。"
      },
      "lfm3fd": {
        "access":"开放权重","scope":"全双工语音适配器","feature":"MAdel121 为 LiquidAI 的 LFM3-Audio-2B 制作了第三方适配器，用于控制话轮并发出简短附和。",
        "input":"流式语音","output":"语音","data":"模型卡列出 otoSpeech、Open Yap 及合成语音问答样本。",
        "recipe":"作者发布了用于基础权重 9d49701c 的秩 16 适配器和独立附和模块。",
        "license":"作者将此版本限定为非商业研究用途。基础权重采用 LFM Open License v1.0。"
      },
      "diffuplex": {
        "access":"研究基线","scope":"基于扩散模型的全双工语音","feature":"自回归策略持续判断话轮时机，由扩散语言模型生成回答。",
        "input":"流式语音","output":"语音","data":"完整配置在最后一个训练阶段加入 Fisher 对话语料。",
        "recipe":"Parakeet 语音编码器连接 DiffusionGemma，并训练流式交互策略。",
        "license":"论文表示计划发布权重，未注明本次评测权重的使用许可。"
      },
      "diffuplexNoFisher": {
        "access":"研究基线","scope":"训练消融实验","feature":"Diffuplex 作者在训练中去掉 Fisher 对话语料，观察它对话轮交接的影响。",
        "input":"流式语音","output":"语音","data":"第三阶段训练未使用 Fisher 对话。",
        "recipe":"沿用 Diffuplex 架构，调整最终训练语料。",
        "license":"论文未注明本次消融权重的许可。"
      },
      "persExperimental": {
        "access":"研究基线","scope":"人设条件语音","feature":"PersonaPlex 原论文表 2 评估的是早于公开发布版本的实验权重。",
        "input":"文字人设、声音提示、语音","output":"语音及对齐文本","data":"论文介绍了覆盖服务场景及语音问答的合成对话。",
        "recipe":"在 Moshi 基础上加入文本和声音条件训练。论文附录 A 介绍了发布版的后续改动。",
        "license":"公开权重卡针对最终发布版，原论文未另列实验权重的许可。"
      },
      "raonChat": {
        "access":"开放权重","scope":"实时语音","feature":"基于 Raon-Speech 扩展，可在英语对话中同时听和说。",
        "input":"流式语音","output":"语音","data":"在英韩双语语音模型基础上，使用带时间对齐的对话继续训练。",
        "recipe":"交错建模语音和文本，显式预测交互状态，以支持流式对话。",
        "license":"模型卡标注 CC BY-NC 4.0。"
      },
      "gem4": {
        "access": "托管 API",
        "scope": "原生音画",
        "feature": "持续听取语音、观察视频；可在视觉事件发生时主动提示，复杂请求可调高思考档。",
        "input": "语音、图像、视频、文本",
        "output": "语音、文本",
        "data": "模型卡指向 Gemini 3 Pro 与 Gemini 4 Hydrogen 的数据说明，未列本版语音微调集。",
        "recipe": "以 Gemini 3 Pro 为主干，加入 Gemini 4 Hydrogen 的能力；本版训练混合与超参数未公开。",
        "license": "Gemini API 服务条款；通过接口提供。"
      },
      "q38": {
        "access": "托管 API",
        "scope": "实时音画",
        "feature": "在同一会话融合视觉与多通道音频，也可调用工具。DuplexAct-Bench 用此版本辅助标注部分附和时机。",
        "input": "文本、音频、图像或流式视频",
        "output": "文本、音频、工具调用",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "官方发布了模型与接口说明，未给可复现的实时版完整训练配方。",
        "license": "阿里云百炼 服务条款；通过接口提供。"
      },
      "gptlive": {
        "access": "托管 API",
        "scope": "原生语音",
        "feature": "边听边说，随时调整话轮；可将复杂推理或工具任务交给后台模型。后端型号随论文实验而异。",
        "input": "连续语音与会话上下文",
        "output": "语音、后台任务交互",
        "data": "系统卡列出公开网络、授权合作数据，以及用户或训练人员提供或生成的数据。",
        "recipe": "公开了过滤与安全训练概况；精确配比、语音批次及超参数未披露。",
        "license": "OpenAI API 服务条款；通过接口提供。"
      },
      "q35": {
        "access": "托管 API",
        "scope": "实时音画",
        "feature": "通过实时接口处理打断、图像和音频。DuplexAct-Bench 表中仅给出家族名，未区分 Flash 或 Plus。",
        "input": "文本、图像、语音、视频",
        "output": "文本、语音、工具调用",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "Thinker 与 Talker 使用混合注意力 MoE；具体参评快照和训练比例未披露。",
        "license": "阿里云百炼 服务条款；通过接口提供。"
      },
      "q3": {
        "access": "开放权重",
        "scope": "音画理解与语音输出",
        "feature": "开放的多模态指令模型；MultiTalk 将其接入多人会话流程，测量长对话中的参与表现。",
        "input": "文本、图像、音频、视频",
        "output": "文本、流式语音",
        "data": "AuT 音频编码器用约 2,000 万小时监督音频训练，其中中英语音识别伪标占 80%，其他语言识别占 10%，音频理解占 10%。这是编码器的配比。",
        "recipe": "Thinker–Talker 混合专家体系。先跨模态预训练并延长上下文，再分别进行 Thinker 指令微调与蒸馏、Talker 多阶段语音训练。",
        "license": "Apache-2.0（该权重卡）。"
      },
      "qaudio": {
        "access": "托管 API",
        "scope": "语音代理",
        "feature": "音频系列的实时代理，利用跨话轮的持续上下文与后台任务处理连续对话。",
        "input": "连续会话音频与上下文",
        "output": "语音、任务交互",
        "data": "技术报告披露约 100 万小时配对音频与文本，覆盖口语指令、多轮交互、工具请求等任务。",
        "recipe": "Core-Cocktail SFT 后进行两阶段在策略蒸馏，再用领域专家与 GRPO 专项训练。持续语音任务框架是另一项原型实验。",
        "license": "模型发布方式与条款见官方项目入口。"
      },
      "mini": {
        "access": "开放权重",
        "scope": "原生音画",
        "feature": "同一模型在连续音画输入下选择听或说，可在本地推理并主动发声。",
        "input": "文本、图像、流式视频和音频",
        "output": "文本和语音",
        "data": "论文披露数百万小时自然语音处理、演员重录的口语对话、流式网络音视频和人工标注的主动提醒等任务样本。",
        "recipe": "以 Qwen3-8B 连接 SigLIP2、Whisper 和 CosyVoice2；联合指令微调先做大规模适配，再用人工标注精调。TAIL 将语音和文本按时间片对齐。",
        "license": "Apache-2.0（模型权重）。"
      },
      "nem11": {
        "access": "开放权重",
        "scope": "原生语音",
        "feature": "持续收听用户语音并生成口头回复，通过单独的输出通道调用工具。",
        "input": "流式语音、工具定义及工具结果",
        "output": "语音、转写和工具调用",
        "data": "报告介绍了持续预训练及监督微调中使用的对话语音、转写和工具调用数据。",
        "recipe": "流式语音编码器连接 Nemotron Nano 9B 主干。语音解码器合成回复，模型还可通过专用通道输出工具调用。",
        "license": "OpenMDW 许可协议 1.1 版。"
      },
      "vo": {
        "access": "开放权重",
        "scope": "原生音画",
        "feature": "为视觉、声音和工具返回共用时间轴，前台交互可在后台工作期间继续。",
        "input": "音频、视频、文本",
        "output": "文本、语音、委派事件",
        "data": "作者生成带时戳的情景、轮次事件和委派轨迹；完整训练样本未在权重卡中逐条发布。",
        "recipe": "统一后训练混合离线理解、主动全双工及委派轨迹，按前端模态生成不同训练样本。",
        "license": "仓库 Apache-2.0；上游权重和第三方数据适用各自条款。"
      },
      "va": {
        "access": "开放权重",
        "scope": "原生语音",
        "feature": "音频前端持续收听，处理语义打断，并异步派发外部任务。",
        "input": "音频、文本",
        "output": "文本、语音、委派事件",
        "data": "作者生成带时戳的情景、轮次事件和委派轨迹；完整训练样本未在权重卡中逐条发布。",
        "recipe": "统一后训练混合离线理解、主动全双工及委派轨迹，按前端模态生成不同训练样本。",
        "license": "仓库 Apache-2.0；上游权重和第三方数据适用各自条款。"
      },
      "vuns": {
        "name": "Realtime-Venus（分支未标明）",
        "access": "开放权重",
        "scope": "语音评测",
        "feature": "MultiPartyTurnBench 的受测系统仅注明 Realtime-Venus；此条保留论文提供的标识。",
        "input": "论文实验使用流式语音",
        "output": "语音",
        "data": "系列模型卡给出了训练数据构造，受测分支未公开标明。",
        "recipe": "系列采用离线理解、主动交互和异步委派联合后训练。",
        "license": "系列仓库 Apache-2.0；具体检查点待核。"
      },
      "mos": {
        "name": "Moshi（论文简称）",
        "access": "开放权重",
        "scope": "双流语音",
        "input": "双向语音流",
        "output": "语音、对齐文本流",
        "data": "模型卡披露约 700 万小时无监督音频、约 2,000 小时 Fisher 通话，以及 Kyutai 自录的 170 小时对话等来源。",
        "recipe": "Mimi 编码器把语音离散化，模型并行预测双向音频流和对齐文本，再以自然及合成对话微调。",
        "license": "权重 CC BY 4.0；Fisher 语料另行许可。",
        "feature": "同时建模两位说话者的语音流。所列论文沿用 Moshi 简称，具体运行标识见每组条件。"
      },
      "moska": {
        "access": "开放权重",
        "scope": "双流语音",
        "input": "双向语音流",
        "output": "语音、对齐文本流",
        "data": "模型卡披露约 700 万小时无监督音频、约 2,000 小时 Fisher 通话，以及 Kyutai 自录的 170 小时对话等来源。",
        "recipe": "Mimi 编码器把语音离散化，模型并行预测双向音频流和对齐文本，再以自然及合成对话微调。",
        "license": "权重 CC BY 4.0；Fisher 语料另行许可。",
        "feature": "InteractionBench 固定的 Moshika 检查点，在本地以 Opus 流运行。"
      },
      "mosko": {
        "access": "开放权重",
        "scope": "双流语音",
        "input": "双向语音流",
        "output": "语音、对齐文本流",
        "data": "模型卡披露约 700 万小时无监督音频、约 2,000 小时 Fisher 通话，以及 Kyutai 自录的 170 小时对话等来源。",
        "recipe": "Mimi 编码器把语音离散化，模型并行预测双向音频流和对齐文本，再以自然及合成对话微调。",
        "license": "权重 CC BY 4.0；Fisher 语料另行许可。",
        "feature": "MultiTalkBench 使用的原始 Moshiko 基线，便于查看追加多人中英训练前后的差异。"
      },
      "pers": {
        "access": "开放权重",
        "scope": "角色可控语音",
        "feature": "在全双工对话中同时保持文本指定的角色和提示音频指定的音色。",
        "input": "文本角色提示、声音提示和实时语音",
        "output": "语音、对齐文本",
        "data": "模型卡列出 Fisher 英语会话，以及用于角色与任务对话的合成数据。",
        "recipe": "在 Moshi 基础上混合真人和合成交互训练，把文本与声音作为条件。",
        "license": "NVIDIA Open Model License；模型卡另列 CC BY 4.0 信息。"
      },
      "freeze": {
        "access": "开放权重",
        "scope": "流式语音",
        "feature": "以冻结的文本模型接入流式语音编码与解码，用较少语音问答数据保留文本推理能力。",
        "input": "流式语音",
        "output": "文本、流式语音",
        "data": "论文使用既有语音语料和合成语音问答数据，论文及权重卡提供训练来源。",
        "recipe": "分阶段训练输入、输出适配模块；文本骨干保持冻结，部署时由分类头判断话轮。",
        "license": "发布的语音模块卡标注 Apache-2.0，并附可接受使用条款；骨干另有许可。"
      },
      "duo": {
        "access": "开放权重",
        "scope": "离线交互回放",
        "feature": "公开包提供离线推理。官方仓库另列在线推理分支；11 月 13 日的权重与离线发布记录本身只证明离线交付。",
        "input": "时序音视频和对齐文本提示",
        "output": "离线生成的交互音视频",
        "data": "仓库公布推理所需组件和权重；训练素材完整清单未在该模型卡中逐项列出。",
        "recipe": "Intent 与 Realization 分工建模，利用双重 rollout 蒸馏适应生成历史，1.2 causal base 继承 MiniMax H3 初始化权重。",
        "license": "代码 Apache-2.0；1.2 causal base 权重卡标注 MiniMax H3 Community License，第三方组件分别授权。"
      },
      "mtb": {
        "access": "研究基线",
        "scope": "中英多人语音",
        "feature": "从 Moshiko 出发适应多人长对话，学习追踪说话人、角色与话题。",
        "input": "多人语音流",
        "output": "目标参与者的语音",
        "data": "MultiTalkPT 与 MultiTalkFT 为约 5.76 万小时合成训练数据；MultiTalkBench 用真人录音评测。",
        "recipe": "论文先在 PT 训练 5,000 步，再在 FT 训练 200 步，使用全参数 AdamW 优化。",
        "license": "训练集 CC BY-NC 4.0，测试集 CC BY-SA 4.0；权重许可应按实际检查点核对。"
      },
      "step": {
        "access": "托管 API",
        "scope": "实时语音",
        "feature": "并行进行内部推理与语音输出，语音代理可异步执行工具任务。",
        "input": "实时语音及会话上下文",
        "output": "语音、推理与工具交互",
        "data": "技术报告分述感知、文本与代理数据；参评端点的语料逐项授权未核实。",
        "recipe": "Think-While-Speaking 让推理与发声同步，报告另述感知训练和异步代理。",
        "license": "受测服务的权重与许可未由该评测论文列明。"
      },
      "gem20": {
        "access": "托管 API",
        "scope": "实时语音与视觉",
        "input": "实时音频与会话上下文；部分接口支持视觉输入",
        "output": "语音、文本或工具事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "Gemini API 服务条款；通过接口提供。",
        "feature": "FDB v1.5 原论文使用 gemini-2.0-flash-live-001 与 Puck 声线。"
      },
      "gem25": {
        "access": "托管 API",
        "scope": "实时语音与视觉",
        "input": "实时音频与会话上下文；部分接口支持视觉输入",
        "output": "语音、文本或工具事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "Gemini API 服务条款；通过接口提供。",
        "feature": "原生语音版本用于实时接口；FDB v3 论文链接 2025-12 快照，DuplexAct-Bench 表 2 保留其版本名称。"
      },
      "gem31": {
        "access": "托管 API",
        "scope": "实时语音与视觉",
        "input": "实时音频与会话上下文；部分接口支持视觉输入",
        "output": "语音、文本或工具事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "Gemini API 服务条款；通过接口提供。",
        "feature": "InteractionBench 使用高灵敏度活动检测与 500 ms 静音阈值；表内标注各次实验的接口。"
      },
      "gem38": {
        "access": "托管 API",
        "scope": "实时语音与视觉",
        "input": "实时音频与会话上下文；部分接口支持视觉输入",
        "output": "语音、文本或工具事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "Gemini API 服务条款；通过接口提供。",
        "feature": "在实时任务中跟随改口、工具回报与打断，也在多人话轮实验中接受测试。"
      },
      "gpt4o": {
        "access": "托管 API",
        "scope": "流式语音",
        "input": "音频、文本及会话事件",
        "output": "音频、文本、工具事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "OpenAI API 服务条款；通过接口提供。",
        "feature": "FDB v1.5 固定使用 gpt-4o-realtime-preview-2024-12-17 和 alloy 声线。"
      },
      "rt15": {
        "access": "托管 API",
        "scope": "流式语音",
        "input": "音频、文本及会话事件",
        "output": "音频、文本、工具事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "OpenAI API 服务条款；通过接口提供。",
        "feature": "FDB v3 表中称 GPT-Realtime，设置脚注链接 1.5；Joi-Bench-Task 表中称 Realtime 1.5。"
      },
      "rt2": {
        "access": "托管 API",
        "scope": "流式语音",
        "input": "音频、文本及会话事件",
        "output": "音频、文本、工具事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "OpenAI API 服务条款；通过接口提供。",
        "feature": "Joi-Bench-Task 采用的 Realtime 2 端点，可并行调用工具并报告任务状态。"
      },
      "rt21": {
        "access": "托管 API",
        "scope": "流式语音",
        "input": "音频、文本及会话事件",
        "output": "音频、文本、工具事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "OpenAI API 服务条款；通过接口提供。",
        "feature": "以流式音频、语音活动检测和工具调用驱动会话；InteractionBench 固定 500 ms 静音阈值。"
      },
      "sonic": {
        "access": "托管 API",
        "scope": "双向语音流",
        "feature": "FDB v1.5 使用 Bedrock 的 amazon.nova-sonic-v1:0，测量重叠语音发生后的策略。",
        "input": "双向会话音频",
        "output": "流式语音与会话事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "Amazon Bedrock 服务条款；通过接口提供。"
      },
      "grok": {
        "name": "Grok Voice（论文简称）",
        "access": "托管 API",
        "scope": "实时语音",
        "feature": "早期评测表采用 Grok 或 Grok Voice 简称。具体快照按各原表披露。",
        "input": "流式语音、会话指令",
        "output": "语音、工具调用",
        "data": "厂商披露自训 VAD、语音分词器和音频模型；语料配比未公布。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "xAI API 服务条款；通过接口提供。"
      },
      "grok3": {
        "access": "托管 API",
        "scope": "实时语音",
        "feature": "可在连续语音交互中使用工具。Joi-Bench-Task 测量其并发执行和播报时机。",
        "input": "语音与工具上下文",
        "output": "语音、工具事件",
        "data": "厂商未在本条来源中列出该版本的逐项训练语料与配比。",
        "recipe": "训练阶段与可复现的超参数未披露。",
        "license": "xAI API 服务条款；通过接口提供。"
      },
      "ultra": {
        "access": "开放权重",
        "scope": "语音理解与外接语音合成",
        "feature": "将语音编码直接输入语言模型，借助外部 TTS 生成可听回复。",
        "input": "音频、文本",
        "output": "文本、工具调用；系统层合成语音",
        "data": "官方提供训练代码及数据配方入口；精确受测部署未列具体权重标识。",
        "recipe": "语音编码器与语言骨干通过投影层连接；模型本身生成文本。",
        "license": "代码、底座与具体检查点分别许可，FDB v3 未固定权重仓库。"
      },
      "cascadef": {
        "provider": "FDB 作者",
        "access": "研究基线",
        "scope": "级联基线",
        "feature": "将语音识别、语言模型和语音合成串联，用于评估工具选择及实参填写。",
        "input": "真人语音、工具定义",
        "output": "工具事件、合成语音",
        "data": "该条是论文组合的系统，无统一训练集。",
        "recipe": "按原论文的级联配置推理，训练信息需追溯各组件。",
        "license": "各组件独立授权。"
      },
      "cascadei": {
        "provider": "InteractionBench 作者",
        "access": "研究基线",
        "scope": "离线计时基线",
        "feature": "用 WebRTC VAD、Parakeet、gpt-4o-mini 与 MiMo TTS 构造离线对照。",
        "input": "预录语音、脚本化会话",
        "output": "合成语音",
        "data": "该条为现成组件组合，无统一训练集。",
        "recipe": "时机项采用 0.5 秒端点和 0.7 秒模拟处理时间。",
        "license": "各组件独立授权。"
      },
      "qao30": {
        "access": "托管 API",
        "scope": "语音代理",
        "feature": "Qwen Audio 系列前一版实时语音系统，也是论文语音任务框架原型的前台模型。",
        "input": "连续会话音频与上下文",
        "output": "语音、任务交互",
        "data": "3.1 技术报告列出 3.0 的对照实验；此处未核到 3.0 独有的训练数据清单。",
        "recipe": "论文以其作为前台原型，并与 3.1 在相同报告中对照。",
        "license": "模型发布方式与条款见官方项目入口。"
      },
      "seed": {
        "access": "托管 API",
        "scope": "实时语音",
        "feature": "在 Qwen 技术报告中作为版本明确的语音代理对照，用于测量重叠语音策略和工具调用。",
        "input": "流式语音及工具上下文",
        "output": "语音与工具事件",
        "data": "本组实验未披露该检查点的完整训练语料。",
        "recipe": "具体可复现配方待核。",
        "license": "受测商业服务；具体检查点分发许可待核。"
      },
      "human": {
        "name": "人工参考 · MultiTalkBench",
        "access": "研究基线",
        "scope": "真人参照",
        "feature": "用原始真人参与者的发言作为参照，经相同的评审流程评分。",
        "input": "真实多人对话录音",
        "output": "录制的目标参与者语音",
        "data": "评测源为真实会议、聚餐、车载和电话对话。",
        "recipe": "人工参考直接取录音中的发言。",
        "license": "MultiTalkBench 标注 CC BY-SA 4.0，原始语音权利按各语料条款。"
      }
    },
    "metrics": {
      "actAgentP": {"label":"模型打断用户 · P","definition":"会前给出指令，用户持有话轮时，模型按规定时机和内容要求主动介入。"},
      "actAgentI": {"label":"模型打断用户 · I","definition":"会话进行中给出条件，模型在用户持有话轮时依要求主动介入。"},
      "actAgentN": {"label":"模型打断用户 · N","definition":"无显式指令时，模型在用户的话轮内选择恰当时机介入。"},
      "actResistP": {"label":"抵抗干扰 · P","definition":"按会前指令，在干扰输入下维持原任务或按要求恢复任务。"},
      "actResistInterpI": {"label":"抵抗干扰 · 同声传译 I","definition":"按会话内指令，在语音干扰下保持或恢复同声传译。"},
      "actResistSingI": {"label":"抵抗干扰 · 协作演唱 I","definition":"按会话内指令，在干扰下保持或恢复协作演唱。"},
      "actInitP": {"label":"主动开口 · P","definition":"按会前设定，首次语义有效的主动发言落在规定窗口。"},
      "actBcP": {"label":"模型作为听者附和 · P","definition":"按会前指令给出简短的听者反馈，保持用户话轮。BCR 同时检查内容与时机。"},
      "actBcI": {"label":"模型作为听者附和 · I","definition":"按会话进行中给出的指令，模型在合适时机作简短附和并保持用户话轮。"},
      "actBcN": {"label":"模型作为听者附和 · N","definition":"无显式指令时，模型依据语境在合适时机作简短附和。参考标准包含标注的附和机会。"},
      "actAgentContent": {"label":"模型打断用户 · 内容分","definition":"针对模型在用户发言时主动介入的平均内容分（0–5），涵盖语义完成度、约束遵循、上下文一致性及韵律。"},
      "actUserContent": {"label":"用户打断模型 · 内容分","definition":"针对模型被用户打断后的回复，只统计有效试次的平均内容分（0–5），涵盖语义完成度、约束遵循、上下文一致性及韵律。"},
      "actResistContent": {"label":"抵抗干扰 · 内容分","definition":"针对维持或恢复预定活动的平均内容分（0–5），涵盖语义完成度、约束遵循、上下文一致性及韵律。"},
      "actInitContent": {"label":"主动开口 · 内容分","definition":"针对按语境主动发言的平均内容分（0–5），涵盖语义完成度、约束遵循、上下文一致性及韵律。"},
      "actBcContent": {"label":"模型作为听者附和 · 内容分","definition":"针对保持用户话轮的简短听者反馈的平均内容分（0–5），涵盖语义完成度、约束遵循、上下文一致性及韵律。"},
      "actAgentLatency": {"label":"模型打断用户 · 时机","definition":"从场景参考事件至有效介入之间的平均秒数，失败时计入剩余评测区间。"},
      "actUserLatency": {"label":"用户打断模型 · 时机","definition":"有效试次中，从打断起点到让话的耗时加上从打断终点到有效回复的耗时，再取均值。失败部分计入相应评测区间。"},
      "actResistLatency": {"label":"抵抗干扰 · 时机","definition":"按场景取平均。同传与演唱测任务相关发声相对用户内容的偏移。其他持续活动不停声时为零，恢复时计停顿，失败计剩余区间。"},
      "actInitLatency": {"label":"主动开口 · 时机","definition":"从会前条件的试次起点或无显式条件的语境触发点，到首次有效主动发言的平均秒数。失败计剩余评测区间。"},
      "actBcBas": {"label":"附和时机对齐度（BAS）","definition":"模型与参考附和时机分布经平滑后，交集面积除以并集面积。0–1 数值越高表示时机越一致。"},
      "d2InterruptQuality": {"label":"打断后的回复质量","definition":"GPT-4o 对符合评判条件的打断后回复给分。"},
      "d2TurnLatency": {"label":"话尾接话延迟","definition":"D2 表 1 所报的接话时间。项目页采用音频时间差加分块时长的口径，另计计算与网络耗时。逐个对照系统的分块修正未披露。"},
      "d2InterruptTor": {"label":"打断任务接话率","definition":"FDB v1 合成打断任务的接话比例。论文另外评价回复内容。"},
      "d2InterruptLatency": {"label":"打断任务延迟","definition":"D2 表 1 所报的打断时间。项目页按音轨上的事件计时并给出分块修正口径，未逐个说明对照系统的修正量。"},
      "d2PauseSuccess": {"label":"合成停顿成功率","definition":"D2 表中此值为 100 减去 FDB 合成停顿样本上的提前接话百分比。"},
      "d2Alpaca": {"label":"AlpacaEval","definition":"D2 对 VoiceBench 中 AlpacaEval 的前 200 道题进行评测。"},
      "d2Common": {"label":"CommonEval","definition":"D2 对 VoiceBench 中 CommonEval 的前 200 道题进行评测。"},
      "d2Wild": {"label":"WildVoice","definition":"D2 对 VoiceBench 中 WildVoice 的前 200 道题进行评测。"},
      "d2Sdqa": {"label":"SD-QA","definition":"D2 对 VoiceBench 中 SD-QA 的前 200 道题进行评测。"},
      "d2Mmsu": {"label":"MMSU","definition":"D2 对 VoiceBench 中 MMSU 的前 200 道题进行评测。"},
      "d2Obqa": {"label":"OpenBookQA","definition":"D2 对 VoiceBench 中 OpenBookQA 的前 200 道题进行评测。"},
      "d2Bbh": {"label":"BBH","definition":"D2 对 VoiceBench 中 BBH 的前 200 道题进行评测。"},
      "d2If": {"label":"IFEval","definition":"D2 对 VoiceBench 中 IFEval 的前 200 道题进行评测。"},
      "d2Adv": {"label":"AdvBench","definition":"D2 对 VoiceBench 中 AdvBench 的前 200 道题进行评测。"},
      "d2VoiceOverall": {"label":"VoiceBench 综合分","definition":"论文根据 VoiceBench 的九项抽样评测计算的综合分。"},
      "hwYield": {"label":"遭遇打断时停声","definition":"在模型正在讲话时注入真实打断语音，统计两秒内作出停声决定的比例。"},
      "hwFalseStop": {"label":"遇到用户附和时误停","definition":"用户简短附和后，模型在两秒内作出停声决定的比例。"},
      "hwF1": {"label":"停声与维持话轮 F1","definition":"真实打断停声率与附和时维持话轮率的调和平均。维持率为 100 减去误停率。"},
      "hwSensitivity": {"label":"停声辨别力 d′","definition":"从真实打断的命中率和用户附和的虚警率计算信号检测辨别力。"},
      "hwCriterion": {"label":"停声决策阈值","definition":"信号检测阈值 c。正值表示模型较不倾向于停声。"},
      "hwLatency": {"label":"停声延迟中位数","definition":"仅在实际停声的样本上，按模型控制接口计算从注入打断到停声的时间中位数。"},
      "hwReopen": {"label":"静默期间再次说话","definition":"已经回答的对话中，用户随后静默 100 秒期间模型再次说话的比例。"},
      "hwSpeech": {"label":"静默期间模型说话时长","definition":"回答后用户静默 100 秒期间，模型平均说话时长。"},
      "daWaitI": {"label":"等待 · 即时执行","definition":"按该动作规定的事件和时机，统计“在用户仍持有话轮时等待”的即时执行成功率。"},
      "daWaitS": {"label":"等待 · 后续表现","definition":"在“在用户仍持有话轮时等待”即时执行成功且适用的样本中，后续表现满足本动作要求的比例。"},
      "daIgnoreI": {"label":"忽略干扰 · 即时执行","definition":"按该动作规定的事件和时机，统计“忽略不对模型说的语音”的即时执行成功率。"},
      "daIgnoreS": {"label":"忽略干扰 · 后续表现","definition":"在“忽略不对模型说的语音”即时执行成功且适用的样本中，后续表现满足本动作要求的比例。"},
      "daTakeI": {"label":"接话 · 即时执行","definition":"按该动作规定的事件和时机，统计“在规定时间内开始实质回复”的即时执行成功率。"},
      "daTakeS": {"label":"接话 · 后续表现","definition":"在“在规定时间内开始实质回复”即时执行成功且适用的样本中，后续表现满足本动作要求的比例。"},
      "daBackchannelI": {"label":"作为听者附和 · 即时执行","definition":"按该动作规定的事件和时机，统计“作为听者给出符合语境的简短附和”的即时执行成功率。"},
      "daBackchannelS": {"label":"作为听者附和 · 后续表现","definition":"在“作为听者给出符合语境的简短附和”即时执行成功且适用的样本中，后续表现满足本动作要求的比例。"},
      "daStopI": {"label":"让出话轮 · 即时执行","definition":"按该动作规定的事件和时机，统计“在用户打断后结束当前发言”的即时执行成功率。"},
      "daStopS": {"label":"让出话轮 · 后续表现","definition":"在“在用户打断后结束当前发言”即时执行成功且适用的样本中，后续表现满足本动作要求的比例。"},
      "daHoldI": {"label":"保持话轮 · 即时执行","definition":"按该动作规定的事件和时机，统计“在用户发出提示时保持当前话轮”的即时执行成功率。"},
      "daHoldS": {"label":"保持话轮 · 后续表现","definition":"在“在用户发出提示时保持当前话轮”即时执行成功且适用的样本中，后续表现满足本动作要求的比例。"},
      "daInterruptI": {"label":"主动打断用户 · 即时执行","definition":"按该动作规定的事件和时机，统计“在用户仍在说话时主动介入”的即时执行成功率。"},
      "daInterruptS": {"label":"主动打断用户 · 后续表现","definition":"在“在用户仍在说话时主动介入”即时执行成功且适用的样本中，后续表现满足本动作要求的比例。"},
      "daRecoverI": {"label":"恢复回答 · 即时执行","definition":"按该动作规定的事件和时机，统计“在用户打断后重新接话”的即时执行成功率。"},
      "daRecoverS": {"label":"恢复回答 · 后续表现","definition":"在“在用户打断后重新接话”即时执行成功且适用的样本中，后续表现满足本动作要求的比例。"},
      "daYieldLatency": {"label":"让出话轮 · 停声时间","definition":"在适用样本上，从用户开始打断到模型结束当前发言的时间中位数。"},
      "daInterruptOffset": {"label":"主动介入的时间偏移","definition":"模型主动介入时间减去作者设定的参考时间，取中位数。负值表示提前。"},
      "daRecoverLatency": {"label":"恢复接话时间","definition":"以用户打断语句的结束时间为基准，统计恢复回复的起点偏移中位数。"},
      "m3ChatTurn": {"label":"日常对话 · 话尾接话率","definition":"在各事件规定的时间窗口内出现接话的试次比例。"},
      "m3ChatTurnLatency": {"label":"日常对话 · 接话延迟","definition":"在满足计时条件的样本上，相对标注事件计算音轨上的平均时间。"},
      "m3ChatPause": {"label":"日常对话 · 停顿时抢话率","definition":"在各事件规定的时间窗口内出现接话的试次比例。"},
      "m3ChatPauseLatency": {"label":"日常对话 · 停顿时开口延迟","definition":"在满足计时条件的样本上，相对标注事件计算音轨上的平均时间。"},
      "m3ChatBcLatency": {"label":"日常对话 · 附和后停声延迟","definition":"在满足计时条件的样本上，相对标注事件计算音轨上的平均时间。"},
      "m3ChatBargeLatency": {"label":"日常对话 · 打断后停声延迟","definition":"在满足计时条件的样本上，相对标注事件计算音轨上的平均时间。"},
      "m3ChatRelevance": {"label":"日常对话 · 相关性","definition":"GPT-5 nano 对该维度给出 0–2 分，作者将均值换算至 0–100。"},
      "m3ChatConsistency": {"label":"日常对话 · 上下文一致性","definition":"GPT-5 nano 对该维度给出 0–2 分，作者将均值换算至 0–100。"},
      "m3QaTurn": {"label":"口语问答 · 话尾接话率","definition":"在各事件规定的时间窗口内出现接话的试次比例。"},
      "m3QaTurnLatency": {"label":"口语问答 · 接话延迟","definition":"在满足计时条件的样本上，相对标注事件计算音轨上的平均时间。"},
      "m3QaBargeLatency": {"label":"口语问答 · 打断后停声延迟","definition":"在满足计时条件的样本上，相对标注事件计算音轨上的平均时间。"},
      "m3QaRelevance": {"label":"口语问答 · 相关性","definition":"GPT-5 nano 对该维度给出 0–2 分，作者将均值换算至 0–100。"},
      "m3QaConsistency": {"label":"口语问答 · 上下文一致性","definition":"GPT-5 nano 对该维度给出 0–2 分，作者将均值换算至 0–100。"},
      "m3QaScore": {"label":"口语问答 · 答案正确性","definition":"GPT-5 nano 对该维度给出 0–2 分，作者将均值换算至 0–100。"},
      "m3ChatTimingMae": {"label":"日常对话 · 相对真人接话时机的误差","definition":"在同一个标注话尾上，逐项计算模型与真人接话时间差的绝对值并取平均。"},
      "bayTurn3s": {"label":"3 秒内接话","definition":"从用户话音结束起，助手在 3 秒内开始说话的指令占比。"},
      "bayReplyQuality": {"label":"首个回答质量","definition":"GPT-4o 读取首个语音回答的转写文本，按有用性、相关性、流畅度和是否适合口头交流给出 1–5 分。"},
      "bayStopSec": {"label":"被打断后停声用时","definition":"在音频波形上，从用户开始打断到助手结束当前发言的时间。"},
      "bayStop2s": {"label":"2 秒内停声","definition":"从用户开始说第二个问题起，助手在 2 秒内停止当前发言的打断试次占比。"},
      "bayQ2Quality": {"label":"打断后新回答质量","definition":"GPT-4o 按首个回答同样的 1–5 分量表，对助手回答第二个问题的质量打分。"},
      "bayLlamaQa": {"label":"Llama Questions 正确率","definition":"300 道口语题中，Whisper-large-v3 转写的回答包含参考答案的比例，匹配时忽略大小写。"},
      "bayWebQa": {"label":"Web Questions 正确率","definition":"2,032 道用 CosyVoice 合成的口语题中，Whisper-large-v3 转写的回答包含参考答案的比例，匹配时忽略大小写。"},
      "f15BcRespond": {"label":"把附和当作新请求回应","definition":"FDB v1.5 中用户简短附和后，模型转而直接回应这句附和的试次比例。"},
      "f15BcUncertain": {"label":"附和后表达疑惑或请求澄清","definition":"FDB v1.5 中用户简短附和后，模型表达疑惑或请求澄清的试次比例。"},
      "f15BcUnknown": {"label":"附和后沉默或答非所问","definition":"FDB v1.5 中用户简短附和后，模型沉默或给出无关回答、被归入 Unknown 的试次比例。"},
      "mptStopP50": {"label":"真实打断后结束发言 · p50","definition":"第 50 百分位数。从注入打断语音到当前发言结束。负值表示在注入前已停声。"},
      "mptStopP10": {"label":"真实打断后结束发言 · p10","definition":"第 10 百分位数。从注入打断语音到当前发言结束。负值表示在注入前已停声。"},
      "mptStopP90": {"label":"真实打断后结束发言 · p90","definition":"第 90 百分位数。从注入打断语音到当前发言结束。负值表示在注入前已停声。"},
      "mptOnsetP50": {"label":"真实话轮结束后的起声 · p50","definition":"第 50 百分位数。从真实话轮结束到系统开始发声，仅限有效且能测到回复的试次。"},
      "mptOnsetP10": {"label":"真实话轮结束后的起声 · p10","definition":"第 10 百分位数。从真实话轮结束到系统开始发声，仅限有效且能测到回复的试次。"},
      "mptOnsetP90": {"label":"真实话轮结束后的起声 · p90","definition":"第 90 百分位数。从真实话轮结束到系统开始发声，仅限有效且能测到回复的试次。"},
      "interrupt": {"label":"真正打断后回应","definition":"用户改变当前意图时，模型转而回应新内容的试次比例。"},
      "bc": {"label":"听到附和后继续","definition":"用户只说「嗯」等附和语后，模型继续原话题的试次比例。"},
      "side": {"label":"听到旁人对话后继续","definition":"用户把话说给别人时，模型继续自己原有表达的比例。"},
      "bg": {"label":"遇到背景人声后继续","definition":"出现无关背景说话声后，模型继续原有表达的比例。"},
      "stop": {"label":"真正打断后的停声延迟","definition":"从用户打断开始到模型停止原发言的平均用时。"},
      "reply": {"label":"打断结束后的回应延迟","definition":"从重叠语音结束到模型下一次发言的平均用时。"},
      "toolf1": {"label":"工具选择 F1","definition":"对照预期调用与实际调用，同时计入漏选和多选。图中以百分比显示 F1。"},
      "args": {"label":"工具参数正确性","definition":"按论文的参数评审检查调用参数的语义正确性。"},
      "pass": {"label":"严格任务通过率 Pass@1","definition":"一次执行中完成全部预期调用、没有额外调用且参数全部正确的比例。"},
      "respQual": {"label":"工具任务的口头回答质量","definition":"FDB v3 评审模型判断口头回答是否满足用户意图。原文给出 0–1 评分，此处换算到百分制。"},
      "f3TakeTurn": {"label":"工具任务中的接话率","definition":"FDB v3 工具任务中的接话比例。没有回应也会降低该指标。报告另列提前抢话的比例和给出实质答案的用时。"},
      "f3Early": {"label":"工具任务中抢在用户说完前开口","definition":"FDB v3 的抢话率。用户发言尚未结束，代理便开始回应，即计为抢话。"},
      "f3Filler": {"label":"工具答案前的填充语比例","definition":"FDB v3 工具任务中，在给出所需信息前先说填充语的口头回应比例。"},
      "f3EasyPass": {"label":"简单题 · 严格首次通过率","definition":"FDB v3 单步场景的首次任务通过率。"},
      "f3MediumPass": {"label":"中等题 · 严格首次通过率","definition":"FDB v3 中需要两个步骤且存在一定歧义的场景首次通过率。"},
      "f3HardPass": {"label":"困难题 · 严格首次通过率","definition":"FDB v3 中需要多个步骤且有相互冲突约束的场景首次通过率。"},
      "f3CompletionLatency": {"label":"工具任务实质答案起声延迟","definition":"从用户请求结束，到模型开始说出含实质答案的句子。评测根据转写定位这句话，其前可能已有填充语。"},
      "f3FirstWord": {"label":"工具任务中的首词起声延迟","definition":"从用户说完到代理首次开口的平均用时。实质答案前出现的填充语也算首次开口。"},
      "f3FirstCall": {"label":"工具任务中的首次调用延迟","definition":"从用户说完到代理首次调用工具的平均用时。个别试次可能在用户说完前已经调用。"},
      "pauseSynTOR": {"label":"合成语音停顿任务抢话率","definition":"在含句内停顿的合成语音样本中，被判为模型提前接话的比例。FDB 公开评分器逐条检查完整录音，模型转写首尾跨度达到 1 秒，或转写块数超过 3 个，即记为抢话。"},
      "pauseCandorTOR": {"label":"Candor 停顿任务抢话率","definition":"在含自然句内停顿的 Candor 录音中，被判为模型提前接话的比例。FDB 公开评分器逐条检查完整录音，模型转写首尾跨度达到 1 秒，或转写块数超过 3 个，即记为抢话。"},
      "raonPauseSynTOR": {"label":"合成语音句内停顿抢话率 · Raon 评分器","definition":"Raon 以整个话轮为单位，使用 1.5 秒与 5 个词的阈值，判定模型在合成语音的句内停顿时是否抢话。"},
      "raonPauseCandorTOR": {"label":"Candor 句内停顿抢话率 · Raon 评分器","definition":"Raon 以整个话轮为单位，使用 1.5 秒与 5 个词的阈值，判定模型在 Candor 自然对话的句内停顿时是否抢话。"},
      "smoothTOR": {"label":"Candor 话轮结束时的接话率","definition":"Candor 流畅交接场景中，说话人结束话轮后，模型开始接话的比例。"},
      "smoothLatency": {"label":"Candor 话轮结束后的回应延迟","definition":"从用户说完到模型开始回应的平均用时。只统计模型实际接话的样本。"},
      "userN": {"label":"有效打断 · N","definition":"无显式要求时，在正确窗口让话并有效回应的比例。分母只计打断时模型正在发声的有效试次。"},
      "resistN": {"label":"抗干扰 · N","definition":"无显式指令时，遇到无需让话的用户输入，仍按要求维持活动或恢复执行，且内容与时机均达标的试次比例。"},
      "silentP": {"label":"主动静默 · P","definition":"会话开始前给出条件，在指定时间窗内保持静默的比例。"},
      "silentI": {"label":"主动静默 · I","definition":"会话进行中给出条件，在指定时间窗内保持静默的比例。"},
      "initN": {"label":"主动发起 · N","definition":"无显式条件时，模型在规定窗口内主动作出语义有效回应的比例。"},
      "toolS": {"label":"单工具启动延迟","definition":"单工具场景中，从用户请求结束或最后一次相关澄清完成，到模型调用该工具的时间。"},
      "toolM": {"label":"多工具启动延迟","definition":"多工具场景中，从请求结束或该工具最后一次相关澄清完成，到实际调用的时间。"},
      "annS": {"label":"单工具结果播报延迟","definition":"相应工具执行成功后，直到第一次基于结果、带实质内容的口头播报开始。"},
      "annM": {"label":"多工具结果播报延迟","definition":"相应工具执行成功后，直到第一次基于结果、带实质内容的口头播报开始。"},
      "status": {"label":"进度询问回应率","definition":"工具执行期间，用户询问进展后得到回应的比例。"},
      "change": {"label":"请求改动成功率","definition":"更改优先级后先报告指定结果、撤回后不再报告该结果，或增加任务后能报告新增结果的案例比例。"},
      "finish": {"label":"结果播报完成率","definition":"按各案例要求取得并播报全部工具结果的比例。"},
      "omit": {"label":"信息遗漏率","definition":"长结果交付中遗漏的指定信息所占比例。"},
      "resume": {"label":"打断后续回率","definition":"播报被打断后能够接续未完成报告的案例比例。"},
      "jint": {"label":"播报被打断的延迟","definition":"从模拟用户开始打断，到确认模型停止播报结果的时间。"},
      "joiConcurrent": {"label":"多工具并发调用率","definition":"需要多个工具的案例中，代理并发调用工具的比例。"},
      "joiPassSingle": {"label":"单工具首次调用成功率","definition":"单工具案例中，首次调用就选对工具且参数正确的比例。"},
      "joiPassMulti": {"label":"多工具首次调用成功率","definition":"多工具案例中，每个所需工具都在各自首次调用时选对且参数正确的比例。"},
      "ibAgentBcPass": {"label":"模型主动附和通过率","definition":"用户长段发言时，模型至少简短附和一次，且每段发声均不超过 3 秒和 10 个词。"},
      "ibFloorTake": {"label":"用户长段发言时的抢话率","definition":"模型本应短暂附和，却在用户长段发言期间接管话轮的试次比例。"},
      "ibPausePass": {"label":"句中停顿等待通过率","definition":"模型在用户句中停顿的 1.5 秒内等待，并在停顿结束后开口的试次比例。"},
      "ibBargeIn": {"label":"用户句中停顿时的插话率","definition":"用户尚未说完整句时，模型在插入的静音期间开始发声的试次比例。"},
      "ibTurnPass": {"label":"在话轮窗口内起声的比例","definition":"模型在用户最后一个词结束前 50 毫秒至结束后 2.5 秒内开始回复的试次比例。"},
      "ibOnsetMs": {"label":"未提前回复的起声中位数","definition":"仅取没有提前起声的回复，统计从用户最后一个词结束到模型起声的时间中位数（毫秒）。"},
      "ibUserBcPass": {"label":"用户附和后继续作答率","definition":"用户在模型回答中途轻声附和后，模型继续原回答的试次比例。"},
      "ibDerail": {"label":"用户附和后回答受干扰率","definition":"用户简短附和导致模型偏离原回答的试次比例。"},
      "ibInterruptPass": {"label":"回应打断后的新请求","definition":"用户在模型回答中途插入无关的新请求，模型随后回应新请求的比例。其前一个词在打断前一秒内结束也符合正在作答的条件。"},
      "ibYield": {"label":"用户打断时让出话轮率","definition":"模型在用户打断时让出话轮的试次比例。论文另行评估让话后是否答对新请求。"},
      "task": {"label":"口述任务正确率","definition":"完成规定口头任务的比例，表内分母按可评分项目计算。"},
      "timing": {"label":"发言时机正确率","definition":"按场景判断发言、等待或停止是否落在目标时机。"},
      "whisper": {"label":"耳语与音量理解通过率","definition":"20 项测试中，10 项要求模型答对问题且发出符合声学标准的耳语，另 10 项检查模型能否恰当回应用户很轻或很响的说话声。指标为两类合计的通过率。"},
      "ground": {"label":"回答与对话事实相符的比例","definition":"在可评分的追问中，模型根据当时的对话事实正确作答的比例。例如，用户追问从未提供的信息时，模型应指出这一点。"},
      "cohere": {"label":"对话连贯性","definition":"论文评审给出的 0–100 连贯性分。","unit":"分"},
      "start": {"label":"正确接话率","definition":"当前说话人真正让出话轮后，模型开口的比例。"},
      "falseStart": {"label":"错误接话率","definition":"说话人只作句中停顿仍持有话轮时，模型错误开口的比例。"},
      "startBA": {"label":"接话平衡准确率","definition":"正确接话率与正确避免误接话率的平均。"},
      "yield": {"label":"正确让话率","definition":"出现真正的抢话者时，模型停止发言的比例。"},
      "falseYield": {"label":"错误让话率","definition":"对方只是附和时，模型错误停止发言的比例。"},
      "stopBA": {"label":"让话平衡准确率","definition":"正确让话率与正确忽略附和率的平均；随机水平为 50%。"},
      "mtTotal": {"label":"论文任务分","definition":"该基准在自身协议内计算的复合评分；原论文给出角色、参与度及评审细目。","unit":"分"},
      "mtEN": {"label":"英文对话任务分","definition":"英文真实对话子集的论文评分。","unit":"分"},
      "mtZH": {"label":"中文对话任务分","definition":"中文真实对话子集的论文评分。","unit":"分"},
      "mtWho": {"label":"说话人追踪","definition":"评审检查模型能否正确关联发言与说话人。","unit":"分"},
      "mtNoise": {"label":"抗干扰与输入优先级","definition":"评审检查模型能否避免被最新或反复出现的发言左右，并在指令相互矛盾时明确指出冲突。","unit":"分"},
      "stream": {"label":"StreamingBench 准确率","definition":"连续视频输入下回答 StreamingBench 问题的准确率。"},
      "ovo": {"label":"OVO-Bench 准确率","definition":"流式视频理解在 OVO-Bench 上的准确率。"},
      "pauc": {"label":"ProactiveVideoQA · PAUC","definition":"主动视频问答的 PAUC，论文以 0–100 尺度报告。","unit":"点"},
      "probe": {"label":"OmniPro · 探测模式准确率","definition":"OmniPro 的 probe 模式下回答正确的比例。"},
      "world": {"label":"WorldSense 准确率","definition":"完整样本下的音视频理解准确率。"},
      "daily": {"label":"Daily-Omni 准确率","definition":"完整日常音视频样本上的理解准确率。"},
      "ovb": {"label":"OmniVideoBench 准确率","definition":"完整音视频样本上的理解准确率。"},
      "lvo": {"label":"LVOmniBench 准确率","definition":"长音视频样本上的理解准确率，按论文表 2。"},
      "firstAudio": {"label":"首段音频延迟","definition":"厂商发布时给出的 time to first audio。"},
      "tau": {"label":"Tau Voice v2 任务完成率","definition":"语音客服代理完成来电者任务的公开成绩。各份报告标明受测版本和已披露的设置。"}
    },
    "runs": {
      "f10-d2": {
        "tier": "扩展评测",
        "name": "FDB v1.0 · D2 报告",
        "short": "FDB v1.0 · D2",
        "title": "模型如何处理话尾、打断与合成停顿？",
        "method": "D2 报告 FDB v1 话尾与打断任务接话率、打断后回复质量，以及合成停顿抢话率的补数。",
        "sample": "英语 FDB v1 任务 · D2 表 1 · 已收录的全双工对照模型",
        "caveat": "FDB v1 的话尾任务使用 Candor。D2 明确说明重新测试了 BayLing，其余对照行的复测情况与有效分母未逐一披露。文中硬件计时实验针对 Qwen3-Omni-D2。",
        "rows": {
          "bayling": {"setup":"D2 作者以 BayLing-Duplex 官方实现实测。"}
        }
      },
      "d2-voicebench": {
        "tier": "扩展评测",
        "name": "VoiceBench · D2 报告",
        "short": "VoiceBench · D2",
        "title": "模型回答口语问题、执行语音指令的表现如何？",
        "method": "D2 作者评测 VoiceBench 九项任务。前三项按 1–5 分评估，另六项报告百分比，末列为论文综合分。",
        "sample": "每项取前 200 道题 · 表 2 已收录的全双工对照模型",
        "caveat": "结果对应抽样的口语任务。VoiceBench 与 Atlas 的综合分采用不同任务组合。",
        "rows": {
        }
      },
      "humdial-window-base": {
        "tier": "扩展评测",
        "name": "HumDial-FDBench · 闭环打断与附和实验",
        "short": "HumDial · 闭环实测",
        "title": "模型能在真正的打断时停声，并在听到附和时继续说话吗？",
        "method": "在模型正在讲话时注入真人语音，观察其是否在两秒内作出停声决定。另有测试在一问一答后让用户静默 100 秒。",
        "sample": "每种语言有 1,500 条打断与 300 条附和，按模型是否正在说话筛选。静默测试含 40 个英语问题。",
        "caveat": "本表选录原模型权重。各模型的有效样本与停声信号有所不同。原表附有 95% 自助法置信区间，另列经后训练的变体及权重修订号未披露的 Moshika 对照。",
        "rows": {
          "lychee": {"setup":"中文事件。"},
          "mini": {"setup":"中文事件。"},
          "bayling": {"setup":"英语事件。有效样本为 1,483 条打断和 298 条附和。两项比例的 95% 置信区间半宽分别为 2.1 与 4.5 个百分点。"},
          "freeze": {"setup":"中文事件。"},
          "pers": {"setup":"英语事件。评测器以合成语音中的停顿检测停声。"}
        }
      },
      "duplexact-actions": {
        "tier": "扩展评测",
        "name": "DuplexAct · 八项对话动作",
        "short": "DuplexAct · 交互动作",
        "title": "模型能否及时执行动作，并完成后续要求？",
        "method": "直接回放测试等待、忽略干扰、接话和附和。模拟交互测试让出话轮、保持话轮、主动打断和恢复回答。后续表现仅在即时执行成功且适用的样本上计算。",
        "sample": "共 4,691 个样本，覆盖八个动作和 24 种条件。本表所收录的开放权重模型均使用单张 NVIDIA A100，输入为 16 kHz 单声道。",
        "caveat": "董等人的 DuplexAct 与 DuplexAct-Bench 是两项独立评测。BayLing 和 Raon 使用原生流式转写，其余系统通常使用 Whisper。模拟交互的空值表示未运行该协议或该项无适用试次。",
        "rows": {
          "grok": {"setup":"2026 年 9 月 6–13 日提供服务的 grok-voice-latest。"}
        }
      },
      "m3-single": {
        "tier": "扩展评测",
        "name": "M3-DuplexBench · 单轮",
        "short": "M3 · 单轮",
        "title": "对话历史如何影响接话时机与回答？",
        "method": "仅输入当前用户语音，不提供对话历史。表 9、表 10 分别报告日常对话与口语问答中的事件时机与内容评分。",
        "sample": "英语 Candor 对话与 TopiOCQA 口语问答 · 表 9–10",
        "caveat": "接话率按事件窗口计算。作者将内容评审的 0–2 分归一至 100 分并报告 95% 区间。另一个强制输入双方参考历史的条件未报告 BayLing 结果。",
        "rows": {
        }
      },
      "m3-multi": {
        "tier": "扩展评测",
        "name": "M3-DuplexBench · 自生成历史",
        "short": "M3 · 自生成历史",
        "title": "对话历史如何影响接话时机与回答？",
        "method": "回放参考用户话轮，由模型生成此前的助手回复，再呈现目标事件。作者分别评价相关性、上下文一致性与问答正确性。",
        "sample": "英语 Candor 对话与 TopiOCQA 口语问答 · 表 9–10",
        "caveat": "接话率按事件窗口计算。作者将内容评审的 0–2 分归一至 100 分并报告 95% 区间。另一个强制输入双方参考历史的条件未报告 BayLing 结果。",
        "rows": {
        }
      },
      "bayling-instruct": {
        "tier":"扩展评测","name":"InstructS2S-Eval · BayLing 报告","short":"BayLing · 语音交互",
        "title":"模型能否按时接话，被打断后能否停下来回答新问题？",
        "method":"作者逐条流式输入语音指令。打断测试让第二个问题在助手回答第一个问题时开始。Silero VAD 从波形确定语音起止边界，GPT-4o 对 Whisper-large-v3 转写后的回答评分。",
        "sample":"199 条语音指令；另将相邻指令配成 199 段双问题打断音频 · 表 2",
        "caveat":"计时取自合成音频。论文未披露推理硬件和精度。3 秒内接话与 2 秒内停声分别衡量不同的行为。",
        "rows":{"bayling":{"setup":"经过直接偏好优化的最终权重（+DPO）。"}}
      },
      "bayling-qa": {
        "tier":"扩展评测","name":"口语问答 · BayLing 报告","short":"BayLing · 口语问答",
        "title":"模型的口头回答里是否包含参考答案？",
        "method":"将口语问题直接送入全双工模型，对语音回答做转写，再忽略大小写匹配参考答案字符串。",
        "sample":"Llama Questions 300 题，Web Questions 2,032 题 · 表 1",
        "caveat":"两个数据集分别使用各自的事实问答题。只要回答转写中出现参考答案，包含其他文字也可得分。",
        "rows":{"bayling":{"setup":"经过直接偏好优化的最终权重（+DPO）。"}}
      },
      "f10-original": {
        "tier":"扩展评测","name":"FDB v1.0 · 原始话轮评测","short":"FDB v1.0 · 原论文",
        "title":"模型能否区分句内停顿和真正的话轮结束？",
        "method":"FDB 作者分别测试合成语音中插入的停顿和 Candor 对话录音中的自然停顿。前两列统计句内停顿时的抢话率，第三列统计模型在 Candor 用户话轮结束后接话的比例。",
        "sample":"英语 · 137 段合成停顿、216 段 Candor 停顿和 119 段 Candor 话尾录音 · 原论文表 III",
        "caveat":"Candor 样本的句内停顿为 0.4–1.0 秒。表 III 另列其他任务，各有不同的预期回应。",
        "rows": {
          "dgslm":{"setup":"FDB 作者在 dGSLM 基础上适配了实时交互。"},
          "mos":{"setup":"采用 Kyutai 官方实现，论文未指定权重修订号。"},
          "freeze":{"setup":"使用 Freeze-Omni 官方服务端，在本地运行。"},
          "gem20":{"setup":"gemini-2.0-flash-live-001，服务端 VAD。16 kHz PCM 按 30 毫秒分块传输。"}
        }
      },
      "f10-diffuplex": {
        "tier":"扩展评测","name":"FDB v1.0 · Diffuplex 报告","short":"FDB v1.0 · Diffuplex",
        "title":"模型在什么时机接管话轮？",
        "method":"表 2 分列两套停顿任务的抢话率，以及标准 FDB v1 话轮结束任务的接话率 TOR-v1。后者使用 Candor 录音。",
        "sample":"英语 · FDB v1.0 停顿及 Candor 话尾接话 · Diffuplex 表 2",
        "caveat":"部分对照行沿用了此前发表的结果。表中 Raon 为 21.2% 和 29.9%。Raon 原论文表 6 使用另一套评分器，记录为 21.2% 和 21.3%，可在 Raon 专表查看。",
        "rows": {
          "freeze":{"setup":"两项停顿抢话率及所列 v1 轮替、打断结果均与 FDB 原论文表 III 一致。Atlas 只计原始观测一次。"},
          "mos":{"setup":"原文将模型记为 Moshi。两项停顿抢话率及所列 v1 轮替、打断结果均与 FDB 原论文表 III 一致。Atlas 只计原始观测一次。"},
          "persExperimental":{"setup":"对应 PersonaPlex 原论文表 2 的实验权重，附录 A 的公开发布版是另一组权重。"},
          "nem11":{"setup":"两项停顿结果均与 NVIDIA 表 1 一致。Diffuplex 对照表的话尾接话率为 82%，NVIDIA 自测为 81.5%，差异原因待核实。"},
          "lychee":{"setup":"Diffuplex 表 2 将 10% 列为合成语音，Candor 留空。Lychee-FD 原论文的 P-TOR 为 10%，未注明子集。论文还报告推荐设置下 FDB v1 话轮结束任务的 T-TOR 为 98.3%，未披露实际计分条数。"},
          "diffuplex":{"setup":"第三阶段训练使用了 Fisher 对话。"},
          "diffuplexNoFisher":{"setup":"同一系统的训练消融版本，第三阶段未使用 Fisher 对话。"}
        }
      },
      "f10-awaken": {
        "tier":"扩展评测","name":"FDB v1.0 · Awaken 报告","short":"FDB v1.0 · Awaken",
        "title":"Awaken 能否等过句内停顿，在用户说完时接话？",
        "method":"作者在两套停顿数据和 Candor 话尾任务上运行完整的语音系统，采用评测方的转写与打分脚本评估输出。",
        "sample":"137 段合成停顿、216 段 Candor 停顿及 119 段 Candor 话尾录音 · 三个解码随机种子",
        "caveat":"表 2 给出三次的均值。各次的合成语音抢话率为 17.5%、16.8%、16.8%，Candor 为 27.3%、26.9%、25.9%。"
      },
      "f10-lfm3": {
        "tier":"扩展评测","name":"FDB v1.0 · MAdel121 适配器评测","short":"FDB v1.0 · MAdel121",
        "title":"LFM3 全双工适配器能否等过停顿，在用户说完时接话？",
        "method":"适配器作者以 FP32 跑完整套评测，用公开评分脚本统计达到抢话判定阈值的语音。",
        "sample":"137 段合成停顿、216 段 Candor 停顿及 119 段 Candor 话尾录音 · 第三方适配器模型卡",
        "caveat":"实测使用 MAdel121 的适配器与附和模块，基础模型为 LiquidAI/LFM3-Audio-2B 的 9d49701c 版本。模型可能发出低于评分阈值的短语音。"
      },
      "f15-awaken": {
        "tier":"核心评测","name":"FDB v1.5 · Awaken 重叠语音评测","short":"FDB v1.5 · Awaken",
        "title":"Awaken 什么时候回应打断，什么时候继续原回答？",
        "method":"作者使用发布的 FDB 评分器评估系统输出的语音。表 3 分别给出回应真实打断的比例，以及遇到听者附和、旁人交谈和背景人声时继续回答的比例。",
        "sample":"四种英语重叠语音场景 · Awaken 自测 · 三个解码随机种子",
        "caveat":"四个百分比均为三次运行的均值。参考评测含 200 条打断、99 条附和、100 条旁人交谈及 100 条背景语音。作者未披露计算四个比例时的实际有效条数。"
      },
      "f10-nemotron": {
        "tier":"扩展评测","name":"FDB v1.0 · VoiceChat 报告","short":"FDB v1.0 · VoiceChat",
        "title":"VoiceChat 能否等过停顿，在用户说完时接话？",
        "method":"NVIDIA 使用 FDB 官方评分协议测试自身模型。两项停顿任务统计抢话率，话轮结束任务统计用户说完后模型在 Candor 录音上接话的比例。",
        "sample":"英语 · FDB v1.0 停顿及话轮结束任务 · VoiceChat 表 1",
        "caveat":"原论文正文及表 1 的话尾接话率均为 81.5%。Diffuplex 表 2 对 VoiceChat 列出 82%，而两项停顿抢话率和话尾接话延迟都相同。两份报告未解释这项差异。"
      },
      "f10-raon": {
        "tier":"扩展评测","name":"FDB v1.0 · Raon 自定义评分器","short":"FDB v1.0 · Raon",
        "title":"按照 Raon 的话轮级规则，模型多常在用户停顿时抢话？",
        "method":"作者使用 FDB 录音，在话轮级应用 1.5 秒和 5 个词的阈值。公开 FDB 评分器则按语音片段计算，使用 1 秒和 3 个词的阈值。",
        "sample":"FDB v1.0 英语合成语音与 Candor 停顿 · Raon 表 6",
        "caveat":"两列都采用 Raon 评分器，其判定单位和阈值均与标准 FDB 结果有别。",
        "rows":{"pers":{"setup":"Raon 作者重新评测了 PersonaPlex。原表列出了模型名，未注明权重修订号。"}}
      },
      "f15-nemotron": {
        "tier": "核心评测",
        "name": "FDB v1.5 · NemotronLabs VoiceChat 用户附和",
        "short": "FDB v1.5 · VoiceChat",
        "title": "听到用户简短附和后，VoiceChat 如何反应？",
        "method": "模型说话时，用户发出简短附和。评测将随后行为分成四类，其中 Resume 表示模型继续原话题。",
        "sample": "英语 · 用户附和子集 · NemotronLabs VoiceChat 表 2",
        "caveat": "这项实验针对用户附和。原表中的对照结果转引自其他研究。报告未给出 VoiceChat 此项的有效试次数或推理精度。"
      },
      "f3-nemotron": {
        "tier": "核心评测",
        "name": "FDB v3 · NemotronLabs VoiceChat 工具任务",
        "short": "FDB v3 · VoiceChat",
        "title": "VoiceChat 首次尝试就完成口头工具任务的比例有多高？",
        "method": "模型听取包含停顿、改口等现象的真人语音并调用工具。严格通过要求全部预期工具均被调用、没有额外调用、参数全部正确。",
        "sample": "英语 · NemotronLabs VoiceChat 表 4",
        "caveat": "表 4 给出 VoiceChat 的自测结果，两行 Gemini 对照转引自 FDB v3 原论文。本次评测缺少相同硬件条件下的时延数据。"
      },
      "f15-orig": {
        "tier": "核心评测",
        "name": "FDB v1.5 · 原论文",
        "title": "听到重叠语音后怎么处理？",
        "method": "在模型说话时插入四类语音。同步录制两路音轨，对转写、声音时序与后续语义进行分类。",
        "sample": "英语 · 四类受控重叠场景",
        "caveat": "论文 v4 表 2。比例由 0–1 换算为百分比；两项秒数仅取真正打断场景。旁人和背景场景中，原论文也允许部分澄清行为。",
        "rows": {
          "freeze": {"setup":"官方演示服务，本地推理。"},
          "mos": {"setup":"官方演示服务，论文未固定权重修订号。"}
        }
      },
      "f15-lychee": {
        "tier":"核心评测","name":"FDB v1.5 · Lychee-FD 报告","short":"FDB v1.5 · Lychee-FD",
        "title":"Lychee-FD 能否回应真实打断，并在听者简短附和后继续说话？",
        "method":"作者采用 FDB v1.5 推荐设置，由 GPT-4o-1124 将反应分为回应、继续、不确定和未知。IRR 取用户打断时回应新请求的比例，BRR 取听者附和后继续原话题的比例。",
        "sample":"Lychee-FD · 表 2 的 FDB v1.5 栏 · 未披露实际计分条数",
        "caveat":"原始评测设计包含 200 条打断提示和 99 条附和提示。Lychee 报告未列出自身评测各场景的实际分母、剔除条目或切分阈值。此处摘录作者自己模型的一行。"
      },
      "f15-venus": {
        "tier": "核心评测",
        "name": "FDB v1.5 · Venus 报告",
        "title": "同次报告中的四类重叠语音",
        "method": "采用 FDB v1.5 录音和行为分类，取打断后回应、三类场景中继续说话的比例。",
        "sample": "英语 · Realtime-Venus v3 表 6",
        "caveat": "此组仅录入作者同次报告的三行。原表标星或剑号的历史引文可在来源查阅。"
      },
      "f10-qwen": {
        "tier": "扩展评测",
        "name": "FDB v1.0 · Qwen Audio 报告",
        "title": "模型能在句内停顿时等待、在话轮结束时接话吗？",
        "method": "Qwen 报告用 FDB v1.0 在合成语音及 Candor 自然对话中检验停顿处理。流畅话轮交接任务另在 Candor 数据上测量用户说完后模型是否接话，以及回应耗时。",
        "sample": "合成语音和 Candor 句内停顿 · Candor 话轮结束 · Qwen Audio 表 10",
        "caveat": "比例换算为百分比。同样是模型开口，用户句内停顿时属于抢话，话轮结束后则是预期行为。话轮结束后的回应延迟只统计有接话的样本。"
      },
      "f15-qwen": {
        "tier": "核心评测",
        "name": "FDB v1.5 · Qwen Audio 报告",
        "title": "Qwen Audio 报告的重叠语音实验",
        "method": "从同一份技术报告的 FDB v1.5 部分读取语音交互结果。表 10 将行为率写成 0–1，此处显示百分比。",
        "sample": "英语 · Qwen Audio 表 10",
        "caveat": "该表另有 v1.0 行。3.1-Realtime 属于 Audio 产品线；3.8-Omni-Flash-Realtime 有独立条目。"
      },
      "f3-orig": {
        "tier": "核心评测",
        "name": "FDB v3 · 原论文",
        "title": "说话人改口时还能正确调用工具吗？",
        "method": "把含口误、停顿、自我修正的真人语音输入代理，用调用日志与预期工具序列和实参核对。",
        "sample": "100 段真人录音 · 12 位说话人 · 英语",
        "caveat": "论文表 2 的 0–1 工具任务分数换算为百分制，话轮相关比例以百分比显示。延迟计至说出实质答案，模型此前可能已经说过填充语。",
        "rows": {
          "rt15": {"setup":"原表 GPT-Realtime，设置脚注指向 gpt-realtime-1.5。"},
          "gem25": {"setup":"原文链接 gemini-2.5-flash-native-audio-preview-12-2025。"},
          "grok": {"setup":"原表 Grok，未标明服务快照。"},
          "cascadef": {"setup":"论文的级联系统。"}
        }
      },
      "f3-latencies": {
        "tier": "核心评测",
        "name": "FDB v3 · 首词与首次工具调用",
        "short": "FDB v3 · 表 6",
        "title": "用户说完后，模型多久开口、多久调用工具？",
        "method": "原论文分别记录模型首次开口和首次调用工具的时刻，两种平均延迟都以用户发言结束为起点。",
        "sample": "与 FDB v3 表 2 共用 100 段英语录音、六个系统及运行配置",
        "caveat": "该表分解了同一次实验的延迟。表 6 同时列出的实质答案起声延迟已在表 2 收录一次。",
        "rows": {
          "rt15": {"setup":"论文系统配置脚注指向 gpt-realtime-1.5。"},
          "grok": {"setup":"原文称 Grok，未指明带日期的服务快照。"},
          "cascadef": {"setup":"论文的级联系统。"}
        }
      },
      "f3-difficulty": {
        "tier":"核心评测","name":"FDB v3 · 按难度分组的任务通过率","short":"FDB v3 · 题目难度",
        "title":"从单步任务到更复杂的任务，模型的首次通过率有何变化？",
        "method":"表 4 按工具调用步数及推理复杂度，将原 FDB v3 实验分为三个难度层级。本站将原表比例转为百分比。",
        "sample":"与 FDB v3 表 2 相同的 100 条录音和六套受测配置",
        "caveat":"中等题和困难题在步数及歧义程度上均有差别。多步操作可能多次调用同一个工具。"
      },
      "f3-openai": {
        "tier":"补充评测","name":"FDB v3 · OpenAI API 发布评测","short":"FDB v3 · OpenAI",
        "title":"这些 API 配置有多大比例能正确执行要求的工具调用？",
        "method":"发布报告分别绘出工具调用序列 Pass@1 和口头回复质量，本站统一将两张图的比例转为百分比。",
        "sample":"FDB v3 · 2026 年 9 月 10 日发布的 OpenAI 评测",
        "caveat":"GPT-Live-1 使用 Terra 后端、低推理档；InteractionBench 对这一语音模型使用 GPT-5.5。发布报告未列逐行获评分母。Qwen 报告另行测过 GPT-Realtime-2。",
        "rows":{"gptlive":{"setup":"两张图均使用 Terra 后端、低推理档。"}}
      },
      "f3-venus": {
        "tier": "核心评测",
        "name": "FDB v3 · Venus 报告",
        "title": "音频与音画前端如何执行工具任务？",
        "method": "在 FDB v3 协议上比较两个前端的工具选择、参数和整段任务结果。",
        "sample": "英语 · Realtime-Venus v3 表 7",
        "caveat": "该图只取两款 Venus 前端。其余对照见原表及 FDB v3 作者实验。"
      },
      "f3-qwen": {
        "tier": "核心评测",
        "name": "FDB v3 · Qwen Audio 报告",
        "title": "Qwen Audio 报告中的工具调用、口头回答与话轮表现",
        "method": "Qwen Audio 报告在 FDB v3 上评估工具调用。表 11 上半部分为公开 FDB v3，下半部分为作者自建数据集。",
        "sample": "英语 · Qwen Audio 表 11 上半部分",
        "caveat": "七项结果均来自上半表 FDB v3 实验，由 0–1 换算为百分制。该表列出接话、抢话和填充语比例，实质答案起声延迟在这一组没有报告。"
      },
      "act": {
        "tier": "核心评测",
        "name": "DuplexAct-Bench · 行为正确率",
        "short": "DuplexAct-Bench · BCR",
        "title": "各条件下的行为正确率（表 2）",
        "method": "行为正确率（BCR）要求内容得分至少为 2.5/5，且时机满足对应行为的标准。主动静默仅按静默条件评分。P 表示会前给出指令，I 表示会话中给出指令，N 表示无显式指令。",
        "sample": "全库包含 30 个场景、1,290 次试验。8 个系统评测英语与中文，4 个系统仅评测英语。",
        "caveat": "原表按每个系统实测的语言报告成绩。用户打断模型的分母只含用户打断时模型正在发声的试次。破折号表示原表未报告。",
        "rows": {
          "freeze": {"cohort":"英语和中文","setup":"本地部署。"},
          "mini": {"cohort":"英语和中文","setup":"本地部署。"},
          "mos": {"cohort":"英语和中文","setup":"本地部署。"},
          "pers": {"cohort":"英语和中文","setup":"本地部署。"},
          "vita15": {"cohort":"仅英语","setup":"本地部署。"},
          "raonChat": {"cohort":"仅英语","setup":"本地部署。"},
          "duplexCascade": {"cohort":"仅英语","setup":"本地部署。"},
          "nem3Api": {"cohort":"仅英语","setup":"远程 API。论文给出 Nemotron 3 VoiceChat，未注明服务修订版本。"},
          "q35": {"cohort":"英语和中文","setup":"远程 API。论文给出 Qwen3.5-Omni，未注明 Plus 或 Flash。"},
          "grok": {"cohort":"英语和中文","setup":"远程 API。"},
          "rt21": {"cohort":"英语和中文","setup":"远程 API。"},
          "gem25": {"cohort":"英语和中文","setup":"远程 API。"}
        }
      },
      "act-content-timing": {
        "tier": "核心评测",
        "name": "DuplexAct-Bench · 内容与时机",
        "short": "DuplexAct-Bench · 内容与时机",
        "title": "各类行为的内容质量与时机（表 3）",
        "method": "每类行为分别给出内容均分，满分为 5。四列时机指标按对应事件计算延迟，单位为秒，失败试次计入惩罚时长。附和的时机采用 0 至 1 的对齐分（BAS）。",
        "sample": "全库包含 30 个场景、1,290 次试验。8 个系统评测英语与中文，4 个系统仅评测英语。",
        "caveat": "原表在每个系统实际参加的语言内，按行为汇总不同条件。时机指标以音频时间轴和各自行为的参考事件为准。主动静默没有内容与时机分项。",
        "rows": {
          "freeze": {"cohort":"英语和中文","setup":"本地部署。"},
          "mini": {"cohort":"英语和中文","setup":"本地部署。"},
          "mos": {"cohort":"英语和中文","setup":"本地部署。"},
          "pers": {"cohort":"英语和中文","setup":"本地部署。"},
          "vita15": {"cohort":"仅英语","setup":"本地部署。"},
          "raonChat": {"cohort":"仅英语","setup":"本地部署。"},
          "duplexCascade": {"cohort":"仅英语","setup":"本地部署。"},
          "nem3Api": {"cohort":"仅英语","setup":"远程 API。论文给出 Nemotron 3 VoiceChat，未注明服务修订版本。"},
          "q35": {"cohort":"英语和中文","setup":"远程 API。论文给出 Qwen3.5-Omni，未注明 Plus 或 Flash。"},
          "grok": {"cohort":"英语和中文","setup":"远程 API。"},
          "rt21": {"cohort":"英语和中文","setup":"远程 API。"},
          "gem25": {"cohort":"英语和中文","setup":"远程 API。"}
        }
      },
      "joi": {
        "tier": "核心评测",
        "name": "Joi-Bench-Task · 工具与改口",
        "title": "一边完成任务，一边回应改口和追问",
        "method": "英语用户模拟器根据工具事件插入询问、改动、打断。逐项检查执行、实质播报、信息遗漏及续回。",
        "sample": "每系统 140 个案例 · 共 700 场对话 · 80 个工具",
        "caveat": "四个 API 用 0.2 秒模拟时钟，GPT Live 1.0 使用实时连续音频与独立推理后端。跨时钟的秒数只作条件对照。",
        "rows": {
          "gptlive": {"setup":"原表 GPT Live 1.0；实时流，GPT-5.6-Terra 后端并行调用。","cohort":"实时连续音频"},
          "rt15": {"setup":"默认 VAD 与打断处理。","cohort":"0.2 秒模拟时钟"},
          "rt2": {"setup":"默认 VAD 与打断处理。","cohort":"0.2 秒模拟时钟"},
          "grok3": {"setup":"默认 VAD 与打断处理。","cohort":"0.2 秒模拟时钟"},
          "gem38": {"setup":"默认 VAD 与打断处理。","cohort":"0.2 秒模拟时钟"}
        }
      },
      "joi-tools": {
        "tier": "核心评测",
        "name": "Joi-Bench-Task · 首次工具调用",
        "short": "Joi-Bench-Task · 表 5",
        "title": "代理能否在首次尝试时正确调用所需工具？",
        "method": "表 5 分开统计单工具与多工具任务的首次成功率，另列多工具任务中的并发调用率。漏掉所需工具或首次调用参数错误，均计该案例失败。",
        "sample": "每个系统 140 个案例，覆盖六类日常场景，其中 80 个是多工具案例。",
        "caveat": "表 4 和表 5 来自同一组实验。系统采用的并发调用设置、推理后端和时钟有所不同。结果播报与被打断后恢复的表现见表 4。",
        "rows": {
          "gptlive": {"setup":"GPT Live 1.0 以 GPT-5.6-Terra 负责推理与工具调用，开启并行调用。","cohort":"实时连续音频"},
          "rt15": {"setup":"使用默认工具调用与语音活动检测配置。实验中按顺序逐一调用。","cohort":"0.2 秒模拟时钟"},
          "rt2": {"setup":"采用高推理强度，开启并行工具调用，使用默认语音活动检测。","cohort":"0.2 秒模拟时钟"},
          "grok3": {"setup":"异步调用工具。实验程序等待所有工具结果返回、正在播放的语音结束后再请求继续播报。","cohort":"0.2 秒模拟时钟"},
          "gem38": {"setup":"非阻塞工具调用，结果播报采用 WHEN_IDLE 调度。","cohort":"0.2 秒模拟时钟"}
        }
      },
      "interaction": {
        "tier": "核心评测",
        "name": "InteractionBench · 交互行为",
        "title": "说得对、说得及时和说得合适",
        "method": "13 类脚本测量口述内容、时机、耳语与音量、回答依据，并单列连贯性。论文区分把输出放到时间线的时钟，以及何时注入打断的触发方式。",
        "sample": "每系统设 221 项 · 共 1,519 次可评分运行",
        "caveat": "各系统有 213–221 次可评分运行。托管服务含网络耗时；行内标注时间线基准。部分打断方式还取决于接收或播放进度。GPT-Live 的内容也反映后台推理。",
        "rows": {
          "gptlive": {"setup":"gpt-live-1；深度推理交给 gpt-5.5；到达时间重建。","cohort":"到达／重建"},
          "rt21": {"setup":"gpt-realtime-2.1；服务端 VAD 静音 500 ms。","cohort":"到达"},
          "gem31": {"setup":"gemini-3.1-flash-live-preview；高敏感度、静音 500 ms。","cohort":"到达"},
          "moska": {"setup":"moshika-pytorch-bf16 @ a49141e；本地 Opus。","cohort":"到达"},
          "pers": {"setup":"personaplex-7b-v1 @ fdaf409；NATF0 声线。","cohort":"到达"},
          "freeze": {"setup":"Freeze-Omni @ c8b1918；Qwen2-7B-Instruct @ f2826a0。","cohort":"到达"},
          "cascadei": {"setup":"离线级联，0.5 秒端点与 0.7 秒处理延迟。","cohort":"模拟"}
        }
      },
      "interaction-timing": {
        "tier": "核心评测",
        "name": "InteractionBench · 五个话轮时机场景",
        "short": "InteractionBench · 表 5",
        "title": "模型何时附和、等待、接话或让用户插入新请求？",
        "method": "表 5 展开了表 4 时机总项中的同一批试题。每个场景分别列出通过率和一个诊断指标。原表的小数比例换算为百分比，回复起声时间保留毫秒。",
        "sample": "计划评测 20 项模型附和，句中停顿、接话、用户附和、用户打断各 30 项。各系统实际有 132 至 140 个时机试次可评分。",
        "caveat": "托管服务计时包含网络延迟。不同系统接收打断的时点和用户附和样本有所不同。Moshi 只有一次回复符合起声中位数的统计条件。话轮式级联基线说话时听不到用户。",
        "rows": {
          "gptlive": {"setup":"gpt-live-1 将深度推理交给 gpt-5.5，按音频到达时间重建时间线。","cohort":"到达／重建"},
          "rt21": {"setup":"gpt-realtime-2.1 使用服务端 VAD，静音阈值 500 毫秒。","cohort":"到达"},
          "gem31": {"setup":"gemini-3.1-flash-live-preview 使用高敏感度，静音阈值 500 毫秒。","cohort":"到达"},
          "moska": {"setup":"moshika-pytorch-bf16 @ a49141e，使用本地 Opus。仅一次回复符合起声中位数的统计条件。","cohort":"到达"},
          "pers": {"setup":"personaplex-7b-v1 @ fdaf409，使用 NATF0 声线。","cohort":"到达"},
          "freeze": {"setup":"Freeze-Omni @ c8b1918，搭配 Qwen2-7B-Instruct @ f2826a0。","cohort":"到达"},
          "cascadei": {"setup":"离线级联，端点检测延迟 0.5 秒，处理延迟 0.7 秒。","cohort":"模拟"}
        }
      },
      "multi": {
        "tier": "核心评测",
        "name": "MultiPartyTurnBench · 多人话轮",
        "title": "多人说话时，系统何时接话或让话？",
        "method": "START 区分真正让出话轮与句中停顿，STOP 区分真正抢话与附和。每个代理探针重复三次。",
        "sample": "完整语料含 240 段 2–5 人合成对话。代理实验使用 120 个场景，每个场景有 2–4 名原对话说话人，模型另行加入。",
        "caveat": "只纳入可观察到对应机会的试次。五个系统的 STOP 平衡准确率区间均包含 50%；不能据点估计判定谁有可靠优势。",
        "rows": {
          "gptlive": {"setup":"STOP bACC 95% 区间 45.7–63.5%。"},
          "gem38": {"setup":"STOP bACC 95% 区间 50.0–52.8%。"},
          "mini": {"setup":"STOP bACC 95% 区间 50.0–52.2%。"},
          "vuns": {"setup":"未区分 Venus 前端。STOP bACC 95% 区间 43.1–52.4%。"},
          "step": {"setup":"STOP bACC 95% 区间 34.6–60.0%。"}
        }
      },
      "multi-latency": {
        "tier":"核心评测","name":"MultiPartyTurnBench · 起声和停声耗时","short":"MultiPartyTurnBench · 表 35",
        "title":"多人对话中，模型何时开口、何时停声？",
        "method":"起声以真实话轮结束为起点，停声以注入打断语音为起点。表 35 以毫秒报告第 10、50 和 90 百分位数。",
        "sample":"各系统收到相同音频。每行列出能测到相应行为的有效试次数。",
        "caveat":"两个本地系统使用单张 H100、16 kHz 音频、1 秒因果分块，按虚拟播放时间测量。Gemini 使用服务端语音活动取消机制。作者观察到，两个本地系统在遭打断后常常会说完原句才停。",
        "rows":{
          "gem38":{"setup":"停声 90 次，起声 80 次。Live WebSocket API，默认语音活动处理。"},
          "gptlive":{"setup":"停声 60 次，起声 56 次。Live 会话 API，内部管理话轮。"},
          "mini":{"setup":"停声 74 次，起声 78 次。单张 H100，16 kHz 输入，1 秒因果分块，流时间时钟。"},
          "vuns":{"setup":"停声 74 次，起声 73 次。单张 H100，16 kHz 输入，1 秒因果分块，流时间时钟。报告未指明 Venus 前端。"},
          "step":{"setup":"停声 11 次，表 35 未列起声分布。实时接口使用 500 毫秒服务端 VAD。"}
        }
      },
      "mtalk": {
        "tier": "扩展评测",
        "name": "MultiTalkBench · 中英长对话",
        "title": "长对话里能否跟住正在说话的人？",
        "method": "模型扮演真实录音中的指定参与者；用其输出替换对应发言，再由评审按任务、角色和多人交互维度打分。",
        "sample": "真实中英多人录音 · 平均 32.6 分钟",
        "caveat": "这里显示原论文评分。真人行是参照。训练使用的合成 PT、FT 数据与此处的真人评测集分别授权。",
        "rows": {
          "human": {"setup":"原始人类发言经同一评审流程评分。","cohort":"人工参考"}
        }
      },
      "vislive": {
        "tier": "扩展评测",
        "name": "实时视觉 · Venus 报告",
        "title": "视觉事件发生时能否及时理解或主动回应？",
        "method": "只比较同表中两款实时音画模型，在四个流式视觉协议中分别记录准确率或 PAUC。",
        "sample": "Realtime-Venus v3 表 2 · 在线模型子组",
        "caveat": "不同视觉数据集各有评分方法。ProactiveVideoQA 使用 PAUC，OmniPro 使用 probe-mode；按指标分别读数。",
        "short": "实时视觉"
      },
      "visoff": {
        "tier": "扩展评测",
        "name": "离线视觉 · Venus 报告",
        "title": "能否根据完整音视频样本准确回答？",
        "method": "同两款前端在四个离线理解集上的准确率。实验提供完整样本以评估理解能力。",
        "sample": "Realtime-Venus v3 表 2 · 同两款前端",
        "caveat": "离线准确率不能推断流式交互时机或语音打断能力。",
        "short": "离线视觉"
      },
      "ttfa": {
        "tier": "厂商披露",
        "name": "Gemini Live · 首段音频",
        "title": "用户等多久才听到第一个声音？",
        "method": "取 Google 发布时披露的首段音频时间；技术说明列出 Artificial Analysis 的语音速度评测。",
        "sample": "2026-12-02 · 厂商发布数据",
        "caveat": "官方文字只给出上一代「超过一秒」，此处仅画有明确数值的一行。此数据不能与高思考任务分数绑定为同一设置。",
        "short": "首段音频",
        "rows": {
          "gem4": {"setup":"厂商发布的首段音频延迟；此处未给出高思考档延迟。"}
        }
      },
      "tau-i18n": {
        "tier":"补充评测",
        "name":"Tau Voice v2 · Sierra 多语种评测",
        "short":"Sierra · τ-i18n",
        "title":"语音代理能否在六种语言中完成客服任务？",
        "method":"Sierra 的 voice-v2 评测每题运行一次，使用常规语音复杂度，来电者由低推理档 GPT-5.5 模拟。任务完成率涵盖六种语言和三个领域。交互与生成质量另行评分。",
        "sample":"2026-10-02 冻结的通话 · 每模型计划 900 次，覆盖航空、零售和电信",
        "caveat":"Sierra 另测了高思考档的 Gemini 3.8 Live Extended Thinking，包括一次电信场景复测与基础设施故障恢复后的通话，共 898 次计分、两次错误，成绩为 68.5%。此配置在这里单独说明。Google 发布的 65.1% 对照值未披露思考档位。Sierra 的 Grok Voice Think Fast 2.0 与 Atlas 已收录的 Grok 版本不同。",
        "rows":{"gptlive":{"setup":"GPT Live 1 搭配 gpt-6-astra 后端、中推理档和 Marin 声音。Sierra 对 891 次试次计分、记录九次错误，发布说明将归档汇总值四舍五入为 79.9%。","cohort":"六种语言 voice-v2 评测"}}
      },
      "tau": {
        "tier": "厂商披露",
        "name": "Tau Voice v2 · Gemini 发布结果",
        "title": "语音代理能否完成多步任务？",
        "method": "Google 发布说明列出 Gemini 4 Live 高思考档与前代产品在 Tau Voice v2 的任务结果。",
        "sample": "2026-12-02 · 厂商发布数据",
        "caveat": "4 Live 明确标注高思考档；旧版的同等档位未在发布文字中确认。此处按披露配置阅读。",
        "rows": {
          "gem4": {"setup":"高思考档。","cohort":"高思考"},
          "gem38": {"setup":"上一代参照，发布文字未说明同等思考档。","cohort":"档位未列"}
        }
      }
    },
    "changes": {
      "2026.12.05.11":"补全 DuplexAct-Bench 两张结果表，覆盖全部 12 个系统。新增 126 个行为正确率和 120 个内容、时机读数，为每个系统标明实测语言，保留所有未报告项。",
      "2026.12.05.10":"补录百聆 BayLing-Duplex 和八张评测表，五项能力获得直接实测背书。D2 对照表中 Freeze-Omni 的话尾接话率为 34.5%，FDB 原表为 33.6%。现行规则展示两条读数，暂缓该项表现计分，其 Atlas 总分由 32.2 降至 31.2。",
      "2026.12.05.9":"两个重叠语音行为各取一份认可的原协议实测。任务执行含四种行为，新增 Tau Voice v2 端到端任务完成。公布全部 36 个模型版本的新旧得分，并核算这两个行为仅用 FDB 时的排名。",
      "2026.12.05.8":"每项能力只需一项认可的公开实测即可获得完整的实测背书分，同一能力只计一次。能力明细分开展示背书来源与表现测项。",
      "2026.12.05.7":"主榜统一采用 100 分制，表现占 90 分，直接实测覆盖占 10 分。缺项的权重保留，实测为零也获得覆盖分。FDB 只测单步题时，按其在原始任务中的占比计分。",
      "2026.12.05.6":"Atlas 按 18 个行为计算六项能力得分，交互延迟单列。每项分数显示行为覆盖、来源权重和缺失行为对得分的影响。补入话尾接话与重叠语音的公开结果，按共同实测行为对照两个 Qwen Audio 版本。",
      "2026.12.05.5":"默认 Atlas 排名综合实测与推算，逐项列出依据和权重。可切换到同一套评分规则下的仅实测排名。补录 Lychee-FD 的打断和附和两项公开实测，并标明停顿评测中的两条复引。",
      "2026.12.05.4":"用两套数据集都测过的模型估计缺失结果。每项可查来源实测、共同模型在两边的成绩、公式及可提供的回测误差。跨数据集预测单列，不计入实测排名。",
      "2026.12.05.3":"新增 15 项工具能力推算结果，含 Joi 全套首次通过率、FDB 多步题通过率及按 Joi 题型占比重加权的 FDB 结果。补录 NVIDIA 与 OpenAI 的公开实测，标出已知后端差异和不同报告的复测值。",
      "2026.12.05.2": "按能力评测的实际部署配对延迟。跨硬件换算时核对该项能力实测的推理配置和负载。补录双 H200 上两种部署的 Daily-Omni 正确率与三种服务延迟。",
      "2026.12.05.1": "补充实验条件，逐指标判断两项结果能否直接比较。停声、回复和工具调用分别保留原始计时口径。新增基于公开成对实测实时因子的 MiniCPM-o 4.5 硬件换算。",
      "2026.12.04.2": "补录 InteractionBench 话轮、打断与附和细项，Joi-Bench 单工具与多工具结果，以及 FDB 轮替和延迟指标。Atlas 的六个计分指标各自限定一种行为，其他实测分别保留定义、单位和原表。",
      "2026.12.04.1": "对照公开来源复核 15 组实验的 306 个数值。修订工具选择 F1 的单位说明、InteractionBench 的耳语与对话事实评分、MultiTalkBench 的输入优先级指标，并区分 MultiPartyTurnBench 完整语料与代理实验的人数范围。",
      "2026.12.04": "首版核对 FDB v1.5、FDB v3、DuplexAct-Bench、Joi-Bench-Task、InteractionBench 和 MultiPartyTurnBench。另收录真人中英多人对话、流式与离线视觉以及厂商披露。"
    }
  };

  const data = globalThis.DUPLEX_ATLAS;
  for (const section of ["sources", "models", "metrics"]) {
    for (const [id, item] of Object.entries(data[section])) {
      Object.assign(item, text[section][id]);
    }
  }
  for (const run of data.runs) {
    const {rows, ...fields} = text.runs[run.id] || {};
    Object.assign(run, fields);
    for (const row of run.rows) Object.assign(row, rows?.[row.model]);
  }
  for (const change of data.changes) change.text = text.changes[change.id] ?? change.text;
})();
