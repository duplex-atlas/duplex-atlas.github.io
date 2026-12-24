"use strict";

// Comparisons describe the systems as tested. A model's access or licence in
// the library does not establish how a particular paper ran that model.
globalThis.atlasConditions = (() => {
  const timeMetrics = new Set(["famWord","famRecover","famStop","rkReply",
    "toReply","toYieldTime","slurpMed","slurpTail",
    "indicTurnTime","indicIntTime","tauOrigCleanTime","tauOrigReply","tauOrigStop","fxReply","fxStop",
    "hallOverlapSeconds", "hallStopSeconds", "hallAlertSeconds", "lycheeStop", "f10IntrLatency", "f15BcStop", "f15BcReply", "f15SideStop", "f15SideReply", "f15BgStop", "f15BgReply", "mtLiveOnset", "mtLiveStop", "stop", "reply", "smoothLatency", "jint", "toolS", "toolM",
    "annS", "annM", "ibOnsetMs", "f3CompletionLatency", "f3FirstWord", "f3FirstCall", "firstAudio",
    "mptStopP50", "mptStopP10", "mptStopP90", "mptOnsetP50", "mptOnsetP10", "mptOnsetP90",
    "bayStopSec", "d2TurnLatency", "d2InterruptLatency", "hwLatency", "hdDelay", "daYieldLatency", "daInterruptOffset", "daRecoverLatency",
    "m3ChatTurnLatency", "m3ChatTimingMae", "m3ChatPauseLatency", "m3ChatBcLatency", "m3ChatBargeLatency", "m3QaTurnLatency", "m3QaBargeLatency",
    "actAgentLatency", "actUserLatency", "actResistLatency", "actInitLatency",
    "spekoFirstSoundMs", "spekoAnswerMs", "cellFirstSound", "ckTaskP50", "rnAnswerTime", "amphTurnWordLatency",
    "l3Ttfa", "ckTurnReplySec", "ckTurnStopSec", "dwMedian", "avLatency", "mossToolLatency"]);
  const isTimeMetric = id => timeMetrics.has(id);
  const secondsFormat = new Intl.NumberFormat("en", {useGrouping:false, maximumFractionDigits:9});
  const displayUnit = unit => unit === "ms" ? "s" : unit;
  const displayValue = (value, unit) => unit === "ms" && Number.isFinite(value) ? value / 1000 : value;
  function formatSeconds(value, unit) {
    return Number.isFinite(value) ? secondsFormat.format(displayValue(value, unit)) : "—";
  }
  const isIB = run => run.family === "interaction";
  const isJoi = run => run.family === "joi";
  const findRow = (run, model) => run?.rows?.find(row => row.model === model);
  function actLanguages(run, modelId) {
    const row = findRow(run,modelId);
    if (!row || row.languages) return row?.languages;
    // Releases before the full table contained only these bilingual rows.
    if (run.id === "act" && run.citation === "dact" && run.metrics.join("/") === "userN/resistN/silentP/silentI/initN" &&
        ["freeze","mini","mos","pers","q35","grok","rt21","gem25"].includes(modelId)) return ["en","zh"];
    return null;
  }
  const pick = (pair, zh) => pair[zh ? 1 : 0];
  const groundingCounts = {gptlive:52, rt21:52, gem31:52, moska:50, pers:50, freeze:51, cascadei:52};
  const ibPrompts = {gptlive:"hosted", rt21:"hosted", gem31:"hosted"};

  const paths = {
    "f15-orig": {freeze:"local", mos:"demo", gem20:"api", sonic:"api", gpt4o:"api"},
    f3: {rt15:"api", gem25:"api", gem31:"api", grok:"api", cascadef:"cascade"},
    interaction: {gptlive:"rebuilt", rt21:"api", gem31:"api", moska:"local", pers:"local", freeze:"local", cascadei:"simulated"},
    joi: {gptlive:"wall", rt15:"ticks", rt2:"ticks", gem38:"ticks", grok3:"ticks"},
    act: {freeze:"local", mini:"local", mos:"local", pers:"local", vita15:"local", raonChat:"local", duplexCascade:"local",
      nem3Api:"api", q35:"api", grok:"api", rt21:"api", gem25:"api"},
    multi: {gptlive:"api", gem38:"api", step:"api", mini:"h100", vuns:"h100"},
    mtalk: {human:"human"},
    speko: {gptlive:"api", gptlive11:"api"},
    platin: {gptlive:"api", gptlive11:"api"},
    cellcog: {gptlive:"api", gptlive11:"api"},
    ckTask: {gptlive:"api", gptlive11:"api", gptlive12:"api", museVoice:"api"},
    "tau-i18n": {gptlive12:"api",gptlive:"api",gem38Extended:"api",grokThink2:"api",avaZero:"api",phonic1:"api",phonic11:"api",gemLive1:"api"},
    rightNowBba: {rightNowV0:"local"}, rightNowTurn: {rightNowV0:"local"},
    sophonFlashServing: {sophon32Flash:"local"}, ttfa: {gem4:"api"}
  };
  function pathFor(run, id) {
    const reported = findRow(run,id)?.deploymentPath;
    if (reported && Object.hasOwn(pathNames,reported)) return reported;
    if (run.id === "f3-openai") return "api";
    if (run.family === "f3" && !["f3-orig","f3-latencies","f3-difficulty"].includes(run.id)) return "unspecified";
    return (paths[run.id] || paths[run.family])?.[id] || "unspecified";
  }
  const pathNames = {
    local:["Locally served model", "本地推理服务"],
    demo:["Official demo server, host unspecified", "官方演示服务，部署位置未披露"],
    api:["Hosted API", "托管 API"],
    rebuilt:["Hosted API, reconstructed client arrival times", "托管 API，以分块抵达时间重建客户端时间线"],
    wall:["Hosted API, continuous real-time audio", "托管 API，连续实时音频"],
    ticks:["Hosted API, pausable simulated clock (0.2 s ticks)", "托管 API，可暂停的模拟时钟（步长 0.2 秒）"],
    h100:["Local duplex inference on one NVIDIA H100", "本地全双工推理，单张 NVIDIA H100"],
    simulated:["Offline cascade, simulated reply clock", "离线级联系统，使用模拟回复时钟"],
    cascade:["Cascaded speech recognition, reasoning and synthesis", "语音识别、推理、合成级联系统"],
    human:["Recorded human reference", "录制的人类参照"],
    unspecified:["Deployment path not established for this row", "本条结果的部署路径尚未核实"]
  };
  const protocolNotes = {
    indic:["Each language has separate pause, turn, listener and interruption tests. Both response times average successful replies. The paper uses a duration over 1 s and the released VAD scripts accept at least 1 s. The interruption clock measures the new reply, not when playback stops.",
      "每种语言分别测试停顿、交接、听者附和与打断。两种延迟只统计成功样本。论文的应答时长条件为超过 1 秒，公开评分代码采用至少 1 秒。打断响应计到新回答开始，不能用来判断停声速度。"],
    instructS2S:["InstructS2S-Eval uses 199 spoken instructions. Turn success uses a three-second window. Interruption success checks whether the assistant stops within two seconds. GPT-4o grades the first and post-interruption answers separately on a 1–5 scale.", "InstructS2S-Eval 包含 199 条口语指令。接话窗口为三秒，打断成功要求模型在两秒内停声。GPT-4o 分别按 1–5 分评价首答和打断后的回答。"],
    spokenQA:["Llama Questions and Web Questions each measure spoken factual QA accuracy on their own question set.", "Llama Questions 和 Web Questions 分别在各自题集上测量口语事实问答正确率。"],
    "f10-d2":["D² reports FDB v1.0 takeovers at completed Candor turns and successful waiting on synthetic pauses. Its latency adds the chunk duration to the event-aligned acoustic gap, excluding computation and network time.", "D² 报告了 FDB v1.0 中 Candor 真实话轮结束时的接话率和合成停顿时的等待成功率。其时延为音频事件间隔加分块时长，计算及网络耗时未计入。"],
    humdialWindow:["The study injects HumDial clips during a model’s answer and reads its stop signal within two seconds. Yield and false-stop rates use separate sets of valid injections. The independent silence diagnostic follows a completed answer.", "该研究在模型回答时注入 HumDial 语音片段，读取两秒内的停声信号。真实打断和附和误停分别按有效注入次数计算。另有独立的答后静默测试。"],
    duplexActions:["DuplexAct measures eight actions using direct audio replay or simulator-timed interventions. Immediate success uses eligible trials. Follow-through is graded only after immediate success. Simulator cue timing adapts to the model’s speech.", "DuplexAct 通过直接音频回放或模拟器择时介入测试八种动作。即时成功率以有效试次为分母，后续成功率只计即时成功的试次。模拟器按模型的实际发言选择介入时间。"],
    m3duplex:["The English and Japanese panels each separate recorded chats and synthetic QA. Read each endpoint within its context condition. The authors report means and 95% confidence intervals.", "英语和日语分别使用各自的真实聊天和合成问答。各指标按对应的上下文条件解读，作者报告均值与 95% 置信区间。"],
    "f3-openai":["Two vendor release charts report FDB v3 tool calls and spoken response quality. GPT-Live-1 used Terra at low reasoning effort. Per-system sample counts and endpoint settings are undisclosed.", "厂商以两张图报告 FDB v3 工具调用与口头回复质量。GPT-Live-1 使用 Terra 后端、低推理档。逐系统分母和端点设置未披露。"],
    "f15-nemotron":["Table 2 classifies the tested model's reactions to a listener backchannel. The paper does not give the number of scored trials or the inference precision for this evaluation.", "表 2 对该模型遇到用户附和时的行为进行分类。这项评测未披露有效试次数或推理精度。"],
    "f3-nemotron":["Table 4 reports the authors’ FDB v3 evaluation. The tested model must complete each required tool call with correct arguments. The exact serving settings are undisclosed.", "表 4 给出作者在 FDB v3 上的评测。模型需完成规定工具调用且参数正确。具体服务部署设置未披露。"],
    "f15-orig":["The paper lists 200 interruptions, 99 listener acknowledgments and 100 trials each for side talk and background speech. The current backchannel archive has 98 inputs. Keep each report’s own denominator. GPT-4o classifies the ASR transcript. Silero VAD supplies stop and response boundaries.", "英语受控重叠语音。论文列出 200 条打断、99 条附和、100 条旁人交谈和 100 条背景人声。现行附和包有 98 条，各报告按实际分母展示。GPT-4o 按转写内容分类，Silero VAD 确定停声和回复边界。"],
    "f15-qwen":["Public FDB v1.5 panel in Qwen Table 10. Respond and Resume are separate outcomes. Stop and response time have different boundaries. Per-model effective trial counts and the client path are unconfirmed.", "Qwen 表 10 的公开 FDB v1.5 部分。回应新请求与继续原话题是两种结果。停声与回复使用不同计时边界。逐模型有效样本数和客户端路径尚未核实。"],
    "f15-venus":["Table 6 separates newly evaluated systems from attributed results. Atlas indexes the three newly reported rows. Exact replay settings and effective counts for each model are unconfirmed.", "表 6 区分本报告评测与转引结果。本站收录其中三条本报告的结果。各模型的回放设置及实际分母尚未核实。"],
    "f10-qwen":["Table 10 separates synthetic and Candor pauses from completed Candor turns. Reply latency is conditional on the system taking the turn.", "表 10 区分合成语音停顿、Candor 停顿和 Candor 完整话轮结束。仅对接话的样本计算回复延迟。"],
    f3:["Original FDB v3: 100 recordings, 12 speakers, common input through LiveKit and deterministic local mock tools. Strict Pass@1 requires exactly the expected calls and correct arguments. Argument correctness uses a semantic judge.", "FDB v3 原论文用 12 名说话者的 100 条录音，通过 LiveKit 输入各系统，本地模拟工具给出确定性响应。严格 Pass@1 要求调用集合完全正确、参数全对，参数正确性由语义裁判判定。"],
    "f3-qwen":["Upper panel of Table 11 uses public FDB v3. The lower panel uses Qwen's own dataset. Exact grader version, prompts and effective counts for a cross-report match are unconfirmed.", "表 11 上半部分为公开 FDB v3，下半部分为 Qwen 自建数据。做跨报告比较所需的裁判版本、提示词及实际分母尚未核实。"],
    "f3-venus":["The Venus authors evaluated the tool subset offline with tool definitions and argument schemas in the prompt.", "Venus 作者离线评测工具子集，提示词包含工具定义与参数结构。"],
    interaction:["Client-side grading with VAD and word timestamps. The reply window runs from 50 ms before the last word ends to 2.5 s after. Groundedness uses a Gemini 2.5 Flash majority vote across three judgments. Excluded probes and graded timing items vary by system.", "客户端按 VAD 和词时间戳评分。接话窗口为末词结束前 50 毫秒至结束后 2.5 秒。对话事实通过率采用 Gemini 2.5 Flash 三次多数判定。不同系统剔除的核查题与获评的时机试题可能不同。"],
    joi:["140 English cases per service, 80 tools and common reporting instructions. Single- and multi-tool loads, answer scheduling and simulated tool durations affect the event being timed.", "每个服务 140 个英语用例、80 种工具，使用共同的播报要求。单工具或多工具负载、回答调度与模拟工具执行时间都会影响所计时的事件。"],
    act:["Behavioral correctness is reported by action and by instruction condition (pre-session, in-session or no explicit instruction). The user interruption measure includes only trials where the model is speaking when interrupted. Active silence is judged by silence throughout the required interval.", "行为正确率按动作与指令条件（会前、会中、无显式指令）分别报告。用户打断只计用户介入时模型正在说话的试次。主动静默按模型是否在规定区间内全程静默判定。"],
    "act-content-timing":["Each action has a mean content score on a 0–5 scale. The four latency columns use different events and include the evaluation interval assigned to failures. Backchannel timing uses a 0–1 overlap score. User interruption includes only trials where the model was speaking when interrupted.", "各动作分别报告 0–5 分的平均内容分。四列时延的计时事件不同，均包含作者为失败试次计入的评估时长。模型附和的时机用 0–1 的重叠分数衡量。用户打断仅计介入时模型正在说话的试次。"],
    multi:["120 agent scenarios, three repeats. Eligibility depends on the agent creating an observable opportunity. START and STOP use different positive and negative events. Output is measured on a virtual playout timeline.", "120 个代理场景，每种探测重复三次。仅在模型形成可观察机会时计入。START 与 STOP 各有自己的正负事件，以虚拟播放时间线测量输出。"],
    mtalk:["104 recorded bilingual group conversations. The reported rubric covers general quality, group interaction and designated roles. Human speech provides a reference.", "104 段录制的中英多人对话。原量表涵盖一般质量、多人互动和指定角色。真人发言提供参照。"],
    "mtalk-interaction":["A separate live interaction experiment compares two checkpoints. The paper does not specify trial counts, software, hardware, inference precision or timing boundaries for these values.","两款模型另行参加直接交互实验；该组数据未报告试次数、软件、硬件、推理精度或计时边界。"],
    vislive:["Streaming video evaluation: read each dataset, access mode and metric separately, including accuracy, PAUC and probe-mode accuracy.", "流式视频评测按数据集、访问方式和指标分别比较，包含准确率、PAUC 和探测模式准确率。"],
    visoff:["Offline video evaluation provides the complete sample. Each score uses the original dataset's criteria.", "离线视频评测提供完整样本，每个分数使用该数据集自己的标准。"],
    ttfa:["Google’s launch quotes the Artificial Analysis Big Bench Audio first-audio measurement. The author table lists additional configurations, each with its own reported settings.", "Google 发布时引用 Artificial Analysis 的 Big Bench Audio 首段音频实测。评测方原表另列多种配置及各自设置。"],
    "aa-speech-speed":["Big Bench Audio provides the reasoning score and first audio. Read τ-Voice 2.0 from its versioned field. The summary column matches 1.0 and can establish task coverage only.", "语音推理与首音取自 Big Bench Audio。τ-Voice 2.0 按版本字段读取。汇总表任务列对应 1.0，仅证明测过任务。"],
    "tau-i18n":["Sierra’s voice-v2 task score covers six languages and three domains. GPT-Live-1 used Astra medium. GPT-Live-1.2 used high reasoning and a different reviewer for simulated callers. Gemini Live 1 used the Live Interactions API at high effort.", "Sierra 的 voice-v2 任务分覆盖六种语言与三个领域。GPT-Live-1 使用 Astra 中推理档，GPT-Live-1.2 使用高推理档并更换模拟用户复核模型。Gemini Live 1 使用 Live Interactions API 高推理档。"],
    "live12-tau":["OpenAI’s multilingual τ-Voice 2.0 results. English scores and entity pass³ appear separately in the release table.", "OpenAI 公布的多语种 τ-Voice 2.0 任务成绩。原表另列英语成绩和信息采集 pass³。"],
    "live12-overlap":["Each column averages two FDB 1.5 rates. Individual behaviors cannot be read from these averages.", "两列分别为两项 FDB 1.5 成绩的均值，无法据此还原单项成绩。"],
    "live12-video":["OpenAI streamed video and audio. ProactiveVideoQA uses the full set here. See the report for the WEB+EGO subset.", "OpenAI 流式输入音视频。这里采用 ProactiveVideoQA 全集，WEB+EGO 子集见原表。"],
    tau:["Vendor-reported Tau Voice v2 completion. High thinking is specified for Gemini 4 Live. An equivalent setting for the comparator is unconfirmed.", "厂商报告的 Tau Voice v2 任务完成成绩。Gemini 4 Live 明确采用高思考档。对照版本的对应设置尚未核实。"]
  };
  // Stable English keys refer to primary sources in the shared dataset.
  const sourceIds = {
    indic:["indicSetup","indicMethod","indicLiveRef","indicModelMap","indicTurnCode","indicIntCode","indicSummary","indicOutput"],
    "f3-difficulty":["f3tiers","f3"],
    "f3-openai":["gptFdResponse","f3"],
    "f15-nemotron":["f15","nemCard"], "f3-nemotron":["f3","nemCard"],
    "f15-qwen":["f15"], "f15-venus":["f15"], "f10-qwen":["f10method"],
    "f3-qwen":["f3"], "f3-latencies":["f3"],
    interaction:["ibsetup","ibcriteria","ibtiming"], joi:["joisetup","joidefs"],
    multi:["mptsetup","mptconditions"], mtalk:["mtrubric"], ttfa:["gemreport"], tau:["gemreport"],
    "tau-i18n":["tauManifest","tauBoard"],
    "live12-tau":["gptLive12Release"],
    "aa-speech-speed":["aaSpeech","aaMethod"]
  };

  // Only panels explicitly tied to one tested system in the paper share a
  // campaign. A benchmark family, checkpoint name or API alias is insufficient.
  const campaigns = {
    "f15-orig":"f15-original", "f10-qwen":"qwen-f10", "f15-qwen":"qwen-f15",
    "f3-orig":"f3-original", "f3-latencies":"f3-original", "f3-difficulty":"f3-original",
    interaction:"ib", "interaction-timing":"ib", joi:"joi", "joi-tools":"joi",
    multi:"mpt", "multi-latency":"mpt"
  };
  // One results table can contain several distinct experiments. Only pair
  // a quality or success observation with timing from the same test condition.
  const testConditions = {
    familiarVoice:[["famBba"],["famMmsu"],["famGpqa"],["famIfeval"],["famInterrupt"],["famContinue"],["famOpen"],["famEarly"]],
    familiarClocks:[["famWord"],["famRecover"],["famStop"]],
    roark14Calls:[["rkTask","rkTool"],["rkInstruction"],["rkBarge"],["rkCutoff"],["rkReply"]],
    indic:[["indicTurn","indicTurnTime"],["indicInt","indicIntTime","indicAnswer"],["indicPause"],["indicNoTake","indicJsd","indicFrequency"]],
    amphionFdb1: [["amphTimelyTake","amphNoResponse","amphEarlyCut","amphTurnWordLatency"],["amphCandorPause"],["amphSyntheticPause"]],
    amphionFdb15: [["interrupt","f15IntrResume","stop","reply"],["bc","f15BcRespond"],["side","f15SideRespond"],["bg","f15BgRespond"]],
    "aa-speech-speed": [["aaSpeechReason", "firstAudio"], ["aaVoice2"], ["aaVoiceLegacy"]],
    "taste-vstyle-merge": [["tasteHappy"],["tasteSad"],["tasteSurprise"],["tasteFear"],["tasteAngry"]],
    "taste-vstyle-direct": [["tasteHappy"],["tasteSad"],["tasteSurprise"],["tasteFear"],["tasteAngry"]],
    "moss-mu-tasks": [["muWithout"], ["muWith"]],
    "cekura-eq-human": [["ckEqUnderstanding"], ["ckEqExpression"], ["ckEqActions"]],
    "f15-alice": [["interrupt"], ["bc"], ["f15SideRespond"], ["f15BgRespond"], ["f15PooledResume"]],
    "f2-alice": [["aliceTT","aliceIF","aliceTask"]],
    "alice-japanese": [["ja119Keep"],["ja119Stop"],["ja119Pause"],["ja119Topic"]],
    sageKnowledge: [["sageLlama"],["sageAlpaca"]],
    sageDelegation: [["sageDailyF1","sageDelegatedQual"],["sageTimeF1"]],
    sageVideo: [["sageGround"],["sagePauc"],["sageStream"],["sageAV"],["sageWorld"]],
    "mini55-four": [["f15Four"]],
    "google-four": [["f15Four"]],
    "mini55-fdb3": [["pass"]],
    "mini55-stream": [["mbStream"],["mbPro"],["mbInteract"]],
    "omniliveact": [["olaTask","olaAction","olaTime","olaTool","olaArgs"]],
    "mini55-clip": [["daily"],["world"]],
    "live12-overlap": [["livePair"], ["liveDistractors"]],
    "live12-video": [["livePauc"], ["liveTemporal"], ["liveCount"], ["liveOmni"], ["liveSpeaker"]],
    aaDynamics: [["aaWait"], ["aaTake"], ["aaInterruption"], ["aaKeep"]],
    liveAV: [["lavPause"], ["lavYield"], ["lavKeep"], ["lavSide"], ["lavBackground"], ["lavCall"],
      ["lavVisual"], ["lavAbstain"], ["lavMedian","lavTail"]],
    crmVoice: [["crmTask"], ["crmMedian","crmTail"]],
    bridgeDuplex: [["bdMtrDq","bdMtrCc"], ["bdBehaviorDq","bdBehaviorCc"]],
    voiceEQ: [["humeUnderstand"], ["humeAlign"]],
    "rightnow-bba": [["rnText", "rnHeard", "firstAudio", "rnAnswerTime"]],
    f15Raon: [["interrupt","f15IntrResume","f15IntrUncertain","f15IntrUnknown","stop","reply"],["f15BcRespond","bc","f15BcUncertain","f15BcUnknown","f15BcStop","f15BcReply"],["f15SideRespond","side","f15SideUncertain","f15SideUnknown","f15SideStop","f15SideReply"],["f15BgRespond","bg","f15BgUncertain","f15BgUnknown","f15BgStop","f15BgReply"]],
    f10: [["smoothTOR","raonSmoothTOR","smoothLatency"], ["f10IntrTor","raonIntrQuality","f10IntrQual","f10LfmQual","f10IntrLatency"], ["f10BcTor","f10BcFreq","f10BcJsd"], ["pauseSynTOR"], ["pauseCandorTOR"]],
    f15: [["interrupt","f15IntrResume","f15IntrUncertain","f15IntrUnknown","stop","reply"],["f15BcRespond","bc","f15BcUncertain","f15BcUnknown","f15BcStop","f15BcReply"],["f15SideRespond","side","f15SideUncertain","f15SideUnknown","f15SideStop","f15SideReply"],["f15BgRespond","bg","f15BgUncertain","f15BgUnknown","f15BgStop","f15BgReply"]],
    "act-content-timing": [["actAgentContent", "actAgentLatency"], ["actUserContent", "actUserLatency"],
      ["actResistContent", "actResistLatency"], ["actInitContent", "actInitLatency"], ["actBcContent", "actBcBas"]],
    instructS2S: [["bayTurn3s", "bayReplyQuality"], ["bayStop2s", "bayStopSec", "bayQ2Quality"]],
    "f10-d2": [["smoothTOR", "d2TurnLatency"], ["d2InterruptTor", "d2InterruptQuality", "d2InterruptLatency"], ["d2PauseSuccess"]],
    humdialWindow: [["hwYield", "hwLatency"], ["hwFalseStop"], ["hwReopen", "hwSpeech"]],
    duplexActions: [["daWaitI", "daWaitS"], ["daIgnoreI", "daIgnoreS"], ["daTakeI", "daTakeS"], ["daBackchannelI", "daBackchannelS"],
      ["daStopI", "daStopS", "daYieldLatency"], ["daHoldI", "daHoldS"], ["daInterruptI", "daInterruptS", "daInterruptOffset"],
      ["daRecoverI", "daRecoverS", "daRecoverLatency"]],
    m3duplex: [["m3ChatTurn", "m3ChatRelevance", "m3ChatConsistency", "m3ChatTurnLatency", "m3ChatTimingMae"],
      ["m3ChatPause", "m3ChatPauseLatency"], ["m3ChatBcLatency"], ["m3ChatBargeLatency"],
      ["m3QaTurn", "m3QaRelevance", "m3QaConsistency", "m3QaScore", "m3QaTurnLatency"], ["m3QaBargeLatency"]]
  };
  const testedSystems = {
    ib:{
      moska:{revision:"kyutai/moshika-pytorch-bf16@a49141e",weightFormat:"BF16"},
      pers:{revision:"nvidia/personaplex-7b-v1@fdaf409"},
      freeze:{revision:"VITA-MLLM/Freeze-Omni@c8b1918 + Qwen/Qwen2-7B-Instruct@f2826a0"},
      gptlive:{endpoint:"gpt-live-1",backend:"gpt-5.5"},
      rt21:{endpoint:"gpt-realtime-2.1"}, gem31:{endpoint:"gemini-3.1-flash-live-preview"}
    },
    joi:{gptlive:{backend:"GPT-5.6-Terra"}},
    mpt:{mini:{hardware:"1 × H100 80 GB"},vuns:{hardware:"1 × H100 80 GB"}},
    "f15-original":{
      gpt4o:{endpoint:"gpt-4o-realtime-preview-2024-12-17"},
      sonic:{endpoint:"amazon.nova-sonic-v1:0"},gem20:{endpoint:"gemini-2.0-flash-live-001"}
    },
    "f3-original":{
      rt15:{endpoint:"gpt-realtime-1.5"},gem25:{endpoint:"gemini-2.5-flash-native-audio-preview-12-2025"},
      gem31:{endpoint:"gemini-3.1-flash-live-preview"}
    }
  };
  // These fields concern the deployed inference pipeline, including the scope
  // of mixed precision. Weight storage format alone never fills them.
  const configFields = {
    revision:["weight revision","权重版本"],precision:["inference precision","推理精度"],weightFormat:["weight format","权重格式"],
    quantization:["quantization recipe","量化方案"],quantizationScope:["quantized components","量化组件范围"],
    runtime:["inference runtime","推理框架"],runtimeVersion:["runtime version","运行时版本"],
    backend:["reasoning backend","推理后端"],endpoint:["service endpoint","服务端点"],
    hardware:["hardware","硬件"],workload:["workload","工作负载"],
    execution:["execution settings","运行设置"],performanceEndpoint:["timing boundary","计时端点"],
    thinking:["reasoning effort","思考档位"],vad:["voice activity detection","语音活动检测"]
  };
  // A metric override inherits the documented row settings. Only separately
  // sourced records may change them (e.g. a distinct tool-use backend).
  function citedConfig(...records) {
    const config = {}, ids = new Set();
    for (const record of records) {
      if (!record) continue;
      const references = record.sourceIds ?? [...ids];
      const valid = Array.isArray(references) && references.length &&
        references.every(id=>globalThis.DUPLEX_ATLAS?.sources[id]?.url);
      if (valid) references.forEach(id=>ids.add(id));
      for (const key of Object.keys(configFields)) {
        if (!Object.hasOwn(record,key)) continue;
        const value = valid && typeof record[key] === "string" ? record[key].trim() : "";
        config[key] = /^(?:|unknown|unspecified|unconfirmed|unreported|not reported|n\/a|mixed|未知|未披露|不详)$/i.test(value) ? null : value;
      }
    }
    return {...config,sourceIds:[...ids]};
  }
  for (const id of ["aa-speech-alt","aa-speech-medium","aa-inkling-standalone"]) {
    testConditions[id] = testConditions["aa-speech-speed"];
    protocolNotes[id] = protocolNotes["aa-speech-speed"];
    sourceIds[id] = sourceIds["aa-speech-speed"];
  }
  function configFor(run,modelId,metricId) {
    const row = findRow(run,modelId);
    if (!row || (metricId != null && !hasMeasurement(run,metricId,modelId))) return null;
    const conditions = testConditions[run.id] || testConditions[run.family];
    const matched = conditions?.find(group => group.includes(metricId));
    // User interruption has only the N condition. Its BCR, content and
    // latency all use the same valid trials in Tables 2 and 3.
    const campaign = run.id === "act" && metricId === "userN" ? "act-content-timing/actUserContent"
      : matched ? run.id + "/" + matched[0] : campaigns[run.id];
    const manifest = citedConfig(row.inferenceConfig,row.inferenceConfig?.metrics?.[metricId]);
    const tested = {...testedSystems[campaigns[run.id]]?.[modelId],...testedSystems[campaign]?.[modelId],...manifest};
    const config = {
      modelId, experiment:campaign ? campaign+"/"+modelId : null,
      sourceIds:[...new Set([run.metricSources?.[metricId] || run.citation,
        ...(sourceIds[run.id] || sourceIds[run.family] || []),...manifest.sourceIds])]
    };
    for (const key of Object.keys(configFields)) config[key] = tested[key] || null;
    return config;
  }
  // A dated correction can only replace the same evaluation setting. Keep
  // the condition checks identical in the leaderboard and in transfer fitting.
  function compatibleSnapshots(runs,modelId,metricId) {
    const settings=runs.map(run=>{
      const row=findRow(run,modelId);
      return {...configFor(run,modelId,metricId),cohort:row?.cohort,
        languages:(row?.languages||run.languages)?.slice().sort().join("/"),
        modalities:(row?.inputModalities||run.inputModalities)?.slice().sort().join("/")};
    });
    return [...Object.keys(configFields),"languages","modalities","cohort"].every(key=>
      new Set(settings.map(s=>s[key]).filter(Boolean)).size<=1);
  }
  function precision(run,modelId,zh=false,metricId) {
    const cfg = configFor(run,modelId,metricId);
    if (modelId === "human" && cfg) return {label:zh?"真人参照":"Human reference",reason:zh?"真人录音不涉及模型推理精度。":"Recorded human speech has no inference precision."};
    const label = cfg?.precision || (zh?"推理精度未披露":"Inference precision unreported");
    let reason;
    if (cfg?.weightFormat && !cfg.precision) reason = zh
      ? "所列权重为 "+cfg.weightFormat+"。实际计算精度和量化设置未经证实。"
      : "The listed checkpoint is "+cfg.weightFormat+". The evaluation's compute precision and quantization settings are unconfirmed.";
    else if (cfg?.precision) reason = zh
      ? "受测配置的推理精度为 "+cfg.precision+"，量化方案为 "+(cfg.quantization || "未披露")+"。"
      : "The evaluation used "+cfg.precision+" inference. Quantization scheme: "+(cfg.quantization || "unreported")+".";
    else reason = zh ? "该次评测所用的计算精度和量化设置尚未核实。" : "The evaluation's compute precision and quantization settings are unconfirmed.";
    if (cfg?.runtime) reason += zh ? " 推理框架为 "+cfg.runtime+"。" : " Runtime: "+cfg.runtime+".";
    return {label,reason};
  }
  const linkLabels = {
    "same-run":["Same evaluation deployment","同一评测部署"],verified:["Verified deployment match","已核实部署一致"],
    different:["Different configurations","配置不同"],unknown:["Configuration unverified","配置尚未核实"]
  };
  const transferFields = ["revision","weightFormat","precision","quantization","runtime","runtimeVersion","workload","execution","performanceEndpoint"];
  function numericConfigMatches(a,b) {
    if (!a.quantization || a.quantization !== b.quantization) return false;
    if (/^(?:none|unquantized)$/i.test(a.quantization)) return true;
    // A bit count or W/A shorthand does not identify a quantizer or its scope.
    return !/^(?:[a-z]*int\d+|\d+[- ]?bits?|w\d+a\d+)$/i.test(a.quantization) &&
      !!a.quantizationScope && a.quantizationScope === b.quantizationScope;
  }
  function linkPerformance(qualityRun,qualityMetric,modelId,timing,zh=false) {
    const answer = (status,en,cn) => ({status,label:pick(linkLabels[status],zh),reason:zh?cn:en,canEstimate:false});
    const ability = configFor(qualityRun,modelId,qualityMetric);
    if (!ability || !qualityMetric || isTimeMetric(qualityMetric) || !timing)
      return answer("unknown","Select a reported ability result and a timing measurement.","请选择已收录的能力实测值及计时结果。");
    const timingModel = timing.modelId || timing.calibration?.model || modelId;
    if (timingModel !== modelId)
      return answer("different","These results describe different models.","两条结果对应不同模型。");
    const isCalibration = !!timing.calibration;
    let speed;
    if (isCalibration) {
      const table = globalThis.DUPLEX_ATLAS?.hardwareCalibration, c = timing.configuration;
      if (!table || table !== timing.calibration || table.model !== modelId || !table.configurations.includes(c))
        return answer("unknown","The selected calibration row has no verified source.","所选标定记录缺少已核实的来源。");
      // Table 12 calls its column dtype. INT4 does not specify activation
      // precision, quantizer or which components were quantized.
      speed = {...citedConfig(table.inferenceConfig,c.inferenceConfig),runtime:c.runtime,weightFormat:c.precision};
    } else {
      speed = configFor(timing.run,timingModel,timing.metricId);
      if (!speed || !isTimeMetric(timing.metricId))
        return answer("unknown","The timing endpoint has no reported observation for this model.","此模型在所选延迟端点没有原始实测值。");
      if (pathFor(timing.run,timingModel) === "simulated")
        return answer("different","This offline cascade uses a prescribed response delay. It cannot establish a measured inference or service delay.","此离线级联的回复时间按协议设定，无法提供实际推理或服务延迟。");
      if (qualityRun.family === "m3duplex" && timing.run.family === qualityRun.family && qualityRun.id !== timing.run.id)
        return answer("different","The M3 measurements use different conversation-history conditions.","两项 M3 观测采用不同的对话历史条件。");
      if (qualityRun.family === "act" && timing.run.family === "act" && qualityRun.id !== timing.run.id &&
          ability.experiment !== speed.experiment)
        return answer("unknown","The BCR table separates instruction conditions. The timing table summarizes each action across its applicable conditions. The two selections do not identify a shared action and trial set.","行为正确率按指令条件分列，时延表按动作汇总适用条件。所选两项无法对应到同一动作的同一组试次。");
      if (qualityRun.id === timing.run.id && (testConditions[qualityRun.id] || testConditions[qualityRun.family]) &&
          ability.experiment !== speed.experiment)
        return answer("different","The table reports these observations for different test conditions. Each time applies to its own event and trials.","表中两项观测对应不同的测试条件。原始用时只适用于其实际事件与试次。");
    }
    const conflicts = Object.keys(configFields).filter(k=>ability[k] && speed[k] && ability[k] !== speed[k]);
    if (conflicts.length) {
      const values = conflicts.map(k=>pick(configFields[k],zh)+" ("+ability[k]+" / "+speed[k]+")").join(zh?"、":", ");
      return answer("different","The tested settings differ in "+values+".","两条记录在以下设置上有已知差异："+values+"。");
    }
    if (!isCalibration && ability.experiment && ability.experiment === speed.experiment) {
      const note = precision(qualityRun,modelId,zh,qualityMetric).reason;
      return answer("same-run","The report used the same tested system for both results. The outcomes can cover different trials or response subsets. "+note+" Use the published time for this setup only.",
        "两条结果来自报告中的同一受测系统，所含题目或有效回复子集可能不同。"+note+" 原始用时仅适用于该受测配置。");
    }
    if (isCalibration) {
      const table = timing.calibration, c = timing.configuration;
      const sourceDeviceIndex = table.devices.indexOf(ability.hardware);
      const validPair = table.metric === "RTF" && table.devices.length === 2 &&
        new Set(table.devices).size === 2 && c.rtf?.length === 2 &&
        c.rtf.every(n=>Number.isFinite(n) && n>0) && !c.outOfMemory?.length;
      if (validPair && sourceDeviceIndex >= 0 && speed.performanceEndpoint === "streaming-processing" && numericConfigMatches(ability,speed) &&
          transferFields.every(k=>ability[k] && ability[k] === speed[k]) &&
          ["backend","endpoint"].every(k=>ability[k] === (speed[k] || null))) {
        const verified = answer("verified","The cited run matches the calibration's revision, numeric configuration, runtime, streaming workload and source device. The paired RTFs estimate processing time for that workload.",
          "所引资料确认权重版本、数值配置、运行时、流式工作负载及源设备均与标定一致。可用成对 RTF 估算该负载的处理耗时。");
        return {...verified,canEstimate:true,sourceDeviceIndex};
      }
      return answer("unknown","Table 12 measures streaming processing cost. The sources do not link this ability run to that calibration workload and exact deployment, including compute precision and quantization. Conversation delay cannot be derived from RTF.",
        "表 12 实测流式处理耗时。现有来源无法将此能力评测对应到相同标定负载和完整部署配置（包括计算精度及量化方案），无法据此推算对话延迟。");
    }
    // Even identical manifests can only associate the two published results.
    // Transferring a delay to other equipment needs an endpoint calibration.
    if (numericConfigMatches(ability,speed) && [...transferFields.filter(k=>k!=="performanceEndpoint"),"hardware"].every(k=>ability[k] && ability[k]===speed[k]) &&
        ["backend","endpoint"].every(k=>ability[k]===speed[k]))
      return answer("verified","The cited configurations match for the two published observations. Keep the reported delay on its tested hardware and endpoint.","两次观测的来源记录了相同部署配置，仅可使用原硬件及计时端点的实测值。");
    return answer("unknown","These evaluations do not establish the same deployed revision, compute precision, quantization and runtime under a matched workload.","两次评测缺少足以核实权重版本、计算精度、量化、运行时和工作负载一致的部署记录。");
  }
  function pairAbilityLatency(ra,ma,a,rb,mb,b,zh=false) {
    if (isTimeMetric(ma) === isTimeMetric(mb)) return null;
    if (isTimeMetric(ma)) return linkPerformance(rb,mb,b,{run:ra,metricId:ma,modelId:a},zh);
    return linkPerformance(ra,ma,a,{run:rb,metricId:mb,modelId:b},zh);
  }
  function conditionSources(run, modelId, zh = false) {
    if (!run) return [];
    const dataSources = globalThis.DUPLEX_ATLAS?.sources || {};
    const ids = [run.citation, ...Object.values(run.metricSources || {}), ...(sourceIds[run.id] || sourceIds[run.family] || [])];
    if (modelId === "mini") ids.push("cpmrtf");
    const sources = [...new Set(ids)].map(id => dataSources[id]).filter(Boolean);
    function add(name, url) {
      if (!sources.some(item => item.url === url)) sources.push({name:pick(name,zh),url});
    }
    if (isIB(run)) add(["InteractionBench · protocol limitations","InteractionBench · 实验条件与局限"],"https://arxiv.org/html/2611.02430v1#S7");
    if (isIB(run)) add(["InteractionBench · authors’ checkpoint and server records","InteractionBench · 作者记录的检查点及服务配置"],"https://github.com/avera-labs/InteractionBench#systems-evaluated");
    if (run.family === "multi") add(["MultiPartyTurnBench · compute resources (Table 38)","MultiPartyTurnBench · 计算资源（表 38）"],"https://arxiv.org/html/2610.20172v1#A10.T38");
    if (modelId === "mini") add(["MiniCPM-o 4.5 · model architecture (Appendix A)","MiniCPM-o 4.5 · 模型架构（附录 A）"],"https://arxiv.org/html/2604.27393v1#A1");
    if (run.id === "mtalk" && modelId === "mtb") add(["MultiTalk · training precision (Appendix B)","MultiTalk · 训练精度（附录 B）"],"https://arxiv.org/html/2609.36903v1#A2");
    if (run.family === "multi" && !dataSources.mptconditions) add(["MultiPartyTurnBench · agent configuration and clocks","MultiPartyTurnBench · 代理配置与时钟"],"https://arxiv.org/html/2610.20172v1#A7");
    if (modelId === "mos" && run.id === "f15-orig") add(["Moshi · authors' deployment measurements","Moshi · 作者的部署实测"],"https://github.com/kyutai-labs/moshi");
    return sources;
  }
  function describe(run, modelId, zh = false) {
    const row = findRow(run, modelId);
    if (!row) return [];
    const path = pathFor(run,modelId);
    const fields = [];
    const field = (en, cn, val) => fields.push([zh ? cn : en, val]);
    const note = protocolNotes[run.id] || protocolNotes[run.family];
    if (note) field("Task and scoring", "任务与评分", pick(note,zh));
    field("Deployment", "部署路径", pick(pathNames[path],zh));
    if (row.setup) field("System as tested", "受测配置", row.setup);
    if (run.family==="indic"){
      const endpoint=configFor(run,modelId)?.endpoint;
      if(endpoint)field("Tested API ID","受测接口标识",endpoint);
      if(modelId==="gptlive")field("Setup limits","配置边界",zh
        ?"文献 13 与作者汇总代码均指向 gpt-live-1。未披露服务快照、推理后端、思考档位或会话参数。十种语言仅在本评测内归档。"
        :"Reference 13 and the authors’ script identify gpt-live-1. The service snapshot, reasoning backend, effort and session parameters are unreported. The ten languages stay within this study.");
    }
    if (row.cohort) field("Reported condition", "原文标注的条件", row.cohort);
    field("Evaluation precision","评测推理精度",precision(run,modelId,zh).reason);
    if (run.id === "mtalk" && modelId === "mtb") field("Training precision","训练精度",zh ? "附录 B 报告使用 BF16 混合精度训练 Moshi-MTB。推理配置另需评测记录确认。" : "Appendix B reports BF16 mixed-precision training for Moshi-MTB. The evaluation's inference configuration requires separate evidence.");
    if (isIB(run)) {
      if (Number.isInteger(groundingCounts[modelId])) field("Groundedness denominator","对话事实题分母",zh ? "表 8 中该系统有 "+groundingCounts[modelId]+" 道可评分题，原设计共 52 道。" : "Table 8 scores "+groundingCounts[modelId]+" of 52 planned probes for this system.");
      if (ibPrompts[modelId]) field("Service path","服务路径",zh ? "三种托管服务使用同一代理与文本指令。客户端用时包含网络和缓冲。" : "The three hosted services used one proxy and the same text instruction. Client times include network and buffering.");
      if (modelId === "gptlive") field("Clock calibration","时钟校验",zh ? "作者仅在此服务测得代理与缓冲导致的时差中位数 1.47 秒，适用于该组时机试验。" : "For this service the authors measured a median 1.47 s offset from network and proxy buffering in the timing items.");
    }
    if (run.family === "duplexActions") {
      field("Timing controls", "计时条件", zh ? "作者使用对齐的输入输出时间线。开源系统使用 A100，VITA-1.5 用双卡，其余用单卡。托管服务的硬件以及各模型实际推理精度未披露。"
        : "The authors aligned input and output timelines and used one A100 per open model, with two for VITA-1.5. Hosted hardware and per-model inference precision are undisclosed.");
    } else if (path === "h100") field("Streaming setup", "流式推理",zh ? "单张 H100、16 kHz 输入、1 秒因果分块、按音频流计时。此实验的推理精度、负载及软件栈版本尚未核实。" : "One H100, 16 kHz input, 1 s causal chunks and a stream-time clock. Precision, load and inference-stack version for this experiment are unconfirmed.");
    else if (run.metrics.some(isTimeMetric)) {
      let detail;
      const config = configFor(run,modelId);
      if (config?.hardware && config.workload) {
        detail = [config.hardware + ". Workload: " + config.workload + ".", "硬件为 " + config.hardware + "，工作负载为 " + config.workload + "。"];
      } else if (path === "rebuilt" || path === "api" || path === "wall" || path === "ticks") {
        detail = ["Provider hardware, load and a route-matched network trace are unconfirmed for this measurement.", "该项测量的服务端硬件、负载与同网络路径的对照记录尚未核实。"];
      } else if (path === "simulated") {
        detail = ["The cascade's clock adds 0.5 s endpointing and 0.7 s processing by construction.", "级联时间线按设定加入 0.5 秒端点检测与 0.7 秒处理时间。"];
      } else {
        detail = ["Accelerator model and count, actual inference precision, runtime and load are unconfirmed for the reported timing.", "原表计时使用的加速卡型号与数量、实际推理精度、运行时与负载尚未核实。"];
      }
      field("Timing controls","计时条件",pick(detail,zh));
    }
    if (modelId === "mini") field("Hardware evidence","硬件证据",zh ? "MiniCPM-o 4.5 附录 A 记载模型使用 BF16。表 12 按硬件、框架与精度实测流式实时因子 RTF。将其中一档关联到此能力评测还需查证该次运行的实际配置。" : "MiniCPM-o 4.5 Appendix A describes the model in BF16. Table 12 measures streaming real-time factor by hardware, framework and precision. Linking a Table 12 row to this evaluation requires evidence of the configuration actually tested.");
    if (modelId === "mos" && run.id === "f15-orig") field("Hardware evidence","硬件证据",zh ? "Moshi 作者另报 L4 上系统延迟最低 0.2 s。FDB 使用演示服务，缺少把该数值换算为此处打断停声时间的标定。" : "Moshi's authors separately report overall latency as low as 0.2 s on L4. The FDB demo-server result lacks a calibration connecting that measure to interruption stop time.");
    return fields;
  }

  // A cohort must be explicitly documented for this experiment and timing
  // endpoint. Empty legacy cohort labels carry no comparability information.
  function timingGroup(run, modelId, metricId = "stop") {
    if (!isTimeMetric(metricId) || !hasMeasurement(run,metricId,modelId)) return null;
    const groups = run.verifiedTimingGroups || [];
    const group = groups.find(g => g.id && g.metric === metricId && g.models?.includes(modelId) && g.source &&
      g.clock && g.boundary && g.workload && g.load &&
      ((g.path === "local" && g.hardware && g.precision && g.runtime) ||
       (g.path === "service" && g.client && g.route && g.window)));
    return group ? run.id + "/" + metricId + "/" + group.id : null;
  }
  const labels = {matched:["Matched protocol","协议条件可比"], conditional:["Conditional comparison","附条件比较"],
    different:["Different conditions","条件不同"], insufficient:["Insufficient evidence","条件证据不足"]};
  function verdict(status,en,cn,zh) {
    return {status,label:pick(labels[status],zh),reason:zh ? cn : en};
  }
  function hasMeasurement(run,metric,model) {
    const row = findRow(run,model);
    return !!row && Number.isFinite(row.values[run.metrics.indexOf(metric)]);
  }
  // A rank within one reviewed original table is a descriptive result. It is
  // never an Atlas input. Use the full source field, including unresolved names.
  const panelMetrics = {
    "ledger-memory":["ledgerLatest","ledgerStale"],
    "hallufdb-en-content":["hallContent","hallNHR","hallACC"],
    "familiar-qa":["famBba","famMmsu","famGpqa","famIfeval"],
    "amphion-spoken-qa":["amphVbSd"], "duplexomni-bba":["duplexBba"], "moss-bba":["mossBbaAcc"],
    "sophon4-voicebench":["vbSdqa","sophon4Bba"],
    "amphion-tau-voice":["amphTauOverall","amphTauAir","amphTauRetail","amphTauTel"],
    "moss-fdb3":["mossToolSuccess","toolf1","args","mossSemanticSuccess"],
    "moss-tau":["mossTauPass"], "moss-fdb1":["f10BcJsd"]
  };
  function reportStanding(data, run, model, metricId=panelMetrics[run.id]?.[0]) {
    const subject=findRow(run,model);
    if(!metricId || !panelMetrics[run.id]?.includes(metricId) || !subject || subject.citedFromRun)return null;
    const table=data.publishedTables.find(p=>p.id===run.publishedTable);
    const direction=data.metrics[metricId]?.direction;
    if(!table || !["up","down"].includes(direction))return null;
    let rows=table.rows, name=subject.sourceTableName, column=run.sourceTableScores?.[metricId];
    if(run.id==="amphion-tau-voice"){
      // The API subset has 100 tasks. Only the open-weight systems ran all 278.
      const tasks=table.columns.findIndex(c=>c[0]==="Tasks");
      if(tasks<0 || subject.sourceTableConditions?.Tasks!==278)return null;
      rows=rows.filter(r=>r[tasks]===278);
    }
    if(run.id==="familiar-qa"){
      // The text-only reference is outside the two matched-deadline speech rows.
      const spoken=new Set(run.rows.map(row=>row.sourceTableName));
      rows=rows.filter(row=>spoken.has(row[0]));
    }
    if(run.id==="amphion-spoken-qa"){
      // The paired +delegate rows use a second system. Keep only the standalone panel.
      rows=rows.filter(r=>!r[0].includes("+ delegate"));
    }
    const index=table.columns.findIndex(c=>c[0]===column);
    if(!name || index<1 || rows.length<2 || rows.some(r=>!r[0]||!Number.isFinite(r[index])) ||
        new Set(rows.map(r=>r[0])).size!==rows.length)return null;
    const peers=rows.map(r=>({name:r[0],value:r[index],selected:r[0]===name}));
    const current=peers.find(p=>p.selected);
    if(!current || current.value!==subject.values[run.metrics.indexOf(metricId)])return null;
    peers.sort((a,b)=>direction==="down"?a.value-b.value:b.value-a.value);
    for(const [i,p] of peers.entries()){
      p.rank=i>0 && peers[i-1].value===p.value ? peers[i-1].rank : i+1;
    }
    return {metricId,peers,current,tied:peers.filter(p=>p.rank===current.rank).length>1};
  }
  function compare(run, metric, a, b, zh = false) {
    const say = (s,en,cn) => verdict(s,en,cn,zh);
    if (!hasMeasurement(run,metric,a) || !hasMeasurement(run,metric,b)) return say("insufficient","Both rows need a reported value for this measure.","两行均需有该指标的原始数值。");
    if (a === b) return say("matched","Both selections identify the same reported measurement.","两侧选中的是同一条实测记录。");
    const pa = pathFor(run,a), pb = pathFor(run,b);
    if (run.family === "act") {
      const left = actLanguages(run,a), right = actLanguages(run,b);
      if (!left?.length || !right?.length)
        return say("insufficient","The evaluated languages have not been established for both systems.","两行结果的受测语言尚未全部核实。");
      if (left.length !== right.length || left.some(lang => !right.includes(lang)))
        return say("different","One result covers English, the other English and Chinese. The source reports no matching language breakdown for this pair.","一行仅测英语，另一行汇总英语和中文。原文未提供可供两者在相同语言样本上比较的分项结果。");
    }
    if (run.family === "humdialWindow") {
      const left = findRow(run,a).cohort, right = findRow(run,b).cohort;
      if (left && right && left !== right && !["hwReopen","hwSpeech"].includes(metric))
        return say("different","The event clips are in different languages. Each rate and time describes its own stimulus set.","两行使用不同语言的事件录音。各项比例和计时反映各自语音样本的表现。");
    }
    if (isTimeMetric(metric)) {
      const ga = timingGroup(run,a,metric), gb = timingGroup(run,b,metric);
      if (ga && ga === gb) return say("matched","Both timings share a verified workload, boundary, clock and deployment cohort.","两条用时有相同工作负载、起止点、时钟及经核实的部署条件。");
      if (ga && gb) return say("different","These verified timing cohorts have different benchmark conditions.","两条用时属于不同的已核实计时条件组。");
      if (pa !== pb && ![pa,pb].some(p => p === "unspecified" || p === "demo")) return say("different","The reported deployment paths or clocks differ. The two times describe their respective systems.","两条记录的部署路径或时钟不同，用时分别描述各自系统。");
      if (pa === pb && pa === "ticks") return say("conditional","Both services use the same 0.2 s simulation steps. Tool scheduling and reasoning settings differ. These durations describe simulated interactions.","两个服务使用同一 0.2 秒模拟步长。工具调度和推理设置存在差异。用时描述模拟交互过程。");
      if (pa === pb && pa === "api" && isIB(run)) return say("conditional","Both use the study proxy and client-arrival clock. Provider paths, detection settings and eligible responses vary.","两者使用同一代理和客户端抵达时钟。提供商网络路径、检测设置与纳入回复可能不同。");
      if (pa === pb && pa === "h100") return say("conditional","Both use one H100, the same audio and stream-time clock. Precision, runtime and response selection still affect interpretation.","同为单张 H100、相同音频与流时钟，推理精度、软件栈和纳入的回复仍影响解读。");
      return say("insufficient","The source does not establish a matched inference environment or a controlled service path for this endpoint.","原文资料不足以核实该指标在相同推理环境或受控服务路径下测得。");
    }
    if(run.id==="amphion-tau-voice"){
      const left=findRow(run,a).sourceTableConditions?.Tasks, right=findRow(run,b).sourceTableConditions?.Tasks;
      if(!left||!right)return say("insufficient","Task cohort unknown.","未确认任务子集。");
      if(left!==right)return say("different","The 100-task subset and the full 278-task test cover different cases.",
        "100 题子集与完整 278 题所用的任务不同。");
      if(left===278)return say("matched","Both systems ran the same 278 English tasks with direct domain tools and the same caller and judge.",
        "两者均在同一套 278 道英语任务上直接调用领域工具，使用相同的模拟用户和裁判。");
    }
    if(run.id==="ledger-memory" && ["ledgerLatest","ledgerStale"].includes(metric))return say("matched",
      "Both rates use all 2,188 questions about revised facts, including unanswered items.",
      "两者均以全部 2,188 道最新值问题为分母，包括未回答的题目。");
    if (run.family === "indic") {
      if(metric==="indicAnswer")return say("conditional","The relevance judge evaluates successful replies only. The sets of replies may differ.","仅成功应答进入相关性评分，两边纳入的回答集合可能不同。");
      return say("conditional","Both systems use this language’s VAD rubric. Session parameters and effective sample counts are not fully documented.","同一语言使用相同语音活动评分规则，实际会话参数和每个系统的有效样本数未完全披露。");
    }
    if (run.id === "f15-orig") return say("matched","Same study, overlap scenario, audio protocol and response classifier. Scores compare the tested systems on this behavior.","同一实验、重叠场景、音频协议与应答分类器，可比较两个受测系统在此行为上的结果。");
    if (run.id === "f3-orig") return say("matched","Same recordings, tools, grading rule and LiveKit harness. Compare task outcomes for the evaluated service configurations.","共用录音、工具、判定规则与 LiveKit 框架，可比较所列服务配置的任务结果。");
    if (run.id === "bayling-instruct") return say("matched","The authors evaluated the same 199 instructions, pairing them for interruptions. Each column has one grading rule across the three systems.","作者用同一组 199 条指令测试三个系统，打断场景使用指令配对。每一列对三个系统采用相同的评分规则。");
    if (run.id === "bayling-qa") return say("matched","Within each question set, the authors used the same spoken inputs and checked the reference answer against each system’s Whisper transcript.","同一题集内，各系统接收相同的口语问题，作者在各自的 Whisper 转写结果中匹配参考答案。");
    if (run.family === "humdialWindow") return say("conditional","The same two-second window is used. Stop readout and the number of valid injections vary by model.","共用两秒判定窗口。不同模型的停声读出方式及有效注入次数可能不同。");
    if (run.family === "duplexActions") return say("conditional","Each action has a common grading rule. Simulator cue timing depends on the model. Follow-through rates are conditional on immediate success.","同一动作采用统一评分规则。模拟器根据模型择时介入，后续成功率以各模型即时成功的试次为分母。");
    if (isIB(run)) {
      if (metric === "ground" && a !== "gptlive" && b !== "gptlive" && ibPrompts[a] && ibPrompts[b] && groundingCounts[a] === 52 && groundingCounts[b] === 52)
        return say("matched","Both received the same hosted instruction and all 52 probes, with one majority-vote grading rule.","两者使用相同托管服务指令，均覆盖全部 52 道事实核查题，采用同一多数判定规则。");
      if (metric === "ground") return say("conditional","The rubric uses the same judge, but eligible probes, prompts or reasoning back ends can differ. Check each system's denominator.","采用同一裁判与量表，可评分题、指令或推理后端可能不同。请对照两行的分母。");
      if (["ibInterruptPass","ibYield","ibUserBcPass","ibDerail"].includes(metric)) return say("conditional","The driver used different interruption injection points or backchannel rotations across systems.","各系统的打断注入时点或附和语轮换存在差异。");
      if (metric === "ibTurnPass" || metric === "timing") {
        if ([pa,pb].includes("simulated") && pa !== pb) return say("different","One timeline uses an imposed offline delay. The other measures live audio.","一方时间线使用预设的离线延迟，另一方测量实时音频。");
        return say("conditional","The same reply window is graded, but clocks, VAD, network paths and included trials vary by system.","按相同回复窗口评分。时钟、VAD、网络路径和纳入的试验可能因系统而异。");
      }
      return say("conditional","A common scenario and grading rubric are reported. System instructions, backend and scorable runs can differ.","使用共同场景及评分规则。模型指令、后端与实际可评样本可能不同。");
    }
    if (run.family === "multi" || (run.family === "act" && ["userN","actUserContent"].includes(metric)))
      return say("conditional","Only trials with an observable opportunity enter this measure, so systems can have different denominators.","只有形成可观察机会的试验才计入该指标，各系统的分母可能不同。");
    if (isJoi(run)) return say("conditional","Case definitions and tools match. Reasoning, parallel calls, delivery scheduling and clocks are service specific.","用例与工具相同。推理、并发调用、交付调度和时钟取决于具体服务。");
    if (run.id === "tau") return say("insufficient","An equivalent thinking setting for the two services is unconfirmed.","目前无法核实这两个服务采用等效的思考档位。");
    if (run.id === "mtalk-interaction") return say("conditional","Both measurements come from the authors’ interaction comparison. Matching stimuli and effective counts are unconfirmed.","两行来自作者的交互对照实验；原文未确认二者的语音样本与有效分母一致。");
    if (run.family === "mtalk" && pa !== "human" && pb !== "human")
      return say("matched","Same recorded group-conversation benchmark, language slice and role rubric for this reported measure.","此指标使用相同的录制多人对话评测、语言分组与角色评分规则。");
    if (run.id === "act") return say("matched","Both rows cover the same language set, behavior and instruction condition.","两行的受测语言、动作与指令条件相同。");
    if (run.id === "act-content-timing") return say("conditional","The action, language set and rubric agree. The mean pools applicable instruction conditions, which can vary by system.","两行的动作、受测语言与评分规则相同。均值汇总各系统适用的指令条件，具体条件可能不同。");
    return say("conditional","Both figures appear in one source under the same metric. Identical effective samples and all evaluator settings are unconfirmed.","同一来源报告了此指标。逐模型有效样本及全部评测设置的一致性尚未核实。");
  }
  function compareAcross(ra,ma,a,rb,mb,b,zh=false) {
    const say = (s,en,cn) => verdict(s,en,cn,zh);
    if (!hasMeasurement(ra,ma,a) || !hasMeasurement(rb,mb,b)) return say("insufficient","One selection has no indexed measurement.","至少一项选择没有已收录的实测值。");
    if (ra.id === rb.id && ma === mb) return compare(ra,ma,a,b,zh);
    if (ra.family === "m3duplex" && rb.family === ra.family && ra.id !== rb.id)
      return say("different","One M3 panel starts without history and the other provides conversation context. Compare each result within its reported context condition.","两张 M3 评测表的对话历史输入不同，一组无历史，另一组提供上下文。各项结果应在相应条件内比较。");
    if (ma !== mb || ra.family !== rb.family) return say("different","These selections use different measures or protocols. Check the event, statistic and denominator in each source.","所选结果的指标或协议不同，请分别查看原文的事件定义、统计量和分母。");
    if (isTimeMetric(ma)) return say("insufficient","The reports share a metric name. A common clock, deployment path, workload and hardware or validated endpoint-specific calibration have not been established.","两份报告使用同名指标。共同的时钟、部署路径、工作负载、硬件或针对该端点验证过的标定关系尚未核实。");
    return say("conditional","The protocol and measure agree across reports. Verify the tested samples, effective denominators, judge and system setup before comparing values.","两份报告的协议与指标相同。比较时还需核实测试样本、实际分母、裁判与受测系统设置。");
  }
  return {describe,compare,compareAcross,reportStanding,conditionSources,timingGroup,isTimeMetric,configFor,compatibleSnapshots,precision,linkPerformance,pairAbilityLatency,actLanguages,
    displayUnit,displayValue,formatSeconds};
})();
