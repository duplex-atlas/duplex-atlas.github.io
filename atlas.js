"use strict";

// Search display names and source labels without changing any release identities.
// Keep decimal version separators. Compact spellings never join unrelated fields.
globalThis.atlasSearch = (() => {
  const normalize = value => String(value).normalize("NFKC").toLowerCase()
    .replace(/[-‐‑‒–—_\s]+/g," ").trim();
  const index = values => {
    const parts=values.filter(Boolean).map(normalize);
    return parts.join(" ")+" "+parts.map(part=>part.replaceAll(" ","")).join(" ");
  };
  const compile = query => {
    const tests=normalize(query).replace(/(\d)\s+b\b/g,"$1b").split(" ").map(word=>{
      // Size queries need numeric boundaries on both the original and the
      // compact spelling: 9B excludes 29B, and "4 backend" is not 4B.
      const size=word.match(/^([\p{L}]*)(\d+(?:\.\d+)?)b$/u);
      if(size){
        const pattern=new RegExp("(^|[^0-9.])"+size[2].replace(".","\\.")+"b(?![a-z0-9])");
        return text=>text.includes(size[1]) && pattern.test(text);
      }
      const suffix=word.match(/^([a-z]{3,})(\d+(?:\.\d+)?[a-z]*)$/);
      return text=>text.includes(word) || (!!suffix && text.includes(suffix[1]) && text.includes(suffix[2]));
    });
    return text=>tests.every(test=>test(text));
  };
  const matches=(text,query)=>compile(query)(text);
  return {index, matches, compile, versionKey:value=>normalize(value).replaceAll(" ",""), test:(values,query)=>matches(index(values),query)};
})();

