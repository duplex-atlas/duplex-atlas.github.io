"use strict";

(() => {
  const root = document.getElementById("ranking-board");
  const data = globalThis.DUPLEX_ATLAS;
  const origins = globalThis.atlasProvenance;
  const originUI = globalThis.atlasEvidenceView;
  const estimates = globalThis.buildAtlasEstimates(data);
  const ranking = globalThis.buildAtlasRanking(data, estimates);
  const extensions = globalThis.buildAtlasExtensions(data);
  const boardCache = new Map();
  const expandedVariants = new Set();
  const expandedCards = new Set();
  const zh = document.documentElement.lang === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const rawFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 8});
  const estimateFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 2});
  const pointsFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 3});
  const singleAnchorFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 0});
  const multiAnchorFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 1});
  const models = new Map(ranking.models.map(model => [model.id, model]));
  const boardId = model => model.boardConfig?.id || model.id;
  const boardModels = new Map(ranking.boardModels.map(model => [boardId(model), model]));
  const extensionProfiles = new Map(ranking.boardModels.map(model => [boardId(model), extensions.forModel(model)]));
  const configLabel = model => (zh ? model.boardConfig?.labelZh : "") || model.boardConfig?.label || "";
  const displayName = model => model.boardConfig ? model.name + " · " + configLabel(model) : model.name;
  const runs = new Map(data.runs.map(run => [run.id, run]));
  const reports = {
    orig: t("Original FDB papers", "FDB 原论文"),
    qwen: t("Qwen Audio report", "Qwen Audio 报告"),
    venus: t("Realtime-Venus report", "Realtime-Venus 报告"),
    openai: t("OpenAI GPT-Live-1 API report", "OpenAI GPT-Live-1 API 报告"),
    nemotron: t("NemotronLabs VoiceChat report", "NemotronLabs VoiceChat 报告")
  };
  const dimensions = {
    interrupt: t("Interruption handling", "真实打断处理"),
    continuation: t("False interruption resistance", "抗误打断"),
    turn: t("Turn-taking", "话轮时机"),
    latency: t("Interaction latency", "交互延迟"),
    dialogue: t("Dialogue quality", "对话质量"),
    tools: t("Task execution", "任务执行"),
    control: t("Interaction initiative & control", "主动交互与指令控制"),
    extensions: t("Multimodal & affect", "多模态与情感能力")
  };
  const indexName = t("Atlas composite", "Atlas 综合分");
  const tableAxes = [...ranking.boardScoreAxes, "latency"];
  const matrixAxes = tableAxes.filter(key=>ranking.capabilities.includes(key));
  const timingTitle=t("Latency (s) · unscored","延迟（秒）· 不计分");
  const {directCreditBudget} = ranking;
  const extensionLabels = {
    vision:t("Visual understanding", "视觉理解"),
    emotionPerception:t("Emotion perception", "情绪感知"),
    emotionGeneration:t("Emotional speech generation", "情绪语音生成")
  };
  const measuredExtensions = model => extensions.axes.filter(key => extensionProfiles.get(boardId(model))[key].length);
  const compactBehaviors = {
    newRequest:t("New request", "打断后应答"), selectiveYield:t("Yield or continue", "打断与附和辨别"),
    acknowledgment:t("Backchannel", "听者附和"), sideTalk:t("Side talk", "旁人交谈"),
    backgroundSpeech:t("Background speech", "背景人声"),
    replyWindow:t("Reply window", "接话窗口"), naturalPause:t("Natural pause", "自然停顿"),
    naturalEnding:t("Take turn", "说完后接话"), scriptedPause:t("Inserted pause", "插入停顿"),
    groupStart:t("Group handoff", "多人话轮交接"), grounding:t("Grounded reply", "上下文追问"),
    spokenResult:t("Judged spoken answer", "口头答复裁判分"), spokenQA:t("Spoken QA","语音问答"),
    strictCalls:t("FDB full task", "FDB 整题"), multiTool:t("Multi-tool", "多工具调用"),
    changedRequest:t("Changed request", "请求变更"), endToEndTask:t("End-to-end voice task", "端到端语音任务"),
    instructedSilence:t("Silence on request", "按指令静默"),
    proactiveStart:t("Proactive response", "情境触发后开口"),
    listenerFeedback:t("Give a backchannel", "模型发出附和"), visualQA:t("Audiovisual QA", "视听问答"),
    emotionRecognition:t("Audiovisual emotion recognition", "音视频情绪识别"), emotionGeneration:t("Emotional voice conversion", "情绪语音转换")
  };
  const families = {
    amphionFdb1:"AmphionLive FDB v1.0", amphionFdb15:"AmphionLive FDB v1.5", f15Raon:"Raon FDB v1.5", f15Luna:"DiffuPlex FDB v1.5", bridgeListenerBase:"BRIDGE",
    f10:"FDB v1.0", f15:"FDB v1.5", f3:"FDB v3", act:"DuplexAct-Bench", interaction:"InteractionBench",
    multi:"MultiPartyTurnBench", mtalk:"MultiTalkBench", joi:"Joi-Bench-Task",
    instructS2S:"InstructS2S-Eval", spokenQA:t("Spoken QA", "口语问答"), humdialWindow:"HumDial-FDBench",
    duplexActions:"DuplexAct", m3duplex:"M3-DuplexBench", voicebenchD2:"VoiceBench",
    familiarVoice:"Familiar", familiarClocks:"Familiar", roark14Calls:"Roark",
    ttfa:t("Speech tests", "语音测试"), tau:"Tau Voice v2", speko:"Speko", platin:"Platin Digital", cellcog:"CellCog", ckTask:"Cekura CK-Task",
    tasteQuestions:"LLaMA-Questions", tasteVstyle:"VStyle",
    ckEQ:"CK-EQ", mossMu:"μ-Bench",
    aaDynamics:t("AA interaction subset","AA 交互子集"), ckTurn:"Cekura CK-Turn",
    visoff:t("Complete clip", "完整片段"), vislive:t("Streaming video", "流式视频"), streamingbenchER:"StreamingBench",
    miniMeld:"MELD", esdEmotionBaseline:t("ESD voice conversion", "ESD 语音转换"), miniAffectControl:t("OpenBMB expressive speech", "OpenBMB 表达性语音")
  };
  const nativeNames = {
    vbSdqa:"VoiceBench", amphVbSd:"AmphionLive", d2Sdqa:"D2",
    aaSpeechReason:"Artificial Analysis", sophonBbaReported:"Sophon", mossBbaAcc:"OpenMOSS",
    famBba:t("Familiar · 750 s limit","Familiar · 750 秒时限"), duplexBba:"DuplexOmni", rnHeard:t("RightNow · 100 items","RightNow · 100 题"), sophon4Bba:t("Sophon · 500 items","Sophon · 500 题"),
    aaVoice2:"Artificial Analysis · 2.0", lingBba:t("LingX · developer test","聆芯智语 · 厂商自测"), tauOrigReal:t("Original paper","原论文"),
    sierraPass10:"Sierra v1.0", sierraPass11:"Sierra v1.1", sierraPass55:"Sierra GPT-5.5",
    aliceBbaAcc:"Alicization", aliceVoicePass:t("ALICE paper · original τ-Voice","ALICE 论文 · 原版 τ-Voice"),
    amphTauOverall:"AmphionLive"
  };
  const nativeConditions = {
    listenerFeedback:[t("Spontaneous acknowledgment","自然简短附和"),t("Affirmative intent","肯定语义反馈")],
    spokenQA:[t("Facts · VoiceBench SD-QA","事实题 · VoiceBench SD-QA"),t("Reasoning · Big Bench Audio","推理题 · Big Bench Audio")],
    endToEndTask:[t("Service task · τ-Voice 2.0 or CK-Task","服务任务 · τ-Voice 2.0 或 CK-Task"),t("Original τ-Voice","原版 τ-Voice")]
  };
  function sampleLabel(input) {
    const metric = input.metricId;
    if (input.family==="aaDynamics") return t("AA subset · trial count and grader revision undisclosed","AA 子集 · 题量、评分器版本未披露");
    if (metric==="ckTaskCompletion") return t("Main task · 70 callers × 3 replays · tool checks","主要任务 · 70 名来电者各重放 3 次 · 工具核验");
    if (metric==="ckTurnTake") return t("Quiet room · ranked endpoints · at least 90% of 36 calls scored","安静环境 · 正式入榜端点 · 36 通中至少 90% 有效");
    if (input.runId==="f15-alice") {
      const outcomes={interrupt:["Interrupt successes","Interrupt trials"],bc:["BC successes","BC trials"],
        f15PooledResume:["Resumed","Non-addressed trials"]}[metric];
      if(outcomes){
        const table=data.publishedTables.find(t=>t.id==="alice-overlap");
        const count=outcomes.map(k=>table.rows[0][table.columns.findIndex(c=>c[0]===k)]).join("/");
        if(metric==="f15PooledResume")return count+t(" clean resumptions · 100 side conversations and 100 background clips",
          " 正常续说 · 旁人交谈和背景人声各 100 条");
        if(metric==="bc")return count+t(" resumptions · 98 distributed clips, 99 in the README",
          " 附和后续说 · 分发包 98 条，README 标称 99 条");
        return count+t(" interruptions answered"," 打断后作答");
      }
    }
    if (metric==="aliceVoicePass") return t("229/278 · one attempt per task · DeepSeek API · submission pending review",
      "229/278 · 每题一次 · DeepSeek API · 提交待审核");
    if (metric==="aliceBbaAcc") return t("1,000 spoken questions · thinking on · no external delegation",
      "1,000 道语音题 · 开启思考 · 关闭外部委派");
    if (input.combinedBehaviors) return t("Reported mean · trial counts and grader revision undisclosed",
      "发布方实测均值 · 有效样本数和评分器版本未披露");
    if (metric === "rnHeard") return t("100 of 1,000 questions · transcript, custom parser","100 / 1,000 题 · 语音转写，自定义解析器");
    if (metric === "d2Sdqa") return t("First 200 of 553 questions","前 200 / 553 题");
    if (metric === "famBba") return t("Same 750 s limit · one response per item · count undisclosed","同为 750 秒时限 · 每题一次 · 未披露题数");
    if (metric === "sophon4Bba") return t("500 of 1,000 questions · even IDs","500 / 1,000 题 · 偶数编号");
    if (metric === "amphTauOverall") return input.scope === 1 ? t("278 English tasks","278 道英语题") : t("100 of 278 English tasks","100 / 278 道英语题");
    if (metric === "aaVoice2") return t("τ-Voice 2.0 · 150 English tasks · three trials each","τ-Voice 2.0 · 150 道英语题 · 每题三轮");
    if (metric === "lingBba") return t("1,000 questions · developer test","1,000 题 · 厂商自测");
    if (metric === "aaSpeechReason" || metric === "sophonBbaReported") return t("1,000 questions","1,000 题");
    if (metric === "mossBbaAcc" || metric === "duplexBba") return t("Reported accuracy · question count undisclosed","原表正确率 · 未披露题数");
    if (metric === "amphVbSd") return t("Published 0–100 score · split count undisclosed","原表百分制 · 未单列题数");
    if (metric === "tau") return runs.get(input.runId).sample;
    if (metric === "vbSdqa") return runs.get(input.runId).sample;
    if (metric === "tauOrigReal") return t("Realistic speech · all three domains","真实语音条件 · 三个领域");
    return "";
  }
  function nativeProtocol({family, metricId}) {
    if (nativeNames[metricId]) return nativeNames[metricId];
    if (family === "f10" && metricId.startsWith("raon")) return "Raon FDB v1.0";
    if (family === "visoff") return metricId === "world" ? "WorldSense A+V" : "Daily-Omni A+V";
    return families[family] || family;
  }
  // One timing definition at a time. Never fill an empty cell from a different
  // event. Keep all other timings accessible from the original measurements.
  const clocks={
    smoothLatency:t("Turn response · FDB","轮末应答 · FDB"),
    stop:t("Stop speaking · FDB","打断停声 · FDB"),
    reply:t("Reply after interruption · FDB","打断后应答 · FDB"),
    firstAudio:t("First audio · AA","首声 · AA"),
    f10IntrLatency:t("Takeover reply · FDB 1.0","打断接话 · FDB 1.0"),
    ibOnsetMs:t("Reply onset · InteractionBench","开口中位数 · InteractionBench"),
    hallStopSeconds:t("Stop speaking · HalluFDB","打断停声 · HalluFDB"),
    mptStopP50:t("Median stop · group speech","多人打断停声中位数"),
    ckTurnReplySec:t("Reply onset · CK-Turn","接话 · CK-Turn"),
    f3FirstWord:t("First word · FDB 3","首词 · FDB 3")
  };
  const timingIndex=new Map(),shownTimings=new Map();
  const editions=atlasTransferProtocol(data);
  for(const model of boardModels.values()){
    const readings=model.evidence.latency.filter(r=>!editions.archivedCell(r.runId,model.id,r.metricId));
    const endpoints=new Map();
    for(const reading of readings){
      const {metricId,runId}=reading;
      if(!Object.hasOwn(clocks,metricId) || metricId==="firstAudio" && !runId.startsWith("aa-speech-"))continue;
      const run=runs.get(runId),sourceRow=run.rows.find(r=>r.model===model.id);
      if(sourceRow?.citedFromRun)continue;
      const cohort=atlasConditions.timingGroup(run,model.id,metricId);
      const authorSpeedTable=run.id==="aa-speech-speed";
      const group=endpoints.get(metricId)||[];
      group.push({...reading,run,metric:data.metrics[metricId],cohort,condition:authorSpeedTable?"":sourceRow.cohort||"",
        configuration:authorSpeedTable?sourceRow.cohort:"",count:readings.length});
      endpoints.set(metricId,group);
    }
    timingIndex.set(boardId(model),endpoints);
  }
  // Match the experiment used for the adjacent scored behavior where
  // possible. Otherwise preserve registry order, independent of speed.
  const pairs={smoothLatency:"naturalEnding",stop:"newRequest",reply:"newRequest",ibOnsetMs:"replyWindow",
    mptStopP50:"selectiveYield",firstAudio:"spokenQA",f3FirstWord:"strictCalls"};
  function selectClock(){
    shownTimings.clear();
    for(const row of atlasRows().values()){
      const readings=timingIndex.get(row.id)?.get(state.clock);
      if(!readings?.length)continue;
      const preferred=row.inputs.filter(i=>i.kind==="observed" && i.scenarioId===pairs[state.clock])
        .flatMap(i=>i.repeatSelection?.usedRunIds||[i.runId]);
      const chosen=readings.find(r=>preferred.includes(r.runId))||readings[0];
      shownTimings.set(row.id,chosen);
    }
    find("board-clock").value=state.clock;
    find("board-clock").title=data.metrics[state.clock].definition+" "+t(
      "The matching performance report is preferred, then source order. Other timings remain in the record.",
      "优先对应表现指标所在报告，随后按来源顺序。其他计时数据保留在记录中。");
  }
  const statusText = {
    derived:t("Reference score", "参考指标得分"), "raw-only":t("See measures", "查看实测"), unmeasured:t("Not indexed", "尚未收录")
  };
  const scoreNames = {
    overall: t("FDB composite", "FDB 三项综合分"),
    interrupt: t("Interruption response", "真实打断应答率"),
    continue: t("Appropriate continuation", "抗误打断率"),
    tools: t("Tool task pass rate", "工具任务通过率")
  };
  const rawScoreMetrics = {
    overall: ["interrupt", "bc", "side", "bg", "pass"],
    interrupt: ["interrupt"], continue: ["bc", "side", "bg"], tools: ["pass"]
  };
  const accessNames = {all:t("All", "全部"), open:t("Open weights", "开放权重"), hosted:t("Hosted API", "托管 API"), app:t("Hosted app", "托管应用")};
  const defaults = {board:"atlas", basis:"mixed", repeats:ranking.defaultRepeats, access:"all", clock:"smoothLatency", publisher:"all", check:"all", coverage:"all", density:"compact", sort:"overall", scope:"combined", ability:"all", axis:"overall", measure:"reference", axisRun:"all", column:"", direction:"", q:"", series:"", evidence:"all", needs:"", proof:"measured", related:""};
  const state = {...defaults};
  function atlasRows(basis = state.basis) {
    const key = basis + "/" + state.repeats;
    if (!boardCache.has(key)) {
      const rows = ranking.atlasBoard(basis, state.repeats);
      boardCache.set(key, new Map(rows.map(row => [row.id, row])));
    }
    return boardCache.get(key);
  }
  const missingText = t("No value indexed", "本站尚未收录数值");
  const scoringHelp = t("How is this score calculated?", "这个分数怎么算？");
  function number(value, metric) {
    const unit = globalThis.atlasConditions.displayUnit(metric.unit);
    if (unit === "s") return globalThis.atlasConditions.formatSeconds(value, metric.unit) + " s";
    return rawFormat.format(value) + (unit === "%" ? "%" : " " + unit);
  }
  const scoreKey = key => key === "continue" ? "continuation" : key;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function action(text, cls) {
    const button = el("button", cls, text);
    button.type = "button";
    return button;
  }
  function link(text, href, external = false) {
    const anchor = el("a", "", text);
    anchor.href = href;
    if (external) { anchor.target = "_blank"; anchor.rel = "noopener noreferrer"; }
    return anchor;
  }
  function metricLink(runId, metricId, modelId) {
    const url = new URL(location.href);
    url.search = new URLSearchParams({run:runId, metric:metricId, a:modelId}).toString();
    url.hash = "explore";
    return url.href;
  }

  root.innerHTML = `
    <div class="board-tools"><div class="board-tabs" role="group" aria-label="${t("Results view", "结果视图")}">
      <button type="button" id="board-view-atlas" data-view="atlas">${t("Atlas ranking", "Atlas 综合榜")}</button>
      <button type="button" id="board-view-metrics" data-view="metrics">${t("By experiment", "按实验查")}</button>
      <button type="button" id="board-view-fdb" data-view="fdb">${t("FDB ranking", "FDB 综合榜")}</button>
      <button type="button" id="board-view-capabilities" data-view="capabilities">${t("Capability matrix", "能力矩阵")}</button>
    </div>
    <div class="board-controls">
      <div class="access-row"><div class="board-access" role="group" aria-label="${t("Model access", "模型开放方式")}"></div></div>
      <label class="board-search-label"><span class="sr-only">${t("Search models or providers", "搜索模型或团队")}</span><input type="search" id="board-search" placeholder="${t("Find a model or provider", "搜索模型或团队")}"></label>
    </div>
    </div><details id="board-options-drawer" open><summary>${t("Scoring and sorting options", "评分与排序选项")}</summary><div class="board-options">
      <label id="board-coverage-option">${t("Overall evidence", "综合分证据")}<select id="board-coverage"><option value="all">${t("All releases", "全部模型")}</option><option value="performance">${t("Performance scored", "有表现分")}</option><option value="credit">${t("Awaiting scores", "待补可比结果")}</option><option value="estimated">${t("Includes estimates", "含推算分")}</option></select></label>
      <div id="board-publisher-option">
        <div><label for="board-publisher">${t("Self-report by","自报发布方")}</label><button type="button" id="board-publisher-more" aria-controls="publisher-strip" aria-expanded="false">${t("Checks","核验")}</button></div>
        <select id="board-publisher"></select>
      </div>
      <label id="board-basis-option">${t("Score inputs", "综合分依据")}<select id="board-basis"><option value="mixed">${t("Measured + estimated", "实测＋推算")}</option><option value="measured">${t("Measured only", "仅实测")}</option></select></label>
      <label id="board-clock-option">${t("Time in seconds · unscored","延迟（秒）· 不计分")}<select id="board-clock"></select></label>
      <label id="board-repeat-option">${t("Repeat measurements", "同指标复测")}<select id="board-repeat"><option value="mean">${t("Reviewed report mean", "核验后报告均值")}</option><option value="latest">${t("Latest report", "最新报告")}</option></select></label>
      <label class="board-atlas-option">${t("Ability", "选择能力")}<select id="board-atlas-sort"></select></label>
      <label id="board-axis-measure" hidden>${t("Measure", "具体指标")}<select id="board-native-measure"></select></label>
      <label id="board-axis-report" hidden>${t("Source experiment", "来源实验")}<select id="board-axis-run"></select></label>
      <a id="board-atlas-help" class="board-atlas-option" href="#atlas-method">${t("Scoring and coverage", "评分与覆盖范围")}</a>
      <label class="board-fdb-option">${t("Scope", "排名范围")}<select id="board-scope"><option value="combined">${t("Across reports · provisional", "跨报告暂列")}</option><option value="report">${t("Within each report", "报告内排名")}</option></select></label>
      <label class="board-fdb-option">${t("Rank by", "排名指标")}<select id="board-sort"></select></label>
      <a id="board-score-help" class="board-fdb-option" href="#fdb-method">${scoringHelp}</a>
      <label class="board-matrix-option">${t("Capabilities", "查看能力")}<select id="board-ability"></select></label>
    </div><div id="board-mobile-options"></div></details>
    <div id="publisher-strip" hidden>
      <div id="publisher-caption"></div>
      <label for="board-publisher-check">${t("Evidence check","来源核验")}<select id="board-publisher-check"></select></label>
      <div id="publisher-context"></div>
    </div>
    <div class="board-meta"><div id="board-count" role="status"></div>
    <button type="button" id="board-awaiting"></button>
    <a id="board-verification" href="#verification" hidden></a>
    <button type="button" id="board-require" aria-haspopup="dialog"></button>
    <button type="button" id="board-share" aria-haspopup="dialog">${t("Share / CSV","分享 / CSV")}</button>
    <button type="button" id="board-density" aria-pressed="false"></button>
    <details id="board-calculations" hidden>
      <summary>${t("Calculated results", "推算结果")}</summary>
      <div id="board-calculated-links" role="navigation" aria-label="${t("Calculated results by measure", "按指标查看推算结果")}"></div>
    </details>
    </div><div id="phone-sort"><label for="phone-sort-field">${t("Sort by","排序")}</label><select id="phone-sort-field"></select><button id="phone-sort-direction" type="button"></button></div><div id="ability-filter" hidden role="group"></div>
    <div id="board-constraints" hidden></div>
    <div id="board-results"></div>
    <dialog class="versus-dialog" id="needs-dialog" aria-labelledby="needs-title" aria-describedby="needs-info">
      <div class="board-dialog-head"><h2 id="needs-title">${t("Required abilities","选择必备能力")}</h2><button type="button" class="board-close">${t("Cancel","取消")}</button></div>
      <div class="needs-body">
        <p id="needs-info">${t("All selected abilities must qualify on one setting. The highest-scoring match represents each release. Overall ranks stay fixed.","同一配置须同时满足所选条件。每个系列展示符合条件的最高分配置，保留系列全榜名次。")}</p>
        <label for="needs-proof">${t("Evidence required for each ability","每项能力要求的证据")}</label>
        <select id="needs-proof" aria-describedby="proof-detail">
          <option value="measured">${t("Measured performance only","表现分全部来自实测")}</option>
          <option value="scored">${t("Any performance score","有表现分，允许推算")}</option>
          <option value="direct">${t("Direct test, including credit only","有实测背书，含仅背书")}</option>
        </select>
        <p id="proof-detail"></p>
        <div id="needs-options" role="group" aria-label="${t("Required abilities","必备能力")}"></div>
        <p id="needs-help">${t("Counts show releases left after adding each ability to your filters.","数字表示在当前筛选条件上加选该项后，将保留的系列数量。")}</p>
        <p id="needs-alert" role="status"></p>
      </div>
      <div class="needs-actions"><button id="reset-needs" type="button" class="board-clear">${t("Reset abilities","清空能力")}</button>
        <button type="button" id="apply-needs"></button></div>
    </dialog>
    <dialog id="board-export" aria-labelledby="board-export-title">
      <div class="board-dialog-head"><h2 id="board-export-title">${t("Share this ranking","分享当前榜单")}</h2><button type="button" class="board-close">${t("Close","关闭")}</button></div>
      <div class="export-body">
        <p id="export-summary"></p>
        <label for="ranking-link">${t("View link", "当前视图链接")}</label>
        <div class="export-actions"><input type="url" id="ranking-link" readonly><button type="button" id="copy-view">${t("Copy link","复制链接")}</button></div>
        <p id="share-scope"></p>
        <div class="export-file"><button type="button" id="save-rows">${t("Download CSV","下载 CSV")}</button><p id="csv-scope"></p></div>
        <output id="export-feedback" aria-live="polite"></output>
      </div>
    </dialog>
    <dialog id="board-evidence" aria-labelledby="board-evidence-title">
      <div class="board-dialog-head"><h2 id="board-evidence-title"></h2><button type="button" class="board-close">${t("Close", "关闭")}</button></div>
      <div class="board-dialog-body"></div>
    </dialog>`;

  const find = id => root.querySelector("#" + id);
  for(const [metricId,name] of Object.entries(clocks))find("board-clock").add(new Option(name,metricId));
  const output = find("board-results");
  const displayedRows=[];
  const phoneField=find("phone-sort-field"),phoneDirection=find("phone-sort-direction");
  for(const [key,title] of [["overall",indexName],["rank",t("Rank","名次")],["model",t("Model","模型")],
    ...tableAxes.map(k=>[k,({latency:timingTitle,control:t("Initiative & control","主动交互与指令控制"),
      continuation:t("False stop resistance","抗误打断")})[k]||dimensions[k]])])phoneField.add(new Option(title,key));
  phoneField.addEventListener("change",()=>{
    state.direction=naturalDirection(phoneField.value);
    setState("column",phoneField.value);
  });
  phoneDirection.addEventListener("click",()=>{
    state.direction=tableDirection()==="asc"?"desc":"asc";
    setState("column",phoneField.value);
  });
  const dialog = find("board-evidence");
  const accessGroup = root.querySelector(".board-access");
  const calculations = find("board-calculations");
  const profileChart=createAtlasRadar({el,action,t,atlasRows,ranking,displayName,dimensions,inspect,creditButton,state});
  let defaultMap;
  const publishers=createPublisherView({engine:ranking,audit:origins,data,el,link,t,find,state,metricLink,setState,displayName});
  const review=createAtlasReview({ranking,data,t,el,link,inspect,dimensions,displayName,nativeProtocol,creditResultLink,originButton,origins,state,
    defaultRows:()=>defaultMap ||= new Map(ranking.atlasBoard().map(r=>[r.id,r]))});
  const comparison = createAtlasComparison({root,state,atlasRows,ranking,t,el,action,link,displayName,configLabel,dimensions,measuredAbilities,profileChart,
    metricLink,recordDetails,inspect,creditButton,number,timings:shownTimings,clocks,editions,scoreText,data,runs,showEvidence});
  for (const [key, name] of Object.entries(accessNames)) {
    const button = action(name, "");
    button.id = "board-access-" + key;
    button.dataset.access = key;
    accessGroup.append(button);
  }
  for (const [value, text] of Object.entries(scoreNames)) find("board-sort").add(new Option(text, value));
  find("board-ability").add(new Option(t("All capabilities", "全部能力"), "all"));
  for (const key of matrixAxes) find("board-ability").add(new Option(key==="latency"?timingTitle:dimensions[key], key));
  for (const key of tableAxes) find("board-atlas-sort").add(new Option(key==="latency"?timingTitle:dimensions[key], key));

  const measureId = measure => measure.family + "/" + measure.metricId;
  const estimatedMeasures = new Map(estimates.rows.map(row => [row.metricId, row]));
  function modelEstimates(model, ability) {
    const scope = model.boardConfig?.runIds;
    return (estimates.byModel.get(model.id) || []).filter(row => {
      if (ability && row.ability !== ability) return false;
      if (!scope) return true;
      const required = row.transfer ? [row.transfer.source.runId, row.transfer.target.runId]
        : [row.runId, ...(row.components || []).map(part => part.runId || row.runId)];
      return required.every(id => scope.includes(id));
    }).sort((a, b) => Number(!!b.transfer) - Number(!!a.transfer));
  }
  function selectedEstimate() {
    const measure = estimatedMeasures.get(state.measure);
    return measure?.ability === state.axis ? measure : null;
  }
  function selectedMeasure() {
    return ranking.measuresFor(state.axis).find(item => measureId(item) === state.measure) || ranking.referenceMeasures[state.axis];
  }
  function transferTargets(row, measure) {
    const target = row.transfer?.target;
    if (!target || target.metricId !== measure.metricId) return false;
    const targetRuns = target.runIds || [target.runId];
    return targetRuns.some(id => runs.get(id)?.family === measure.family && (state.axisRun === "all" || state.axisRun === id));
  }

  function readState() {
    const params = new URLSearchParams(location.search);
    const allowed = {
      board:["atlas", "fdb", "capabilities"], basis:["mixed", "measured"], repeats:["latest","mean"], access:Object.keys(accessNames), clock:Object.keys(clocks), publisher:publishers.book.keys, check:publishers.book.proofTypes, coverage:["all","performance","credit","estimated"], density:["compact","detailed"], sort:Object.keys(scoreNames),
      scope:["combined", "report"], ability:["all", ...ranking.capabilities], axis:["overall", ...tableAxes],
      evidence:Object.keys(evidenceNames), proof:["measured","scored","direct"], related:["1"]
    };
    allowed.column = ["rank", "model", "overall", ...tableAxes];
    allowed.direction = ["asc", "desc"];
    for (const [key, options] of Object.entries(allowed)) {
      const value = params.get(key);
      state[key] = options.includes(value) ? value : defaults[key];
    }
    if (!params.has("board") && (params.has("sort") || params.has("scope"))) state.board = "fdb";
    // Older links use ?ability=… for a focused ranking. Only the matrix
    // owns that key when an explicit board has been selected.
    if (!params.has("board") && state.board==="atlas" && state.axis==="overall" && !state.column
        && tableAxes.includes(params.get("ability"))) {
      state.column=params.get("ability");
      state.ability="all";
    }
    if (!state.column) state.direction = "";
    if (!activeAbility() || (state.basis==="measured" && state.evidence==="estimated")) state.evidence="all";
    if(state.basis==="measured" && state.coverage==="estimated")state.coverage="all";
    const measure = params.get("measure");
    // These published links used turn-taking before initiative and control had its own column.
    if (state.axis === "turn" && measure && ranking.measuresFor("control").some(item => measureId(item) === measure)) state.axis = "control";
    state.measure = ranking.measuresFor(state.axis).some(item => measureId(item) === measure)
      || estimatedMeasures.get(measure)?.ability === state.axis ? measure : "reference";
    const selectedRun = params.get("axisRun");
    state.axisRun = ranking.referenceRuns(state.axis, selectedMeasure()).some(run => run.id === selectedRun) ? selectedRun : "all";
    state.q = params.get("q") || "";
    state.needs = needKeys(params.get("needs")).join(",");
    if (!state.needs) state.proof=defaults.proof;
    if (!state.q) state.related="";
    state.series = state.q || state.board!=="atlas" || state.axis!=="overall" ? "" : params.get("series") || "";
  }

  function setState(key, value) {
    if(key==="q"){state.series="";state.related="";}
    if(key==="coverage" && value==="credit")state.evidence="all";
    if(key==="needs" && !value)state.proof=defaults.proof;
    if ((key==="column" && state.column!==value) || key==="axis" || key==="board" ||
        (key==="basis" && value==="measured" && state.evidence==="estimated")) state.evidence="all";
    if(key==="board"){
      if(value!=="capabilities")state.ability="all";
      state.axis="overall";
      state.measure="reference";
      state.axisRun="all";
    }
    if(key==="basis" && value==="measured" && state.coverage==="estimated")state.coverage="all";
    if((key==="board"||key==="axis") && state.series){
      state.q=find("board-search").value;
      state.series="";
    }
    state[key] = value;
    if (key === "axis") state.measure = "reference";
    if (key === "axis" || key === "measure") state.axisRun = "all";
    const url = new URL(location.href);
    for (const [name, current] of Object.entries(state)) {
      if (current === defaults[name]) url.searchParams.delete(name);
      else url.searchParams.set(name, current);
    }
    // Explicitly returning to Atlas must win over any retained FDB sort settings.
    if (state.board === "atlas" && (url.searchParams.has("sort") || url.searchParams.has("scope"))) {
      url.searchParams.set("board", "atlas");
    }
    url.hash = "leaderboard";
    try { history.replaceState(null, "", url); }
    catch (error) { if (error.name !== "SecurityError") throw error; }
    update();
    window.dispatchEvent(new CustomEvent("atlas:boardchange", {detail:url.href}));
  }

  function sourceLink(run, metricId, sourceId) {
    const source = data.sources[sourceId || run.metricSources?.[metricId] || run.citation];
    return link(source.name + "\u00a0↗", source.url, true);
  }
  function inspect(model, kind, key, text, panel) {
    const button = action(text, "board-inspect");
    button.dataset.inspect = kind;
    button.dataset.model = model.id;
    if (model.boardConfig) button.dataset.boardRow = model.boardConfig.id;
    button.dataset.key = key;
    if (panel) button.dataset.report = panel.report;
    return button;
  }
  function originButton(row,full=false) {
    return publishers.badge(row,originUI.button(row,inspect(row.model,"provenance","", ""),full),full);
  }
  function estimateText(row) {
    if (row.transfer) {
      const precision = row.transfer.anchors.length === 1 ? singleAnchorFormat : multiAnchorFormat;
      return "≈ " + precision.format(row.value) + row.unit;
    }
    return estimateFormat.format(row.value) + row.unit;
  }
  function estimateLabel(row, specific = true) {
    if (row.transfer) {
      const n = row.transfer.anchors.length;
      if (!specific && n > 1) return t("Cross-dataset estimate · multiple anchors", "跨数据集估计 · 多参照");
      if (row.transfer.estimator === "local-median") {
        return t("Cross-dataset estimate · " + n + " nearest of " + row.transfer.anchorCount,
          "跨数据集估计 · " + row.transfer.anchorCount + " 个参照中邻近的 " + n + " 个");
      }
      return n === 1 ? t("Cross-dataset estimate · single anchor", "跨数据集估计 · 单参照") :
        t("Cross-dataset estimate · " + n + " anchors", "跨数据集估计 · " + n + " 个参照");
    }
    if (row.status === "standardized") return t("Reweighted", "重加权");
    return row.kind === "derived" ? t("Calculated", "推导值") : t("Estimated", "预测值");
  }
  function estimateUrl(row, selectedModel) {
    const url = new URL(location.href);
    url.search = new URLSearchParams({axis:row.ability, measure:row.metricId}).toString();
    if (state.repeats !== defaults.repeats) url.searchParams.set("repeats", state.repeats);
    if (state.access !== "all") url.searchParams.set("access", state.access);
    if (selectedModel) url.searchParams.set("q", selectedModel.name);
    else if (state.q) url.searchParams.set("q", state.q);
    url.hash = "leaderboard";
    return url.href;
  }
  function estimateButton(model, row) {
    const button = inspect(model, "estimate", row.metricId, "");
    button.classList.add("board-estimate");
    if (row.transfer) button.classList.add("board-transfer");
    button.append(el("span", "board-estimate-caption", t(...row.shortLabel) + " · " + estimateLabel(row)),
      el("strong", "", estimateText(row)));
    button.setAttribute("aria-label", [model.name, t(...row.label), estimateLabel(row), estimateText(row)].join(" · "));
    return button;
  }
  function appendEstimateButtons(cell, model, ability) {
    const [first, ...more] = modelEstimates(model, ability);
    if (!first) return;
    cell.append(estimateButton(model, first));
    if (more.length) {
      const details = el("details", "board-more-estimates");
      details.append(el("summary", "", t(more.length + (more.length === 1 ? " more calculation" : " more calculations"), "另有 " + more.length + " 项推算")));
      for (const row of more) details.append(estimateButton(model, row));
      cell.append(details);
    }
  }
  function modelHeader(model) {
    const cell = el("th", "board-model");
    cell.scope = "row";
    const name = inspect(model, "model", "", displayName(model));
    const badge = inspect(model, "license", "", accessNames[model.access]);
    badge.classList.add("board-badge", "board-" + model.access);
    badge.setAttribute("aria-label", displayName(model) + " · " + accessNames[model.access] + " · " + t("License", "许可证"));
    cell.append(name, badge);
    return cell;
  }
  function emptyCell() {
    const span = el("span", "board-missing", "—");
    span.setAttribute("aria-label", missingText);
    span.title = missingText;
    return span;
  }
  function section(titleText, note) {
    const group = el("section", "board-section");
    const head = el("div", "board-section-head");
    head.append(el("h2", "", titleText));
    if (note) head.append(el("p", "", note));
    group.append(head);
    return group;
  }
  function naturalDirection(key) {
    return ["rank", "model", "latency"].includes(key) ? "asc" : "desc";
  }
  function tableDirection() {
    return state.direction || naturalDirection(state.column || "overall");
  }
  function revealColumn(){
    if(compactOptions.matches || !tableAxes.includes(state.column))return;
    for(const cell of output.querySelectorAll("thead th[aria-sort]")){
      const frame=cell.closest(".board-scroll");
      if(frame.clientWidth)frame.scrollLeft=Math.max(0,cell.offsetLeft+cell.offsetWidth-frame.clientWidth+20);
    }
  }
  function sortAtlasColumn(button) {
    const key = button.dataset.sortColumn;
    const currentGroup = button.closest(".board-section").dataset.latencyGroup;
    const scrollLeft = button.closest(".board-scroll").scrollLeft;
    state.direction = (state.column || "overall") === key ? (tableDirection() === "asc" ? "desc" : "asc") : naturalDirection(key);
    setState("column", key);
    const section = currentGroup && [...output.children].find(node => node.dataset.latencyGroup === currentGroup);
    const next = (section || output).querySelector(`[data-sort-column="${key}"]`);
    if (next) {
      const frame=next.closest(".board-scroll");
      frame.scrollLeft = Math.max(frame.scrollLeft,scrollLeft);
      next.focus({preventScroll:true});
    }
  }
  function makeTable(title, columns, kind = "score", sortKey = state.sort) {
    const scroller = el("div", "board-scroll");
    scroller.setAttribute("role", "region");
    scroller.setAttribute("aria-label", title);
    scroller.tabIndex = 0;
    const table = el("table", "board-" + kind + "-table");
    table.setAttribute("aria-label", title);
    const head = table.createTHead().insertRow();
    for (const [key, title] of columns) {
      const cell = el("th");
      cell.scope = "col";
      cell.dataset.col = key;
      if (kind === "atlas") {
        const selected = key === (state.column || "overall");
        if (selected) cell.setAttribute("aria-sort", tableDirection() === "asc" ? "ascending" : "descending");
        const button = action(title, "board-column-sort");
        button.dataset.sortColumn = key;
        const arrow = el("span", "board-sort-arrow", selected ? (tableDirection() === "asc" ? "↑" : "↓") : "↕");
        arrow.setAttribute("aria-hidden", "true");
        button.append(arrow);
        const next = (state.column || "overall") === key ? (tableDirection() === "asc" ? "desc" : "asc") : naturalDirection(key);
        button.setAttribute("aria-label", title + " · " + (next === "asc" ? t("Sort ascending", "升序排列") : t("Sort descending", "降序排列")));
        cell.append(button);
      } else {
        cell.textContent = title;
        if (key === sortKey) cell.setAttribute("aria-sort", "descending");
      }
      if(key==="latency" && (kind==="atlas" || kind==="matrix")){
        const hint=el("small","timing-reference",t("Not scored","不计分"));
        const sort=cell.querySelector("button");
        if(sort){
          sort.setAttribute("aria-label",sort.getAttribute("aria-label")+" · "+timingTitle);
          sort.append(hint);
        }else cell.append(hint);
      }
      head.append(cell);
    }
    scroller.append(table);
    return {scroller, body:table.createTBody()};
  }

  function scoreTable(group, entries) {
    const columns = [["rank", t("Rank", "名次")], ["model", t("Model version", "模型版本")], ...Object.entries(scoreNames)];
    const {scroller, body} = makeTable(group.querySelector("h2").textContent, columns);
    for (const {model, panel, rank} of entries) {
      const tr = body.insertRow();
      tr.dataset.model = model.id;
      if (rank) tr.dataset.rank = rank;
      const rankCell = tr.insertCell();
      rankCell.dataset.col = "rank";
      if (rank) rankCell.textContent = rank;
      else rankCell.append(emptyCell());
      const modelCell = modelHeader(model);
      if (panel && (rank === null || state.scope === "combined")) {
        modelCell.append(el("small", "board-report-name", reports[panel.report]));
      }
      tr.append(modelCell);
      for (const key of Object.keys(scoreNames)) {
        const cell = tr.insertCell();
        cell.dataset.col = key;
        if (key === state.sort) cell.classList.add("board-active-score");
        const value = panel?.[scoreKey(key)];
        if (!Number.isFinite(value)) {
          cell.append(emptyCell());
          continue;
        }
        const score = inspect(model, "score", key, value.toFixed(1) + (key === "overall" ? "" : "%"), panel);
        score.dataset.score = key;
        score.title = model.name + " · " + scoreNames[key] + " · " + t("View evidence", "查看出处");
        cell.append(score);
      }
    }
    group.append(scroller);
    return group;
  }

  function byName(a,b) { return displayName(a).localeCompare(displayName(b), document.documentElement.lang); }

  function scoreText(score, estimated) {
    return (estimated ? "≈ " : "") + score.toFixed(1);
  }
  function inputCounts(observed, estimated) {
    return t("Performance inputs · " + observed + " measured · " + estimated + " estimated",
      "表现分输入 · " + observed + " 项实测 · " + estimated + " 项推算");
  }
  const conditionLabels = {
    silentP:t("Silence instruction given before the conversation (P)", "对话前给出静默指令（P）"),
    silentI:t("Silence instruction given during the conversation (I)", "对话中给出静默指令（I）")
  };
  function inputName(input) {
    return (nativeNames[input.metricId] || families[input.family] || input.family) + " · " + (conditionLabels[input.metricId] || data.metrics[input.metricId].label);
  }
  function coverageText(ability) {
    if (ability.inputs.some(i => i.jointFloor)) return ability.coveredScenarios + "/" + ability.scenarios.length +
      t(" behaviors · lower bound from a pooled report", " 个行为 · 合并报告下限");
    if (ability.inputs.some(i => i.combinedBehaviors)) return ability.coveredScenarios + "/" + ability.scenarios.length +
      t(" behaviors · includes a pair scored together", " 个行为 · 含两项合计");
    return ability.coveredScenarios + "/" + ability.scenarios.length + t(" behaviors with performance data", " 个行为有表现数据");
  }
  function measuredAbilities(row) {
    const count = ranking.boardScoreAxes.length;
    return row.measuredAxisCount + "/" + count + t(" tested here", " 项本配置实测");
  }
  function coverageSummary(row) {
    const summary = el("div", "board-fixed-coverage");
    const meter = el("div", "board-coverage-meter");
    meter.setAttribute("aria-hidden", "true");
    const labels = [];
    for (const [key, weight, label] of [
      ["measured", row.measuredWeight, t("measured", "实测")],
      ["estimated", row.estimatedWeight, t("estimated", "推算")],
      ["unknown", row.unknownWeight, t("unknown", "缺项")]
    ]) {
      const segment = el("span", "board-weight-" + key);
      segment.style.width = (100 * weight) + "%";
      meter.append(segment);
      labels.push((100 * weight).toFixed(1) + "% " + label);
    }
    summary.append(el("small", "board-coverage-key", t("Coverage by nominal test weight", "按原定权重统计覆盖率")),
      meter, el("small", "board-coverage-key", labels.join(" · ")));
    return summary;
  }
  // Keep test credit visible without drawing a performance bar or radar point.
  function creditButton(row, key) {
    const a = row.abilities[key];
    if (a.otherRecords?.length && !a.inputs.length && !a.measuredEvidence.length) {
      const button = inspect(row.model, "atlas-ability", key, t("Other setting", "其他配置"));
      button.classList.add("credit-reading","version-credit");
      button.append(el("span","credit-count",t("No points ›","不计分 ›")));
      button.title = t("Evidence belongs to another setting. No points carry over.",
        "同一版本的其他配置有实测，本配置不继承分数。");
      button.setAttribute("aria-label",[displayName(row.model),dimensions[key],button.title].join(" · "));
      return button;
    }
    const count = new Set(a.measuredEvidence.map(e => e.runId || e.supplement?.sourceUrl)).size;
    const value = scoreText(a.score, false);
    const label = t(value + " credit", "背书 " + value);
    const button = inspect(row.model, "atlas-ability", key, label);
    button.classList.add("credit-reading");
    const results = t(count + (count === 1 ? " test" : " tests"), count + " 组实测");
    const places = originUI.creditPreviews(a, key).flatMap(({run}) => {
      const result = atlasConditions.reportStanding(data, run, row.model.id);
      if (!result) return [];
      const metric = data.metrics[result.metricId];
      return [run.short + " · " + metric.label + " " + number(result.current.value, metric) +
        " · " + (result.tied ? t("Tied ", "并列 ") : "") + "#" + result.current.rank + "/" + result.peers.length];
    });
    const more = places.length ? t("Test ranks", "表内名次") : results;
    button.append(" ", el("span", "credit-count", more + " ›"));
    button.title = places.length ? places.join(" · ") : t("View the original results and why they earn test credit only.",
      "查看原始实测和未计入主榜表现分的原因。");
    button.setAttribute("aria-label", [displayName(row.model), dimensions[key], label, results, button.title].join(" · "));
    return button;
  }
  function creditResultLink(item, modelId) {
    if (item.supplement) {
      const result = item.supplement;
      return link(result.title + " · " + result.label + " " + number(result.value, result), result.sourceUrl, true);
    }
    const metric = data.metrics[item.metricId], run = runs.get(item.runId);
    return link(run.short + " · " + metric.label + " " + number(item.raw, metric), metricLink(run.id, item.metricId, modelId));
  }
  function lowestMeasurement(row) {
    const inputs = row.inputs.filter(input => input.kind === "observed" && !input.jointFloor);
    if (!inputs.length) {
      const reading = ranking.boardScoreAxes.flatMap(key => row.abilities[key].measuredEvidence)[0];
      if (!reading) return null;
      const line = creditResultLink(reading, row.model.id);
      line.prepend(t("Qualifying result · ", "背书实测 · "));
      line.className = "board-lowest-result";
      return line;
    }
    const lowest = inputs.reduce((low, input) => input.score < low.score ? input : low);
    const metric = data.metrics[lowest.metricId];
    const lowerIsBetter = metric.direction === "down";
    const name = lowest.metricId === "f3EasyPass" ? t("FDB single-step", "FDB 单步题") :
      lowest.scenarioId === "listenerFeedback" ? nativeConditions.listenerFeedback[lowest.conditionIndex] :
      lowerIsBetter ? metric.label : compactBehaviors[lowest.scenarioId] || metric.label;
    const unit = lowest.metricId === "respQual" ? "/100" : "%";
    const value = estimateFormat.format(lowest.raw) + unit + (lowerIsBetter ? " ↓" : "");
    const text = t("Lowest · ", "最低实测 · ") + name + " " + value;
    const line = lowest.repeatSelection || lowest.components?.length || lowest.combinedBehaviors
      ? inspect(row.model, "atlas-ability", lowest.axis, text + (lowest.repeatSelection?.usedRunIds.length > 1 ? t(" (report mean)", "（报告平均）") : ""))
      : link(text, metricLink(lowest.runId, lowest.metricId, row.model.id));
    line.classList.add("board-lowest-result");
    line.title = inputName(lowest) + " · " + t("Lowest direct result among the performance inputs after aligning score directions",
      "在计表现分的直接实测中，按统一得分方向选出最低项") + (lowerIsBetter ? t(" · raw value, lower is better", " · 原始值，越低越好") : "");
    return line;
  }
  function recordDetails(row) {
    const model = row.model, variant = globalThis.atlasVariantFor(model);
    const parts = [zh ? variant?.sizeZh || variant?.size : variant?.size, zh ? variant?.thinkingZh || variant?.thinking : variant?.thinking,
      zh ? variant?.conditionZh || variant?.condition : variant?.condition, configLabel(model)].filter(Boolean);
    if (!model.boardConfig) {
      const sources = new Set(row.inputs.map(input => input.sourceRunId).filter(Boolean));
      for (const ability of Object.values(row.abilities)) {
        for (const item of ability.measuredEvidence || []) if (item.runId) sources.add(item.runId);
      }
      if (sources.size === 1) {
        const source = runs.get([...sources][0]);
        if (source) parts.push(source.short || source.name);
      } else if (sources.size > 1) {
        parts.push(t(sources.size + " source tables", sources.size + " 张来源表"));
      }
    }
    return [...new Set(parts)];
  }
  function addVariantDisclosure(parent, variants, makeChildren) {
    const identity = parent.querySelector(".board-model");
    const name = zh ? variants.nameZh || variants.name : variants.name;
    const count = variants.members.length;
    const kinds = variants.kinds;
    const label = variants.totalMembers > count ?
      t(count + " of " + variants.totalMembers + " records", "共 " + variants.totalMembers + " 条，当前 " + count + " 条") :
      kinds.length === 1 && kinds[0] === "thinking" ? t(count + " reasoning settings", count + " 个思考档位") :
      kinds.length === 1 && kinds[0] === "size" ? t(count + " sizes", count + " 个尺寸") :
        t(count + " records", count + " 条记录");
    const toggle = action("", "board-variant-toggle");
    toggle.append(el("span", "board-variant-name", name), el("span", "board-variant-count", label));
    toggle.dataset.variantToggle = variants.id;
    let children;
    identity.prepend(toggle);
    const representative = identity.querySelector('[data-inspect="model"]');
    const model = variants.representative.model;
    const details = recordDetails(variants.representative);
    const variant = globalThis.atlasVariantFor(model);
    if (model.name !== name && !variant?.size && !variant?.thinking && !variant?.condition) details.unshift(model.name);
    representative.classList.add("board-representative");
    representative.textContent = (state.density==="compact" ? "" : t("Shown · ", "本行 · ")) + (details.join(" · ") || displayName(model));
    representative.title=displayName(model)+" · "+representative.textContent;
    representative.setAttribute("aria-label",representative.title);
    parent.dataset.variantGroup = variants.id;
    // A version can appear in multiple separate timing panels. Keep each
    // disclosure attached to the set of configurations currently shown there.
    const key = variants.members.map(child => child.id).sort().join("/");
    function show(open) {
      toggle.setAttribute("aria-expanded", String(open));
      if(open && !children){
        children=makeChildren();
        parent.after(...children);
        toggle.setAttribute("aria-controls",children.map(child=>child.id).join(" "));
        if(parent.isConnected)comparison.sync();
      }
      for (const child of children||[])child.hidden=!open;
      if (open) expandedVariants.add(key);
      else expandedVariants.delete(key);
    }
    show(expandedVariants.has(key));
    toggle.addEventListener("click", () => show(toggle.getAttribute("aria-expanded") !== "true"));
  }
  function atlasTable(title, note, entries) {
    const group = section(title, note);
    group.dataset.tier = entries[0].tier;
    const short={interrupt:t("Interruption","真实打断处理"),continuation:t("False stop resistance","抗误打断"),turn:t("Turn taking","话轮时机"),
      latency:clocks[state.clock]+t(" (s)","（秒）"),dialogue:t("Dialogue","对话质量"),tools:t("Tasks","任务执行"),control:t("Initiative & control","主动交互与指令控制")};
    const columns = [["rank", t("Rank", "名次")], ["model", t("Model & tested abilities", "模型与实测能力")],
      ["overall", indexName], ...tableAxes.map(key => [key, (key==="latency" || state.density==="compact") && short[key] || dimensions[key]])];
    const {scroller, body} = makeTable(title, columns, "atlas", "overall");
    function appendRow(row, modelRank = null) {
      const {model} = row;
      const tr = body.insertRow();
      Object.assign(tr.dataset, {model:row.id, sourceModel:model.id, tier:row.tier, coverage:row.axisCount, measuredAbilities:row.measuredAxisCount,
        measured:row.observedCount, estimated:row.estimatedCount, families:row.sourceFamilies.length});
      const rankCell = tr.insertCell(); rankCell.dataset.col = "rank";
      if (row.rank) {
        const rank = modelRank ?? row.rank;
        tr.dataset.configRank = row.rank;
        tr.dataset.rank = rank;
        if (row.tier === "composite") tr.dataset.atlasRank = rank;
        if (modelRank !== null) {
          tr.dataset.groupRank = rank;
          rankCell.append(el("span","ranking-number",String(rank)));
        } else rankCell.append(el("small", "board-rank-scope", t("Variant", "配置")));
        comparison.addCheck(rankCell,row);
      } else {rankCell.append(emptyCell());if(row.tier==="evidence")comparison.addCheck(rankCell,row);}
      const identity = modelHeader(model);
      const counts = Object.values(row.abilities).reduce((count, ability) => ({
        used:count.used + ability.coveredScenarios, total:count.total + ability.scenarios.length
      }), {used:0,total:0});
      tr.dataset.coveredScenarios = counts.used;
      tr.dataset.totalScenarios = counts.total;
      const coverage=el("small","board-atlas-coverage",measuredAbilities(row));
      if(state.density==="compact")coverage.textContent=row.measuredAxisCount+"/"+ranking.boardScoreAxes.length+t(" tested"," 已测");
      coverage.title=measuredAbilities(row);
      identity.append(coverage,originButton(row));
      if (Number.isFinite(row.score)) {
        const alternate = row.inputs.filter(input => input.kind === "observed" && input.routeStatus === "alternate");
        if (alternate.length) {
          const protocols = [...new Set(alternate.map(nativeProtocol))];
          const native = link(t("Measured on ", "实测口径 · ") + protocols.join(" / "), "#atlas-method");
          native.className = "board-native-protocol";
          native.title = alternate.map(input => compactBehaviors[input.scenarioId] + " · " + nativeProtocol(input)).join(" / ");
          identity.append(native);
        }
        const lowest = lowestMeasurement(row);
        if (lowest) identity.append(lowest);
      }
      if (row.configurationConflict) identity.append(el("small", "board-atlas-coverage",
        t("Conflicting test configurations", "受测配置不一致")));
      tr.append(identity);
      const total = tr.insertCell(); total.dataset.col = "overall";
      total.append(el("span", "board-phone-label", indexName));
      if (Number.isFinite(row.score)) {
        const value = row.inputs.length ? scoreText(row.score, row.estimatedCount) : "—";
        const button = inspect(model, "atlas-score", "overall", value);
        button.setAttribute("aria-label", [displayName(model), indexName, value, inputCounts(row.observedCount, row.estimatedCount)].join(" · "));
        total.append(button);
        total.dataset.evidence = !row.inputs.length ? "credit" : row.estimatedCount ? "estimated" : "observed";
        const behaviorCount = counts.used + "/" + counts.total;
        if (!row.inputs.length) {
          total.append(el("small", "board-credit-only", t("Evidence only", "仅实测背书")));
        } else {
          const count=el("small","board-score-basis board-coverage-label",t(behaviorCount+" behaviors",behaviorCount+" 个行为"));
          const weight=(100*row.measuredWeight).toFixed(1)+"%";
          const direct=el("small","board-measured-weight",weight+t(" measured"," 实测"));
          direct.title=t("Directly scored coverage by nominal weight","可计表现的实测覆盖率，按名义权重统计")+" · "+count.textContent;
          direct.setAttribute("aria-label",direct.title+" · "+weight);
          total.append(count,direct);
          if (row.inputs.some(i=>i.jointFloor)) total.append(el("small","board-score-basis floor-tag",t("Joint floor","含合计下限")));
          if (row.estimatedCount) total.append(el("small", "board-score-basis board-split-estimated",
            t(row.estimatedCount+" estimated inputs",row.estimatedCount+" 项推算输入")));
        }
        const radar=inspect(model,"radar","",t("Radar","雷达图"));
        radar.classList.add("open-radar");
        radar.setAttribute("aria-label",t("Ability radar for ","能力雷达图 · ")+displayName(model));
        if(row.inputs.length)total.append(radar);
      } else total.append(el("span", "board-missing", t("Unranked", "未入榜")));
      for (const key of tableAxes) {
        const ability = row.abilities[key];
        const cell = tr.insertCell();
        cell.dataset.capability = key;
        if (key === "extensions") cell.dataset.col = key;
        cell.append(el("span", "board-phone-label", key==="latency"?short.latency:dimensions[key]));
        if(key===state.column)cell.classList.add("board-active-metric");
        if (ability.scenarios.length) {
          cell.dataset.coveredScenarios = ability.coveredScenarios;
          cell.dataset.totalScenarios = ability.scenarios.length;
        }
        if (key === "latency" && shownTimings.has(row.id)) {
          const timing = shownTimings.get(row.id);
          cell.dataset.status = "raw-only";
          cell.dataset.timingRun = timing.runId;
          cell.dataset.timingMetric = timing.metricId;
          const value = number(timing.value, timing.metric);
          const detail = link(value, metricLink(timing.runId, timing.metricId, model.id));
          detail.className = "board-timing-value";
          detail.title = [timing.configuration || model.name, timing.metric.label, value, timing.run.name, timing.metric.definition].join(" · ");
          detail.setAttribute("aria-label", detail.title);
          cell.append(detail, el("small", "board-timing-label",state.density==="compact"?timing.run.short:timing.metric.label));
          if (timing.configuration && timing.configuration !== model.name)
            cell.append(el("small", "board-timing-label", timing.configuration));
          if (timing.count > 1) {
            const all = inspect(model, "atlas-ability", key, t("All " + timing.count, "全部 " + timing.count + " 项"));
            all.classList.add("board-timing-more");
            cell.append(all);
          }
        } else if(key==="latency"){
          cell.dataset.status="unmeasured";
          cell.append(emptyCell());
          if(model.evidence.latency.length){
            const other=inspect(model,"atlas-ability",key,t("Other times","其他计时"));
            other.classList.add("board-timing-more");
            cell.append(other);
          }
        } else if (Number.isFinite(ability?.score)) {
          const estimated = ability.inputs.filter(input => input.kind === "estimated").length;
          cell.dataset.status = estimated ? "estimated" : "derived";
          cell.dataset.evidence = !ability.inputs.length ? "credit" : estimated ? "estimated" : "observed";
          if (!ability.inputs.length) cell.append(creditButton(row, key));
          else {
            const value = scoreText(ability.score, estimated);
            const button = inspect(model, "atlas-ability", key, value);
            button.setAttribute("aria-label", [displayName(model), dimensions[key], value, ...ability.inputs.map(inputName)].join(" · "));
            const meter = el("span","ability-meter");
            meter.setAttribute("aria-hidden","true");
            meter.style.setProperty("--share",Math.max(0,Math.min(100,ability.score))+"%");
            cell.append(button,meter);
          }
        } else if (ability?.otherRecords?.length) {
          cell.dataset.status="unmeasured";
          cell.dataset.evidence="version";
          cell.append(creditButton(row,key));
        } else if (model.evidence[key]?.length) {
          cell.dataset.status = "raw-only";
          cell.append(inspect(model, "atlas-ability", key, statusText["raw-only"]));
        } else {
          cell.dataset.status = "unmeasured";
          if (key === "extensions") cell.append(inspect(model, "atlas-ability", key, statusText.unmeasured));
          else cell.append(state.density==="compact"?emptyCell():el("span", "board-missing", statusText.unmeasured));
        }
        if (key===activeAbility() && ability.inputs.length){
          const details=el("small","focus-coverage",ability.coveredScenarios+"/"+ability.scenarios.length+t(" behaviors"," 个行为"));
          details.title=coverageText(ability);
          cell.append(details);
        }
        if (ability.scenarios.length) {
          cell.dataset.directlyTested = String(ability.measuredEvidence.length > 0);
          if (ability.inputs.length && Number.isFinite(ability.score)) {
            const status = ability.inputs.some(v=>v.jointFloor) ? t("Lower bound", "单项下限") :
              ability.inputs.some(v=>v.kind==="estimated") ? t("Includes estimate", "含推算") : t("Measured", "实测");
            cell.append(el("small", "board-scenario-count", status));
          }
        }
        if (ability.inputs.some(input => input.metricId === "f3EasyPass"))
          cell.append(el("small", "board-scenario-caption", t("FDB single-step subset", "FDB 单步子集")));
        if (key === "extensions") {
          const measured = measuredExtensions(model);
          cell.dataset.measuredAreas = measured.length;
          if (measured.length) cell.append(el("small", "board-scenario-count", coverageText(ability)),
            el("small", "board-scenario-caption", t("Tested · ", "实测 · ") + measured.map(axis => extensionLabels[axis]).join(t(", ", "、"))));
        }
        if (state.basis === "mixed") appendEstimateButtons(cell, model, key);
      }
      // On phones the selected sort metric stays visible even when collapsed.
      if(state.density==="compact"){
        const cardKey=(modelRank===null?"variant-":"release-")+row.id;
        const toggle=action("", "board-card-toggle");
        const controls=[];
        for(const cell of tr.querySelectorAll("td[data-capability]")){
          if(cell.dataset.capability!==state.column){
            cell.id="ability-"+cardKey+"-"+cell.dataset.capability;
            controls.push(cell.id);
          }
        }
        toggle.setAttribute("aria-controls",controls.join(" "));
        function setCard(open){
          tr.classList.toggle("card-open",open);
          toggle.setAttribute("aria-expanded",String(open));
          const text=open?t("Less","收起"):t("Details","详情");
          toggle.textContent=text;
          toggle.setAttribute("aria-label",text+" · "+displayName(model));
          if(open)expandedCards.add(cardKey);else expandedCards.delete(cardKey);
        }
        setCard(expandedCards.has(cardKey));
        toggle.addEventListener("click",()=>setCard(!tr.classList.contains("card-open")));
        total.append(toggle);
      }
      return tr;
    }
    const summaries = globalThis.groupAtlasVariants([...atlasRows().values()], entries);
    if (!state.column || state.column === "overall") {
      // A filtered record can differ from the overall leader. Default order
      // and an explicitly shared score sort must use the same visible score.
      const direction=tableDirection()==="asc"?1:-1;
      summaries.sort((a,b)=>direction*(a.representative.score-b.representative.score) ||
        a.rank-b.rank || a.id.localeCompare(b.id,"en"));
    } else if (state.column === "rank") {
      const direction = tableDirection() === "desc" ? -1 : 1;
      summaries.sort((a,b) => direction * (a.rank - b.rank) || b.leader.score - a.leader.score ||
        a.id.localeCompare(b.id));
    } else if (state.column === "model") {
      const name = group => zh ? group.nameZh || group.name : group.name;
      const direction = tableDirection() === "asc" ? 1 : -1;
      summaries.sort((a,b) => direction * name(a).localeCompare(name(b), document.documentElement.lang) || a.rank - b.rank);
    }
    for (const variants of summaries) {
      displayedRows.push(variants);
      const parent = appendRow(variants.representative, variants.rank);
      review.decorate(parent,variants);
      alternateSetting(parent,variants);
      if (variants.leader.id !== variants.representative.id) {
        const leader = variants.leader;
        parent.querySelector('[data-col="rank"]').append(el("small", "board-rank-scope",
          t("Filtered", "筛选中")));
        const label = t("Full-board leader · ", "全榜代表 · ") + displayName(leader.model) + " · " + scoreText(leader.score, leader.estimatedCount);
        const button = inspect(leader.model, "atlas-score", "overall", label);
        button.dataset.globalLeader = leader.id;
        button.classList.add("board-rank-leader");
        parent.querySelector(".board-model").append(button);
      }
      if (variants.members.length === 1) {
        if (variants.totalMembers > 1) {
          const model = variants.representative.model, name = displayName(model).toLowerCase();
          const extra = recordDetails(variants.representative).filter(label => !name.includes(label.toLowerCase()));
          extra.push(t("1 of " + variants.totalMembers + " records", "共 " + variants.totalMembers + " 条，当前 1 条"));
          parent.querySelector('[data-inspect="model"]').after(el("small", "board-variant-setting", extra.join(" · ")));
        }
        continue;
      }
      const makeChildren=()=>variants.members.map(member => {
        const child = appendRow(member);
        child.id = "board-variant-" + member.id;
        child.dataset.variantMember = variants.id;
        const name = displayName(member.model).toLowerCase();
        const extra = recordDetails(member).filter(label => !name.includes(label.toLowerCase()));
        if (extra.length) child.querySelector('[data-inspect="model"]').after(el("small", "board-variant-setting", extra.join(" · ")));
        return child;
      });
      addVariantDisclosure(parent, variants, makeChildren);
    }
    group.append(scroller);
    return group;
  }

  function renderAtlas(list) {
    if (selectedEstimate()) return renderEstimateTable(list, selectedEstimate());
    if (state.axis !== "overall") return renderReferenceTables(list);
    const board = atlasRows();
    const rows = list.map(model => board.get(boardId(model)));
    if (state.column === "latency") return latencyTables(rows.filter(r=>r.inputs.length));
    const sorted=state.column && state.column!=="overall" && state.column!=="rank";
    const note = sorted || state.needs || state.q || state.series ? t("# keeps the overall Atlas rank.","# 保留全榜综合名次。") : compactOptions.matches ? t("Select two to compare","勾选两行对比") :
      t("Select two to compare. Arrows track the previous release. Measured % shows coverage by weight.",
      "勾选两行对比。箭头表示较上版名次变化，实测比例按权重统计。");
    if (state.column) {
      const key = state.column;
      const direction = tableDirection() === "asc" ? 1 : -1;
      const value = row => key === "rank" ? row.rank : key === "overall" ? row.score : row.abilities[key]?.score;
      rows.sort((a,b) => {
        if (key === "model") return direction * byName(a.model,b.model) || a.id.localeCompare(b.id);
        const v = value(a), w = value(b);
        if (Number.isFinite(v) !== Number.isFinite(w)) return Number.isFinite(v) ? -1 : 1;
        return (Number.isFinite(v) ? direction * (v - w) : 0) ||
          (a.rank ?? Infinity) - (b.rank ?? Infinity) || byName(a.model,b.model);
      });
    } else rows.sort((a,b) => a.rank - b.rank || b.score - a.score || a.id.localeCompare(b.id));
    const group = atlasTable(activeAbility()?dimensions[state.column]:t("Atlas composite ranking", "Atlas 综合排名"), note, rows);
    group.querySelector(".board-section-head").append(link(t("Ranking stability", "排名稳定性"), "#reliability"));
    return [group];
  }
  function latencyTables(rows) {
    const panels = new Map(), missing = [];
    for (const row of rows) {
      const timing = shownTimings.get(row.id);
      if (!timing) { missing.push(row); continue; }
      const key = JSON.stringify([timing.runId, timing.metricId, timing.cohort || timing.condition]);
      if (!panels.has(key)) panels.set(key, {timing, entries:[]});
      panels.get(key).entries.push(row);
    }
    const sorted = [...panels.values()].sort((a,b) =>
      a.timing.runId.localeCompare(b.timing.runId) || a.timing.metricId.localeCompare(b.timing.metricId) ||
      a.timing.condition.localeCompare(b.timing.condition));
    const direction = tableDirection() === "asc" ? 1 : -1;
    const groups = sorted.map(({timing, entries}) => {
      entries.sort((a,b) => direction * (shownTimings.get(a.id).value - shownTimings.get(b.id).value) || byName(a.model,b.model));
      const title = [timing.run.name, timing.metric.label, timing.condition].filter(Boolean).join(" · ");
      const note = timing.cohort
        ? t("Each model appears once in this timing group. Rows are sorted by the displayed record’s latency and retain their global model rank.",
          "同一计时组内每个模型列一次，按本行记录的实测延迟排序，保留模型全榜名次。")
        : t("Sorted readings within this report only. Hardware, precision, network or samples may differ. No verified speed ranking.",
          "仅按同一报告的原始读数排序。硬件、精度、网络或有效样本可能不同，不能据此判断模型速度排名。");
      const section = atlasTable(title, note, entries);
      section.dataset.latencyGroup = JSON.stringify([timing.runId, timing.metricId, timing.cohort || timing.condition]);
      return section;
    });
    if (missing.length) groups.push(atlasTable(t("No matching timing · ", "缺少此项计时 · ")+clocks[state.clock],
      t("Only the selected clock is shown. Open each record for other timings.", "仅展示所选计时口径。可点开每条记录查看其他计时实测。"), missing.sort((a,b)=>byName(a.model,b.model))));
    return groups;
  }
  // Count models once per raw metric across eligible reports, without
  // combining the reported values or equating different test protocols.
  function measurementOptions(list){
    const native=find("board-native-measure");
    const measures=ranking.measuresFor(state.axis);
    const readings=new Map();
    for(const model of list)for(const item of model.evidence[state.axis]){
      if(!Number.isFinite(item.value))continue;
      if(!readings.has(item.metricId))readings.set(item.metricId,[]);
      readings.get(item.metricId).push([item.runId,model.id]);
    }
    const options=measures.map((item,index)=>{
      const reports=new Set(ranking.referenceRuns(state.axis,item).map(run=>run.id));
      const count=new Set((readings.get(item.metricId)||[]).filter(([id])=>reports.has(id)).map(([,id])=>id)).size;
      const option=new Option(inputName(item)+"  ("+count+")",index?measureId(item):"reference");
      option.dataset.measuredCount=count;
      option.dataset.measure=measureId(item);
      return option;
    });
    const actual=el("optgroup");
    actual.label=t("Measurements · number of matching models","原始实测 · 括号内为匹配模型数");
    actual.append(...options);
    native.replaceChildren(actual);
    const calculated=el("optgroup");
    calculated.label=t("Calculated results","推算结果");
    for(const row of estimatedMeasures.values()){
      if(row.ability===state.axis)calculated.append(new Option(t(...row.label)+" · "+estimateLabel(row,false),row.metricId));
    }
    if(calculated.childElementCount)native.append(calculated);
    native.value=state.measure===measureId(measures[0])?"reference":state.measure;
  }
  function measurementGap(estimated=false){
    const panel=el("div","board-empty measurement-gap");
    panel.append(el("strong","",estimated?t("No matching estimate for this metric.","当前指标没有匹配的推算结果。"):
      t("No matching measurements for this metric and experiment.","当前指标和实验没有匹配的实测。")));
    const native=find("board-native-measure");
    const options=[...native.options].filter(o=>Number(o.dataset.measuredCount)>0 && (!o.selected || state.axisRun!=="all"));
    if(options.length){
      panel.append(el("p","",t("Measured alternatives for the same ability · ","同一能力下还有实测的指标 · ")+dimensions[state.axis]));
      const buttons=el("div","measurement-alternatives");
      for(const option of options.slice(0,4)){
        const button=action(option.text+" →","");
        button.dataset.switchMeasure=option.value;
        button.addEventListener("click",()=>{
          setState("measure",option.value);
          native.focus();
        });
        buttons.append(button);
      }
      panel.append(buttons);
      if(options.length>4)panel.append(el("p","",t("All "+options.length+" are listed in Measure above.","上方「具体指标」可查全部 "+options.length+" 项。")));
    }
    if(state.q || state.access!=="all")panel.append(clearFilters());
    return panel;
  }

  function renderEstimateTable(list, measure) {
    const group = section(t(...measure.label), t(...measure.method));
    group.dataset.estimateMeasure = measure.metricId;
    const {scroller, body} = makeTable(t(...measure.label), [
      ["model", t("Model version", "模型版本")],
      ["value", measure.transfer ? t("Estimated result", "目标估分") : estimateLabel(measure)],
      ["calculation", measure.transfer ? t("Shared models", "共同参照模型") : t("Calculation", "计算过程")]
    ], "estimate", null);
    for (const model of list) {
      for (const result of modelEstimates(model, state.axis).filter(row => row.metricId === measure.metricId)) {
        const row = body.insertRow();
        row.dataset.model = model.id;
        row.append(modelHeader(model));
        const value = inspect(model, "estimate", result.metricId, estimateText(result));
        row.insertCell().append(value);
        const calculation = row.insertCell();
        if (result.transfer) {
          calculation.append(el("small", "board-transfer-summary", estimateLabel(result)),
            result.transfer.anchors.map(anchor => models.get(anchor.modelId).name).join(t(", ", "、")));
        } else calculation.textContent = result.formula;
      }
    }
    if (!body.rows.length) return [measurementGap(true)];
    group.querySelector(".board-section-head").append(link(t("Calculation and validation", "推算方法与验证"), measure.transfer ? "#transfer-method" : "#estimation-method"));
    group.append(scroller);
    return [group];
  }

  function renderReferenceTables(list) {
    const axis = state.axis;
    const measure = selectedMeasure();
    const metricId = measure.metricId;
    const visible = new Set(list.map(model => model.id));
    const sections = [];
    for (const run of ranking.referenceRuns(axis, measure)) {
      if (state.axisRun !== "all" && run.id !== state.axisRun) continue;
      const {rankedGroups, unranked} = ranking.referenceGroups(axis, run, metricId);
      for (const entries of [...rankedGroups, unranked]) {
        const included = entries.filter(row => visible.has(row.model.id));
        if (!included.length) continue;
        const matched = entries !== unranked;
        const cohort = matched && run.family === "act" ? run.rows.find(row => row.model === entries[0].model.id)?.cohort : null;
        const title = [run.name, cohort, matched ? t("Matched conditions", "可比条件组") : t("Reported measurements", "原表实测")].filter(Boolean).join(" · ");
        const sectionNode = section(title, matched
          ? t("Ranks use the published values within this group. Every pair meets the conditions for this metric.",
            "组内按原始数值排名，组内每一对模型均满足该指标的可比条件。")
          : t("Source order. These rows have no verified comparison group for this metric. Inspect the setups before comparing individual values.",
            "按来源顺序显示。这些行尚无适用于该指标的已核实可比组，可展开各行查看评测条件。"));
        sectionNode.dataset.run = run.id;
        const columns = [["rank", t("Group rank", "组内名次")], ["model", t("Model version", "模型版本")],
          ["value", data.metrics[metricId].label], ["setup", t("Comparison conditions", "比较条件")]];
        const {scroller, body} = makeTable(title, columns, "condition", null);
        for (const {model, value, rank} of included) {
          const row = body.insertRow(); row.dataset.model = model.id;
          if (rank !== null) row.dataset.rank = rank;
          row.insertCell().textContent = rank !== null ? rank + "/" + entries.length : "—";
          row.append(modelHeader(model));
          row.insertCell().append(link(number(value, data.metrics[metricId]), metricLink(run.id, metricId, model.id)));
          const setup = row.insertCell();
          appendConditions(setup, run, model);
          const otherModels = run.rows.filter(other => other.model !== model.id && models.has(other.model)
            && Number.isFinite(other.values[run.metrics.indexOf(metricId)]));
          if (otherModels.length) {
            const comparisons = el("details", "board-conditions board-peer-comparisons");
            comparisons.append(el("summary", "", t("Compare two setups", "逐对核对条件")));
            for (const other of otherModels) {
              const verdict = globalThis.atlasConditions.compare(run, metricId, model.id, other.model, zh);
              const pair = new URL(metricLink(run.id, metricId, model.id));
              pair.searchParams.set("pair", run.id); pair.searchParams.set("b", other.model); pair.hash = "compare";
              comparisons.append(el("p", "", verdict.label + " · "), link(models.get(other.model).name, pair.href),
                el("small", "", verdict.reason));
            }
            setup.append(comparisons);
          }
        }
        sectionNode.querySelector(".board-section-head").append(sourceLink(run, metricId));
        sectionNode.append(scroller);
        sections.push(sectionNode);
      }
    }
    for (const item of estimatedMeasures.values()) {
      if (transferTargets(item, measure) &&
          list.some(model => modelEstimates(model, axis).some(row => row.metricId === item.metricId))) {
        sections.push(...renderEstimateTable(list, item));
      }
    }
    if (!sections.length) sections.push(measurementGap());
    return sections;
  }
  function renderScores(list) {
    const visible = new Set(list.map(m => m.id));
    const groups = [];
    const seen = new Set();
    const scope = state.scope === "combined" ? [null] : ranking.reports;
    for (const report of scope) {
      const ranked = ranking.ranked(scoreKey(state.sort), report).filter(entry => visible.has(entry.id));
      if (!ranked.length) continue;
      ranked.forEach(entry => seen.add(entry.id));
      const title = report ? reports[report] : t("Atlas three-part score from FDB", "基于 FDB 的 Atlas 三项综合分");
      const note = report ? t("Models with all three measures in this report.", "该报告中具备全部三项结果的模型。")
        : t("Provisional ranking across reports. Test setups can differ.", "跨报告暂列，受测配置可能不同。");
      groups.push(scoreTable(section(title, note), ranked));
    }
    const rest = list.filter(model => !seen.has(model.id)).sort(byName);
    if (rest.length) {
      const title = t("Partial coverage", "尚无完整综合分") + " · " + rest.length;
      const other = section(title, t("Available FDB measures are shown. Three measures from a matched pair of reports are required for a rank.", "表中保留已有 FDB 数值。三项结果需来自相匹配的一组报告，才能得到名次。"));
      const entries = rest.map(model => ({model, panel:model.fdb, rank:null}));
      groups.push(scoreTable(other, entries));
    }
    return groups;
  }

  function behaviorGroups(readings, key) {
    const grouped = new Map();
    for (const reading of readings) {
      if (reading.components) continue; // Show only original columns in the raw experiment list.
      const {family} = runs.get(reading.runId);
      const id = family + "/" + reading.metricId; // Group only identical protocol columns.
      if (!grouped.has(id)) grouped.set(id, {family, metricId:reading.metricId, readings:[]});
      grouped.get(id).readings.push(reading);
    }
    const reference = ranking.referenceMeasures[key];
    const isReference = group => group.family === reference.family && group.metricId === reference.metricId;
    return Array.from(grouped.values()).sort((a,b) => Number(isReference(b)) - Number(isReference(a)));
  }
  function measureButton(model, key, group) {
    const {family, metricId, readings} = group;
    const metric = data.metrics[metricId];
    const show = inspect(model, "capability", key, "");
    show.dataset.family = family;
    show.dataset.metric = metricId;
    const value = readings.length === 1 ? number(readings[0].value, metric)
      : t(readings.length + " experiments", readings.length + " 组实验");
    const label = (families[family] || family) + " · " + metric.label;
    show.append(el("strong", "", value), el("small", "", label));
    show.setAttribute("aria-label", model.name + " · " + label + " · " + value);
    return show;
  }
  function renderMatrix(list) {
    const dimensionsShown = state.ability === "all" ? matrixAxes : [state.ability];
    const title = t("Evidence by capability", "各项能力的公开结果");
    const sectionNode = section(title, t("Each measure is listed with its protocol. Expand a cell to see more behaviors, then select a result for its definition and source.", "每个实测指标均标明协议。展开单元格可看其他行为，点击结果可查看定义、条件和出处。"));
    const columns = [["model", t("Model version", "模型版本")], ...dimensionsShown.map(key => [key, dimensions[key]])];
    const {scroller, body} = makeTable(title, columns, "matrix", null);
    const ordered = [...list].sort((a, b) => {
      if (state.ability !== "all") {
        const aHasValue = a.evidence[state.ability].length > 0;
        const bHasValue = b.evidence[state.ability].length > 0;
        if (aHasValue !== bHasValue) return aHasValue ? -1 : 1;
      }
      return b.coverage - a.coverage || byName(a, b);
    });
    for (const model of ordered) {
      const tr = body.insertRow();
      tr.dataset.model = model.id;
      const head = modelHeader(model);
      const coverage = model.coverage + "/" + ranking.capabilities.length;
      head.append(el("small", "board-coverage", t(coverage + " capabilities", "覆盖 " + coverage + " 项能力")));
      tr.append(head);
      for (const key of dimensionsShown) {
        const cell = tr.insertCell();
        cell.dataset.capability = key;
        const [first, ...more] = behaviorGroups(model.evidence[key], key);
        if (!first) {
          appendEstimateButtons(cell, model, key);
          if (!cell.children.length) cell.append(el("span", "board-missing", statusText.unmeasured));
          continue;
        }
        cell.append(measureButton(model, key, first));
        if (more.length) {
          const detail = el("details", "board-matrix-measures");
          detail.append(el("summary", "", t(more.length + (more.length === 1 ? " other measure" : " other measures"), "另有 " + more.length + " 项指标")));
          for (const group of more) detail.append(measureButton(model, key, group));
          cell.append(detail);
        }
        appendEstimateButtons(cell, model, key);
      }
    }
    sectionNode.append(scroller);
    return [sectionNode];
  }

  function appendConditions(container, run, model) {
    const details = el("details", "board-conditions");
    details.append(el("summary", "", t("Inspect setup", "查看测试条件")));
    const facts = el("dl");
    for (const [name, value] of globalThis.atlasConditions.describe(run, model.id, zh)) {
      facts.append(el("dt", "", name), el("dd", "", value));
    }
    const sources = el("div", "board-profile-sources");
    for (const item of globalThis.atlasConditions.conditionSources(run, model.id, zh)) {
      sources.append(link(item.name + " ↗", item.url, true));
    }
    details.append(facts, sources);
    container.append(details);
  }

  const basisShortcut=document.getElementById("quick-basis");
  const nextBasis=()=>state.basis==="measured"?"mixed":"measured";
  basisShortcut?.addEventListener("click",event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    state.board="atlas";state.axis="overall";state.measure="reference";state.axisRun="all";
    setState("basis",nextBasis());
  });
  function refreshBasisShortcut(){
    if(!basisShortcut)return;
    const href=new URL(location.href);
    for(const key of ["axis","axisRun","measure","sort","scope","board","versus","revision","example"])href.searchParams.delete(key);
    if(nextBasis()==="measured"){
      href.searchParams.set("basis","measured");
      if(state.coverage==="estimated")href.searchParams.delete("coverage");
      if(state.evidence==="estimated")href.searchParams.delete("evidence");
    }else href.searchParams.delete("basis");
    href.hash="leaderboard";
    basisShortcut.href=href.href;
    basisShortcut.textContent=state.basis==="measured"?t("Include estimates","加入推算"):t("Measured only","只看实测");
  }
  // The focus filter classifies the row already shown for each release. It
  // must never promote a better-scoring setting from another experiment.
  const evidenceNames={
    all:t("All","全部"), measured:t("Measured score","实测表现分"),
    estimated:t("Includes estimates","含推算"), credit:t("Tested, no Atlas performance score","有实测，未计表现分"),
    missing:t("No score","暂无分数")
  };
  function activeAbility(){
    return state.coverage!=="credit" && state.board==="atlas" && state.axis==="overall" && ranking.boardScoreAxes.includes(state.column)
      ? state.column : null;
  }
  function evidenceFor(ability){
    if(!Number.isFinite(ability?.score))return "missing";
    if(!ability.inputs.length)return "credit";
    return ability.inputs.some(input=>input.kind==="estimated")?"estimated":"measured";
  }
  const needKeys=value=>ranking.boardScoreAxes.filter(key=>(value||"").split(",").includes(key));
  const boardSearch=new Map();
  for(const [id,model] of boardModels){
    const v=atlasVariantFor(model);
    const terms=atlasSearch.index([model.name,model.boardConfig?.label,model.boardConfig?.labelZh,model.profile.provider,
      ...(model.profile.aliases||[]),v.name,v.nameZh,v.size,v.thinking,v.thinkingZh,v.condition,v.conditionZh]);
    boardSearch.set(id,{terms,series:v.id,names:[v.name,v.nameZh].filter(Boolean).map(atlasSearch.versionKey)});
  }
  // Decide exact version matches from the release catalogue, never from the
  // access filter. A blocked version must not silently fall back to another.
  function selectSettings(filters=state){
    const rows=[...atlasRows().values()];
    const term=filters.q.trim(),matches=atlasSearch.compile(term);
    const token=atlasSearch.versionKey(term);
    const matchesVersion=/\d/.test(token);
    const exact=new Set(),broad=new Set();
    const candidates=rows.filter(row=>{
      if((!row.rank && row.tier!=="evidence" && row.tier!=="verification") || atlasRecordTrack(row.model)!=="release")return false;
      const doc=boardSearch.get(row.id);
      if(filters.series)return doc.series===filters.series;
      if(!term)return true;
      const same=matchesVersion && doc.names.includes(token);
      if(!same && !matches(doc.terms))return false;
      if(same)exact.add(doc.series);
      broad.add(doc.series);
      return true;
    });
    const canExpand=exact.size===1 && broad.size>1;
    const scoped=candidates.filter(row=>(filters.access==="all" || row.model.access===filters.access) &&
      (!canExpand || filters.related || exact.has(boardSearch.get(row.id).series)));
    const keys=needKeys(filters.needs),key=activeAbility();
    const eligible=keys.length?scoped.filter(row=>atlasMeetsNeeds(row,keys,filters.proof)):scoped;
    const totals={all:0,measured:0,estimated:0,credit:0,missing:0};
    // The single-column evidence chips classify the displayed representative.
    // They never cherry-pick a different member to fill a missing score.
    const screen=groups=>publishers.book.screen(groups,filters.publisher,filters.check);
    const awaiting=screen(groupAtlasVariants(rows,eligible,"awaiting"));
    const matched=screen(groupAtlasVariants(rows,eligible));
    const evidenceMatches=term && ["all","credit"].includes(filters.coverage) && filters.evidence==="all" ?
      matched.filter(g=>!g.representative.inputs.length):[];
    const pool=filters.coverage==="credit"?awaiting:matched.filter(g=>g.representative.tier==="composite");
    const groups=pool.filter(({representative:row})=>{
      if(filters.coverage==="performance" && !row.inputs.length ||
        filters.coverage==="credit" && row.inputs.length ||
        filters.coverage==="estimated" && !row.estimatedCount)return false;
      totals.all++;
      if(!key)return true;
      const current=evidenceFor(row.abilities[key]);
      totals[current]++;
      return filters.evidence==="all" || filters.evidence===current;
    });
    const holds=eligible.filter(r=>r.tier==="verification" && publishers.book.matches(r,filters.publisher,filters.check));
    return {groups,totals,canExpand,scoped,eligible,awaiting,evidenceMatches,holds};
  }

  const needsDialog=find("needs-dialog"),needsProof=find("needs-proof"),needsButton=find("board-require");
  const proofNames={
    measured:t("Measured scores","纯实测表现分"),scored:t("Performance scores","有表现分"),direct:t("Direct tests","有实测背书")
  };
  const boxes=ranking.boardScoreAxes.map(key=>{
    const label=el("label"),box=el("input"),n=el("span","needs-number");
    box.type="checkbox";box.value=key;
    label.append(box,el("span","",dimensions[key]),n);
    find("needs-options").append(label);
    return {box,n};
  });
  const chosenKeys=()=>boxes.filter(item=>item.box.checked).map(item=>item.box.value);
  const releaseCount=n=>t(n+(n===1?" release":" releases"),n+" 个系列");
  function previewNeeds(){
    const keys=chosenKeys(),proof=needsProof.value;
    const query={...state,proof,needs:keys.join(",")};
    const count=selectSettings(query).groups.length;
    find("proof-detail").textContent=proof==="measured"
      ?t("At least one scored behavior per ability, with no estimates. Measured zero counts.",
        "每项至少一个行为计入表现分，且该项不含推算。实测为零也算。")
      :proof==="direct"
        ?t("A direct test on this setting qualifies, even with no performance points. Other settings cannot satisfy this filter.",
          "当前配置有直接实测即可，包括未计入表现分的实测。同版其他配置的背书不满足此筛选。")
        :state.basis==="measured"
          ?t("Estimates are off on this board. Only measured scores qualify.","当前榜单已关闭推算，仅计入实测表现分。")
          :t("At least one scored behavior per ability. Estimated inputs count.","每项至少一个行为计入表现分，推算也算。");
    for(const {box,n} of boxes){
      const total=box.checked?count:selectSettings({...query,needs:[...keys,box.value].join(",")}).groups.length;
      n.textContent=String(total);
      n.classList.toggle("none-left",!total);
    }
    find("needs-alert").textContent=count?"":t("No match. Remove a requirement or see which filters to relax.","暂无匹配。可取消一项，或查看哪些条件可以放宽。");
    find("apply-needs").textContent=count?t("Show ","查看 ")+releaseCount(count):t("See why · 0","查看原因 · 0");
  }
  needsButton.addEventListener("click",()=>{
    const keys=needKeys(state.needs);
    for(const {box} of boxes)box.checked=keys.includes(box.value);
    needsProof.value=state.proof;
    previewNeeds();
    needsDialog.showModal();
    needsDialog.querySelector(".needs-body").scrollTop=0;
  });
  needsDialog.querySelector(".board-close").addEventListener("click",()=>needsDialog.close());
  needsDialog.addEventListener("change",previewNeeds);
  find("reset-needs").addEventListener("click",()=>{
    for(const {box} of boxes)box.checked=false;
    needsProof.value=defaults.proof;
    previewNeeds();
  });
  find("apply-needs").addEventListener("click",()=>{
    needsDialog.close();
    state.proof=needsProof.value;
    setState("needs",chosenKeys().join(","));
  });
  function removeNeed(key){
    const next=needKeys(state.needs).filter(k=>k!==key).join(",");
    setState("needs",next);
    (find("board-constraints").querySelector("button")||needsButton).focus({preventScroll:true});
  }
  function renderConstraints(selection){
    const panel=find("board-constraints");
    panel.replaceChildren();
    needsButton.hidden=!selection;
    panel.hidden=!selection || !(state.needs || selection.canExpand);
    if(!selection)return;
    const keys=needKeys(state.needs);
    needsButton.textContent=t(compactOptions.matches?"Needs":"Abilities","能力多选")+(keys.length?" · "+keys.length:" +");
    needsButton.setAttribute("aria-label",t("Filter by required abilities","按必备能力多选筛选")+(keys.length?" · "+keys.length:""));
    needsButton.classList.toggle("has-needs",!!keys.length);
    if(selection.canExpand){
      const line=el("div","version-match");
      const more=action(state.related?t("Exact version only","只看精确版本"):t("Show related matches","展开相关结果"),"board-clear");
      more.id="toggle-related";
      more.addEventListener("click",()=>{
        setState("related",state.related?"":"1");
        find("toggle-related").focus({preventScroll:true});
      });
      line.append(el("strong","",state.related?t("Related results included","已含相关结果"):t("Exact release","已匹配精确版本")),more);
      panel.append(line);
    }
    if(!keys.length)return;
    const line=el("div","need-tags");
    line.append(el("strong","",t("Same setting · ","同一配置 · ")+proofNames[state.proof]));
    for(const key of keys){
      const chip=action(dimensions[key]+" ×","need-tag");
      chip.dataset.need=key;
      chip.setAttribute("aria-label",t("Remove ","移除条件 · ")+dimensions[key]);
      chip.addEventListener("click",()=>removeNeed(key));
      line.append(chip);
    }
    panel.append(line);
  }
  function suggestRelaxations(empty,selection){
    const keys=needKeys(state.needs);
    if(!selection.eligible.length && keys.length>1){
      const split=groupAtlasVariants([...atlasRows().values()],selection.scoped).filter(g=>
        keys.every(key=>g.members.some(row=>atlasMeetsNeeds(row,[key],state.proof))));
      if(split.length){
        const sample=split[0],name=zh?sample.nameZh||sample.name:sample.name;
        empty.append(el("p","needs-split",t("The required tests for "+name+" are spread across different settings. No one setting qualifies.",
          name+" 的证据分散在不同配置中。没有单个配置同时符合条件。")));
      }
    }
    const choices=el("div","relax-choices");
    function offer(key,value,title,apply){
      const n=selectSettings({...state,[key]:value}).groups.length;
      if(!n)return;
      const btn=action(title+" · "+releaseCount(n),"");
      btn.dataset.relax=key;
      btn.addEventListener("click",()=>{
        if(apply)apply();else setState(key,value);
        if(!apply)find("board-search").focus({preventScroll:true});
      });
      choices.append(btn);
    }
    if(state.access!=="all")offer("access","all",t("Any access","不限开放方式"));
    if(state.evidence!=="all")offer("evidence","all",t("Any evidence for ","不限证据类型 · ")+dimensions[activeAbility()]);
    if(state.publisher!=="all")offer("publisher","all",t("All publishers","全部发布方"));
    if(state.check!=="all")offer("check","all",t("All evidence sources","不限核验条件"));
    if(state.coverage!=="all")offer("coverage","all",t("Any overall evidence","不限综合分证据"));
    for(const key of keys)offer("needs",keys.filter(k=>k!==key).join(","),t("Remove ","去掉 ")+dimensions[key],()=>removeNeed(key));
    if(keys.length && state.proof!=="direct")offer("proof","direct",t("Accept direct tests with credit only","改为有实测背书即可"));
    if((state.q || state.series) && (keys.length || state.access!=="all" || state.evidence!=="all" || state.coverage!=="all" || state.publisher!=="all" || state.check!=="all") && !choices.childElementCount)
      offer(state.series?"series":"q","",t("Clear search only","仅清除搜索词"));
    if(!choices.childElementCount)return false;
    empty.append(el("p","",t("Change one filter and keep the rest.","仅调整一个条件，其余筛选保持不变。")),choices);
    return true;
  }

  function focusFilter(totals){
    const key=activeAbility(), panel=find("ability-filter");
    panel.hidden=!key;
    panel.replaceChildren();
    if(!key || !totals)return;
    const title=dimensions[key]+t(" · Displayed settings"," · 当前展示配置");
    panel.setAttribute("aria-label",title);
    const heading=el("strong","",t("Displayed settings","当前展示配置"));
    heading.prepend(el("span","focus-name",dimensions[key]+" · "));
    const choices=el("div","focus-choices");
    panel.append(heading,choices);
    for(const [kind,name] of Object.entries(evidenceNames)){
      if(kind==="estimated" && !totals[kind] && state.evidence!==kind)continue;
      const button=action(name+" ","");
      button.append(el("span","",String(totals[kind])));
      button.dataset.focusEvidence=kind;
      button.setAttribute("aria-pressed",String(kind===state.evidence));
      button.disabled=kind!=="all" && !totals[kind] && kind!==state.evidence;
      choices.append(button);
    }
    const raw=action(t("View experiments →","查看分项实验 →"),"focus-experiments");
    raw.dataset.experiment=key;
    panel.append(raw);
  }
  find("ability-filter").addEventListener("click",event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.dataset.experiment){
      setState("axis",button.dataset.experiment);
      find("board-atlas-sort").focus();
    }else if(button.dataset.focusEvidence){
      const kind=button.dataset.focusEvidence;
      setState("evidence",kind);
      find("ability-filter").querySelector('[data-focus-evidence="'+kind+'"]').focus({preventScroll:true});
    }
  });

  function alternateSetting(parent,group){
    const key=activeAbility();
    if(!key || group.representative.abilities[key].inputs.length)return;
    const other=group.members.filter(row=>row.abilities[key].inputs.length)
      .sort((a,b)=>b.score-a.score || a.id.localeCompare(b.id))[0];
    if(!other)return;
    const ability=other.abilities[key];
    const alt=inspect(other.model,"atlas-ability",key,t("Scored in another setting","另有配置计分"));
    alt.classList.add("other-setting");
    alt.title=[displayName(other.model),dimensions[key],scoreText(ability.score,evidenceFor(ability)==="estimated")].join(" · ");
    alt.setAttribute("aria-label",alt.textContent+" · "+alt.title);
    parent.querySelector('[data-capability="'+key+'"]').append(alt);
  }

  function rankingLink(){
    // Only copy the controls visible in this board. Omit historical navigation,
    // unrelated searches and arbitrary query strings from incoming links.
    const url=new URL(location.href);
    const params=new URLSearchParams({basis:state.basis,repeats:state.repeats,
      column:state.column||"overall",direction:tableDirection(),snapshot:data.revision});
    for(const key of ["access","clock","publisher","check","coverage","density","evidence","q","series","needs","proof","related"]){
      if(state[key]!==defaults[key])params.set(key,state[key]);
    }
    const picked=comparison.selection();
    if(picked.length)params.set("pick",picked.join(","));
    url.search=params;
    url.hash="leaderboard";
    return url.href;
  }

  function rankingCSV(){
    // Construct from the exact group order passed to the renderer. Filtering a
    // family can change the visible row but never changes its full-board rank.
    const labels=[t("View order","当前顺序"),t("Overall rank","全榜名次"),t("Release","发布系列"),
      t("Model and setting","模型与配置"),t("Record ID","记录 ID"),t("Access","开放方式"),indexName,
      t("Measured abilities","有实测背书的能力数"),t("Measured inputs","实测输入数"),t("Estimated inputs","推算输入数")];
    for(const key of ranking.boardScoreAxes){
      const name=dimensions[key];
      labels.push(name,name+t(" evidence"," · 证据"),name+t(" scored behaviors"," · 有表现分的行为数"),
        name+t(" total behaviors"," · 行为总数"));
    }
    labels.push(t("Required abilities","必备能力"),t("Evidence requirement","证据要求"),
      t("Overall representative ID","全榜代表记录 ID"),t("Overall representative score","全榜代表综合分"),
      t("Evidence sources","实测来源"),t("Open reviews","专项复核"),t("Reproduced metrics","独立复现指标"),
      t("Combined measurements","合计实测"),t("Combined points included","计入的合计表现分"),
      t("Contribution bounds excluded","未计入的贡献范围"),
      t("Joint floor allocations","合计下限的记账分摊"),t("Abilities credited here","本配置背书能力数"),
      t("Other-setting credit (points)","其他配置背书分"),t("Related settings for reference","相关配置 ID（仅供参考）"),
      t("Nominal coverage (%)","名义覆盖率（%）"),t("Available-input mean","已有结果加权均值"),t("Core balance deduction","核心短板扣分"),
      t("Performance points","表现分"),t("Direct credit","实测背书分"),t("Score inputs","评分依据"),t("Repeats","复测处理"),t("Sort by","排序依据"),t("Direction","排序方向"),
      ...publishers.headers,
      t("Direct nominal coverage (%)","直接实测名义覆盖率（%）"),t("Default performance sources","默认代表表现来源数"),
      t("Prior published rank","上版默认名次"),t("Published rank","本版默认名次"),
      t("Ranks · mixed mean / mixed latest / measured mean / measured latest","名次 · 混合均值 / 混合最新 / 实测均值 / 实测最新"),
      t("One-source withdrawal range (measured mean)","撤除单份来源后名次范围（实测均值）"),
      t("Withdrawals losing eligibility","撤除后失去名次的次数"),t("Selected clock","所选计时指标"),
      t("Revision","数据版本"),
      t("Timing endpoint","计时口径"),t("Timing experiment","计时实验"),t("Timing group","计时分组"),
      t("Timing setting","计时设置"),t("Timing run ID","计时实验 ID"),t("Timing metric ID","计时指标 ID"),timingTitle);
    const fixed=n=>Number.isFinite(n)?n.toFixed(1):"";
    const entries=displayedRows.map((variants,i)=>{
      const row=variants.representative;
      const timing=shownTimings.get(row.id);
      const values=[i+1,variants.rank,zh?variants.nameZh||variants.name:variants.name,displayName(row.model),row.id,
        accessNames[row.model.access],fixed(row.score),row.measuredAxisCount,row.observedCount,row.estimatedCount];
      for(const key of ranking.boardScoreAxes){
        const ability=row.abilities[key];
        values.push(fixed(ability.score),evidenceNames[evidenceFor(ability)],ability.coveredScenarios,ability.scenarios.length);
      }
      const origin=origins.describe(row);
      values.push(state.needs,state.needs?state.proof:"",variants.leader.id,fixed(variants.leader.score),
        originUI.sources(origin),origin.reviews.filter(x=>x.status==="open").map(x=>x.id).join(" / "),
        origin.awards.map(x=>x.metric).join(" / "),
        row.inputs.filter(i=>i.combinedBehaviors).map(i=>i.runId+"/"+i.metricId+" "+i.raw+"%").join(" | "),
        row.inputs.filter(i=>i.combinedBehaviors).map(i=>i.performancePoints.toFixed(4)).join(" | "),
        row.means.filter(c=>c.status==="bounds").map(c=>c.runId+"/"+c.metricId+" "+c.raw+"% · "+
          c.limits.map(n=>n.toFixed(4)).join("–")).join(" | "),
        row.means.filter(c=>c.status==="floor").map(c=>c.metricId+" "+c.awarded.toFixed(4)).join(" | "),
        row.creditAxisCount,row.versionCredit.toFixed(4),ranking.boardScoreAxes.filter(k=>row.abilities[k].otherRecords?.length)
          .map(k=>k+"="+row.abilities[k].otherRecords.join(",")).join(" | "),
        (100*(1-row.unknownWeight)).toFixed(4),row.rawQuality?.toFixed(4),row.balanceCost.toFixed(4),
        (row.measuredPerformance+row.estimatedPerformance).toFixed(4),row.coverageCredit.toFixed(4),
        state.basis,state.repeats,state.column||"overall",tableDirection(),...publishers.filesFor(row),...review.columns(variants),data.revision,
        timing?.metric.label,timing?.run.name,timing?.cohort||timing?.condition,timing?.configuration,
        timing?.runId,timing?.metricId,timing?atlasConditions.formatSeconds(timing.value,timing.metric.unit):"");
      return values;
    });
    const quote=value=>{
      const text=String(value??"");
      // Treat external names as text even if a spreadsheet interprets a
      // leading formula character. Numeric cells, including zero, stay numeric.
      const safe=/^\s*[=+@-]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text)?"'"+text:text;
      return '"'+safe.replaceAll('"','""')+'"';
    };
    return "\uFEFF"+[labels,...entries].map(row=>row.map(quote).join(",")).join("\r\n")+"\r\n";
  }
  const shareDialog=find("board-export");
  shareDialog.classList.add("versus-dialog");
  find("board-share").addEventListener("click",()=>{
    const n=displayedRows.length;
    find("ranking-link").value=rankingLink();
    find("export-summary").textContent=[data.revision,phoneField.selectedOptions[0].text+" "+(tableDirection()==="asc"?"↑":"↓"),
      find("board-basis").selectedOptions[0].text,find("board-repeat").selectedOptions[0].text].join(" · ");
    const picks=comparison.selection().length;
    find("share-scope").textContent=t("Includes the current filters and sort order.","保留当前筛选和排序。")+
      (state.q?t(" Includes your search text.","包含搜索词。"):"")+
      (picks?t(" Restores "+picks+" selected for comparison.","保留已勾选的 "+picks+" 个对比配置。"):"")+
      t(" Links open the latest data.","链接打开时使用最新数据。");
    const scope=state.column==="latency"
      ?t("One row per release in each timing group. Compare within groups only.","每个计时组内每系列一行，仅在同组内比较。")
      :t("One displayed setting per release. Includes its evidence, requirements and the record behind the overall rank.","每系列导出当前配置、证据和必备能力，另列全榜名次对应的代表配置和分数。");
    find("csv-scope").textContent=t(n+(n===1?" row":" rows"),n+" 行")+" · "+scope;
    find("export-feedback").textContent="";
    shareDialog.showModal();
  });
  shareDialog.querySelector(".board-close").addEventListener("click",()=>shareDialog.close());
  find("copy-view").addEventListener("click",async()=>{
    const field=find("ranking-link");
    try{
      await navigator.clipboard.writeText(field.value);
      find("export-feedback").textContent=t("View link copied.","已复制当前榜单链接。");
    }catch{
      field.focus();field.select();
      find("export-feedback").textContent=t("Copy the selected link.","链接已选中，可手动复制。");
    }
  });
  find("save-rows").addEventListener("click",()=>{
    const url=URL.createObjectURL(new Blob([rankingCSV()],{type:"text/csv;charset=utf-8"}));
    const save=link("",url);
    save.download="duplex-atlas-"+data.revision+"-"+(state.column||"overall")+(zh?"-zh":"")+".csv";
    shareDialog.append(save);save.click();save.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    find("export-feedback").textContent=t("CSV prepared · ","已生成 CSV · ")+save.download;
  });

  function clearFilters(){
    const clear=action(t("Clear filters","清除筛选"),"board-clear");
    clear.addEventListener("click",()=>{
      publishers.reset();
      state.access="all";state.coverage="all";state.evidence="all";
      state.needs="";state.proof=defaults.proof;
      setState("q","");
      find("board-search").focus({preventScroll:true});
    });
    return clear;
  }
  let linkedPolicy="";
  function indexReleaseLinks(){
    const policy=state.basis+"/"+state.repeats;
    if(policy===linkedPolicy || !globalThis.atlasRecordLinks)return;
    linkedPolicy=policy;
    const rows=[...atlasRows().values()];
    const releases=new Map(),byModel=new Map(),order=new Map();
    for(const group of groupAtlasVariants(rows,rows)){
      for(const row of group.members)releases.set(row.id,group);
      [...group.members].sort((a,b)=>b.score-a.score || a.id.localeCompare(b.id))
        .forEach((row,i)=>order.set(row.id,i));
    }
    for(const row of rows){
      if(!byModel.has(row.model.id))byModel.set(row.model.id,[]);
      byModel.get(row.model.id).push(row);
    }
    const held=new Map(groupAtlasVariants(rows,rows,"verification").flatMap(g=>g.members.map(r=>[r.id,r.tier==="verification"?r.id:g.id])));
    const awaiting=new Map(groupAtlasVariants(rows,rows,"awaiting").flatMap(g=>g.members.map(r=>[r.id,g])));
    const href=(params,hash)=>"?"+new URLSearchParams({...params,basis:state.basis,repeats:state.repeats})+"#"+hash;
    atlasRecordLinks.connect(slot=>{
      const {modelRef:id,recordRef:record,runRef:run}=slot.dataset;
      const records=(byModel.get(id)||[]).filter(row=>
        (!record || row.id===record) && (!run || !row.model.allowedRuns || row.model.allowedRuns.has(run)));
      const ranked=records.filter(row=>releases.has(row.id));
      const group=releases.get(ranked[0]?.id);
      slot.replaceChildren();
      delete slot.dataset.position;
      if(group){
        const rank=link(t("Series #","系列第 ")+group.rank+t(""," 名"),href({series:group.id},"leaderboard"));
        rank.dataset.rankRef=group.id;
        rank.title=(zh?group.nameZh||group.name:group.name)+" · "+t("Overall release rank","系列综合排名");
        slot.append(rank);
        if(ranked.length===1 && (!run || records.length===1)){
          const row=ranked[0];
          const score=scoreText(row.score,row.estimatedCount);
          const representative=row.id===group.leader.id;
          const name=group.totalMembers>1 && representative?t("Ranked setting ","主榜代表 "):t("Setting ","此配置 ");
          const check=link((row.inputs.length?name+score:t("Tested only · no rank","仅实测 · 此配置不排名"))+" →",href({example:row.id,revision:data.revision},"score-example"));
          check.dataset.scoreRef=row.id;
          check.title=displayName(row.model)+" · "+inputCounts(row.observedCount,row.estimatedCount);
          slot.append(check);
          slot.dataset.position=order.get(row.id);
          if(!representative && !run){
            const top=group.leader,variant=atlasVariantFor(top.model);
            const size=variant?.size && variant.size!==atlasVariantFor(row.model).size?variant.size:null;
            const compare=link(size?t("Compare with ","对比 ")+size:t("Compare with ranked setting","对比主榜代表"),
              href({series:group.id,versus:top.id+","+row.id,revision:data.revision},"leaderboard"));
            compare.title=displayName(top.model)+" ↔ "+displayName(row.model);
            compare.dataset.compareRef=top.id;
            slot.append(compare);
          }
        }
      }else if(records.some(r=>held.has(r.id))){
        const match=records.find(r=>r.tier==="verification")||records.find(r=>held.has(r.id));
        slot.append(link(t("Awaiting verification","待核验"),publishers.reviewLink(held.get(match.id))));
      }else if(records.some(r=>awaiting.has(r.id))){
        const pending=awaiting.get(records.find(r=>awaiting.has(r.id)).id);
        slot.append(link(t("Awaiting results","待补可比结果"),href({coverage:"credit",series:pending.id},"leaderboard")));
      }else{
        slot.append(el("span","",t("Outside the ranking","未计入主榜")));
      }
      if(!record){
        const more=ranked.length>1?t(ranked.length+" settings",ranked.length+" 个受测配置"):t("Source records","来源记录");
        const archive=link(more,"?"+new URLSearchParams({record:id})+"#records");
        slot.append(archive);
      }
    });
  }

  function update() {
    selectClock();
    indexReleaseLinks();
    displayedRows.length=0;
    const currentView=state.board==="atlas" && state.axis!=="overall"?"metrics":state.board;
    for (const b of root.querySelectorAll("[data-view]")) b.setAttribute("aria-pressed", b.dataset.view === currentView);
    for (const b of accessGroup.children) b.setAttribute("aria-pressed", b.dataset.access === state.access);
    root.classList.toggle("compact",state.density==="compact");
    root.classList.toggle("rank-view",currentView==="atlas");
    const density=find("board-density");
    density.hidden=state.board!=="atlas"||state.axis!=="overall";
    find("board-share").hidden=density.hidden;
    find("phone-sort").hidden=density.hidden;
    phoneField.value=state.column||"overall";
    const asc=tableDirection()==="asc";
    phoneDirection.textContent=asc?t("↑ Asc.","↑ 升序"):t("↓ Desc.","↓ 降序");
    phoneDirection.setAttribute("aria-label",asc?t("Ascending. Switch to descending.","当前升序，切换到降序"):t("Descending. Switch to ascending.","当前降序，切换到升序"));
    density.textContent=state.density==="compact"?t("Show more detail", "展开详细指标"):t("Compact rows","显示精简行");
    density.setAttribute("aria-pressed",String(state.density==="detailed"));
    const matrix = state.board === "capabilities";
    const atlas = state.board === "atlas";
    root.querySelectorAll(".board-fdb-option").forEach(node => node.hidden = state.board !== "fdb");
    root.querySelectorAll(".board-atlas-option").forEach(node => node.hidden = currentView!=="metrics");
    root.querySelector(".board-matrix-option").hidden = !matrix;
    find("board-scope").value = state.scope;
    find("board-sort").value = state.sort;
    find("board-ability").value = state.ability;
    find("board-atlas-sort").value = state.axis;
    const withinExperiment = atlas && state.axis !== "overall";
    if (withinExperiment && !find("board-options-drawer").open) find("board-options-drawer").open=true;
    publishers.controls(currentView==="atlas");
    find("board-coverage-option").hidden = !atlas || withinExperiment;
    find("board-options-drawer").classList.toggle("rank-options",currentView==="atlas");
    refreshBasisShortcut();
    find("board-coverage").value = state.coverage;
    find("board-coverage").querySelector('[value="estimated"]').disabled=state.basis==="measured";
    find("board-basis-option").hidden = !atlas || withinExperiment;
    find("board-basis").value = state.basis;
    find("board-clock-option").hidden = !atlas || withinExperiment;
    find("board-repeat-option").hidden = !atlas || withinExperiment;
    find("board-repeat").value = state.repeats;
    find("board-axis-report").hidden = !withinExperiment || !!selectedEstimate();
    find("board-axis-measure").hidden = !withinExperiment;
    if (withinExperiment) {
      // Populate the measure list after applying model and access filters.
      const reportSelect = find("board-axis-run");
      reportSelect.replaceChildren(new Option(t("All experiments", "全部来源实验"), "all"),
        ...ranking.referenceRuns(state.axis, selectedMeasure()).map(run => new Option(run.name, run.id)));
      reportSelect.value = state.axisRun;
    }
    const mainBoard = atlas && !withinExperiment ? atlasRows() : null;
    const exact=state.series && mainBoard && [...mainBoard.values()]
      .map(row=>globalThis.atlasVariantFor(row.model)).find(group=>group.id===state.series);
    const term=exact?(zh?exact.nameZh||exact.name:exact.name):state.series||state.q;
    find("board-search").value = term;

    const selection = mainBoard && selectSettings();
    const pending=find("board-awaiting"),queue=selection && state.coverage==="credit";
    const verification=find("board-verification"),holds=selection?.holds||[];
    verification.hidden=!holds.length||queue;
    if(holds.length){
      const ids=new Set(holds.map(r=>atlasVariantFor(r.model).id));
      const issuer=publishers.book.directory.has(state.publisher)?state.publisher:null;
      verification.href=publishers.reviewLink(holds.length===1?holds[0].id:ids.size===1?[...ids][0]:issuer);
      verification.textContent=t("On hold ","待核验 ")+holds.length;
      verification.title=t("Settings awaiting a third-party comparison","等待第三方对照的配置");
    }
    pending.hidden=!selection||(!queue && !selection.awaiting.length);
    pending.setAttribute("aria-pressed",String(!!queue));
    if(selection)pending.textContent=queue?t("Back to ranks","回到排名"):t("Awaiting ","待补 ")+selection.awaiting.length;
    if(queue){
      for(const id of ["board-density","board-share","phone-sort","board-clock-option"])find(id).hidden=true;
    }
    renderConstraints(selection);
    const list = selection ? selection.groups.flatMap(group=>group.members.map(row=>row.model))
      : ranking.models.filter(model => (state.access==="all" || model.access===state.access)
        && (!term.trim() || atlasSearch.test([model.name,model.profile.provider,...(model.profile.aliases||[])],term)));
    if(withinExperiment)measurementOptions(list);
    focusFilter(selection?.totals);
    const shortcuts = find("board-calculated-links");
    shortcuts.replaceChildren();
    if (atlas && !withinExperiment && state.basis === "mixed") {
      const visibleMeasures = [...estimatedMeasures.values()].filter(measure =>
        list.some(model => modelEstimates(model, measure.ability).some(row => row.metricId === measure.metricId)));
      const transfers = visibleMeasures.filter(measure => measure.transfer);
      for (const row of transfers) shortcuts.append(link(t(...row.shortLabel) + " · " + estimateLabel(row, false), estimateUrl(row)));
      const [first, ...more] = visibleMeasures.filter(measure => !measure.transfer);
      if (first) shortcuts.append(link(t(...first.shortLabel), estimateUrl(first)));
      if (more.length) {
        const details = el("details", "board-more-estimates");
        details.append(el("summary", "", t("More measures (" + more.length + ")", "其他推算指标（" + more.length + "）")));
        for (const row of more) details.append(link(t(...row.shortLabel), estimateUrl(row)));
        shortcuts.append(details);
      }
    }
    calculations.hidden = !shortcuts.childElementCount;
    if (atlas && !withinExperiment) {
      const grouped = selection.groups;
      const count = find("board-count");
      const short=compactOptions.matches;
      const configurationCount = t(list.length + (list.length === 1 ? " record" : " records"), list.length + " 条记录");
      count.textContent=t(grouped.length + (grouped.length===1?" release":" releases"),grouped.length+" 个系列")+" · "+configurationCount;
      if(state.coverage==="credit")count.textContent=t(grouped.length+" awaiting · ","待补 "+grouped.length+" 个系列 · ")+configurationCount;
      const snapshot=new URLSearchParams(location.search).get("snapshot");
      if(snapshot && snapshot!==data.revision)count.append(" · ",el("span","policy-flag",
        t("Updated since sharing. Showing ","分享后榜单已更新，当前为 ")+data.revision));
      if(state.basis==="measured")count.append(" · ",el("span","policy-flag",t("Measured only","仅实测")));
      if(state.repeats==="latest")count.append(" · ",el("span","policy-flag",t("Latest report","复测取最新")));
      if (term.trim() || state.access!=="all" || state.publisher!=="all" || state.check!=="all" || state.coverage!=="all" || state.evidence!=="all" || state.needs) {
        // Keep filters in their own controls. Repeat a collapsed option only
        // when the option itself would otherwise be invisible on a phone.
        if(short && state.coverage!=="all" && state.coverage!=="credit")
          count.append(" · ",find("board-coverage").selectedOptions[0].textContent);
        count.append(" · ", clearFilters());
      }
    } else if (matrix) {
      find("board-count").textContent = t(list.length + " model versions", list.length + " 个模型版本");
    } else if (!atlas) {
      const eligible = new Set(ranking.ranked().map(entry => entry.id));
      const count = list.filter(model => eligible.has(model.id)).length;
      find("board-count").textContent = t(count + " ranked overall · " + list.length + " model versions", count + " 个有综合排名 · " + list.length + " 个模型版本");
    }
    if (withinExperiment && selectedEstimate()) {
      const n = list.filter(model => modelEstimates(model, state.axis).some(row => row.metricId === state.measure)).length;
      find("board-count").textContent = t(n + " model versions with a calculated result", n + " 个模型版本有推算结果");
    } else if (withinExperiment) {
      const measure = selectedMeasure();
      const selectedRuns = ranking.referenceRuns(state.axis, measure).filter(run => state.axisRun === "all" || run.id === state.axisRun);
      const selected = new Set(selectedRuns.map(run => run.id));
      const metricId = measure.metricId;
      const measured = list.filter(model => model.evidence[state.axis].some(item => item.metricId === metricId && selected.has(item.runId))).length;
      const projected = list.filter(model => modelEstimates(model, state.axis).some(row => transferTargets(row, measure))).length;
      find("board-count").textContent = t(measured + " model versions with a measurement", measured + " 个模型版本有该项实测") +
        (projected ? t(" · " + projected + " with an estimate", " · " + projected + " 个有跨数据集估计") : "");
    }
    if(withinExperiment){
      const focus=action(t("Sort Atlas by this ability →","回主榜按此项排序 →"),"board-clear");
      focus.id="rank-this-ability";
      focus.addEventListener("click",()=>{
        state.column=state.axis;
        state.direction=naturalDirection(state.column);
        if(compactOptions.matches)find("board-options-drawer").open=false;
        setState("board","atlas");
        phoneField.focus({preventScroll:true});
      });
      find("board-count").append(" · ",focus);
    }
    if(!list.length && selection?.evidenceMatches.length)output.replaceChildren();
    else if (!list.length) {
      const empty=el("div","board-empty");
      empty.append(el("strong","",t("No matches in this view.","此视图中没有匹配结果。")));
      const awaiting=mainBoard && state.coverage!=="credit" && selection.awaiting.length;
      if(awaiting){
        empty.replaceChildren(el("strong","",t("Evidence found. Awaiting comparable results.","找到了实测，正在等待可比结果。")));
        const show=action(t("Open "+awaiting+" unranked releases","查看 "+awaiting+" 个待补系列"),"board-clear");
        show.onclick=()=>setState("coverage","credit");
        empty.append(show);
      }
      const held=mainBoard && !queue && holds.length;
      if(held){
        if(!awaiting)empty.replaceChildren(el("strong","",t("Awaiting third-party verification","待第三方核验，暂不排名")));
        empty.append(el("p","",t("All performance results are provider-reported. No scored self-report has an external match on the same model, dataset and metric.",
          "表现分全部来自自报，计分项暂无同模型、同数据集、同指标的第三方对照。")));
        empty.append(link(t("Inspect the unranked settings →","查看待核验配置及原始成绩 →"),verification.href));
      }
      const recoverable=mainBoard && (awaiting || held || suggestRelaxations(empty,selection));
      if(term.trim() && !recoverable){
        const message=el("p","",t("A research setup may be listed separately. ","研究专用配置可能单独收录。"));
        message.append(link(t("Search all records","搜索全部记录"),"?"+new URLSearchParams({recordsQuery:term.trim()})+"#records"));
        empty.append(message);
      }
      if(mainBoard)empty.append(link(t("Submit a model or result →","申请上榜或补充评测 →"),"#get-listed"));
      if(!mainBoard)empty.append(clearFilters());
      output.replaceChildren(empty);
    } else if(mainBoard && state.coverage==="credit")output.replaceChildren(review.pending(selection.groups,comparison));
    else if (atlas) output.replaceChildren(...renderAtlas(list));
    else output.replaceChildren(...(matrix ? renderMatrix(list) : renderScores(list)));
    if(selection?.evidenceMatches.length){
      output.append(review.pending(selection.evidenceMatches,comparison,true));
      find("board-count").append(t(" · Also found unranked settings"," · 另有未排名配置"));
    }
    find("board-share").disabled=!displayedRows.length;
    comparison.sync();
    revealColumn();
  }

  function addEvidence(container, model, readings) {
    const byRun = new Map();
    for (const reading of readings) {
      if (!byRun.has(reading.runId)) byRun.set(reading.runId, []);
      byRun.get(reading.runId).push(reading);
    }
    for (const [runId, values] of byRun) {
      const run = runs.get(runId);
      const original = run.rows.find(row => row.model === model.id);
      const group = el("section", "board-source");
      group.dataset.run = runId;
      group.append(el("h3", "", run.name),originUI.rowNote(runId,model.id));
      const sources = new Map(values.map(({metricId}) => [run.metricSources?.[metricId] || run.citation, metricId]));
      for (const metricId of sources.values()) group.append(sourceLink(run, metricId));
      const table = el("table", "board-raw");
      table.setAttribute("aria-label", run.name);
      const body = table.createTBody();
      for (const {metricId, value} of values) {
        const metric = data.metrics[metricId];
        const row = body.insertRow();
        row.dataset.run = runId;
        row.dataset.metric = metricId;
        const th = el("th");
        th.scope = "row";
        const anchor = link(metric.label, metricLink(runId, metricId, model.id));
        anchor.title = t("Open this experiment", "打开这项实验");
        th.append(anchor); row.append(th);
        row.insertCell().textContent = number(value, metric);
      }
      group.append(table);
      for (const text of [run.sample, original?.cohort, original?.setup, run.caveat]) {
        if (text) group.append(el("p", "", text));
      }
      appendConditions(group, run, model);
      container.append(group);
    }
  }

  function addBehaviorEvidence(container, model, groups) {
    for (const {family, metricId, readings} of groups) {
      const metric = data.metrics[metricId];
      const section = el("details", "board-behavior");
      section.dataset.behavior = metricId;
      section.dataset.family = family;
      section.open = groups.length === 1;
      const label = (families[family] || family) + " · " + metric.label;
      const result = readings.length === 1 ? number(readings[0].value, metric) : t(readings.length + " experiments", readings.length + " 组实验");
      section.append(el("summary", "", label + " · " + result), el("p", "board-intro", metric.definition));
      addEvidence(section, model, readings);
      container.append(section);
    }
  }

  function allReadings(model) {
    return [...Object.values(model.evidence).flat().filter(item => !item.components), ...model.auxiliary];
  }
  function addTransferEvidence(group, model, row) {
    const {source, target, anchors, validation, sourceValue} = row.transfer;
    const referenceName = observation => (families[runs.get(observation.runId).family] || runs.get(observation.runId).short) +
      " · " + data.metrics[observation.metricId].label;
    group.append(el("p", "", t("Estimated endpoint · ", "目标数据集估分 · ") + referenceName(target)));
    const sourceReading = el("p");
    const observation = row.transfer.sourceObservation || {...source, value:sourceValue};
    sourceReading.append(t("Observed for ", "源实测 · ") + model.name + " · ",
      link(referenceName(observation) + " " + estimateFormat.format(observation.value) + "%",
        metricLink(observation.runId, observation.metricId, model.id)));
    if (row.transfer.sourceObservation) sourceReading.append(t(" · synthetic takeover rate ", " · 合成停顿抢话率 ") +
      "(100 − " + estimateFormat.format(observation.value) + ")% = " + estimateFormat.format(sourceValue) + "%");
    group.append(sourceReading);

    const section = el("section", "board-transfer-anchors");
    const count = anchors.length;
    const local = row.transfer.estimator === "local-median";
    section.append(el("h4", "", local
      ? t("Nearest shared models (" + count + " of " + row.transfer.anchorCount + ")", "本次采用的邻近参照（" + count + "/" + row.transfer.anchorCount + "）")
      : t("Shared model" + (count === 1 ? "" : "s") + " (" + count + ")", "共同参照模型（" + count + "）")));
    const table = el("table", "board-transfer-table");
    const header = table.createTHead().insertRow();
    const deltaName = t("Target − source", "目标减来源");
    for (const title of [t("Model", "模型"), t("Source · ", "来源 · ") + referenceName(source),
      t("Target · ", "目标 · ") + referenceName(target), deltaName]) {
      const th = el("th", "", title);
      th.scope = "col"; header.append(th);
    }
    const body = table.createTBody();
    for (const anchor of anchors) {
      const tr = body.insertRow();
      const th = el("th", "", models.get(anchor.modelId).name);
      th.scope = "row"; tr.append(th);
      for (const [obs, value, reportedRun] of [[source, anchor.source, anchor.sourceRunId],[target, anchor.target, anchor.targetRunId]]) {
        const cell = tr.insertCell();
        cell.append(link(estimateFormat.format(value) + "%", metricLink(reportedRun || obs.runId, obs.metricId, anchor.modelId)));
        if (obs === source) {
          const gap = sourceValue - anchor.source;
          const direction = gap > 0 ? "+" : "";
          cell.append(el("small", "board-anchor-gap", t("Candidate gap ", "待估模型与参照之差 ") +
            direction + estimateFormat.format(gap) + t(" pp", " 个百分点")));
        }
      }
      tr.insertCell().textContent = (anchor.offset > 0 ? "+" : "") + estimateFormat.format(anchor.offset) + t(" pp", " 个百分点");
    }
    section.append(table);
    group.append(section);
    if (count === 1) {
      group.append(el("p", "board-transfer-check", t(
        "Exploratory single-model transfer. A second shared model is needed to test the adjustment. Prediction error and interval are unknown.",
        "单参照探索性估计。还需要第二个共同模型才能检验换算，预测误差和区间未知。")));
      return;
    }
    const error = value => estimateFormat.format(value) + t(" pp", " 个百分点");
    const localCheck = row.transfer.localValidation;
    if (localCheck?.model && localCheck?.provider) {
      const check = f=>[f.mae,f.copy,f.targetMean].map(error).join(" / ");
      group.append(el("p","board-transfer-check",t(
        "For the candidate’s nearest references, held-out errors (adjusted / copy / target mean) were " +
        check(localCheck.model) + " by model and " + check(localCheck.provider) + " by lineage. " +
        (row.transfer.unverifiedProvider ? "The provider input lacks an independent match. This estimate is for research only." :
          row.transfer.rankEligible ? "The estimate qualifies for the mixed board." : "This local check keeps the estimate exploratory."),
        "只看与这个候选最接近的参照，逐模型留出的误差（校准 / 照搬来源 / 训练集目标均值）为 " +
        check(localCheck.model) + "，按模型谱系留出为 " + check(localCheck.provider) + "。" +
        (row.transfer.unverifiedProvider ? "来源是缺少独立对照的自测，此估算只作研究展示。" :
          row.transfer.rankEligible ? "该估计可进入混合榜。" : "这组邻近样本的检验未通过，仅展示探索值。"))));
    }
    const external = row.transfer.external;
    if (external?.tests.length) {
      const stats = [external.mae,external.copy,external.targetMean].map(x=>estimateFormat.format(x)).join(" / ");
      group.append(el("p","board-transfer-check",t(
        "External check · "+external.tests.length+" configurations in "+external.studies+" study groups. Average absolute error in percentage points (estimate / copy / training mean) · "+stats+".",
        "外部复核覆盖 "+external.studies+" 组研究的 "+external.tests.length+" 个配置。平均绝对误差（推算 / 照搬 / 训练均值）为 "+stats+" 个百分点。")),
        link(t("Validation and sensitivity","验证与敏感性分析"),"#reliability"));
    }
    const range = row.transfer.independentRange;
    if (range && (sourceValue < range.min || sourceValue > range.max)) {
      const bounds = estimateFormat.format(range.min) + "%–" + estimateFormat.format(range.max) + "%";
      group.append(el("p","board-transfer-check",t(
        "The " + range.count + " separately checked configurations cover source rates of " + bounds +
        ". The candidate’s source rate lies outside that external sample.",
        "额外核验的 " + range.count + " 个配置的来源实测范围是 " + bounds + "。这个候选的来源成绩超出该组外部样本的范围。")));
    }
    if (Number.isFinite(validation?.mae) && Number.isFinite(validation?.baselineMae)) {
      let checkText = t(
        "Leaving out one model at a time gave a mean absolute error of " + error(validation.mae) + ". Predicting the mean of the other models gave " + error(validation.baselineMae) + ".",
        "逐个留出共同模型，平均绝对误差为 " + error(validation.mae) + "。直接用其余模型的目标实测均值预测，误差为 " + error(validation.baselineMae) + "。");
      if (Number.isFinite(validation.maxAbsError)) checkText += t(" The largest absolute error was " + error(validation.maxAbsError) + ".",
        "此次回测的最大绝对误差为 " + error(validation.maxAbsError) + "。");
      if (Number.isFinite(validation.identityMae)) checkText += t(" Copying the source score gave " + error(validation.identityMae) + ".",
        "直接照搬来源成绩的平均绝对误差为 " + error(validation.identityMae) + "。");
      group.append(el("p", "board-transfer-check", checkText));
      const folds = el("details", "board-transfer-folds");
      folds.append(el("summary", "", t("Check all " + validation.folds.length + " held-out results", "核对全部 " + validation.folds.length + " 个留出结果")));
      const list = el("ul", "board-index-inputs");
      for (const fold of validation.folds) {
        const anchor = row.transfer.calibrationAnchors.find(item => item.modelId === fold.modelId);
        const item = el("li", "", models.get(fold.modelId).name + " · ");
        item.append(link(t("source ", "来源实测 ") + estimateFormat.format(anchor.source) + "%",
          metricLink(anchor.sourceRunId, source.metricId, anchor.modelId)),
          " · " + t("estimated ", "估计 ") + estimateFormat.format(fold.predicted) + "% · ",
          link(t("observed ", "实测 ") + estimateFormat.format(fold.target) + "%",
            metricLink(anchor.targetRunId, target.metricId, anchor.modelId)),
          " · " + t("absolute error ", "绝对误差 ") + error(fold.absError));
        if (!fold.inSupport) item.append(t(" · outside the training range", " · 超出本轮训练范围"));
        list.append(item);
      }
      folds.append(list);
      group.append(folds);
    }
    if (Number.isFinite(validation?.familyMae) && Number.isFinite(validation?.familyBaselineMae)) {
      const holdout = validation.groupLabel === "provider"
        ? t("Holding out all models from each provider in turn", "逐次留出同一提供方的全部模型")
        : t("Holding out whole model lineages", "逐次留出同一谱系的全部模型");
      let checkText = t(
        holdout + " gave a mean absolute error of " + error(validation.familyMae) + ". The mean baseline gave " + error(validation.familyBaselineMae) + ".",
        holdout + "，平均绝对误差为 " + error(validation.familyMae) + "，均值基线误差为 " + error(validation.familyBaselineMae) + "。");
      if (Number.isFinite(validation.familyIdentityMae)) checkText += t(" Copying each source value gave " + error(validation.familyIdentityMae) + ".",
        "直接照搬来源成绩的误差为 " + error(validation.familyIdentityMae) + "。");
      if (validation.groupLabel === "provider" && validation.familyFolds?.length &&
          new Set(validation.familyFolds.map(fold => fold.group)).size === validation.folds.length) {
        checkText += t(" Each provider contributed one shared model, so these are the same held-out cases.",
          "每个提供方仅有一个共同模型，因此此次留出的样本与逐模型回测相同。");
      }
      group.append(el("p", "", checkText));
    }
  }
  function addEstimate(container, model, row) {
    const group = el("section", "board-derived-detail");
    group.dataset.estimate = row.metricId;
    if (row.transfer) group.classList.add("board-transfer-detail");
    group.append(el("h3", "", t(...row.label)), el("p", "board-computed", estimateText(row) + " · " + estimateLabel(row)),
      el("p", "", t(...row.method)));
    if (row.note) group.append(el("p", "", t(...row.note)));
    if (row.range) group.append(el("p", "", t("Prediction interval", "预测区间") + " " +
      row.range.map(value => estimateFormat.format(value) + row.unit).join("–")));
    group.append(el("p", "board-calculation", row.formula));
    if (row.transfer) addTransferEvidence(group, model, row);
    else if (row.components?.length) {
      const inputs = el("ul", "board-index-inputs");
      for (const part of row.components) {
        const metric = data.metrics[part.metricId];
        const input = el("li");
        if (metric) {
          input.append(link(metric.label, metricLink(part.runId || row.runId, part.metricId, model.id)), " · " + number(part.value, metric));
        } else {
          const computed = estimatedMeasures.get(part.metricId);
          input.append(link(t(...computed.shortLabel), estimateUrl(computed)), " · " + estimateFormat.format(part.value) + computed.unit);
        }
        if (Number.isInteger(part.total) && Number.isInteger(part.passed)) input.append(" (" + part.passed + "/" + part.total + ")");
        if (Number.isFinite(part.targetWeight)) input.append(t(" · target weight ", " · 目标权重 ") + estimateFormat.format(100 * part.targetWeight) + "%");
        inputs.append(input);
      }
      group.append(inputs);
    }
    const sources = el("div", "board-profile-sources");
    for (const id of row.sourceIds) {
      const source = data.sources[id];
      sources.append(link(source.name + " ↗", source.url, true));
    }
    group.append(sources);
    if (row.runId) appendConditions(group, runs.get(row.runId), model);
    container.append(group);
  }
  function license(container, model) {
    container.append(el("p", "", model.profile.license));
    const sources = el("div", "board-profile-sources");
    for (const id of model.profile.sources) sources.append(link(data.sources[id].name + " ↗", data.sources[id].url, true));
    container.append(sources);
  }
  function addCalculation(container, panel, values, key) {
    const raw = new Map(values.map(entry => [entry.metricId, entry.value]));
    const rates = rawScoreMetrics.continue.map(id => raw.get(id));
    if (!rates.every(Number.isFinite)) return;

    const steps = el("ol", "board-calculation");
    function step(id, label, formula) {
      const item = el("li");
      const line = el("span", "board-formula", formula);
      line.dataset.step = id;
      item.append(el("strong", "", label), line);
      steps.append(item);
    }

    const mean = "(" + rates.map(value => rawFormat.format(value)).join(" + ") + ") ÷ 3";
    const shown = Number(panel.continuation.toFixed(3));
    const relation = shown === panel.continuation ? " = " : " ≈ ";
    step("continuation", t("Mean continuation rate for backchannels, side talk and background speech", "附和、旁人交谈、背景人声三种场景的平均继续率"),
      mean + relation + rawFormat.format(shown) + "%");
    if (key === "overall") {
      step("overall", t("Equal-weight mean of interruption response, continuation and tool Pass@1", "真实打断应答率、抗误打断率、工具任务通过率的等权平均"),
        "(" + rawFormat.format(panel.interrupt) + " + " + mean + " + " + rawFormat.format(panel.tools) + ") ÷ 3 → " + panel.overall.toFixed(1));
    }
    container.append(steps);
  }

  function repeatDetails(input, modelId) {
    const {policy, readings, usedRunIds, excludedReadings = [], superseded = [], spread} = input.repeatSelection;
    const used = new Set(usedRunIds);
    const selected = readings.filter(reading => used.has(reading.runId));
    const unit = input.metricId === "respQual" ? " / 100" : "%";
    const block = el("div", "board-repeat-detail");
    block.dataset.repeatPolicy = policy;
    const caption = policy === "mean" ? t("Equal-weight report mean", "各报告等权平均")
      : selected.length > 1 ? t("Mean of reports tied for latest date", "同日最新报告的平均值") : t("Latest report", "最新报告");
    const result = rawFormat.format(input.raw);
    const formula = selected.length > 1 ? "(" + selected.map(reading => rawFormat.format(reading.value)).join(" + ") +
      ") ÷ " + selected.length + (Number(input.raw.toFixed(8)) === input.raw ? " = " : " ≈ ") : "";
    block.append(el("strong", "", caption + " · " + formula + result + unit));
    const list = el("ul");
    if (readings.length>1) block.append(el("small","board-repeat-spread",
      t("Range across reviewed reports · ","核验后报告的极差 · ")+rawFormat.format(spread)+t(" pp"," 个百分点")));
    for (const reading of [...readings, ...excludedReadings, ...superseded]) {
      const run = runs.get(reading.runId);
      const entry = el("li");
      entry.dataset.run = run.id;
      if (reading.date) {
        const date = el("time", "", reading.date);
        date.dateTime = reading.date;
        entry.append(date, " · ");
      }
      entry.append(link(run.short + " · " + rawFormat.format(reading.value) + unit, metricLink(run.id, input.metricId, modelId)),
        " · ", sourceLink(run, input.metricId, reading.sourceId));
      const source=origins.reading(run.id,modelId,input.metricId);
      if(source)entry.append(" · ",originUI.roleName(source));
      if (used.has(run.id)) entry.append(" · ", el("span", "board-repeat-used", t("Used", "已采用")));
      else if (reading.replacedBy) entry.append(" · ", link(t("Replaced by an official update", "已由官方更新替换"),
        data.sources[reading.revisionSource].url));
      else if (excludedReadings.includes(reading)) entry.append(" · ", t("Outside this comparison", "不属本组复测"));
      list.append(entry);
    }
    block.append(list);
    return block;
  }

  function addScoreInputs(container, row, inputs) {
    const list = el("ul", "board-score-inputs");
    for (const input of inputs) {
      const item = el("li");
      Object.assign(item.dataset, {inputMetric:input.metricId, origin:input.kind, axis:input.axis, weight:input.weight,
        scenarioId:input.scenarioId});
      const estimated = input.kind === "estimated";
      const calculation = estimated && modelEstimates(row.model, input.axis).find(result => result.metricId === input.estimateId);
      const providers=[...new Set(origins.inputsFor(input,row.model.id).filter(Boolean).map(originUI.roleName))];
      const label = estimated ? estimateLabel(calculation) : t("Measured", "实测")+" · "+providers.join(" / ");
      const unit = ["respQual","amphVbSd","rnHeard"].includes(input.metricId) ? " / 100" : "%";
      const value = (estimated ? "≈ " : "") + estimateFormat.format(input.raw) + unit;
      const weight = t("Nominal test share ", "名义评测权重 ") + estimateFormat.format(100 * input.weight) + "%";
      item.append(el("strong", "", inputName(input)),
        el("small", "", label + " · " + (Number.isFinite(row.score) ? weight : t("No composite", "无综合分"))));
      const sample = sampleLabel(input);
      if (sample) {
        const fraction = input.scope < 1 ? t(" · allowed share ", " · 适用份额 ") + estimateFormat.format(input.scope*100) + "%" : "";
        item.append(el("small","board-input-sample",sample + fraction));
      }
      const isError = data.metrics[input.metricId].direction === "down";
      const expression = isError ? "100 − " + estimateFormat.format(input.raw) + " = " + estimateFormat.format(input.score) : estimateFormat.format(input.score);
      if (calculation) {
        item.append(link(t("Estimate and shared models · ", "估计与共同模型 · ") + value, estimateUrl(calculation, row.model)));
      } else if (input.repeatSelection) {
        item.append(repeatDetails(input, row.model.id));
      } else if (input.components?.length) {
        const run = runs.get(input.runId);
        const counted = input.components.every(component=>Number.isInteger(component.trials));
        const equation = counted
          ? t("First-attempt passes · ", "首次成功数 · ") + "(" + input.components.map(c=>c.passes).join(" + ") +
            ") ÷ " + input.components.reduce((sum,c)=>sum+c.trials,0) + " ≈ " + value
          : t("Mean across judges of the same speech outputs · ", "同一批语音输出的裁判均分 · ") +
            "(" + input.components.map(component => rawFormat.format(component.value)).join(" + ") + ") ÷ " + input.components.length + " ≈ " + value;
        item.append(el("small", "board-input-equation", equation), sourceLink(run, input.metricId));
        if (counted) item.append(" · ",sourceLink(run,input.metricId,"tauvoiceeventsTable"));
        for (const component of input.components) {
          const metric = data.metrics[component.metricId];
          const source = el("small");
          source.append(link(metric.label + " · " + number(component.value, metric),
            metricLink(component.runId, component.metricId, row.model.id)));
          if (counted) source.append(" · " + component.passes + "/" + component.trials);
          item.append(source);
        }
      } else {
        const run = runs.get(input.runId);
        item.append(link(t("Source observation · ", "来源实测 · ") + value, metricLink(run.id, input.metricId, row.model.id)),
          " · ", sourceLink(run, input.metricId));
        if (input.otherReadings?.length) {
          const other = el("small", "", t("This input uses the report matched to the other FDB scores. Other reported results · ",
            "此项采用与其他 FDB 成绩配对的报告。同指标的其他实测 · "));
          for (const [i, reading] of input.otherReadings.entries()) {
            if (i) other.append(" · ");
            other.append(link(runs.get(reading.runId).short + " " + estimateFormat.format(reading.value) + unit,
              metricLink(reading.runId, reading.metricId, row.model.id)));
          }
          item.append(other);
        }
      }
      if (isError) item.append(el("small", "", t("Higher-is-better score ", "换算成越高越好的得分 ") + expression));
      if (Number.isFinite(row.score)) {
        if(input.contrast){
          const pairs=input.contrast.pairs;
          const label=input.metricId==="stopBA"?t("Correct yield / correct continuation","真打断停声 / 附和续说"):
            t("Correct start / correct hold","正确开口 / 正确等待");
          for (const p of pairs) {
            const sourceLabel=pairs.length>1?runs.get(p.runId).short+" · ":"";
            item.append(el("small","board-contrast",sourceLabel+label+" · "+rawFormat.format(p.hit)+"% / "+rawFormat.format(p.reject)+
              t("% → harmonic mean ","% → 调和平均 ")+pointsFormat.format(p.score)+
              t(" · published balanced accuracy "," · 原表平衡准确率 ")+rawFormat.format(p.raw)+"%"));
          }
          if (pairs.length>1) item.append(el("small","board-contrast",t("Mean of paired scores · ","各份成对得分均值 · ")+pointsFormat.format(input.score)));
        }
        const equation = (input.jointFloor?t("Joint contribution counted once · ","合计贡献仅计一次 · "):
          t("After coverage and core balance · ","计入覆盖率和核心短板后 · "))+pointsFormat.format(input.performancePoints)+
          t(" performance points"," 表现分");
        item.append(el("small", "board-input-equation", equation));
        if (input.metricId === "f3EasyPass") {
          const share = estimateFormat.format(100 * input.scope);
          item.append(el("small", "", t("The single-step subset covers " + share + "% of the strict-task test weight.",
            "单步题子集覆盖完整工具任务测试权重的 " + share + "%。")));
        }
      }
      if (input.alternateRoutes?.length) {
        const alternate = el("div", "board-alternate-reading", t("Also reported, no additional points · ", "其他实测，不重复计分 · "));
        for (const [index, other] of input.alternateRoutes.entries()) {
          if (index) alternate.append(" · ");
          if (other.repeatSelection) {
            alternate.append(repeatDetails(other, row.model.id));
            continue;
          }
          const run = runs.get(other.runId);
          const label = run.short + " · " + number(other.raw, data.metrics[other.metricId]);
          alternate.append(run.metrics.includes(other.metricId) ? link(label,metricLink(run.id,other.metricId,row.model.id)) :
            link(label,data.sources[run.citation].url,true));
          if (other.scope < 1) alternate.append(" (" + sampleLabel(other) + ")");
        }
        item.append(alternate);
      }
      if (input.metricId === "respQual") item.append(el("small", "", t(
        "Evaluator rating of the spoken answer, expressed on a 0–100 scale.",
        "评测裁判给口头答复的质量分，归一到 0–100。")));
      list.append(item);
    }
    container.append(list);
  }

  function addMeasurementCredit(container, row, key) {
    const evidence = row.abilities[key].measuredEvidence;
    const ability = row.abilities[key];
    if (ability.otherRecords?.length) {
      const box = el("div","board-mean-note board-setting-proof");
      box.dataset.versionProof=key;
      box.append(el("strong","",t("Tested in a different setting · 0 points here","其他配置实测 · 当前配置不加分")),
        el("p","",t("Linked for context. The selected setting receives neither credit nor a performance result from these records.",
          "下列记录仅供查阅，当前配置不继承其背书或表现分。")));
      const list = el("ul","board-sensitivity-list");
      for (const id of ability.otherRecords) {
        const peer = atlasRows().get(id), item = el("li");
        item.dataset.supportingRecord=id;
        item.append(inspect(peer.model,"atlas-ability",key,displayName(peer.model)), " · ",
          creditResultLink(peer.abilities[key].measuredEvidence[0],peer.model.id));
        list.append(item);
      }
      box.append(list);
      container.append(box);
      return;
    }
    if (!evidence.length) {
      container.append(el("p", "board-intro", t("Direct ability credit pending an accepted measurement.",
        "尚无认可的直接实测，本项能力暂未取得实测分。")));
      return;
    }
    const detail = el("details", "board-coverage-sensitivity");
    detail.dataset.endorsement = key;
    const credit = estimateFormat.format(directCreditBudget / ranking.boardScoreAxes.length);
    const reportNames = [...new Set(evidence.map(item => item.supplement?.title || runs.get(item.runId).short))];
    const awarded = Number.isFinite(row.score) ? "+" + credit + t(" points", " 分") : t("Unranked", "未入榜");
    const names = reportNames.length > 3
      ? t(reportNames.length + " panels", reportNames.length + " 组实验")
      : reportNames.join(t(", ", "、"));
    detail.append(el("summary", "", t("Test credit · ", "实测背书 · ") + awarded + " · " + names));
    const list = el("ul", "board-sensitivity-list");
    for (const item of evidence) {
      const entry = el("li");
      entry.append(creditResultLink(item, row.model.id));
      if (!item.supplement) {
        const fact=origins.reading(item.runId,row.model.id,item.metricId);
        entry.append(" · ", sourceLink(runs.get(item.runId), item.metricId));
        if(fact)entry.append(" · ",originUI.roleName(fact));
        if(fact?.origin || fact?.role==="secondary")
          entry.append(" · ",t("Reused result, no additional credit","转引不增加背书"));
      }
      list.append(entry);
    }
    detail.append(list);
    container.append(detail);
  }

  function addConditionBreakdown(block, scenario) {
    const names = nativeConditions[scenario.id];
    if (!names) {
      const order = scenario.routeOrders[0];
      if (order.length) block.append(el("small", "", t("Measured protocols in priority order · ", "合格实测的采用顺序 · ") +
        order.map(nativeProtocol).join(" → ")));
      return;
    }
    const grid = el("div","board-condition-grid");
    names.forEach((name,index) => {
      const input = scenario.inputs.find(i => i.conditionIndex === index);
      const part = el("div","board-condition");
      part.dataset.condition = index;
      part.dataset.status = !input ? "missing" : input.scope < 1 ? "partial" : "observed";
      const desc = input ? nativeProtocol(input) + " · " + number(input.raw,data.metrics[input.metricId]) :
        t("No eligible result","暂无合格成绩");
      const points = input ? pointsFormat.format(input.performancePoints) : "0";

      const contribution = t("Contribution to total · ","对总分的贡献 · ") + points;
      part.append(el("strong","",name),el("span","",desc),el("small","",contribution));
      grid.append(part);
    });
    const more = el("details","board-condition-rules");
    more.append(el("summary","",t("How these two results count","这两项如何计分")));
    more.append(el("p","",scenario.id === "listenerFeedback" ?
      t("Each condition has half the behavior weight. A short acknowledgment alone does not establish affirmative intent.",
        "两种条件各占行为的一半。仅有自然简短附和无法证明反馈表达了肯定语义。") : scenario.id === "spokenQA" ?
      t("Facts and reasoning have equal weight. Neither measures recall across turns or spoken delivery of a tool result.",
        "事实题和推理题各占一半。上下文追问和口头交付工具结果另行计分。") :
      t("Service completion uses one τ-Voice 2.0 result, then CK-Task if needed. Original τ-Voice keeps the other half. A call pass, three successes or a skill rating cannot fill either half.",
        "服务任务优先采用一项 τ-Voice 2.0 结果，缺失时用 CK-Task 主任务完成率。另一半留给原版 τ-Voice。通话合格率、三次全过率和技能评分均不填入。")));
    more.append(el("p","",t("One direct result per half, using this order. Known subsets receive their sample fraction. Missing weight stays open.",
      "每一半按下列顺序选一份实测。已知子集按题量折算，缺项份额保留。")));
    scenario.routeOrders.forEach((order,index) => more.append(el("small","",names[index] + " · " + order.map(nativeProtocol).join(" → "))));
    block.append(grid,more);
  }

  function meanNote(row, claim) {
    const panel = el("div","board-mean-note");
    panel.dataset.meanMetric = claim.metricId;
    panel.dataset.meanStatus = claim.status;
    const included = claim.status === "combined";
    const metric = data.metrics[claim.metricId];
    panel.append(link(metric.label + " · " + number(claim.raw,metric), metricLink(claim.runId,claim.metricId,row.model.id)));
    if (included) {
      const input = row.inputs.find(i => i.scenarioId === claim.id);
      panel.append(el("strong","",t("Included once · +","仅计一次 · +") +
        pointsFormat.format(input.performancePoints) + t(" composite points"," 总分")));
      panel.append(el("p","",t(
        "Side talk and background speech form one block. Only the minimum supported by the published mean counts. Neither separate rate is known.",
        "旁谈和背景人声合并为一组，只计入均值能够保证的贡献。两项实测值仍未知。")));
    } else if (claim.status === "floor") {
      const n=claim.behaviors.length;
      panel.append(el("strong","",t("Joint floor · +","合计下限 · +")+pointsFormat.format(claim.awarded)+
        t(" composite points"," 总分")));
      panel.append(el("p","",t(
        "The "+n+" rates sum to "+estimateFormat.format(n*claim.raw)+". Atlas uses the lowest total across all feasible splits. Each ability shows its own lower bound. The ledger splits the joint points for accounting. Individual rates remain unknown.",
        n+" 项百分数合计 "+estimateFormat.format(n*claim.raw)+"。按所有可行拆分中最低的综合分计入。分栏各自显示该能力下限，明细中的贡献仅为合计分摊，未公布的单项仍然留空。")));
    } else if (claim.status === "bounds") {
      const limits = claim.limits.map(n => n.toFixed(2)).join("–");
      panel.append(el("strong","",limits + t(" possible composite points · excluded"," 分的贡献范围 · 未计入")));
      panel.append(el("p","",t(
        "Interruption response weighs 1/2 of its ability and continuing after an acknowledgment weighs 1/3 of another. These limits use the printed mean and all possible splits from 0 to 100. Neither endpoint is a prediction.",
        "打断应答占所属能力的 1/2，附和后续讲占另一项能力的 1/3。范围按公布均值和两项各 0–100% 的可能组合计算。上下界均不作为推算分。")));
    } else {
      panel.append(el("p","",t("A component or another report overlaps this pair. No extra points.",
        "已有分项或另一报告与此均值重叠，不再加分。")));
    }
    return panel;
  }

  // Derive the explanatory steps independently from the same published inputs.
  // A cross-ability minimum has no observed component values to display.
  function abilityCalculation(ability,key) {
    const detail=el("details","board-layers");
    const fmt=value=>pointsFormat.format(value);
    const pooled=ability.inputs.some(input=>input.jointFloor);
    const bonus=ability.measuredEvidence.length?5:0;
    detail.append(el("summary","",t("How this ability scores","能力分复算")+" · "+
      fmt(ability.guaranteed)+" × 0.95 + "+bonus+" ≈ "+fmt(ability.score)));
    if(pooled) {
      detail.append(el("p","",t("This is the lowest score the published mean guarantees for this ability. The total uses the lowest feasible joint result. Its allocation can differ from the column floor.",
        "这里显示公布均值能保证的单项最低分。总分另求所有可能拆分中的合计下限，明细分摊可能与本栏下限不同。")));
    } else {
      detail.append(el("p","",t("At each level, c is the fraction of the ability that reaches it. Multiply the width of that level by 2c / (1 + c).",
        "每层内，c 为达到该层的行为权重占比。该层得分为分数跨度乘以 2c / (1 + c)。")));
      const steps=el("ol");
      const levels=[...new Set(ability.inputs.map(i=>i.score))].sort((a,b)=>a-b);
      let last=0;
      for(const v of levels){
        if(v<=0)continue;
        const c=ability.inputs.filter(i=>i.score>=v).reduce((s,i)=>s+i.weight/ranking.axisShares[key],0);
        const factor=2*c/(1+c);
        const li=el("li");
        li.append(el("span","",fmt(last)+"–"+fmt(v)+t(" · covered "," · 覆盖 ")+fmt(100*c)+"%"),
          el("strong","",fmt(v-last)+" × "+fmt(factor)+" ≈ "+fmt((v-last)*factor)));
        steps.append(li);
        last=v;
      }
      if(!steps.childElementCount)steps.append(el("li","",t("Measured zero · 0 points","实测为零 · 0 分")));
      detail.append(steps);
    }
    if(ranking.coreAxes.includes(key)){
      detail.append(el("p","",t("The column is scored before the balance adjustment. The total directs 12% of performance to the weakest of the three core abilities.",
        "本栏显示短板扣分前的能力分。综合分中，表现分的 12% 由三项核心中的最低值决定。")));
    }
    return detail;
  }

  function addScenarios(container, row, key, full = false) {
    const ability = row.abilities[key];
    const section = el("section", "board-scored-behaviors");
    section.dataset.axis = key;
    section.append(el("h3", "", dimensions[key] + " · " + coverageText(ability)));
    if (ability.inputs.length && Number.isFinite(ability.score)) section.append(abilityCalculation(ability,key));
    addMeasurementCredit(section, row, key);
    for (const claim of row.means.filter(c => c.parts.some(p=>p.axis===key))) {
      const first = claim.parts[0].axis===key;
      if (first || !full) {
        section.append(meanNote(row,claim));
        if (["combined","floor"].includes(claim.status))
          addScoreInputs(section,row,row.inputs.filter(i=>i.scenarioId===claim.id));
      }
      if (claim.status==="floor") {
        const share=ability.inputs.find(i=>i.scenarioId===claim.id);
        section.append(el("p","ledger-note floor-allocation",
          t("Allocated here from the joint minimum · ","本项从合计下限中分得 · ")+pointsFormat.format(share.performancePoints)+
          t(" points. This measurement counts once across both abilities."," 分。两项能力合计仅计一次。")));
      }
    }
    for (const scenario of ability.scenarios) {
      if (scenario.combinedId) continue;
      const covered = Number.isFinite(scenario.score);
      const block = el("div", "board-scored-behavior");
      block.dataset.scenario = scenario.id;
      block.dataset.scenarioStatus = covered ? "scored" : "missing";
      const title = el("h4", "", t(...scenario.label));
      if (covered) {
        const estimated = scenario.inputs.some(input => input.kind === "estimated");
        title.append(" · " + scoreText(scenario.score, estimated) + t(" performance", " 表现分"));
        block.append(title);
        const earned = scenario.inputs.reduce((sum, input) => sum + input.performancePoints, 0);
        if (Number.isFinite(row.score)) block.append(el("small", "",
          t("Contribution to total · ", "对总分的贡献 · ") + pointsFormat.format(earned)));
        if (scenario.testCount > 1) block.append(el("small", "", t(" · " + scenario.inputs.length + "/" + scenario.testCount + " distinct conditions covered",
          " · " + scenario.inputs.length + "/" + scenario.testCount + " 个不同条件有结果")));
        addConditionBreakdown(block, scenario);
        addScoreInputs(block, row, scenario.inputs);
      } else {
        block.append(title, el("small", "", t("Awaiting performance evidence · 0 points","尚缺表现证据 · 0 分")));
        if (nativeConditions[scenario.id]) addConditionBreakdown(block,scenario);
      }
      section.append(block);
    }
    container.append(section);
  }

  function addAtlasAbility(container, model, key) {
    const row = atlasRows().get(boardId(model));
    const ability = row.abilities[key];
    if (evidenceFor(ability) === "credit") {
      container.append(originUI.creditPanel(row, key, {metricLink, number, creditResultLink}));
    } else if (Number.isFinite(ability?.score)) {
      const estimated = ability.inputs.filter(input => input.kind === "estimated").length;
      container.append(el("p", "board-computed", scoreText(ability.score, estimated) + " / 100"),
        el("p", "board-intro", inputCounts(ability.inputs.length - estimated, estimated) + " · " +
          t("Ability score = 95% of coverage-adjusted performance plus up to 5 for a direct test. Nominal share of composite performance · ",
            "能力分为覆盖调整后表现的 95%，另加最多 5 分实测背书。该能力占综合榜表现分的名义权重为 ")+
            Math.round(100*ranking.axisShares[key])+"%"));
      if(ability.balanceCost>0) container.append(el("p","ledger-note",t("Core balance adjustment already deducted · ","已扣除的核心短板调整 · ")+pointsFormat.format(ability.balanceCost)));
      if (Number.isFinite(row.score)) container.append(el("p", "board-calculation",
        t("Contribution to the composite · ", "计入总分 · ") + estimateFormat.format(ability.performancePoints) +
        t(" performance + ", " 表现分 ＋ ") + estimateFormat.format(ability.coverageCredit) + t(" ability credit", " 能力实测分")));
    }
    if (ability.scenarios.length) addScenarios(container, row, key);
    if (ability.inputs.length && originUI.hasReportContext(ability, key)) {
      container.append(originUI.creditPanel(row,key,{metricLink,number,creditResultLink}));
    }
    if (key === "extensions") {
      addExtensionEvidence(container, model);
      return;
    }
    if (key === "latency") container.append(el("p", "board-intro", t(
      "Latency is shown in seconds using the report’s clock and deployment. Compare it alongside the capability result measured at the same precision.",
      "延迟统一以秒（s）显示，保留报告的计时口径和部署条件。对照能力成绩时，使用相同推理精度下的延迟实测。")),
      link(t("Hardware and timing calibration", "硬件与计时校准"), "#hardware-calibration"));
    const values = model.evidence[key];
    if (values.length) {
      container.append(el("h3", "board-related-title", t("Measurements by report", "按报告查看实测")));
      addBehaviorEvidence(container, model, behaviorGroups(values, key));
    }
  }

  // Both the worked example and score dialog read the same unrounded row.
  function scoreLedger(row, showMeans=true){
    const card=el("div","score-ledger");
    card.dataset.record=row.id;
    const total=el("div","ledger-sum");
    const performance=row.measuredPerformance+row.estimatedPerformance;
    const add=(label,num,cls)=>{
      const part=el("div",cls);
      part.append(el("small","",label),el("strong","",num));
      total.append(part);
    };
    add(t("Performance","表现分"),pointsFormat.format(performance),"ledger-performance");
    total.append(el("span","","+"));
    add(t("Test credit","实测背书"),pointsFormat.format(row.coverageCredit),"ledger-credit");
    total.append(el("span","","→"));
    add(t("Atlas / 100","综合分 / 100"),row.inputs.length?scoreText(row.score,row.estimatedCount):"—","ledger-total");
    const table=el("table","ledger-matrix");
    table.setAttribute("aria-label",t("Points added to the Atlas composite","各项能力对总分的贡献"));
    const header=table.createTHead().insertRow();
    for(const label of [t("Ability","能力"),t("Performance","表现分"),t("Credit","背书分"),t("Points","计入总分")]){
      const th=el("th","",label); th.scope="col";header.append(th);
    }
    const body=table.createTBody();
    let used=0,all=0;
    for(const axis of ranking.boardScoreAxes){
      const a=row.abilities[axis],tr=body.insertRow();
      used+=a.coveredScenarios;all+=a.scenarios.length;
      tr.dataset.ability=axis;
      const label=el("th");label.scope="row";
      const ability=inspect(row.model,"atlas-ability",axis,axis==="control"?t("Initiative & control","主动交互与控制"):dimensions[axis]);
      const estimated=a.inputs.some(v=>v.kind==="estimated");
      const note= !a.inputs.length ?
        a.otherRecords?.length?t("Other setting · no points","其他配置 · 不加分"):
        a.measuredEvidence.length?t("Test credit only","仅计实测背书"):t("No score","暂无可比分") :
        a.coveredScenarios+"/"+a.scenarios.length+t(" behaviors"," 个行为")+(estimated?t(" · estimate"," · 含推算"):"")+
          (a.inputs.some(i=>i.jointFloor)?t(" · floor share"," · 下限分摊"):"");
      label.append(ability,el("small",estimated?"ledger-estimate":"",note));tr.append(label);
      const performance=a.inputs.length?a.performancePoints:null;
      const credit=a.coverageCredit || null;
      for(const value of [performance,credit,a.performancePoints+(credit||0)]){
        const cell=tr.insertCell();
        if(value==null){
          cell.textContent="—";
          cell.title=t("No qualifying input","没有符合条件的输入");
        }else{
          cell.textContent=pointsFormat.format(value);
          cell.title=pointsFormat.format(value)+t(" pts"," 分");
        }
      }
    }
    const note=el("p","ledger-note",t(
      used+" of "+all+" behaviors scored. A dash means missing evidence and adds no points. Only the displayed values are rounded. Latency is separate.",
      all+" 个行为中有 "+used+" 个可计表现分。横线表示缺项，贡献为 0。使用完整精度相加后再四舍五入。延迟另列。"));
    const balance=el("dl","board-balance");
    const stat=(label,amount,kind)=>{
      const box=el("div","balance-"+kind);
      box.append(el("dt","",label),el("dd","",amount));
      balance.append(box);
    };
    stat(t("Input mean","已有项均值"),row.rawQuality==null?"—":pointsFormat.format(row.rawQuality),"mean");
    stat(t("Test coverage","权重覆盖率"),estimateFormat.format(100*(row.measuredWeight+row.estimatedWeight))+"%","scope");
    stat(t("Core deduction","核心扣分"),(row.balanceCost>0?"−":"")+pointsFormat.format(row.balanceCost),"cost");
    const how=el("details","board-layers");
    how.append(el("summary","",t("How these figures affect the total","这三个数如何影响总分？")));
    how.append(el("p","",t(
      "The mean uses nominal weights on comparable inputs, including any accepted estimates. It is descriptive. A missing mean indicates no separate rates or a cross-ability constraint. Coverage is the sum of the weights with evidence.",
      "均值按有可比结果的原定权重计算，含已采用的推算，只作参考。没有输入或含跨能力合计约束时，均值留空。覆盖率为已有可比结果的权重之和。")));
    how.append(el("p","",t(
      "The performance figure already includes the core deduction. Select an ability for the thresholds and source values.",
      "表现分已包含核心扣分。点下面的能力名称可复算达标层次并查看原表。")));
    how.append(el("strong","",pointsFormat.format(performance+row.balanceCost)+" − "+
      pointsFormat.format(row.balanceCost)+" ≈ "+pointsFormat.format(performance)));
    card.append(total,balance,how,note);
    publishers.addReview(card,row);
    card.append(table);
    if (showMeans) for (const claim of row.means) card.append(meanNote(row,claim));
    return card;
  }

  const example=document.getElementById("score-example");
  // Use the same boundary as the score audit. With no default record, an
  // unassigned source must not be attributed to whichever setup is displayed.
  const registration=new Map();
  function languageResults(row){
    const block=document.createDocumentFragment();
    if(row.model.id!=="gptlive")return block;
    const ids=new Set(row.abilities.interrupt.measuredEvidence.filter(r=>r.metricId==="indicInt").map(r=>r.runId));
    if(row.id!=="gptlive-indic"){
      if(atlasRows().has("gptlive-indic")){
        const jump=link(t("IndicFDB · check the separate GPT-Live-1 API results →","IndicFDB · 核对 GPT-Live-1 的独立接口测试 →"),
          "?"+new URLSearchParams({example:"gptlive-indic",basis:state.basis,repeats:state.repeats,revision:data.revision})+"#score-example");
        jump.className="language-shortcut";block.append(jump);
      }
      return block;
    }
    const samples=[...ids].map(id=>runs.get(id)).filter(r=>r?.family==="indic").map(run=>({
      run,record:run.rows.find(x=>x.model===row.model.id)
    })).filter(x=>x.record);
    if(!samples.length)return block;
    const count=samples.reduce((sum,s)=>sum+s.record.values.filter(Number.isFinite).length,0);
    const box=el("details","language-evidence");
    box.append(el("summary","",t("IndicFDB · "+samples.length+" languages · "+count+" measurements",
      "IndicFDB · "+samples.length+" 种语言 · "+count+" 项实测")));
    const explanation=el("p","",t("The paper and author code identify gpt-live-1. The exact deployment snapshot, voice, turn detector and inference precision are unreported. Each tested ability earns evidence credit once. The reply test checks speech duration, without judging the new intent.",
      "论文与作者代码确认了 gpt-live-1。具体后端快照、音色、话轮检测设置及推理精度未披露。同一能力只记一次背书。打断应答看起声和时长，未判定是否接对了新意图。"));
    box.append(explanation);
    const table=el("table","language-table");
    const head=table.createTHead().insertRow(),body=table.createTBody();
    for(const name of [t("Language","语言"),t("Reply rate","打断应答率"),t("After interruption","打断后起声"),t("After turn","轮末起声")]){
      const th=el("th","",name);th.scope="col";head.append(th);
    }
    for(const {run,record} of samples){
      const line=body.insertRow();
      const lang=el("th","",run.short.replace(/^IndicFDB\s*·\s*/i,""));
      lang.scope="row";line.append(lang);
      for(const id of ["indicInt","indicIntTime","indicTurnTime"]){
        const cell=line.insertCell(),value=record.values[run.metrics.indexOf(id)];
        if(!Number.isFinite(value)){cell.textContent="—";continue;}
        const url=new URL(metricLink(run.id,id,row.model.id));
        url.searchParams.set("highlight",row.model.id);
        const label=id==="indicInt"?value.toFixed(2)+"%":value.toFixed(3)+" s";
        const target=link(label,url.href);
        target.setAttribute("aria-label",lang.textContent+" · "+data.metrics[id].label+" · "+label);
        cell.append(target);
      }
    }
    box.append(table,el("p","",t("Both times measure the start of a successful reply from the end of the respective user speech. Neither measures playback stop. Select a value to see the experiment.",
      "两个时间分别从用户打断结束、话轮结束算到成功回复起声，都不衡量停播。点击数值查看实验。")));
    const refs=el("div","language-refs");
    for(const [id,label] of [["indicfdbTable",t("All metrics · Table 2","表 2 全部指标")],["indicLiveRef",t("API reference","接口引用")],["indicModelMap",t("Author code","作者代码")]]){
      refs.append(link(label+" ↗",data.sources[id].url,true));
    }
    box.append(refs);block.append(box);return block;
  }

  function outsideScores(modelId){
    if(!registration.has(modelId)){
      const configs=(data.boardConfigurations||[]).filter(c=>c.modelId===modelId);
      const assigned=new Set(configs.flatMap(c=>c.runIds));
      const reference=new Set(data.boardEvidenceOnlyRuns?.[modelId]||[]);
      const exclusive=configs.some(c=>!c.alongsideDefault);
      const items=[];
      if(exclusive || reference.size)for(const run of data.runs){
        if(assigned.has(run.id))continue;
        const row=run.rows.find(r=>r.model===modelId);
        if(!row)continue;
        const archived=reference.has(run.id);
        const metric=run.metrics.find((key,i)=>Number.isFinite(row.values[i]) &&
          (archived || (exclusive && ranking.endorsementAxes.has(run.family+"/"+key))));
        if(metric)items.push({run,metric,archived});
      }
      registration.set(modelId,items);
    }
    const items=registration.get(modelId);
    if(!items.length)return document.createDocumentFragment();
    const panel=el("details","registration-note");
    const pending=items.filter(x=>!x.archived).length;
    const headline=[];
    if(pending)headline.push(t("Awaiting setup review","待核实配置的实验")+" · "+pending);
    if(items.length>pending)headline.push(t("Reference only","仅供查阅")+" · "+(items.length-pending));
    panel.append(el("summary","",headline.join("　")),el("p","",t(
      "These source rows have no assigned scoring configuration. They add no performance points or evidence credit here. Select an experiment to check the highlighted source row.",
      "这些公开结果未归入计分配置，不增加本配置的表现分或实测背书。点击实验可核对原表中高亮的记录。")));
    for(const archived of [false,true]){
      const list=items.filter(item=>item.archived===archived);
      if(!list.length)continue;
      const links=el("div","registration-links");
      for(const {run,metric} of list){
        const url=new URL(metricLink(run.id,metric,modelId));
        url.searchParams.set("highlight",modelId);
        const a=link(run.name,url.href);a.dataset.unassigned=run.id;
        links.append(a);
      }
      panel.append(el("strong","",archived?t("Archived as references","已登记为查阅资料"):t("Setting not yet verified","待核实具体配置")),links);
    }
    return panel;
  }

  function renderExample(){
    if(!example || document.getElementById("methodology").hidden)return;
    const all=[...atlasRows().values()];
    const groups=globalThis.groupAtlasVariants(all,all).sort((a,b)=>a.rank-b.rank||b.leader.score-a.leader.score||a.id.localeCompare(b.id));
    if(!groups.length){example.replaceChildren();return;}
    const params=new URLSearchParams(location.search);
    const exampleId=params.get("example"), redirects=globalThis.DUPLEX_ATLAS.recordRedirects||{};
    const target=Object.hasOwn(redirects,exampleId)?redirects[exampleId]:exampleId;
    const held=target&&all.find(r=>r.id===target && r.tier==="verification");
    if(held){
      const title=el("h2","",displayName(held.model));
      const context=el("div","example-context");
      context.append(el("strong","",t("Unranked · provisional calculation","暂不排名 · 仅展示计算过程")),
        link(t("Why this setting is on hold →","查看暂缓原因和各项实测 →"),publishers.reviewLink(target)),originButton(held,true));
      const inspectAll=inspect(held.model,"atlas-score","overall",t("Inspect all measurements →","查看全部实测 →"));
      inspectAll.classList.add("example-audit");
      example.replaceChildren(title,context,scoreLedger(held),inspectAll,
        link(t("See a ranked example","查看参排配置的计分示例"),"?#score-example"));
      return;
    }
    const visible=find("board-results").querySelectorAll("[data-group-rank]");
    const preference=target || (visible.length===1?visible[0].dataset.model:null);
    const requested=groups.find(g=>g.members.some(r=>r.id===preference));
    const selected=requested||groups.find(g=>g.id===state.series)||groups[0];
    const releases=el("select");releases.id="example-release";
    const select=el("select");select.id="example-record";
    const name=g=>zh?g.nameZh||g.name:g.name;
    const pickers=el("div","example-pickers");
    const family=el("label","",t("Release","发布系列"));
    const setup=el("label","",t("Tested setting","受测配置"));
    family.append(releases);setup.append(select);pickers.append(family,setup);
    for(const g of [...groups].sort((a,b)=>name(a).localeCompare(name(b),document.documentElement.lang)))
      releases.add(new Option(name(g),g.id));
    releases.value=selected.id;
    function setOptions(group){
      const sorted=[...group.members].sort((a,b)=>Number(!!b.inputs.length)-Number(!!a.inputs.length)||b.score-a.score||a.id.localeCompare(b.id,"en"));
      select.replaceChildren();
      for(const row of sorted){
        const label=displayName(row.model);
        const details=recordDetails(row);
        const metadata=details.filter(v=>!label.includes(v)).join(" · ");
        const full=[label,metadata].filter(Boolean).join(" · ");
        const option=new Option(details.join(" · ")||label,row.id);
        option.title=full;
        select.add(option);
      }
      const names=Array.from(select.options,o=>o.text);
      for(const o of select.options)if(names.indexOf(o.text)!==names.lastIndexOf(o.text))o.text=o.title;
      select.value=group.leader.id;
      select.disabled=sorted.length===1;
    }
    setOptions(selected);
    if(requested)select.value=preference;
    const policy=[data.revision,state.basis==="measured"?t("Measured only","仅实测"):t("Measured + estimated","实测＋推算"),
      state.repeats==="mean"?t("Mean across reports","复测取平均"):t("Latest report","复测取最新")].join(" · ");
    const output=el("div","example-result");
    const updateExample=()=>{
      const row=atlasRows().get(select.value);
      const group=groups.find(g=>g.members.includes(row));
      const context=el("div","example-context");
      select.title=select.selectedOptions[0].title;
      releases.title=releases.selectedOptions[0].textContent;
      const key=!row.inputs.length?t("Unranked setting · evidence only","未排名配置 · 仅背书"):group.leader.id===row.id?t("Ranked setup","主榜代表"):t("Alternate setup","其他配置");
      context.append(el("span","",key),
        link(t("Rank card and test gaps →","排名卡与补测清单 →"),"?"+new URLSearchParams({candidate:group.id,snapshot:data.revision})+"#get-listed"),
        link(t("See release #","查看全榜第 ")+group.rank+t(" →"," 名 →"),
        "?"+new URLSearchParams({series:group.id,basis:state.basis,repeats:state.repeats})+"#leaderboard"));
      const full=inspect(row.model,"atlas-score","overall",t("Inspect all measurements and estimates →","查看全部实测和推算 →"));
      context.append(originButton(row,true));
      full.classList.add("example-audit");
      const title=el("div","example-selection",select.title);
      title.setAttribute("role","status");
      const onChange=values=>{
        const url=new URL(location.href);
        url.searchParams.set("example",row.id);
        for(const [key,value] of Object.entries(values))if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
        history.replaceState(history.state,"",url);
        window.dispatchEvent(new CustomEvent("atlas:boardchange",{detail:url.href}));
      };
      const chart=profileChart([row],{params:new URLSearchParams(location.search),onChange});
      output.replaceChildren(title,context,languageResults(row),chart,outsideScores(row.model.id),scoreLedger(row),full);
    };
    releases.addEventListener("change",()=>{
      setOptions(groups.find(g=>g.id===releases.value));
      select.dispatchEvent(new Event("change"));
    });
    select.addEventListener("change",()=>{
      example.querySelector(".evidence-notice")?.remove();
      const url=new URL(location.href);
      url.searchParams.set("example",select.value);
      url.searchParams.set("revision",data.revision);
      url.hash="score-example";
      history.replaceState(history.state,"",url);
      window.dispatchEvent(new CustomEvent("atlas:boardchange",{detail:url.href}));
      updateExample();
    });
    const heading=el("h3","",t("Check a score","复算一个模型"));
    example.replaceChildren(heading,el("p","example-policy",policy),pickers,output);
    if(target && !requested)example.insertBefore(el("p","evidence-notice",t(
      "This configuration is unavailable. Showing the current representative instead.",
      "此配置当前不可用，已显示当前的代表配置。")),pickers);
    else if(target && params.has("revision") && params.get("revision")!==data.revision)
      example.insertBefore(el("p","evidence-notice",t("This link refers to a different revision. Values use the current snapshot.",
        "此链接创建于其他数据版本，以下展示当前快照中的成绩。")),pickers);
    updateExample();
  }
  example?.addEventListener("click",event=>{
    const button=event.target.closest("button[data-inspect]");
    if(button)showEvidence(button);
  });
  window.addEventListener("hashchange",renderExample);

  function addAtlasComposite(container, model) {
    const row = atlasRows().get(boardId(model));
    const [release] = globalThis.groupAtlasVariants([...atlasRows().values()], [row]);
    const archiveUrl = new URL(location.href); archiveUrl.search = ""; archiveUrl.searchParams.set("record", globalThis.atlasVariantFor(model).id); archiveUrl.hash = "records";
    container.append(link(t("All source records for this model", "查看该模型的全部来源记录"), archiveUrl.href));
    if(row.tier==="verification")container.append(link(t("Unranked · awaiting a third-party comparison","暂不排名 · 待第三方核验"),publishers.reviewLink(row.id)));
    if(!row.inputs.length){
      container.append(el("p","board-credit-only",t("Unranked setting. Documented measurements earn participation credit only. A qualifying performance input is still needed.",
        "此配置没有排名。已有实测可作背书，尚待可比的表现结果。")),originButton(row,true));
      for(const axis of ranking.boardScoreAxes.filter(k=>row.abilities[k].measuredEvidence.length)){
        container.append(el("h3","board-related-title",dimensions[axis]));
        addMeasurementCredit(container,row,axis);
      }
      container.append(inspect(model,"model","",t("View the original measurements","查看各项原始实测")));
      return;
    }
    const ranks = release ? t("Release rank #", "发布系列全榜名次 #") + release.rank + " · " : "";
    container.append(el("p", "board-computed", scoreText(row.score, row.estimatedCount) + " / 100"),
      el("p", "", ranks + measuredAbilities(row)),coverageSummary(row),originButton(row,true));
    if(release)container.append(inspect(row.model,"stability",release.id,t("Inspect rank stability and source dependence","查看名次稳定性和来源依赖")));
    const profile=inspect(model,"radar","",t("View ability radar and averages","查看能力雷达图与均值"));
    profile.classList.add("profile-shortcut");
    container.append(profile,languageResults(row),outsideScores(row.model.id),scoreLedger(row,false));
    if(row.estimatedCount)container.append(el("p","ledger-note",
      t("Performance includes ","表现分中有 ")+pointsFormat.format(row.measuredPerformance)+t(" measured points and "," 分来自实测，")+
      pointsFormat.format(row.estimatedPerformance)+t(" estimated points."," 分来自推算。")));
    const exampleURL=new URL(location.href);
    exampleURL.search=new URLSearchParams({example:row.id,basis:state.basis,repeats:state.repeats,revision:data.revision});
    exampleURL.hash="score-example";
    container.append(link(t("Link to this calculation","此配置的分数复算链接"),exampleURL.href));
    const covered = ranking.boardScoreAxes.filter(axis => Number.isFinite(row.abilities[axis]?.score));
    if (row.fullCoverageRange && row.fullCoverageRange[1] - row.score > 1e-10) {
      const [low,high] = row.fullCoverageRange.map(value => value.toFixed(1));
      const detail = el("details", "board-coverage-sensitivity");
      detail.append(el("summary", "", t("Points available from missing tests · ", "缺项对总分的影响 · ") + low + "–" + high),
        el("p", "", t("The lower end is today’s total. At the upper end, every missing performance test earns full marks and each untested ability gains direct evidence. Existing measurements and estimates are held fixed.",
          "下端是当前总分。上端假设所有缺失的表现测试取得满分，各项尚无背书的能力均获得直接实测。已有实测和推算保持当前取值。")));
      container.append(detail);
    }
    container.append(weightSensitivity(row));
    if (row.inputs.some(input => input.combinedBehaviors || input.routeStatus === "alternate" && ["interrupt", "continuation"].includes(input.axis))) {
      const overlap = ranking.atlasOverlapSensitivity(state.basis, state.repeats);
      const comparison = overlap.find(entry => entry.id === row.id);
      const detail = el("details", "board-coverage-sensitivity");
      detail.append(el("summary", "", t("How does the overlap protocol affect this configuration’s score?", "重叠语音评测的选择对配置得分有多大影响？")),
        el("p", "", t("Using only separate FDB v1.5 rates for interruption response and the three continuation behaviors, the score is ",
          "若打断应答和三项续讲行为只采用 FDB v1.5 分项实测，模型总分为 ") +
          scoreText(comparison.score, row.estimatedCount) + t(" points. ", " 分。") +
          t("This check keeps other input values and direct credit, then recomputes the core adjustment.", "其他输入和背书保持不变，重新计算核心短板扣分。")),
        link(t("Historical protocol comparison (release 2026.12.05.9)", "历史协议对照（2026.12.05.9 版）"),
          "https://github.com/duplex-atlas/duplex-atlas.github.io/blob/main/reviews/2026.12.05.9.md"));
      container.append(detail);
    }
    for (const axis of covered) addScenarios(container,row,axis,true);
    for (const key of ranking.boardScoreAxes.filter(k=>row.abilities[k].otherRecords?.length && !covered.includes(k))) {
      container.append(el("h3","board-related-title",dimensions[key]));
      addMeasurementCredit(container,row,key);
    }
    const missing = ranking.boardScoreAxes.filter(axis => !Number.isFinite(row.abilities[axis].score));
    if (missing.length) container.append(el("p", "board-intro",
      t("Abilities without a score · ", "本模型尚无可比分数的能力 · ") + missing.map(axis => dimensions[axis]).join(t(", ", "、"))));
    if (row.estimatedCount) {
      const other = atlasRows("measured").get(boardId(model));
      const value = Number.isFinite(other.score) ? other.score.toFixed(1) : t("No score", "无得分");
      const url = new URL(location.href);
      url.searchParams.set("basis","measured");
      url.hash = "leaderboard";
      container.append(link(t("Measured-only score · ", "仅实测得分 · ") + value, url.href));
      const check=globalThis.atlasInsights?.followUps?.find(x=>x.bridge==="transferCandorFromSynthetic");
      if(check?.review && row.inputs.some(i=>i.estimateId===check.bridge)) {
        const direct=globalThis.atlasInsights.performance.find(x=>x.id===atlasVariantFor(model).id);
        const note=el("p","evidence-notice",!check.fresh?.n?
          t("No new comparable test was in range for this estimate.","本轮没有处于推算范围内的新同口径样本。"):t(
          "The frozen pause estimate had "+check.fresh.prediction.toFixed(2)+" points of error on later additions, versus "+check.fresh.copy.toFixed(2)+" for copying.",
          "补录样本上的停顿推算误差为 "+check.fresh.prediction.toFixed(2)+" 个百分点，直接沿用原值为 "+check.fresh.copy.toFixed(2)+" 个百分点。"));
        if(direct)note.append(t(" Default ranks with and without estimates are #"+direct.rank+" and #"+direct.directRank+". ",
          "默认口径下，全榜计入推算为第 "+direct.rank+" 名，仅实测为第 "+direct.directRank+" 名。"));
        note.append(link(t("See validation →","查看验证 →"),"#replication-results"));
        container.append(note);
      }
    }
  }

  function weightSensitivity(row) {
    const detail = el("details", "board-coverage-sensitivity");
    detail.append(el("summary", "", t("How does evidence credit affect the release ranking?", "能力实测分的占比如何影响发布系列排名？")),
      el("p", "", t("Vary the points shared by the seven abilities for direct measurement. The remaining points reward performance on the same tests. Totals tied at one decimal share a rank.",
        "调整由七项能力平分的实测分上限，其余分值用于相同测试上的表现。得分保留一位小数后相同的模型并列。")));
    const list = el("ul", "board-sensitivity-list");
    for (const coverageMax of [directCreditBudget, 0, 10, 15]) {
      const results = ranking.atlasCreditSensitivity(coverageMax, state.basis, state.repeats);
      const releases=groupAtlasVariants(results,results);
      const group=releases.find(g=>g.members.some(m=>m.id===row.id));
      if(!group) continue;
      const own={rank:group.rank,score:group.leader.score};
      const leaders=releases.filter(g=>g.rank===1).map(g=>g.name).join(t(", ", "、"));
      const item = el("li");
      const policy = coverageMax === directCreditBudget ? t(" · current", " · 当前") : coverageMax === 10 ? t(" · previous", " · 上版") : "";
      item.append(el("strong", "", t(coverageMax + " points for tested abilities", "能力实测占 " + coverageMax + " 分") + policy),
        " · #" + own.rank + " (" + own.score.toFixed(1) + ") · " + t("Leader ", "榜首 ") + leaders);
      list.append(item);
    }
    const query=new URLSearchParams({weight:"credit",factor:String(directCreditBudget),wSeries:atlasVariantFor(row.model).id});
    detail.append(list,link(t("Try other weights for this release →","试算该系列在其他权重下的名次 →"),"?"+query+"#weight-simulator"));
    return detail;
  }

  function addExtensionEvidence(container, model) {
    const profile = extensionProfiles.get(boardId(model));
    container.append(el("h3", "board-related-title", t("All published measurements", "各类别的公开实测")),
      el("p", "board-intro", t("Each result below retains its original task and scale. The score breakdown above identifies which results earn performance points.",
        "以下按原任务与量表列出实测。进入表现分的结果和权重见上方计算明细。")));
    for (const key of extensions.axes) {
      const area = el("section", "board-extension-area");
      area.dataset.extensionArea = key;
      area.append(el("h3", "", extensionLabels[key]));
      const groups = new Map();
      for (const result of profile[key]) {
        const id = JSON.stringify([result.runId || result.tableId, result.sourceUrl, result.title]);
        if (!groups.has(id)) groups.set(id, []);
        groups.get(id).push(result);
      }
      if (!groups.size) area.append(el("p", "board-extension-absent", t(
        "No public measurement indexed for this model.", "本站尚未收录此模型的该项公开实测。")));
      for (const results of groups.values()) {
        const report = results[0];
        const section = el("section", "board-extension-report");
        section.append(el("h4", "", report.title));
        const commonContext = report.context && results.every(result => result.context === report.context);
        if (commonContext) section.append(el("p", "board-scenario-caption", report.context));
        if (report.caveat) section.append(el("p", "board-scenario-caption", report.caveat));
        const table = el("table", "board-raw");
        table.setAttribute("aria-label", report.title + " · " + extensionLabels[key]);
        const body = table.createTBody();
        for (const result of results) {
          const row = body.insertRow();
          const metric = el("th");
          metric.scope = "row";
          if (result.runId) metric.append(link(result.label, metricLink(result.runId, result.metricId, model.id)));
          else metric.textContent = result.label;
          if (result.context && !commonContext) metric.append(el("small", "board-scenario-caption", result.context));
          row.append(metric);
          row.insertCell().textContent = number(result.value, {unit:result.unit});
        }
        section.append(table, link(t("Original report ↗", "原始报告 ↗"), report.sourceUrl, true));
        if (report.tableId) section.append(" · ", link(t("Author’s table", "作者原表"),
          "?sourceTable=" + encodeURIComponent(report.tableId) + "#published"));
        area.append(section);
      }
      container.append(area);
    }
    container.append(link(t("How this ability is scored", "多模态与情感能力如何计分"), "#extension-method"));
  }

  // The score example and the leaderboard share one accessible evidence dialog.
  document.body.append(dialog);
  const previousEvidence=[];
  let evidenceButton;
  function showEvidence(button) {
    if(dialog.open && evidenceButton)
      previousEvidence.push({button:evidenceButton,top:dialog.scrollTop,title:dialog.querySelector("#board-evidence-title").textContent,
        children:Array.from(dialog.querySelector(".board-dialog-body").childNodes),focus:button});
    evidenceButton=button;
    const {inspect:kind, key, report} = button.dataset;
    const model = button.dataset.boardRow ? boardModels.get(button.dataset.boardRow) : models.get(button.dataset.model);
    const body = dialog.querySelector(".board-dialog-body");
    const title = dialog.querySelector("#board-evidence-title");
    const subtitle = {stability:t("Rank stability","名次稳定性"),provenance:t("Evidence sources","实测来源"),radar:t("Ability radar","能力雷达图"),model:t("Published evidence", "已公开结果"), license:t("Access and license", "开放方式与许可"),
      score:scoreNames[key], capability:dimensions[key], "atlas-score":indexName, "atlas-ability":dimensions[key],
      estimate:t("Calculated result", "推算结果")};
    title.textContent = displayName(model) + " · " + subtitle[kind];
    body.replaceChildren();
    if(previousEvidence.length){
      const prev=previousEvidence[previousEvidence.length-1];
      const backButton=action(t("← Back","← 返回上一级"),"board-clear evidence-back");
      backButton.title=prev.title;
      backButton.addEventListener("click",()=>{
        previousEvidence.pop();
        evidenceButton=prev.button;
        title.textContent=prev.title;
        body.replaceChildren(...prev.children);
        prev.focus.focus({preventScroll:true});
        dialog.scrollTop=prev.top;
      });
      body.append(backButton);
    }
    const record=atlasRows().get(boardId(model));
    if(kind==="stability" && record)review.detail(body,key,record);
    else if(kind==="radar" && record){
      const ref=new URL(location.href);
      ref.search=new URLSearchParams({example:record.id,basis:state.basis,repeats:state.repeats,revision:data.revision});
      ref.hash="score-example";
      const more=link(t("Open a link to this view →","打开此图的独立链接 →"),ref.href);
      const onChange=settings=>{
        for(const [key,value] of Object.entries(settings))if(value)ref.searchParams.set(key,value);else ref.searchParams.delete(key);
        more.href=ref.href;
      };
      const chart=profileChart([record],{onChange});
      const tools=el("div","profile-actions");
      tools.append(inspect(model,"atlas-score","overall",indexName+" · "+scoreText(record.score,record.estimatedCount)),more);
      const family=atlasVariantFor(model);
      if(atlasRecordTrack(model)==="release" && family)
        tools.append(link(t("Rank card and test gaps →","排名卡与补测清单 →"),
          "?"+new URLSearchParams({candidate:family.id,snapshot:data.revision})+"#get-listed"));
      body.append(languageResults(record),chart,tools);
    }
    if(kind==="provenance" && record)publishers.addByline(body,record);
    if (model.boardConfig && kind!=="radar") {
      const scope = el("div", "board-config-sources");
      scope.append(el("strong", "", t("Tested configuration", "受测配置") + " · " + configLabel(model)));
      for (const id of model.boardConfig.sourceIds) {
        const source = data.sources[id];
        scope.append(link(source.name + " ↗", source.url, true));
      }
      scope.append(inspect(models.get(model.id), "model", "", t("View all evidence for ", "查看全部模型实测 · ") + model.name));
      body.append(scope);
    }
    if (kind === "radar" || kind==="stability") {
      if(!record)body.append(el("p","",t("No scored record for this setting.","此配置当前没有计分记录。")));
    } else if (kind === "provenance" && record) {
      body.append(originUI.panel(record,dimensions,metricLink));
      body.append(inspect(model,"atlas-score","overall",t("Inspect score calculation →","查看综合分计算 →")));
    } else if (kind === "license") {
      body.append(el("h3", "", accessNames[model.access]));
      license(body, model);
    } else if (kind === "model") {
      body.append(el("p", "board-intro", model.profile.feature));
      if(record?.rank && atlasRecordTrack(model)==="release")body.append(profileChart([record]));
      for (const row of modelEstimates(model)) addEstimate(body, model, row);
      const values = allReadings(model);
      if (values.length) addEvidence(body, model, values);
      else body.append(el("p", "board-empty", t("This profile has no published numeric result in the current snapshot.", "当前快照已收录模型资料，尚无公开数值。")));
      const details = el("details", "board-license");
      details.append(el("summary", "", t("Access, license and model sources", "开放方式、许可与模型来源")));
      license(details, model); body.append(details);
    } else if (kind === "estimate") {
      const row = modelEstimates(model).find(row => row.metricId === key);
      addEstimate(body, model, row);
      body.append(link(t("View models with this result", "查看此项各模型的结果"), estimateUrl(row)), " · ",
        link(t("Calculation and validation", "推算方法与验证"), row.transfer ? "#transfer-method" : "#estimation-method"));
      if (row.transfer) body.append(" · ", link(t("Link to this model’s estimate", "此模型估分链接"), estimateUrl(row, model)));
    } else if (kind === "capability") {
      const groups = behaviorGroups(model.evidence[key], key);
      addBehaviorEvidence(body, model, groups.filter(group => group.metricId === button.dataset.metric && group.family === button.dataset.family));
    } else if (kind === "atlas-ability" || kind === "atlas-score") {
      if (kind === "atlas-score") addAtlasComposite(body, model);
      else addAtlasAbility(body, model, key);
      body.append(link(t("Atlas scoring method", "Atlas 综合评分方法"), "#atlas-method"));
    } else {
      const panel = model.panels.find(item => item.report === report);
      const value = panel[scoreKey(key)];
      body.append(el("p", "board-computed", value.toFixed(1) + (key === "overall" ? " / 100" : "%")));
      const allowed = new Set(rawScoreMetrics[key]);
      const values = allReadings(model).filter(e => e.runId === panel.metricRuns[e.metricId] && allowed.has(e.metricId));
      if (key === "overall" || key === "continue") {
        if (key === "overall") {
          body.append(el("p", "board-intro", t("Duplex Atlas combines five percentages reported for Full-Duplex-Bench (FDB) v1.5 and v3. It carries the original precision through both steps and displays the final score to one decimal place.",
            "Duplex Atlas 用 Full-Duplex-Bench（FDB）v1.5 和 v3 的五个公开百分比计算综合分。两步计算都使用原始精度，总分保留一位小数。")));
        }
        addCalculation(body, panel, values, key);
      }
      body.append(link(scoringHelp, "#fdb-method"));
      addEvidence(body, model, values);
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector(".board-close").focus({preventScroll:true});
  }

  find("board-awaiting").addEventListener("click",()=>{
    if(state.coverage==="credit"){state.q="";state.series="";}
    state.evidence="all";
    setState("coverage",state.coverage==="credit"?"all":"credit");
  });
  root.querySelector(".board-tabs").addEventListener("click", event => {
    const button = event.target.closest("button[data-view]");
    if (!button || button.getAttribute("aria-pressed")==="true")return;
    if(button.dataset.view==="metrics"){
      const axis=tableAxes.includes(state.column)?state.column:"interrupt";
      state.board="atlas";
      setState("axis",axis);
    }else setState("board",button.dataset.view);
  });
  accessGroup.addEventListener("click", event => {
    const button = event.target.closest("button[data-access]");
    if (button) setState("access", button.dataset.access);
  });
  for (const [key, id] of [["publisher","board-publisher"],["check","board-publisher-check"],["clock","board-clock"],["coverage","board-coverage"],["basis","board-basis"],["repeats","board-repeat"],["scope","board-scope"],["sort","board-sort"],["ability","board-ability"],["axis","board-atlas-sort"],["measure","board-native-measure"],["axisRun","board-axis-run"]]) {
    find(id).addEventListener("change", event => setState(key, event.target.value));
  }
  find("board-density").addEventListener("click",()=>setState("density",state.density==="compact"?"detailed":"compact"));
  find("board-search").addEventListener("input", event => setState("q", event.target.value));
  output.addEventListener("click", event => {
    const sort = event.target.closest("button[data-sort-column]");
    if (sort) { sortAtlasColumn(sort); return; }
    const button = event.target.closest("button[data-inspect]");
    if (button) showEvidence(button);
  });
  dialog.querySelector(".board-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close",()=>{previousEvidence.length=0;evidenceButton=null;});
  dialog.addEventListener("click", event => {
    const inspectButton = event.target.closest("button[data-inspect]");
    if (inspectButton) { showEvidence(inspectButton); return; }
    if (event.target.closest("a") && !event.target.closest("a[target]")) dialog.close();
  });
  window.addEventListener("popstate", () => {
    if (dialog.open) dialog.close();
    if (shareDialog.open) shareDialog.close();
    if (needsDialog.open) needsDialog.close();
    readState();
    update();
  });
  const compactOptions = matchMedia("(max-width: 900px)");
  const setOptionsLayout = () => {
    const query = new URLSearchParams(location.search);
    const small=compactOptions.matches,drawer=find("board-options-drawer");
    const sort=find("phone-sort");
    if(small)find("ability-filter").before(sort);
    else root.querySelector(".board-options").append(sort);
    if(zh){
      find("board-view-atlas").textContent=small?"综合榜":"Atlas 综合榜";
      find("board-view-fdb").textContent=small?"FDB":"FDB 综合榜";
      find("board-view-metrics").textContent=small?"查实验":"按实验查";
    }
    if(small)accessGroup.after(find("board-require"));
    else find("board-share").before(find("board-require"));
    const nest=small?find("board-mobile-options"):root.querySelector(".board-meta");
    nest.append(find("board-density"),calculations);
    drawer.querySelector("summary").textContent=small?t("Filters","筛选与排序"):t("Scoring and sorting options","评分与排序选项");
    if(!zh){
      find("board-view-atlas").textContent=small?"Atlas":"Atlas ranking";
      find("board-view-fdb").textContent=small?"FDB":"FDB ranking";
      find("board-view-metrics").textContent=small?"Experiments":"By experiment";
      find("board-view-capabilities").textContent=small?"Matrix":"Capability matrix";
      find("board-search").placeholder=small?"Find a model":"Find a model or provider";
    }
    drawer.open = !small || query.get("board")==="capabilities" ||
      ["measure","axis","scope","sort"].some(key => query.has(key) && query.get(key)!==defaults[key]);
  };
  window.addEventListener("hashchange",()=>{if(location.hash==="#leaderboard")revealColumn();});
  setOptionsLayout();
  compactOptions.addEventListener("change",()=>{setOptionsLayout();update();});
  readState();
  update();
  renderExample();
  renderAtlasCommunity(data, ranking, ranking.atlasBoard());
  comparison.restore();
})();