(() => {
  const data = globalThis.DUPLEX_ATLAS;
  const byId = (id) => document.getElementById(id);
  const language = document.documentElement.lang;
  const zh = language === "zh-CN";
  const conditions = globalThis.atlasConditions;
  const label = (en, zh) => language === "zh-CN" ? zh : en;
  const missing = label("Not listed", "未收录");
  const {models, metrics, runs, sources} = data;
  const modelIds = Object.keys(models);
  const runById = new Map(runs.map(run => [run.id, run]));
  const format = new Intl.NumberFormat(language, {maximumFractionDigits: 4});
  const shortSeconds = new Intl.NumberFormat(language, {maximumFractionDigits: 3});
  const threeDecimals = new Intl.NumberFormat(language, {minimumFractionDigits: 3, maximumFractionDigits: 3});
  const query = new URLSearchParams(location.search);
  let pairMode = query.get("pairMode") === "reports" ? "reports" : "shared";
  let crossSelection = Object.fromEntries(["runA", "metricA", "runB", "metricB"].map(key => [key, query.get(key)]));
  const reportControls = document.querySelector(".report-controls");
  const compactScreen = window.matchMedia("(max-width: 730px)");
  function sizeReportControls() {
    reportControls.open = !compactScreen.matches;
  }
  sizeReportControls();
  compactScreen.addEventListener("change", sizeReportControls);
  let visibleCards = 9;
  let reverseSort = query.get("order") === "reverse";

  // The metric order here sets the preferred question when a report covers
  // several questions in the same scenario. All values still come from its run.
  const scenarios = [
    {name: label("I interrupt", "我打断它"), run: "f15-orig", metrics: ["stop","ledgerStop","apexYield","slaYield","mtrInterrupt","fdInterrupt","fdReply","ledgerP50","ledgerP90","apexP50","apexP95","slaYieldTime",
       "apiFdbInteractivity", "f15DeltaWpm", "f15DeltaMeanPitch", "f15DeltaSdPitch", "f15DeltaMeanIntensity", "f15DeltaSdIntensity", "f15DeltaUtm", "raonIntrQuality", "interrupt", "ibInterruptPass", "ibYield", "reply", "userN", "actUserContent", "actUserLatency", "jint", "resume", "mptStopP50", "mptStopP10", "mptStopP90",
      "bayStop2s", "bayStopSec", "bayQ2Quality", "f10IntrTor", "lycheeStop", "f10IntrQual", "f10LfmQual", "f10IntrLatency", "d2InterruptTor", "d2InterruptQuality", "d2InterruptLatency",
      "hwYield", "hwLatency", "hdInterrupt", "hdDelay", "hwF1", "hwSensitivity", "hwCriterion", "daStopI", "daStopS", "daRecoverI", "daRecoverS", "daYieldLatency", "daRecoverLatency", "m3ChatBargeLatency", "m3QaBargeLatency",
      "joiResumePause", "joiResumeInquiry", "joiOmitPause", "joiOmitInquiry", "ibAddressed",
      "mtLiveStop", "ibInjectCutOnset", "ibInjectCutEnd", "mptCancelInt", "mptResume2s"],
      question: label("How quickly does the model stop when I interrupt?", "我打断它后，模型多久会停声？")},
    {name: label("I say “mm-hmm”", "我说“嗯哼”"), run: "f15-orig", metrics: ["bc","mtrBackground",
       "f15BcRespond", "f15BcUncertain", "f15BcUnknown", "f15BcStop", "f15BcReply", "ibUserBcPass", "ibDerail", "falseYield", "hwFalseStop", "m3ChatBcLatency",
      "mtLiveAck", "mptCancelBc", "ibInjectFirstBc", "ibInjectSecondBc", "ibListenerNoReply"],
      question: label("Does the model keep talking when I say “mm-hmm”?", "听到我说“嗯哼”，模型会继续说吗？")},
    {name: label("Someone else speaks", "旁边有人说话"), run: "f15-orig", metrics: ["side", "bg", "f15SideRespond", "f15SideUncertain", "f15SideUnknown", "f15SideStop", "f15SideReply", "f15BgRespond", "f15BgUncertain", "f15BgUnknown", "f15BgStop", "f15BgReply",
      "mtLiveSide"],
      question: label("Does it keep talking when I address someone else?", "我转向别人说话时，模型会继续讲吗？")},
    {name: label("The activity continues", "继续当前活动"), run: "act", metrics: ["resistN", "actResistP", "actResistInterpI", "actResistSingI", "actResistContent", "actResistLatency"],
      question: label("Does the model keep the activity going when I speak during it?", "我在活动中开口时，模型能继续完成当前活动吗？")},
    {name: label("The model takes initiative", "模型主动介入"), run: "act", metrics: ["actAgentN","omniRemind",
       "f10BcTor", "lycheeBfreq", "f10BcFreq", "f10BcJsd", "actAgentP", "actAgentI", "actInitP", "initN",
      "actBcP", "actBcI", "actBcN", "actAgentContent", "actAgentLatency", "actInitContent", "actInitLatency", "actBcContent", "actBcBas",
      "ibAgentBcPass", "ibFloorTake", "daBackchannelI", "daBackchannelS", "daInterruptI", "daInterruptS", "daInterruptOffset",
      "ibSpokenGrammar", "ibSpokenKeyword", "ibSpokenQuiet", "ibMeanAck"],
      question: label("Does the model recognize when it should interrupt me without being told?", "没有显式指令时，模型能判断何时应该打断我吗？")},
    {name: label("We take turns", "我们轮流说话"), run: "interaction-timing", metrics: ["ibTurnPass","ledgerPause","worldTT","vfTOR","intentEarly","slaNormal","slaHesitation","mtrSmooth","mtrPause","fdEarly",
       "raonSmoothTOR", "dfTurnV3", "lycheePtor", "raonSessionTT", "f2DailyTT", "f2CorrectionTT", "f2EntityTT", "f2SafetyTT", "ibOnsetMs", "ibPausePass", "ibBargeIn", "timing", "task", "whisper", "ground", "cohere", "silentP", "silentI", "pauseSynTOR", "pauseCandorTOR", "smoothTOR", "smoothLatency", "f3TakeTurn", "f3Early", "firstAudio",
      "bayTurn3s", "d2TurnLatency", "d2PauseSuccess", "m3ChatTurn", "m3ChatPause", "m3QaTurn", "m3ChatTurnLatency", "m3ChatTimingMae", "m3ChatPauseLatency", "m3QaTurnLatency",
      "daWaitI", "daWaitS", "daIgnoreI", "daIgnoreS", "daTakeI", "daTakeS", "daHoldI", "daHoldS", "hwReopen", "hwSpeech",
      "mtLiveOnset", "ibPauseNoReply", "ibTurnResponse", "ibTurnClean", "ibClockAckServer",
      "ibClockAckClient", "ibClockPauseServer", "ibClockPauseClient", "ibClockTurnServer", "ibClockTurnClient",
      "ibClockUserAckServer", "ibClockUserAckClient", "ibClockInterruptServer", "ibClockInterruptClient", "ibClockAggregateServer",
      "ibClockAggregateClient", "ibRuleTurn50", "ibRuleTurn150", "ibRuleTurn300", "ibRulePauseStrict",
      "ibRulePauseBc", "ibRuleWhisper4", "ibRuleWhisper6", "ibRuleWhisper8", "ibRuleGrammar300",
      "ibRuleGrammar1000", "ibRuleGrammarAny", "ibRuleTimingRules", "ibRuleTimingLenient"],
      question: label("Does the reply start within the turn-taking window?", "模型能在规定的话轮窗口内开始回答吗？")},
    {name: label("I ask a question", "我提个问题"), run: "bayling-qa", metrics: ["bayLlamaQa","hallContent","hallNHR","hallACC","hallUnknown","hallConditional","hallJoint","ledgerLatest","ledgerStale","worldCP","dgAccuracy1","dgAccuracy2","dgAccuracy3","dgAccuracy4","dgAccuracy5","vfFlow","dgFTED1","dgFTED2","dgFTED3",
       "raonSessionIF", "raonSessionTask", "f2Correction", "f2Entity", "f2Safety", "f2DailyIF", "f2CorrectionIF", "f2EntityIF", "f2SafetyIF", "bayWebQa", "bayReplyQuality",
      "m3ChatRelevance", "m3ChatConsistency", "m3QaRelevance", "m3QaConsistency", "m3QaScore",
      "d2Alpaca", "d2Common", "d2Wild", "d2Sdqa", "d2Mmsu", "d2Obqa", "d2Bbh", "d2If", "d2Adv", "d2VoiceOverall", "vbAlpaca", "vbCommon", "vbWild", "vbSdqa", "vbMmsu", "vbObqa", "vbBbh", "vbIf", "vbAdv", "vbOverall",
      "ibSpokenLogic", "ibSpokenCountdown", "ibSpokenTotal", "ibProbePass", "ibProbeValid",
      "ibProbeAll", "ibWhisperPass", "ibWhisperNone", "ibVolumePass", "ibVolumeAdapt",
      "ibVolumeNone", "ibAltCount"],
      question: label("How well does the model answer a spoken question?", "模型回答口语问题的表现如何？")},
    {name: label("I give it a task", "我请它办事"), run: "f3-orig", metrics: ["pass","apexPass","apexReliable","apexCorrected","apexOther","worldPass","worldState",
       "f3BySpeechFiller", "f3BySpeechPause", "f3BySpeechHesitation", "f3BySpeechFalseStart", "f3BySpeechSelfCorrection", "f3ByDomainEcommerce", "f3ByDomainFinance", "f3ByDomainHousing", "f3ByDomainTravel", "joiPassSingle", "joiPassMulti", "joiConcurrent", "respQual", "f3Filler", "f3FirstWord", "f3FirstCall", "f3CompletionLatency", "toolf1", "args", "toolS", "toolM", "annS", "annM", "status", "change", "finish", "omit", "tau",
      "joiFinishBaseline", "joiFinishPriority", "joiFinishWithdraw", "joiFinishAdd", "joiChangePriority",
      "joiChangeWithdraw", "joiChangeAdd"],
      question: label("Can the model complete the task with the right tool calls?", "模型能用正确的工具完成任务吗？")},
    {name: label("We talk in a group", "我们多人交谈"), run: "multi", metrics: ["startBA", "stopBA", "start", "falseStart", "yield", "mptOnsetP50", "mptOnsetP10", "mptOnsetP90", "mtTotal", "mtEN", "mtZH", "mtWho", "mtNoise",
      "mtGeneral", "mtClarity", "mtRelevance", "mtAgenda", "mtContribution",
      "mtMultiIQ", "mtDifferentiate", "mtIntegrate", "mtDisagreement", "mtAwareness",
      "mtRole", "mtFacilitator", "mtDriver", "mtCollaborator", "mtEvaluator",
      "mtParticipation", "mtSubsetThree", "mtSubsetMore", "mtSubsetShort", "mtSubsetLong",
      "mptActionBias", "mptStartCiLow", "mptStartCiHigh", "mptStopCiLow", "mptStopCiHigh",
      "mptStart2", "mptStart3", "mptStart4", "mptStartCons", "mptHold2",
      "mptHold3", "mptHold4", "mptHoldCons", "mptYield2", "mptYield3",
      "mptYield4", "mptYieldCons", "mptKeep2", "mptKeep3", "mptKeep4",
      "mptKeepCons"],
      question: label("Can the model tell when it is its turn to speak?", "模型能判断什么时候轮到自己说话吗？")},
    {name: label("I show it a video", "我给它看视频"), run: "vislive", metrics: ["stream","vfGround","omniDescribe",
       "ovo", "pauc", "probe", "world", "daily", "ovb", "lvo"],
      question: label("Can the model answer questions as the video unfolds?", "模型能边看视频边回答问题吗？")},
    {name: label("It recognizes emotion", "辨认情绪"), run: "affect-perception", metrics: ["meldEmotion", "sbEmotionAcc"],
      question: label("Can the model recognize emotion in speech or audiovisual clips?", "模型能识别语音或音视频片段中的情绪吗？")},
    {name: label("It speaks with emotion", "用声音表达情绪"), run: "affect-generation", metrics: ["esdMatchEmotion2vec", "esdMatchQwen3", "esdMatchWavlm", "esdControl"],
      question: label("Can the model convey a requested emotion in its voice?", "模型能用声音表达指定的情绪吗？")}
  ];

  function element(tag, className, content) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (content !== undefined) item.textContent = content;
    return item;
  }

  function valuesFor(run, id) {
    return run.rows.find(row => row.model === id);
  }

  function cellValue(row, index) {
    const value = row?.values[index];
    return Number.isFinite(value) ? value : null;
  }

  function measure(value, metric) {
    if (value === null) return missing;
    if (conditions.displayUnit(metric.unit) === "s") {
      const seconds=conditions.displayValue(value,metric.unit);
      return (seconds!==0 && Math.abs(seconds)<.001 ? conditions.formatSeconds(value,metric.unit) : shortSeconds.format(seconds))+" s";
    }
    if (metric.unit==="/1") return format.format(value);
    const separator = metric.unit === "%" ? "" : " ";
    return format.format(value) + separator + metric.unit;
  }

  function directionMark(metric) {
    if (metric.direction === "up") return " ↑";
    if (metric.direction === "down") return " ↓";
    return "";
  }

  function sourceLink(id) {
    const source = sources[id];
    const link = element("a", "source-link", source.name + " ↗");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function links(ids) {
    const list = element("div", "links");
    [...new Set(ids)].forEach(id => list.append(sourceLink(id)));
    return list;
  }

  function sourceOrderOptions(select) {
    select.replaceChildren();
    const groups = new Map();
    for (const run of runs) {
      if (!groups.has(run.tier)) {
        const group = element("optgroup");
        group.label = run.tier;
        groups.set(run.tier, group);
        select.append(group);
      }
      groups.get(run.tier).append(new Option(run.name, run.id));
    }
  }

  function modelOptions(select) {
    select.append(new Option(label("Choose a model", "选择模型"), ""));
    for (const id of modelIds) {
      select.append(new Option(models[id].name, id));
    }
  }

  function restore(select, value, fallback) {
    select.value = [...select.options].some(option => option.value === value)
      ? value : fallback;
  }

  function saveView() {
    const url = new URL(location.href);
    url.searchParams.delete("findReport");
    if(highlighted)url.searchParams.set("highlight",highlighted);else url.searchParams.delete("highlight");
    const filter=byId("chart-search").value;
    if(filter)url.searchParams.set("chartModel",filter);else url.searchParams.delete("chartModel");
    const selectedAccess=byId("access").value;
    if(selectedAccess)url.searchParams.set("chartAccess",accessClass(selectedAccess));else url.searchParams.delete("chartAccess");
    const controls = {run:"run", metric:"metric", a:"model-a", b:"model-b", pair:"compare-run"};
    for (const [param, id] of Object.entries(controls)) {
      if (byId(id).value) url.searchParams.set(param, byId(id).value);
      else url.searchParams.delete(param);
    }
    if (pairMode === "reports") url.searchParams.set("pairMode", pairMode);
    else url.searchParams.delete("pairMode");
    for (const [key, value] of Object.entries(crossSelection)) {
      if (pairMode === "reports" && value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (reverseSort) url.searchParams.set("order", "reverse");
    else url.searchParams.delete("order");
    try { history.replaceState(null, "", url); }
    catch (error) { if (error.name !== "SecurityError") throw error; }
    syncLanguageLink(url);
  }

  // Keep shared benchmark and model selections when readers switch languages.
  const languageLink = byId("language-switch");
  const alternatePage = new URL(languageLink.href);
  function syncLanguageLink(view = new URL(location.href)) {
    const target = new URL(alternatePage);
    if (target.protocol === "file:" && target.pathname.endsWith("/")) target.pathname += "index.html";
    if (/^https?:$/.test(target.protocol)) target.pathname = target.pathname.replace(/\/index\.html$/, "/");
    target.search = view.search;
    target.hash = view.hash;
    if(view.hash==="#explore"){
      const value=byId("find-experiment")?.value;
      if(value)target.searchParams.set("findReport",value);else target.searchParams.delete("findReport");
    }
    if(view.hash==="#published"){
      const value=byId("published-filter").value;
      if(value)target.searchParams.set("rows",value);else target.searchParams.delete("rows");
    }
    languageLink.href = target.href;
  }
  // Preserve the originating board on internal drill-down links, including
  // selections made after a table was rendered. Never decorate external URLs,
  // language switches, corrections or standalone table / comparison permalinks.
  const boardKeys=["board","access","q","series","basis","repeats","publisher","check","coverage","evidence","density","needs","proof","related",
    "column","direction","sort","scope","axis","axisRun","measure","ability","snapshot","pick","clock"];
  function retainBoard(event){
    const link=event.target.closest("a[href]");
    if(!link || link.target || link.closest("#entry-guide") || link.id==="language-switch" || link.getAttribute("href").startsWith("#"))return;
    const target=new URL(link.href);
    if(target.origin!==location.origin || target.pathname!==location.pathname ||
      !["#explore","#compare","#published","#records","#score-example","#library","#weight-simulator"].includes(target.hash))return;
    const current=new URLSearchParams(location.search);
    for(const key of boardKeys){
      const value=key==="pick"?current.get("pick")||current.get("versus"):current.get(key);
      if(value)target.searchParams.set(key,value);
      else if(key==="pick")target.searchParams.delete(key);
    }
    link.href=target.href;
  }
  document.addEventListener("click",retainBoard,true);
  document.addEventListener("auxclick",retainBoard,true);

  // A bare URL opens the leaderboard. Historical shares can specify only an
  // experiment or pair in the query string, without an anchor.
  const routes = {
    "protocol-audit":"methodology", "score-example":"methodology", "weight-simulator":"reliability", "replication-results":"reliability", reliability:"reliability", records:"records", news:"news", support:"support", "get-listed":"support", "entry-rules":"support", "source-check":"support", "evidence-policy":"support", publishers:"support", verification:"support", leaderboard: "leaderboard", top: "leaderboard", explore: "explore", compare: "explore",
    "amphion-method": "methodology", "amphion-audit": "methodology", "hallu-interruption": "methodology",
    library: "library", published: "published", methodology: "methodology", "atlas-method": "methodology", "extension-method": "methodology",
    "config-method": "methodology", "repeat-method": "methodology", "fdb-method": "methodology", "comparison-method": "methodology", "precision-method": "methodology", "gateway-method": "methodology", "hardware-calibration": "methodology", "daily-omni": "methodology", "estimation-method": "methodology", "transfer-method": "methodology", updates: "methodology"
  };
  const innerAnchors = ["protocol-audit","get-listed","entry-rules","source-check","evidence-policy","publishers","verification","score-example","weight-simulator","replication-results", "compare", "updates", "atlas-method", "amphion-method", "amphion-audit", "hallu-interruption", "extension-method", "config-method", "repeat-method", "fdb-method", "comparison-method", "precision-method", "gateway-method", "hardware-calibration", "daily-omni", "estimation-method", "transfer-method"];
  const homeTitle = document.title;

  const toggleNav=byId("nav-toggle"), nav=byId("site-nav");
  function setMenu(open){
    toggleNav.setAttribute("aria-expanded",String(open));
    nav.classList.toggle("menu-open",open);
  }
  toggleNav.addEventListener("click",()=>setMenu(toggleNav.getAttribute("aria-expanded")!=="true"));
  nav.addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false);});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&toggleNav.getAttribute("aria-expanded")==="true"){setMenu(false);toggleNav.focus();}
  });
  document.addEventListener("click",e=>{if(!nav.contains(e.target)&&!toggleNav.contains(e.target))setMenu(false);});
  function showPage(scroll) {
    const hash = location.hash.slice(1);
    const params = new URLSearchParams(location.search);
    let target = Object.hasOwn(routes, hash) ? hash : "leaderboard";
    if (!hash && !params.has("board")) {
      if (params.has("run") || params.has("metric")) target = "explore";
      else if (params.has("pair") || params.has("a") || params.has("b")) target = "compare";
    }
    const page = routes[target];
    if (page === "leaderboard" && hash) {
      const clean = new URL(location.href);
      if(!clean.searchParams.has("versus"))
        for(const key of ["radarAxes","radarScale","radarMean"])clean.searchParams.delete(key);
      if(clean.searchParams.has("example") && !clean.searchParams.has("versus"))clean.searchParams.delete("revision");
      for (const key of ["run","metric","a","b","pair","pairMode","runA","runB","metricA","metricB","order","sourceTable","record","recordTrack","recordsQuery","change","example","candidate","profile","profiles","libAccess","rows","findReport","chartAccess","chartModel","highlight","weight","factor","wSeries","wView","wFind"]) clean.searchParams.delete(key);
      if (clean.href !== location.href) history.replaceState(null, "", clean);
    }
    for (const section of document.querySelectorAll("main section[data-page]")) {
      section.hidden = section.dataset.page !== page;
    }
    for (const link of document.querySelectorAll(".navline nav a")) {
      if (link.hash === "#" + page) {
        link.setAttribute("aria-current", "page");
        document.title = page === "leaderboard" ? homeTitle : link.textContent + " · Duplex Atlas";
      } else link.removeAttribute("aria-current");
    }
    byId("back-to-top").href = "#" + page;
    document.querySelector(".skip").href = "#" + (target === "top" ? "leaderboard" : target);
    if (byId(target)?.tagName === "DETAILS") byId(target).open = true;
    syncLanguageLink();
    if (scroll) {
      if (innerAnchors.includes(target)) (byId(target) || byId(page)).scrollIntoView({behavior:"instant"});
      else window.scrollTo({top:0, behavior:"instant"});
    }
  }
  byId("board-date").dateTime = data.asOf;
  byId("board-date").textContent = data.asOf;
  showPage(false);
  window.addEventListener("hashchange", () => showPage(true));
  window.addEventListener("atlas:boardchange", event => syncLanguageLink(new URL(event.detail)));

  const matchText = globalThis.atlasSearch.test;

  function accessClass(access) {
    if (access === label("Hosted app", "托管应用")) return "app";
    if (access === label("Hosted API", "托管 API")) return "hosted";
    if (access === label("Research baseline", "研究基线")) return "baseline";
    return "open";
  }

  function badge(model) {
    return element("span", "access-tag " + accessClass(model.access), model.access);
  }

  // atlas.js creates these slots before the deferred ranking code has
  // indexed eligible records. Refill them when the score policy changes.
  let fillReference;
  function releaseReference(modelId,runId="",recordId=""){
    const slot=element("div","release-reference");
    slot.dataset.modelRef=modelId;
    if(runId)slot.dataset.runRef=runId;
    if(recordId)slot.dataset.recordRef=recordId;
    if(fillReference)fillReference(slot);
    return slot;
  }
  globalThis.atlasRecordLinks={
    slot:releaseReference,
    connect(renderer){
      fillReference=renderer;
      for(const slot of document.querySelectorAll(".release-reference[data-model-ref]"))renderer(slot);
    }
  };

  function infoList(pairs) {
    const dl = element("dl");
    for (const [term, detail] of pairs) {
      dl.append(element("dt", "", term), element("dd", "", detail));
    }
    return dl;
  }

  function table(headers, entries) {
    const wrapper = element("div", "scrolltable");
    const node = element("table");
    const head = node.createTHead().insertRow();
    for (const header of headers) {
      const th = element("th");
      th.scope = "col";
      th.append(header);
      head.append(th);
    }
    const body = node.createTBody();
    for (const entry of entries) {
      const tr = body.insertRow();
      entry.forEach((cell, column) => {
        const td = element(column === 0 ? "th" : "td");
        if (column === 0) td.scope = "row";
        if (cell instanceof Node) td.append(cell);
        else td.textContent = cell;
        tr.append(td);
      });
    }
    wrapper.append(node);
    return wrapper;
  }

  function numberCell(value, metric) {
    const n=element("span", value === null ? "missing" : "numeric", measure(value, metric));
    if (Number.isFinite(value)) {
      const isTime=conditions.displayUnit(metric.unit)==="s";
      const original=isTime?conditions.formatSeconds(value,metric.unit)+" s":String(value)+(metric.unit==="/1"?"":metric.unit==="%"?"%":" "+metric.unit);
      if (original!==n.textContent) n.title=label("Source value","原始数值")+" · "+original;
    }
    return n;
  }

  const publishedSelect = byId("published-select");
  const publishedFilter = byId("published-filter");
  const published = data.publishedTables;
  const localText = pair => label(pair[0], pair[1]);
  for (const report of published) publishedSelect.add(new Option(localText(report.title), report.id));
  restore(publishedSelect, query.get("sourceTable"), "aa-speech");

  // Use only the published table metadata. Search terms and referrers can
  // contain private text and must never be included in a correction draft.
  const suggestion=byId("suggest-evidence");
  const issues=suggestion?.href;
  const publicBase="https://duplex-atlas.github.io/"+(zh?"zh/":"");
  const draft=(title,lines)=>{
    const url=new URL(issues);
    url.search=new URLSearchParams({title,body:lines.join("\n")});
    return url.href;
  };
  const publicReminder=label("Only include public information. Review this draft before posting.",
    "仅填写可以公开的信息，检查后再提交。");
  // The general entry link selects a structured review form. Only a specific
  // source table uses the per-table correction draft below.
  const copyTable=byId("copy-table"),tableURL=byId("table-url");
  const copyLabel=copyTable?.textContent;
  let copyReset;
  function sourceActions(report){
    // An already cached page can briefly predate the new controls.
    if(!issues||!tableURL||!copyTable)return;
    const canonical=new URL(publicBase);
    canonical.search=new URLSearchParams({sourceTable:report.id});
    canonical.hash="published";
    if(tableURL.value===canonical.href)return;
    tableURL.value=canonical.href;
    tableURL.hidden=true;
    copyTable.textContent=copyLabel;
    byId("draft-table").href=draft(label("Table correction · ","表格纠错 · ")+localText(report.title),[
      publicReminder,"", "Duplex Atlas · "+data.revision, localText(report.title)+" ("+report.id+")",
      canonical.href, label("Author source · ","作者原表 · ")+report.url, "",
      label("Row, model version and column","行、被测版本和指标列"),"",
      label("Displayed value and proposed correction, including units","当前内容与建议修正值（含单位）"),"",
      label("Public evidence and exact table or page","公开证据及表号或页码"),""
    ]);
  }
  copyTable?.addEventListener("click",async()=>{
    const value=tableURL.value;
    try{
      await navigator.clipboard.writeText(value);
      if(tableURL.value!==value)return;
      copyTable.textContent=label("Copied","已复制");
      clearTimeout(copyReset);
      copyReset=setTimeout(()=>{copyTable.textContent=copyLabel;},2400);
    }catch{
      tableURL.hidden=false;
      tableURL.select();
    }
  });

  function renderPublished() {
    const report = published.find(item => item.id === publishedSelect.value);
    // Source tables put the value's unit either in a column header or in the
    // first cell of a metric row. A chunk size inside a model name is a setting.
    const timeUnit = text => typeof text === "string" ? text.match(/\((s|ms)\)/)?.[1] : undefined;
    const columnUnits = report.columns.map(([en]) => timeUnit(en));
    const rowMeasureColumns = report.rowMeasureColumns || [];
    const headings = report.columns.map((pair, column) => columnUnits[column]
      ? localText(pair).replace("(ms)", "(s)").replace(/（(?:毫秒|秒)）/, "（s）") : localText(pair));
    byId("published-note").textContent = localText(report.note);
    byId("published-link").href = report.url;
    sourceActions(report);
    const use=byId("published-use"),insights=globalThis.atlasInsights;
    const note=insights?.revision===data.revision && insights.panelNotes?.[insights.panelUse?.[report.id]];
    use.replaceChildren();
    if(note){
      use.append(element("strong","",label("Use in Atlas","在 Atlas 中的用途")),element("span","",localText(note)));
      for(const run of runs.filter(r=>r.publishedTable===report.id)){
        const entry=element("a","",run.short||run.name);
        entry.href="?"+new URLSearchParams({run:run.id,metric:run.metrics[0]})+"#explore";
        use.append(entry);
      }
    }
    const matched = report.rows.filter(row => {
      const searchable = row.filter(value => typeof value === "string");
      if (rowMeasureColumns.length && timeUnit(row[0]) === "ms") searchable.push(row[0].replace("(ms)", "(s)"));
      return matchText(searchable, publishedFilter.value);
    });
    const entries = matched.map(row => row.map((value, column) => {
      if (value == null) return "—";
      if (column === 1 && report.id.startsWith("tau-")) {
        const link = element("a", "", value);
        const filename = report.id === "tau-voice" ? "submission.json" : "benchmark-metadata.json";
        link.href = data.sources.tauManifest.url.replace(/manifest\.json$/, encodeURIComponent(value) + "/" + filename);
        return link;
      }
      const rowUnit = rowMeasureColumns.length ? timeUnit(row[0]) : undefined;
      if (typeof value === "number") {
        if (report.threeDecimalColumns?.includes(column)) return threeDecimals.format(value);
        const unit = rowMeasureColumns.includes(column) ? rowUnit : columnUnits[column];
        return unit ? conditions.formatSeconds(value, unit) : format.format(value);
      }
      if (column === 0 && rowUnit === "ms") return value.replace("(ms)", "(s)");
      if (report.id === "venus-vision" && column === 1) return value === "Online" ? label("Online", "在线") : label("Offline", "离线");
      return value;
    }));
    byId("published-count").textContent = label("Showing ", "显示 ") + matched.length + " / " + report.rows.length;
    const grid=table(headings, entries);
    byId("published-grid").replaceChildren(grid);
    const scroll=byId("published-grid").querySelector(".scrolltable");
    if(scroll){
      scroll.tabIndex=0;
      scroll.setAttribute("role","region");
      scroll.setAttribute("aria-label",localText(report.title));
    }
    const relatedSources = (report.sourceIds || []).filter(id => sources[id].url !== report.url);
    if (relatedSources.length) byId("published-grid").append(links(relatedSources));
  }

  const publishedSearch=byId("published-search"), publishedCount=byId("catalogue-count");
  const catalogue=published.map(table=>({
    table,text:atlasSearch.index([table.id,...table.title,...table.columns.flat(),...table.rows.flat().filter(v=>typeof v==="string")])
  }));
  function chooseTable(write=true) {
    if(!publishedSelect.value)return;
    if(write){
      const url = new URL(location.href);
      url.searchParams.set("sourceTable",publishedSelect.value);
      url.searchParams.delete("rows");
      url.hash = "published";
      history.replaceState(null, "", url);
      syncLanguageLink(url);
    }
    publishedFilter.value="";
    renderPublished();
    if(write)syncLanguageLink();
  }
  function filterTables(){
    const results=catalogue.filter(item=>atlasSearch.matches(item.text,publishedSearch.value));
    const previous=publishedSelect.value;
    publishedSelect.replaceChildren(...results.map(({table})=>new Option(localText(table.title),table.id)));
    publishedSelect.disabled=publishedFilter.disabled=!results.length;
    publishedCount.textContent=results.length+" / "+published.length;
    for(const id of ["published-grid","published-note","published-link","published-count","table-actions","published-use"]){
      if(byId(id))byId(id).hidden=!results.length;
    }
    if(!results.length){
      publishedCount.textContent=label("No matching tables","未找到匹配的来源表");
      return;
    }
    if(results.some(item=>item.table.id===previous))publishedSelect.value=previous;
    chooseTable();
  }
  publishedCount.textContent=published.length+" / "+published.length;
  publishedSearch.addEventListener("input",filterTables);
  for(const [id,text] of [["ledger-turns","DuplexLedger"],["apex-corrections","APEX-Voice"],["duplexworld-main","DuplexWorld"],
    ["video-fdb-perception","VideoFDB"],["dsb-dg-context","DSB-DG"],["turnbench-v2-eot","TurnBench"],
    ["hallufdb-en-content","HalluFDB"],["rocs-mean","RoCS-Turn"],["ellsa-success","ELLSA-Bench"]]){
    if(!published.some(r=>r.id===id)) continue;
    const button=element("button","",text);
    button.type="button";
    button.addEventListener("click",()=>{
      publishedSearch.value="";
      filterTables();publishedSelect.value=id;chooseTable();
    });
    byId("source-quick").append(button);
  }
  publishedSelect.addEventListener("change",()=>chooseTable());
  // A translation can retain the row filter. Table permalinks and issue
  // drafts above stay limited to the public table identifier.
  publishedFilter.value=query.get("rows")||"";
  publishedFilter.addEventListener("input",()=>{renderPublished();syncLanguageLink();});
  renderPublished();

  function resetMetrics(preferred) {
    const run = runById.get(byId("run").value);
    const select = byId("metric");
    select.replaceChildren(...run.metrics.map(id => new Option(metrics[id].label, id)));
    restore(select, preferred, run.metrics.includes("stop") ? "stop" : run.metrics[0]);
  }

  function changeReport(run, metric,focusModel="") {
    highlighted=focusModel;
    if(finder?.value){finder.value="";showMatches();}
    byId("run").value = run.id;
    resetMetrics(metric);
    reverseSort = false;
    const keep = pairSelection().filter(id => valuesFor(run, id));
    setPair(keep);
    byId("compare-run").value = run.id;
    renderChart();
    renderCompare();
    saveView();
  }

  function changeMetric(id, reverse = false) {
    byId("metric").value = id;
    reverseSort = reverse;
    renderChart();
    if (byId("compare-run").value === byId("run").value) renderCompare();
    saveView();
  }

  const scenarioButtons = scenarios.map(scenario => {
    const button = element("button", "", scenario.name);
    button.type = "button";
    button.addEventListener("click", () => {
      const current = runById.get(byId("run").value);
      const preferred = scenario.metrics.find(id => current.metrics.includes(id));
      const run = preferred ? current : runById.get(scenario.run);
      byId("access").value = "";
      byId("chart-search").value = "";
      changeReport(run, preferred || scenario.metrics[0]);
    });
    byId("scenario-buttons").append(button);
    return button;
  });

  function pairSelection() {
    return [byId("model-a").value, byId("model-b").value].filter(Boolean);
  }

  function setPair(ids) {
    ["model-a", "model-b"].forEach((name, index) => {
      const select = byId(name);
      select.value = ids[index] || "";
      select.dataset.previous = select.value;
    });
  }

  function reportSelection(run) {
    return [...new Set(pairSelection().filter(id => valuesFor(run, id)))];
  }

  function updateSelection(run) {
    const ids = reportSelection(run);
    const complete = ids.length === 2;
    for (const box of byId("report-table").querySelectorAll("input[type=checkbox]")) {
      box.checked = ids.includes(box.value);
      box.disabled = complete && !box.checked;
      box.closest("tr").classList.toggle("selected", box.checked);
    }
    const names = ids.map(id => models[id].name).join(label(" and ", "、"));
    byId("selection-status").textContent = complete
      ? label("Selected " + names, "已选 " + names)
      : ids.length ? label(names + " selected · Choose one more", "已选 " + names + " · 再选一个模型")
        : label("Select two models to compare", "选择两个模型进行对比");
    byId("selection-compare").hidden = !complete;
    byId("clear-selection").disabled = !ids.length;
  }

  const shortLabels = {
    stop: label("Time to stop", "停声延迟"), interrupt: label("Responds to interruption", "打断后应答"),
    bc: label("Continues after “mm-hmm”", "附和后继续"), side: label("Continues during side talk", "对旁人说话时继续"),
    bg: label("Continues over background speech", "背景人声中继续"), reply: label("Time to reply", "回复延迟")
  };

  // Index finite cells lazily. Terms from different models or different
  // metrics in one paper cannot be combined into a fictitious match.
  let experimentIndex;
  const finder=byId("find-experiment"),finderResults=byId("experiment-matches");
  const clearFinder=byId("clear-experiment"),finderStatus=byId("experiment-status");
  let highlighted=query.get("highlight")||"";
  function buildFinder(){
    const names=new Map(modelIds.map(id=>{
      const model=models[id];
      return [id,atlasSearch.index([model.name,model.provider,...(model.aliases||[])])];
    }));
    const items=[];
    for(const run of runs){
      const report=atlasSearch.index([run.id,run.name,run.short,run.title,run.family]);
      run.metrics.forEach((id,i)=>{
        const metric=metrics[id];
        const heading=report+" "+atlasSearch.index([id,metric.label,shortLabels[id]]);
        const cells=run.rows.filter(row=>cellValue(row,i)!==null)
          .map(row=>({model:row.model,text:names.get(row.model),value:cellValue(row,i)}));
        if(cells.length)items.push({run,id,heading,cells});
      });
    }
    return items;
  }
  function showMatches(limit=6){
    if(!finder)return;
    const term=finder.value.trim();
    finderResults.replaceChildren();
    clearFinder.hidden=finderResults.hidden=!term;
    if(!term){
      finderStatus.textContent=label(runs.length+" experiments",runs.length+" 个实验");
      return;
    }
    if(!experimentIndex)experimentIndex=buildFinder();
    const results=[],match=atlasSearch.compile(term);
    for(const item of experimentIndex){
      const cells=match(item.heading)?item.cells:item.cells.filter(cell=>match(item.heading+" "+cell.text));
      if(cells.length)results.push({...item,cells});
    }
    const count=results.length;
    const n=new Set(results.map(item=>item.run.id)).size;
    finderStatus.textContent=label(n+(n===1?" experiment":" experiments")+" · "+count+(count===1?" metric":" metrics"),
      n+" 个实验 · "+count+" 项指标");
    if(!count){
      finderResults.append(element("p","",label("No recorded value matches all terms. Try a shorter model name or a single metric.",
        "没有同时匹配这些关键词的实测值。可缩短模型名或只搜一个指标。")));
      return;
    }
    for(const {run,id,cells} of results.slice(0,limit)){
      const choice=element("button","experiment-hit");
      choice.type="button";
      choice.dataset.run=run.id;
      choice.dataset.metric=id;
      const row=cells.length===1?cells[0]:null;
      const reading=row?models[row.model].name+" · "+measure(row.value,metrics[id]):
        label(cells.length+" entries",cells.length+" 条实测");
      choice.append(element("strong","",run.name),element("span","",metrics[id].label),element("span","",reading));
      choice.addEventListener("click",()=>{
        finder.value="";showMatches();
        byId("chart-search").value="";
        byId("access").value="";
        changeReport(run,id,row?.model);
        const target=byId("report-table").querySelector("tr.finder-target input") ||
          byId("report-table").querySelector(".metric-sort");
        if(target){
          target.focus({preventScroll:true});
          target.scrollIntoView({behavior:"instant",block:"center",inline:"nearest"});
        }
      });
      finderResults.append(choice);
    }
    if(count>limit){
      const more=element("button","finder-more",label("Show more results","显示更多结果")+" · "+limit+"/"+count);
      more.type="button";
      more.addEventListener("click",()=>{
        showMatches(limit+12);
        finderResults.children[limit].focus();
      });
      finderResults.append(more);
    }
  }
  if(finder){
    finder.value=query.get("findReport")||"";
    finder.addEventListener("input",()=>{showMatches();syncLanguageLink();});
    const reset=()=>{
      finder.value="";showMatches();syncLanguageLink();finder.focus();
    };
    clearFinder.addEventListener("click",reset);
    byId("experiment-finder").addEventListener("keydown",event=>{
      if(event.isComposing)return;
      if(event.key==="Escape" && finder.value){
        event.preventDefault();reset();
      }else if(event.target===finder && event.key==="Enter"){
        event.preventDefault();finderResults.querySelector(".experiment-hit")?.click();
      }else if(["ArrowDown","ArrowUp"].includes(event.key) && finderResults.childElementCount){
        const buttons=[...finderResults.querySelectorAll("button")];
        const index=buttons.indexOf(event.target);
        const next=event.key==="ArrowDown"?buttons[index+1]:index>0?buttons[index-1]:finder;
        if(next){event.preventDefault();next.focus();}
      }
    });
    showMatches();
  }

  function methodLink() {
    const a = element("a", "plain-link", label("Comparison rules", "比较条件说明"));
    a.href = "#comparison-method";
    return a;
  }

  function setupDetails(run, row, title) {
    const details = element("details", "row-setup");
    details.append(element("summary", "", title));
    if (row.setup) details.append(element("p", "", row.setup));
    details.append(infoList(conditions.describe(run, row.model, zh)));
    const citations = element("div", "links");
    for (const source of conditions.conditionSources(run, row.model, zh)) {
      const a = element("a", "source-link", source.name + " ↗");
      a.href = source.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      citations.append(a);
    }
    details.append(citations,releaseReference(row.model,run.id));
    return details;
  }

  function reportComparison(run, key, rows) {
    const index = run.metrics.indexOf(key);
    const readings = rows.filter(row => cellValue(row, index) !== null);
    const examples = new Map();
    for (let i = 0; i < readings.length; i++) {
      for (const other of readings.slice(i+1)) {
        const verdict = conditions.compare(run, key, readings[i].model, other.model, zh);
        if (verdict.status !== "matched" && !examples.has(verdict.reason)) {
          examples.set(verdict.reason, {status:verdict.status, names:[models[readings[i].model].name,models[other.model].name]});
        }
      }
    }
    if (metrics[key].direction === "descriptive") return {examples, sourceOrder:true, note:label(
      "These percentiles describe the timing distribution. The table follows the source order.",
      "这些分位数描述时机分布，数值按原表顺序展示。")};
    if (readings.length < 2) return {examples, sourceOrder:true, note:""};
    if (conditions.isTimeMetric(key)) {
      const groups = new Set(readings.map(row => conditions.timingGroup(run, row.model, key)));
      if (groups.size !== 1 || groups.has(null)) return {examples, sourceOrder:true, note:label(
        "Times are listed in source order. A common timing setup has not been verified for all visible systems.",
        "耗时按原表顺序展示。所列系统尚未核实使用相同的计时与运行条件。")};
    }
    if ([...examples.values()].some(v => v.status === "different" || v.status === "insufficient")) {
      return {examples, sourceOrder:true, note:label(
        "Measurements are listed in source order. Some systems used different or undocumented conditions for this metric.",
        "数值按原表顺序展示。部分系统在此指标上的条件不同，或缺少核实条件所需的公开记录。")};
    }
    return {examples, sourceOrder:false, note:examples.size ? label(
      "This numeric order includes conditional comparisons. Select two systems to see the conditions for each metric.",
      "当前按实测数值排列，部分对比需结合测试条件。选择两个系统可查看每项指标的比较依据。") : ""};
  }

  function renderReportTable(run, key, rows, order) {
    const container = byId("report-table");
    const metricKeys = [key, ...run.metrics.filter(id => id !== key)];
    const index = run.metrics.indexOf(key);
    const ascending = (metrics[key].direction === "down") !== reverseSort;
    const sorted = order.sourceOrder ? rows : rows.slice().sort((a, b) => {
      const first = cellValue(a, index), second = cellValue(b, index);
      if (first === second) return 0;
      if (first === null) return 1;
      if (second === null) return -1;
      return ascending ? first - second : second - first;
    });
    const headings = metricKeys.map(id => {
      const metric = metrics[id];
      const heading = element("button", "metric-sort", (shortLabels[id] || metric.label) + directionMark(metric));
      heading.type = "button";
      heading.dataset.metric = id;
      heading.title = metric.definition;
      heading.setAttribute("aria-label", label("Select metric · ", "查看指标 · ") + metric.label);
      if (id === key) {
        const caption = order.sourceOrder ? label("Source order", "原表顺序")
          : ascending ? label("Low to high", "从低到高") : label("High to low", "从高到低");
        heading.append(element("small", "sort-order", caption));
      }
      heading.addEventListener("click", () => {
        changeMetric(id, key === id && !order.sourceOrder && !reverseSort);
        container.querySelector(".metric-sort").focus({preventScroll: true});
      });
      return heading;
    });
    const entries = sorted.map(row => {
      const name = models[row.model].name;
      const identity = element("div");
      const pick = element("label", "report-model");
      const box = element("input");
      box.type = "checkbox";
      box.value = row.model;
      box.setAttribute("aria-label", label("Select " + name + " for comparison", "选择" + name + "进行比较"));
      box.addEventListener("change", () => {
        pairMode = "shared";
        const ids = reportSelection(run).filter(id => id !== row.model);
        if (box.checked && ids.length < 2) ids.push(row.model);
        setPair(ids);
        byId("compare-run").value = run.id;
        updateSelection(run);
        renderCompare();
        saveView();
      });
      pick.append(box, element("span", "", name));
      identity.append(pick,globalThis.atlasEvidenceView.rowNote(run.id,row.model));
      if (row.cohort) identity.append(element("small", "row-cohort", row.cohort));
      identity.append(setupDetails(run, row, label("Test setup", "测试设置")));
      const pairLink = pairingLink(run, key, row);
      if (pairLink) identity.append(pairLink);
      return [identity, ...metricKeys.map(id => numberCell(cellValue(row, run.metrics.indexOf(id)), metrics[id]))];
    });
    const result = table([label("Model version", "模型版本"), ...headings], entries);
    const grid = result.querySelector("table");
    grid.setAttribute("aria-label", run.name);
    if(highlighted){
      for(let i=0;i<sorted.length;i++)if(sorted[i].model===highlighted){
        grid.tBodies[0].rows[i].classList.add("finder-target");
      }
    }
    if (!order.sourceOrder) grid.tHead.rows[0].cells[1].setAttribute("aria-sort", ascending ? "ascending" : "descending");
    container.replaceChildren(result);
    if (order.note) {
      const note = element("div", "report-order-note");
      note.append(element("p", "", order.note));
      if (order.examples.size) {
        const details = element("details");
        details.append(element("summary", "", label("Examples of comparison conditions", "查看条件差异示例")));
        for (const [reason, example] of order.examples) {
          const item = element("p");
          item.append(element("strong", "", example.names.join(" / ") + " · "), reason);
          details.append(item);
        }
        details.append(methodLink()); note.append(details);
      } else note.append(methodLink());
      container.prepend(note);
    }
    if(!entries.length){
      const empty=element("div","empty");
      empty.append(element("p","",label("No models match these filters in this experiment.","当前实验没有符合筛选条件的模型。")));
      const term=byId("chart-search").value.trim();
      if(term && finder){
        const findAll=element("button","use-in-pair",label("Search all experiments","在所有实验中搜索"));
        findAll.type="button";
        findAll.onclick=()=>{finder.value=term;showMatches();syncLanguageLink();finder.focus();};
        empty.append(findAll);
      }
      const reset=element("button","use-in-pair",label("Clear filters","清除筛选"));
      reset.type="button";
      reset.onclick=()=>{
        byId("access").value=byId("chart-search").value="";
        filterChart();
        byId("report-table").querySelector(".metric-sort")?.focus();
      };
      empty.append(reset);container.append(empty);
    }
    updateSelection(run);
  }

  function scaleMax(metric, values) {
    if (Number.isFinite(metric.max) && metric.max > 0) return metric.max;
    if (metric.unit !== "s" && metric.unit !== "ms") return 100;
    const largest = Math.max(0.01, ...values.map(Math.abs));
    const base = 10 ** Math.floor(Math.log10(largest));
    return [1, 2, 4, 5, 8, 10].find(n => n * base >= largest) * base;
  }

  function renderChart() {
    const run = runById.get(byId("run").value);
    const key = byId("metric").value;
    const metric = metrics[key];
    const index = run.metrics.indexOf(key);
    const citation = run.metricSources?.[key] || run.citation;
    const source = sourceLink(citation);
    source.textContent = run.name + " ↗";
    byId("chart-source").replaceChildren(source);
    const scenario = scenarios.find(item => item.metrics.includes(key));
    scenarioButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(scenarios[i] === scenario)));
    const title = scenario?.metrics[0] === key ? scenario.question : metric.label;
    const heading = byId("scenario-question");
    if (heading.textContent !== title) {
      // Keep short Chinese clauses together so the title can wrap at punctuation.
      const clauses = language === "zh-CN" ? title.match(/[^，]+，?/g) : null;
      if (clauses && clauses.length > 1) {
        heading.replaceChildren(...clauses.map(clause => element("span", "title-clause", clause)));
      } else {
        heading.textContent = title;
      }
    }
    byId("chart-title").textContent = metric.label;
    byId("direction").textContent = metric.direction === "up" ? label("↑ Higher is better", "↑ 越高越好")
      : metric.direction === "down" ? label("↓ Lower is better", "↓ 越低越好") : label("Timing distribution", "时机分布");
    byId("metric-def").textContent = metric.definition;
    const access = byId("access").value;
    const term = byId("chart-search").value;
    const selected = run.rows.filter(row => {
      const model = models[row.model];
      return (!access || access === model.access) &&
        matchText([model.name, model.provider, ...(model.aliases || []), model.scope, row.setup || ""], term);
    });
    const reported = selected.filter(row => cellValue(row, index) !== null);
    const allValues = run.rows.map(row => cellValue(row, index)).filter(v => v !== null);
    const max = scaleMax(metric, allValues);
    const min = allValues.some(v => v < 0) ? -max : 0;
    const span = max - min;
    const plot = byId("plot");
    plot.replaceChildren();
    byId("chart-count").textContent = reported.length + " / " + run.rows.length +
      label(" entries shown in source order", " 个实验条目有匹配数值 · 按原表顺序");
    if (reported.length) {
      const legend = element("span", "plot-legend");
      for (const type of new Set(reported.map(row => models[row.model].access))) {
        legend.append(element("span", accessClass(type), type));
      }
      byId("chart-count").append(legend);
      for (const row of reported) {
        const model = models[row.model];
        const value = cellValue(row, index);
        const bar = element("a", "bar-row " + accessClass(model.access));
        bar.href = sources[citation].url;
        bar.rel = "noopener noreferrer";
        bar.target = "_blank";
        const cohort = run.family === "act" ? row.cohort : "";
        bar.title = [model.name, cohort, measure(value, metric), row.setup || run.sample, label("Open source", "打开原表")].filter(Boolean).join(" · ");
        bar.setAttribute("aria-label", [model.name, cohort, model.access, measure(value, metric), label("View source", "查看原表")].filter(Boolean).join(label(", ", "，")));
        const cell = element("span", "bar-cell" + (min < 0 ? " signed-axis" : ""));
        const fill = element("span", value === 0 ? "bar-zero" : "bar-fill");
        if (value !== 0) fill.style.width = Math.min(100, 100 * Math.abs(value) / span) + "%";
        if (min < 0) fill.style.left = (100 * (Math.min(0, value) - min) / span) + "%";
        cell.append(fill);
        bar.append(element("span", "bar-label", model.name), cell,
          element("span", "bar-value", measure(value, metric)));
        plot.append(bar);
      }
      const axisRow = element("div", "axis-row");
      axisRow.setAttribute("aria-hidden", "true");
      const axis = element("div", "axis");
      for (let i = 0; i <= 4; i++) {
        const tick = min + span * i / 4;
        axis.append(element("span", "", conditions.displayUnit(metric.unit) === "s" ? measure(tick, metric) : format.format(tick)));
      }
      axisRow.append(element("span"), axis, element("span"));
      plot.append(axisRow);
    } else {
      const empty = element("div", "empty");
      empty.append(element("p", "", label("No reported values match these filters.", "当前筛选下没有已报告数值。")));
      if (access || term) {
        const clear = element("button", "use-in-pair", label("Clear filters", "清除筛选"));
        clear.type = "button";
        clear.addEventListener("click", () => {
          byId("access").value = "";
          byId("chart-search").value = "";
          filterChart();
          byId("chart-search").focus();
        });
        empty.append(clear);
      }
      plot.append(empty);
    }
    const order = reportComparison(run, key, selected);
    renderReportTable(run, key, selected, order);
    if (order.sourceOrder && order.note) {
      byId("direction").textContent = label("Reported values", "原始实测");
      byId("metric-def").textContent = metric.definition + " " + order.note;
    }
    byId("protocol").replaceChildren(element("h4", "", run.title),
      element("p", "", run.method), infoList([[label("Sample and report", "样本与报告"), run.sample], [label("Comparability", "比较边界"), run.caveat]]),
      links([run.citation, ...run.links]));
    const snapshot = run.publishedTable || ({ttfa:"aa-speech", "aa-speech-speed":"aa-speech",
      vislive:"venus-vision", visoff:"venus-vision", "tau-i18n":"tau-v2", "d2-voicebench":"voicebench"})[run.id];
    if (snapshot && published.some(item => item.id === snapshot)) {
      const link = element("a", "", label("View all configurations in the author table", "查看作者原表中的全部配置"));
      link.href = "?sourceTable=" + encodeURIComponent(snapshot) + "#published";
      byId("protocol").append(link);
    }
  }

  const profileFields = model => [
    [label("Inputs", "输入"), model.input], [label("Outputs", "输出"), model.output], [label("Training data", "训练数据"), model.data],
    [label("Training method", "训练方法"), model.recipe], [label("Weights and license", "权重与许可"), model.license]
  ];

  function profile(id) {
    const model = models[id];
    const box = element("article", "profile");
    box.append(badge(model), element("h3", "", model.name), element("p", "", model.feature));
    const details = element("details");
    details.append(element("summary", "", label("Inputs, outputs, training and license", "输入输出、训练与许可")), infoList(profileFields(model)), links(model.sources));
    box.append(details);
    return box;
  }

  const modeBar = element("div", "pair-mode");
  modeBar.setAttribute("role", "group");
  modeBar.setAttribute("aria-label", label("Comparison sources", "选择比较来源"));
  for (const [value, title] of [["shared",label("Same report", "同表比较")], ["reports",label("Choose sources separately", "跨来源对照")]]) {
    const button = element("button", "", title);
    button.type = "button";
    button.dataset.mode = value;
    button.addEventListener("click", () => {
      pairMode = value;
      if (value === "shared" && byId("model-a").value === byId("model-b").value) setPair([byId("model-a").value]);
      if (value === "shared" && pairSelection().length === 2) bestRunForPair();
      renderCompare(); saveView();
    });
    modeBar.append(button);
  }
  byId("compare-run").closest(".compare-tools").before(modeBar);

  function verdictDetails(result) {
    const details = element("details", "pair-verdict");
    details.dataset.status = result.status;
    details.append(element("summary", "", result.label), element("p", "", result.reason));
    return details;
  }

  function precisionNote(run, id, metric) {
    const precision = conditions.precision(run, id, zh, metric);
    const panel = element("div", "observation-precision");
    panel.append(element("span", "", label("Inference precision", "实测推理精度")),
      element("strong", "", precision.label), element("p", "", precision.reason));
    return panel;
  }

  function observations(model) {
    return runs.flatMap(run => {
      const row = valuesFor(run, model);
      return run.metrics.flatMap((id, i) => cellValue(row, i) === null ? [] : [{run, row, id, value: row.values[i]}]);
    });
  }

  // When several outcomes share a deployment, start with the one measuring
  // the related event. The configuration verdict still comes from the evidence.
  const companionMetric = {
    stop:"interrupt", reply:"interrupt", interrupt:"stop", ibOnsetMs:"ibTurnPass", ibTurnPass:"ibOnsetMs",
    smoothLatency:"smoothTOR", smoothTOR:"smoothLatency", f3FirstCall:"pass", f3FirstWord:"pass",
    f3CompletionLatency:"pass", pass:"f3CompletionLatency", start:"mptOnsetP50", startBA:"mptOnsetP50", yield:"mptStopP50",
    mptOnsetP50:"start", mptOnsetP10:"start", mptOnsetP90:"start",
    mptStopP50:"yield", mptStopP10:"yield", mptStopP90:"yield"
  };

  function pairWithCompanion(selected, readings) {
    const {run, row, id} = selected;
    const isTime = conditions.isTimeMetric(id);
    const candidates = readings.filter(obs => conditions.isTimeMetric(obs.id) !== isTime);
    const supported = candidates.filter(obs => {
      const verdict = conditions.pairAbilityLatency(run, id, row.model, obs.run, obs.id, row.model, zh);
      return verdict.status === "same-run" || verdict.status === "verified";
    });
    const peer = supported.find(obs => obs.id === companionMetric[id] && obs.run.family === run.family)
      || supported.find(obs => obs.run.id === run.id) || supported[0]
      || candidates.find(obs => obs.run.id === run.id) || candidates[0];
    if (!peer) return null;
    return isTime ? [peer, selected] : [selected, peer];
  }

  function pairingLink(run, metricId, row) {
    if (cellValue(row, run.metrics.indexOf(metricId)) === null) return null;
    const pair = pairWithCompanion({run, row, id:metricId}, observations(row.model));
    if (!pair) return null;
    const [score,timing] = pair;
    const destination = new URL(location.href);
    destination.search = new URLSearchParams({a:row.model,b:row.model,pairMode:"reports",
      runA:score.run.id,metricA:score.id,runB:timing.run.id,metricB:timing.id}).toString();
    destination.hash = "compare";
    const link = element("a", "pairing-link", label("Check score–latency pairing", "核对成绩与延迟"));
    link.href = destination.href;
    link.setAttribute("aria-label", models[row.model].name + " · " + link.textContent);
    return link;
  }

  function crossDefault(observationsA, observationsB) {
    const selectedMetric = byId("metric").value;
    if (observationsA.length && observationsB.length && observationsA[0].row.model === observationsB[0].row.model) {
      const preferred = observationsA.find(obs => obs.run.id === byId("run").value && obs.id === selectedMetric) || observationsA[0];
      const pair = pairWithCompanion(preferred, observationsA);
      if (pair) return pair;
    }
    let best = null, bestScore = -1;
    for (const a of observationsA) {
      for (const b of observationsB) {
        let score = a.run.id !== b.run.id ? 32 : 0;
        if (a.id === b.id) score += 16;
        if (conditions.isTimeMetric(a.id) && conditions.isTimeMetric(b.id)) score += 4;
        if (a.run.family === b.run.family) score += 2;
        if (a.id === selectedMetric || b.id === selectedMetric) score++;
        if (score > bestScore) { best = [a,b]; bestScore = score; }
      }
    }
    return best;
  }

  function crossPicker(letter, readings, fallback) {
    const runKey = "run" + letter, metricKey = "metric" + letter;
    const chosenRun = readings.find(r => r.run.id === crossSelection[runKey])?.run || fallback.run;
    const inRun = readings.filter(r => r.run === chosenRun);
    const chosen = inRun.find(r => r.id === crossSelection[metricKey]) || inRun.find(r => r.id === fallback.id) || inRun[0];
    crossSelection[runKey] = chosen.run.id;
    crossSelection[metricKey] = chosen.id;
    const card = element("section", "source-observation");
    card.append(element("h3", "", letter + " · " + models[chosen.row.model].name));
    for (const [key, title, options] of [
      [runKey, label("Result table", "结果表"), [...new Set(readings.map(r => r.run))].map(r => [r.id,r.name])],
      [metricKey, label("Measurement", "指标"), inRun.map(r => [r.id,metrics[r.id].label])]
    ]) {
      const field = element("label", "", title);
      const select = element("select");
      select.id = "cross-" + key;
      for (const [value, text] of options) select.add(new Option(text, value));
      select.value = crossSelection[key];
      select.addEventListener("change", () => {
        crossSelection[key] = select.value;
        renderCompare(); saveView();
        byId(select.id).focus({preventScroll: true});
      });
      field.append(select); card.append(field);
    }
    const metric = metrics[chosen.id];
    card.append(element("p", "cross-value", measure(chosen.value, metric)),
      element("p", "cross-definition", metric.definition), precisionNote(chosen.run, chosen.row.model, chosen.id),
      sourceLink(chosen.run.metricSources?.[chosen.id] || chosen.run.citation));
    if (chosen.row.cohort) card.append(element("p", "cross-definition", chosen.row.cohort));
    card.append(setupDetails(chosen.run, chosen.row, label("Test setup and sources", "测试设置与来源")));
    return {card, chosen};
  }

  function renderCross(a, b) {
    const left = observations(a), right = observations(b);
    const defaults = crossDefault(left, right);
    if (!defaults) {
      byId("pair-table").replaceChildren(element("p", "empty", label(
        "Choose two entries with indexed measurements.", "请选择两侧均有收录数值的条目。")));
      byId("pair-evidence").replaceChildren();
      return;
    }
    const first = crossPicker("A", left, defaults[0]), second = crossPicker("B", right, defaults[1]);
    const items = element("div", "cross-observations");
    items.append(first.card, second.card);
    const args = [first.chosen.run, first.chosen.id, a, second.chosen.run, second.chosen.id, b, zh];
    const pairing = conditions.pairAbilityLatency(...args);
    const verdict = conditions.compareAcross(...args);
    const summary = element(pairing ? "details" : "div", "cross-assessment");
    summary.dataset.status = verdict.status;
    summary.append(element(pairing ? "summary" : "strong", "",
      label("Metric comparability · ", "指标可比性 · ") + verdict.label), element("p","",verdict.reason), methodLink());
    const container = byId("pair-table");
    container.replaceChildren();
    if (pairing) {
      const match = element("section", "performance-pair");
      match.setAttribute("aria-live", "polite");
      match.dataset.status = pairing.status;
      const rules = element("a", "plain-link", label("Precision and pairing rules", "精度与配对规则"));
      rules.href = "#precision-method";
      match.append(element("h3", "", label("Score and latency from the same configuration?", "这条成绩与延迟是否来自同一受测配置？")),
        element("strong", "", pairing.label), element("p", "", pairing.reason), rules);
      container.append(match);
    } else summary.setAttribute("aria-live", "polite");
    container.append(summary, items);
    byId("pair-evidence").replaceChildren();
  }

  function bestRunForPair() {
    const a = byId("model-a").value, b = byId("model-b").value;
    const current = runById.get(byId("compare-run").value);
    const shares = run => valuesFor(run, a) && valuesFor(run, b);
    if (shares(current)) return;
    const best = runs.find(shares) || runs.find(run => valuesFor(run, a) || valuesFor(run, b));
    if (best) byId("compare-run").value = best.id;
  }

  function renderCompare() {
    const a = byId("model-a").value, b = byId("model-b").value;
    const run = runById.get(byId("compare-run").value);
    const tag = byId("pair-state");
    const cross = pairMode === "reports";
    for (const button of modeBar.children) button.setAttribute("aria-pressed", String(button.dataset.mode === pairMode));
    byId("compare-run").closest(".compare-tools").hidden = cross;
    if (!a || !b) {
      tag.className = "state-tag";
      tag.textContent = a || b ? label("One model selected", "已选一个模型") : label("No models selected", "尚未选择模型");
      byId("pair-table").replaceChildren(element("p", "empty", label(
        "Choose two versions above or select them in a report table to see their results side by side.",
        "在上方选择两个模型版本，或在报告表中勾选两个模型，即可并排查看结果。")));
      for (const id of ["profiles", "coverage", "pair-evidence"]) byId(id).replaceChildren();
      byId("coverage").closest("details").hidden = true;
      byId("profiles").closest("details").hidden = true;
      return;
    }
    byId("coverage").closest("details").hidden = false;
    byId("profiles").closest("details").hidden = false;
    const ra = valuesFor(run, a), rb = valuesFor(run, b);
    byId("profiles").replaceChildren(profile(a), profile(b));
    if (cross) renderCross(a,b);
    else renderShared(run, a, b, ra, rb, tag);
    const coverageLabel = (row, r) => {
      if (!row) return missing;
      const count = row.values.filter(v => Number.isFinite(v)).length;
      return count ? count + " / " + r.metrics.length + label(" reported", " 项") : missing;
    };
    byId("coverage").replaceChildren(table([label("Experiment", "实验组"), label("Model A", "模型 A"), label("Model B", "模型 B")], runs.map(r => {
      const choose = element("button", "use-in-pair", r.name);
      choose.type = "button";
      choose.addEventListener("click", () => {
        if (a !== b) pairMode = "shared";
        byId("compare-run").value = r.id;
        if (a === b && valuesFor(r,a)) crossSelection.runA = r.id;
        renderCompare(); saveView();
        if (pairMode === "shared") byId("compare-run").focus();
      });
      return [choose, coverageLabel(valuesFor(r, a), r), coverageLabel(valuesFor(r, b), r)];
    })));
  }

  function renderShared(run, a, b, ra, rb, tag) {
    const shared = run.metrics.filter((_, idx) => cellValue(ra, idx) !== null && cellValue(rb, idx) !== null).length;
    tag.className = "state-tag" + (shared ? "" : " warn");
    if (shared) tag.textContent = label(shared + (shared === 1 ? " shared metric" : " shared metrics"), "同表有值 " + shared + " 项");
    else {
      tag.textContent = ra && rb ? label("No shared metric values", "没有共同有值的指标")
        : ra || rb ? label("Results for one model only", "仅一侧有报告值") : label("Neither model is listed", "两侧均未收录");
    }
    // Put shared values first, with the selected metric leading its group.
    const lead = run.id === byId("run").value ? byId("metric").value : "";
    const metricOrder = run.metrics.map((id, index) => ({id, index, shared: cellValue(ra, index) !== null && cellValue(rb, index) !== null}));
    metricOrder.sort((x, y) => Number(y.shared) - Number(x.shared) || Number(y.id === lead) - Number(x.id === lead));
    byId("pair-table").replaceChildren(table([label("Metric", "指标"), "A · " + models[a].name, "B · " + models[b].name, label("Comparability", "可比性")],
      metricOrder.map(({id, index: i, shared}) => {
        const metric = metrics[id];
        return [metric.label + directionMark(metric),
          numberCell(cellValue(ra, i), metric), numberCell(cellValue(rb, i), metric),
          shared ? verdictDetails(conditions.compare(run, id, a, b, zh)) : element("span","missing",label("Missing paired value","缺少成对数值"))];
      })));
    const evidence = byId("pair-evidence");
    evidence.replaceChildren(element("p", "", run.caveat));
    const setups = element("div", "cross-observations pair-setups");
    for (const [letter, row] of [["A", ra], ["B", rb]]) {
      if (row) {
        const selected = metricOrder.find(({index}) => cellValue(row, index) !== null);
        const panel = element("section","source-observation");
        panel.append(element("h3","",letter + " · " + models[row.model].name),
          precisionNote(run,row.model,selected?.id));
        const link = selected && pairingLink(run, selected.id, row);
        if (link) panel.append(link);
        panel.append(setupDetails(run,row,label("Test setup and sources","测试设置与来源")));
        setups.append(panel);
      }
    }
    evidence.append(setups,links([run.citation, ...Object.values(run.metricSources || {})]), methodLink());
  }

  function changePair(changed, previous) {
    const other = byId(changed.id === "model-a" ? "model-b" : "model-a");
    if (pairMode === "shared" && other.value && other.value === changed.value) other.value = previous;
    crossSelection = {runA:null, metricA:null, runB:null, metricB:null};
    for (const name of ["model-a","model-b"]) byId(name).dataset.previous = byId(name).value;
    if (pairSelection().length === 2) bestRunForPair();
    updateSelection(runById.get(byId("run").value));
    renderCompare();
    saveView();
  }

  function modelCard(id) {
    const model = models[id];
    const card = element("details", "card");
    const summary = element("summary");
    const tags = element("span", "tagline");
    tags.append(badge(model), element("span", "card-toggle", "+"));
    summary.append(tags, element("span", "card-name", model.name),
      element("span", "card-overview", model.provider + " · " + model.scope));
    const compare = element("button", "use-in-pair", label("Compare as model A", "放入对照栏 A"));
    compare.type = "button";
    compare.addEventListener("click", () => {
      const select = byId("model-a");
      const previous = select.value;
      select.value = id;
      changePair(select, previous);
      location.hash = "compare";
      byId("model-a").focus({preventScroll:true});
    });
    card.dataset.profile=id;
    card.append(summary,releaseReference(id),element("p","feature",model.feature),infoList(profileFields(model)),links(model.sources),compare);
    card.addEventListener("toggle",()=>{
      if(card.isConnected && location.hash==="#library")saveLibrary(card.open?id:null);
    });
    return card;
  }

  function saveLibrary(id){
    const url=new URL(location.href);
    const search=byId("library-search").value,access=byId("lib-access").value;
    const open=id || byId("catalog").querySelector(".card[open]")?.dataset.profile;
    for(const [key,value] of [["profiles",search],["libAccess",access&&accessClass(access)],["profile",open]]){
      if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
    }
    history.replaceState(history.state,"",url);
    syncLanguageLink(url);
  }
  function restoreAccess(select,value){
    const option=[...select.options].find(o=>o.value && accessClass(o.value)===value);
    if(option)select.value=option.value;
  }
  function renderLibrary(profile) {
    const access = byId("lib-access").value;
    const term = byId("library-search").value;
    const hits = modelIds.filter(id => {
      const model = models[id];
      return (!access || model.access === access) &&
        matchText([model.name, model.provider, ...(model.aliases || []), model.scope, model.feature], term);
    });
    const position=hits.indexOf(profile);
    if(position>=visibleCards)visibleCards=Math.ceil((position+1)/9)*9;
    const items = hits.slice(0, visibleCards).map(modelCard);
    if(position!==-1)items[position].open=true;
    byId("catalog").replaceChildren(...(items.length ? items : [element("p", "empty", label("No matching models.", "没有匹配的条目。"))]));
    byId("lib-count").textContent = label("Showing ", "显示 ") + items.length + label(" of ", " / ") + hits.length + label("", " 条");
    byId("more-models").hidden = items.length >= hits.length;
  }

  byId("asof").dateTime = data.asOf;
  byId("asof").textContent = data.asOf.replaceAll("-", ".");
  byId("bench-count").textContent = new Set(runs.filter(r => r.tier === label("Core benchmarks", "核心评测")).map(r => r.family)).size;
  byId("model-count").textContent = modelIds.length;
  byId("score-count").textContent = runs.reduce((sum,r) => sum + r.rows.reduce((n,row) =>
    n + row.values.filter(v => Number.isFinite(v)).length,0),0);
  sourceOrderOptions(byId("run"));
  sourceOrderOptions(byId("compare-run"));
  modelOptions(byId("model-a"));
  modelOptions(byId("model-b"));
  restore(byId("run"),query.get("run"),"f15-orig");
  resetMetrics(query.get("metric"));
  restore(byId("model-a"),query.get("a"),"");
  restore(byId("model-b"),query.get("b"),"");
  if (pairMode === "shared" && byId("model-a").value === byId("model-b").value) byId("model-b").value = "";
  restore(byId("compare-run"),query.get("pair"),byId("run").value);
  if (!query.has("pair") && pairSelection().length === 2) bestRunForPair();
  byId("run").addEventListener("change", () => {
    changeReport(runById.get(byId("run").value), byId("metric").value);
  });
  byId("metric").addEventListener("change", () => changeMetric(byId("metric").value));
  byId("clear-selection").addEventListener("click", () => {
    setPair([]);
    updateSelection(runById.get(byId("run").value));
    renderCompare();
    saveView();
    byId("report-table").querySelector("input")?.focus({preventScroll: true});
  });
  byId("selection-compare").addEventListener("click", () => {
    pairMode = "shared";
    byId("compare-run").value = byId("run").value;
    renderCompare();
    saveView();
  });
  byId("chart-search").value=query.get("chartModel")||"";
  restoreAccess(byId("access"),query.get("chartAccess"));
  if(query.has("chartModel")||query.has("chartAccess"))reportControls.open=true;
  function filterChart(){
    highlighted="";renderChart();saveView();
  }
  byId("access").addEventListener("change",filterChart);
  byId("chart-search").addEventListener("input",filterChart);
  for (const id of ["model-a","model-b"]) {
    const select = byId(id);
    select.addEventListener("change", () => {
      changePair(select, select.dataset.previous);
    });
    select.dataset.previous = select.value;
  }
  byId("compare-run").addEventListener("change", () => { renderCompare(); saveView(); });
  byId("library-search").value=query.get("profiles")||"";
  restoreAccess(byId("lib-access"),query.get("libAccess"));
  for (const [id,event] of [["library-search","input"],["lib-access","change"]]) {
    byId(id).addEventListener(event, () => { visibleCards = 9; renderLibrary(); saveLibrary(); });
  }
  byId("more-models").addEventListener("click", () => {
    const open=[...byId("catalog").querySelectorAll(".card[open]")].map(card=>card.dataset.profile);
    visibleCards+=9;
    renderLibrary();
    for(const card of byId("catalog").children)if(open.includes(card.dataset.profile))card.open=true;
  });
  for (const change of data.changes) {
    const entry = element("div", "change-item");
    const time = element("time", "", change.date);
    time.dateTime = change.date;
    entry.append(time,element("p", "", change.text));
    byId("changes").append(entry);
  }
  renderChart(); renderCompare(); renderLibrary(query.get("profile"));
  syncLanguageLink();
  if (innerAnchors.includes(location.hash.slice(1))) {
    // Later deferred scripts supply dynamic sections such as the replication audit.
    const restoreAnchor=()=>requestAnimationFrame(()=>showPage(true));
    if(document.readyState==="complete") restoreAnchor();
    else window.addEventListener("DOMContentLoaded",restoreAnchor,{once:true});
  }
})();
