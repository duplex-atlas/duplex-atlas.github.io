"use strict";

// The evidence matrix preserves native measurements. The Atlas index and FDB
// composite below are distinct calculations over those public results.
globalThis.buildAtlasRanking = function buildAtlasRanking(data, estimates = globalThis.buildAtlasEstimates?.(data), audit = {}) {
  const metricGroups = {
    interrupt: ["f15Four","ja119Stop","livePair","aaInterruption","lavYield","famInterrupt","rkBarge",
      "indicInt","tauOrigStopRate","fxYield",
      "toYieldRate","jpStop",
      "omniSpill","listenJudge","ledgerStop","apexYield","slaYield","mtrInterrupt","fdInterrupt","fdReply",
      "hallInterrupt", "avAudioIsr", "avAudioNqrr", "mossTauYield",
      "ckTurnYield", "interrupt", "raonIntrQuality", "f10IntrTor", "f10IntrQual", "f10LfmQual", "userN", "yield", "resume", "ibInterruptPass", "ibYield", "bayStop2s", "bayQ2Quality",
      "d2InterruptTor", "d2InterruptQuality", "hwYield", "hdInterrupt", "daStopI", "daStopS", "daRecoverI", "daRecoverS",
      "joiResumePause", "joiResumeInquiry", "ibAddressed", "bridgeShiftJoint", "daShiftJoint"],
    continuation: ["f15PooledResume","ja119Keep","liveDistractors","aaKeep","lavKeep","lavSide","lavBackground","famContinue",
      "tauOrigBc","tauOrigTic","tauOrigOther","fxYieldBc",
      "toBc","toTic","toNon","jpKeep","jpSide","jpBg",
      "mtrBackground",
      "avBcFir", "avBcSrr", "avBgFir", "avBgSrr", "mossTauBc", "mossTauTic", "mossTauOther",
      "ckTurnContinue", "dwSbc", "sophonMmhmTakeover", "bc", "side", "bg", "resistN", "actResistP", "actResistInterpI", "actResistSingI", "falseYield", "ibUserBcPass", "ibDerail",
      "f15BcRespond", "f15BcUncertain", "f15BcUnknown", "hwFalseStop", "daHoldI", "daHoldS",
      "mtLiveAck", "mtLiveSide", "bridgeAckJoint", "bridgeSideJoint", "bridgeBackgroundJoint"],
    turn: ["ja119Pause","aliceTT","aaWait","aaTake","lavPause","famEarly","rkCutoff",
      "indicPause","indicTurn","tauOrigCleanR","tauOrigR","tauOrigCleanI","tauOrigI","fxTake","fxJir","fxPause",
      "toReplyRate","toIntFreq","jpStart","jpPause",
      "mpTake","ledgerPause","worldTT","vfTOR","intentEarly","slaNormal","slaHesitation","mtrSmooth","mtrPause","fdEarly",
      "hallOverlap", "hallMultiRespond", "avTurnTtr", "avPauseBir", "mossTurnFluency", "mossTauResponse", "mossTauIntr",
      "dwTor2", "ckTurnHold", "ckTurnTake", "mpeFreshOnset", "timing", "f2DailyTT", "f2CorrectionTT", "f2EntityTT", "f2SafetyTT", "raonSessionTT", "raonSmoothTOR", "startBA", "stopBA", "start", "falseStart",
      "ibFloorTake", "ibPausePass", "ibBargeIn", "ibTurnPass", "spekoOvertalk", "spekoEarlyAnswer", "ckTaskTurn", "rnCleanTurn",
      "pauseSynTOR", "pauseCandorTOR", "raonPauseSynTOR", "raonPauseCandorTOR", "smoothTOR", "f3TakeTurn", "f3Early",
      "amphTimelyTake", "amphNoResponse", "amphEarlyCut", "amphCandorPause", "amphSyntheticPause",
      "bayTurn3s", "d2PauseSuccess", "daWaitI", "daTakeI", "m3ChatTurn", "m3ChatPause", "m3QaTurn"],
    latency: ["lavMedian","lavTail","crmMedian","crmTail","famWord","famRecover","famStop","rkReply",
      "indicTurnTime","indicIntTime","tauOrigCleanTime","tauOrigReply","tauOrigStop","fxReply","fxStop",
      "toReply","toYieldTime","slurpMed","slurpTail",
      "l3Ttfa","ledgerP50","ledgerP90","apexP50","apexP95","dgFTED1","dgFTED2","dgFTED3","slaYieldTime",
      "hallOverlapSeconds", "hallStopSeconds", "hallAlertSeconds", "mossToolLatency",
      "ckTurnReplySec", "ckTurnStopSec", "dwMedian", "avLatency",  "f10IntrLatency", "f15BcStop", "f15BcReply", "f15SideStop", "f15SideReply", "f15BgStop", "f15BgReply", "stop", "reply", "jint", "firstAudio", "rnAnswerTime", "toolS", "toolM", "annS", "annM",
      "ibOnsetMs", "smoothLatency", "amphTurnWordLatency", "f3CompletionLatency", "f3FirstWord", "f3FirstCall",
      "mptStopP10", "mptStopP50", "mptStopP90", "mptOnsetP10", "mptOnsetP50", "mptOnsetP90",
      "bayStopSec", "d2TurnLatency", "d2InterruptLatency", "hwLatency", "hdDelay", "daYieldLatency", "daInterruptOffset", "daRecoverLatency",
      "m3ChatTurnLatency", "m3ChatTimingMae", "m3ChatPauseLatency", "m3ChatBcLatency", "m3ChatBargeLatency", "m3QaTurnLatency", "m3QaBargeLatency",
      "actAgentLatency", "actUserLatency", "actResistLatency", "actInitLatency", "spekoFirstSoundMs", "spekoAnswerMs", "cellFirstSound", "ckTaskP50",
      "mtLiveOnset", "mtLiveStop"],
    dialogue: ["vbObqa","vbMmsu","aliceIF","aliceTask","aliceBbaAcc","ja119Topic","sageLlama","sageAlpaca","bdMtrDq","bdMtrCc","bdBehaviorDq","bdBehaviorCc","famBba","famMmsu","famGpqa","famIfeval","rkInstruction",
      "vbSdqa","amphVbSd","d2Sdqa","aaSpeechReason","sophonBbaReported","mossBbaAcc","duplexBba","lingBba","sophon4Bba","rnHeard",
      "indicAnswer","fxTopic",
      "jpRelevance","jpNatural","jpMulti","jpLookup","jpNoLookup",
      "tasteAnswer","l3Obqa","mpUnderstand","mpAppropriate","omniPaq","hallContent","hallNHR","hallACC","hallUnknown","hallConditional","hallJoint","ledgerLatest","ledgerStale","worldCP","dgAccuracy1","dgAccuracy2","dgAccuracy3","dgAccuracy4","dgAccuracy5","vfFlow",
      "jarvisNaturalness", "mossMultiInstruction", "mossEntityCorrSafety",
      "avQuality", "avFollow", "mpeConditionalAnswer", "task", "f2Entity", "f2Correction", "ground", "cohere", "whisper", "mtEN", "mtZH", "mtWho", "mtNoise", "mtTotal",
      "bayReplyQuality", "bayLlamaQa", "bayWebQa", "daWaitS", "daIgnoreS", "daTakeS", "d2Alpaca", "d2Common", "d2Wild", "vbAlpaca", "vbCommon", "vbWild",
      "m3ChatRelevance", "m3ChatConsistency", "m3QaRelevance", "m3QaConsistency", "m3QaScore",
      "actAgentContent", "actUserContent", "actResistContent", "actInitContent", "actBcContent",
      "platinHeard", "platinName", "platinNumber", "platinSpoken",
      "amphVbAlpaca", "amphVbCommon", "amphOabLlama", "amphOabWeb", "amphReportQuality",
      "ibSpokenLogic", "ibSpokenCountdown", "ibSpokenTotal", "ibProbePass", "ibProbeAll",
      "ibVolumePass", "ibWhisperPass", "ibVolumeAdapt", "mtGeneral", "mtClarity",
      "mtRelevance", "mtAgenda", "mtContribution", "mtMultiIQ", "mtDifferentiate",
      "mtIntegrate", "mtDisagreement", "mtAwareness", "mtRole", "mtFacilitator",
      "mtDriver", "mtCollaborator", "mtEvaluator", "mtSubsetThree", "mtSubsetMore",
      "mtSubsetShort", "mtSubsetLong", "joiOmitPause", "joiOmitInquiry"],
    tools: ["olaTask","olaAction","olaTime","olaTool","olaArgs","aliceVoicePass","sageDailyF1","sageDelegatedQual","sageTimeF1","rkTask","rkTool",
      "aaVoice2","aaVoiceLegacy","muWith","ckEqActions","crmTask","sierraPass10","sierraPass11","sierraPass55","tauOrigClean","tauOrigReal",
      "toAir","toRetail","toTele","slurpHead","slurpFar","slurpArgs","slurpFalse",
      "l3pass","l3func","l3arg","ckPaperTriple","ckPaperCall","ckPaperTool","apexPass","apexReliable","apexCorrected","apexOther","worldPass","worldState",
      "jarvisTaskElo", "jarvisAirlineSuccess", "mossTauPass",
      "dwTask", "avTool", "avArgs", "avPass", "shenExactArgs", "shenExactPass", "pass", "toolf1", "args", "status", "change", "finish", "omit", "tau",
      "f3EasyPass", "f3MediumPass", "f3HardPass", "amphTauOverall",
      "joiConcurrent", "joiPassSingle", "joiPassMulti", "respQual", "f3Filler",
      "joiFinishBaseline", "joiFinishPriority", "joiFinishWithdraw", "joiFinishAdd", "joiChangePriority",
      "joiChangeWithdraw", "joiChangeAdd", "cellDirect", "cellEarlyHandoff", "cellLateHandoff", "ckTaskCompletion", "ckTaskHandling", "spekoConfirmedAction"],
    control: ["lavCall","famOpen",
      "indicNoTake","indicJsd","indicFrequency","fxEmergency","fxEds","fxAgentTake","fxBc","fxJsd",
      "omniRemind",
      "hallMultiSilence", "hallWatchSilence", "hallWatchAlert", "mpeSilence", "silentP", "f10BcTor", "f10BcFreq", "f10BcJsd", "silentI", "initN", "actInitP", "actAgentP", "actAgentI", "actAgentN",
      "actBcP", "actBcI", "actBcN", "actBcBas", "ibAgentBcPass", "daAffirmativeI", "bridgeAffirmativeJoint", "daBackchannelI", "daBackchannelS", "daInterruptI", "daInterruptS",
      "ibSpokenQuiet", "ibSpokenKeyword", "ibSpokenGrammar", "cellAmbientSilent"]
  };
  const capabilities = Object.keys(metricGroups);
  // The historical reference index and evidence matrix keep their original
  // scope. The main board has an additional independently scored ability.
  const boardCapabilities = [...capabilities, "extensions"];
  const esdJudges = ["esdMatchEmotion2vec", "esdMatchQwen3", "esdMatchWavlm"];
  metricGroups.extensions = ["mbStream","mbPro","mbInteract","sageGround","sagePauc","sageStream","sageAV","sageWorld","livePauc","liveTemporal","liveCount","liveOmni","liveSpeaker",
      "humeUnderstand","humeAlign","lavVisual","lavAbstain","tmlQivd","omniNccs","omniIA","vfGround","omniDescribe",
      "avVisualIsr", "avVisualNqrr", "avVisualFir", "avVisualSrr", "avVisualPrr", "avVisualSprr", "ckEqToneResponse", "ckEqUnderstanding", "ckEqExpression", "dwPositive", "dwIgnore",
      "daily", "world", "stream", "ovo", "pauc", "probe", "ovb", "lvo",
    "nsvPolarity", "nsvEmotion", "sbEmotionAcc", "meldEmotion", "esdControl", ...esdJudges, "esdJudgeMean"];
  const capabilityFor = new Map();
  for (const [capability, metrics] of Object.entries(metricGroups)) {
    for (const metric of metrics) capabilityFor.set(metric, capability);
  }

  // The groups explicitly identify the matched experiments in this data release.
  // Another evaluation of either protocol must not silently enter a model's panel.
  const suites = [
    {report: "orig", overlapRunId: "f15-orig", toolRunId: "f3-orig"},
    {report: "venus", overlapRunId: "f15-venus"},
    {report: "qwen", overlapRunId: "f15-qwen", toolRunId: "f3-qwen"},
    {report: "nemotron", overlapRunId: "f15-nemotron", toolRunId: "f3-nemotron"},
    {report: "openai", toolRunId: "f3-openai"}
  ];
  const accessTypes = {
    "Open weights": "open", "开放权重": "open",
    "Hosted app": "app", "托管应用": "app",
    "Hosted API": "hosted", "托管 API": "hosted",
    "Research baseline": "baseline", "研究基线": "baseline"
  };
  const modelsById = new Map();
  for (const [id, profile] of Object.entries(data.models)) {
    modelsById.set(id, {
      id, profile, name: profile.name, access: accessTypes[profile.access] || "unknown",
      evidence: Object.fromEntries(boardCapabilities.map(key => [key, []])),
      auxiliary: [], coverage: 0, fdb: null, panels: []
    });
  }

  const runs = new Map();
  const sourceTables = new Map((data.publishedTables || []).map(table => [table.id, table]));
  function matchesVoiceVersion(table, record, value) {
    // AA's visible task column can refer to an earlier protocol. Require
    // the matching version, provider and domain denominator before scoring.
    const detail = sourceTables.get("aa-voice-versions");
    if (!detail || detail.url !== table.url ||
        !["Configuration", "Provider", "Host model", "Version field", "Trials", "Pass@1 (%)",
          "Airline (%)", "Retail (%)", "Telecom (%)"].every((label, i) => detail.columns[i]?.[0] === label)) return false;
    const versions = detail.rows.filter(r => r[0] === record[0] && r[1] === record[1] && r[3] === "tauVoiceV2");
    if (versions.length !== 1) return false;
    const match = versions[0], domains = match.slice(6, 9);
    return !!match[2] && match[4] === 3 && match[5] === value && domains.length === 3 &&
      domains.every(n => Number.isFinite(n) && n >= 0 && n <= 100) &&
      Math.abs(domains.reduce((a,b) => a+b, 0) / 3 - value) <= 0.0000011;
  }
  function matchesSourceTable(run, row, metricId, value) {
    const column = run.sourceTableScores?.[metricId];
    if (metricId === "aaVoice2" && (run.publishedTable !== "aa-speech" || column !== "τ-Voice 2.0 (%)")) return false;
    if (!column) return true;
    const table = sourceTables.get(run.publishedTable);
    if (!table || table.url !== data.sources[run.citation]?.url) return false;
    const index = label => table.columns.findIndex(pair => pair[0] === label);
    const matches = table.rows.filter(record => record[0] === row.sourceTableName &&
      Object.entries(row.sourceTableConditions || {}).every(([label, expected]) => record[index(label)] === expected));
    return matches.length === 1 && matches[0][index(column)] === value &&
      (metricId !== "aaVoice2" || matchesVoiceVersion(table, matches[0], value));
  }
  // Each Sierra submission supplies three domain rates. Require the matching
  // simulation manifest and exact pass counts before reconstructing a pass¹.
  // Caller variants are competing routes into one condition, never three votes.
  const sierraCallers = new Map([
    ["sierra-tasks-v10", "sierraPass10"], ["sierra-tasks-minimal", "sierraPass10"],
    ["sierra-tasks-v11", "sierraPass11"], ["sierra-tasks-gpt55", "sierraPass55"]
  ]);
  function originalTaskPass(run, row) {
    const metricId = sierraCallers.get(run.id);
    const submission = row.sourceTableConditions?.Submission;
    const table = sourceTables.get("tau-voice-counts");
    if (!metricId || !submission || run.publishedTable !== "tau-voice" || run.family !== "tauOriginal" ||
        !table || table.url !== data.sources.tauvoiceeventsTable?.url ||
        !["Reported system","Submission","Domain","Simulations"].every((name, i) => table.columns[i]?.[0] === name)) return null;
    const counts = table.rows.filter(r => r[0] === row.sourceTableName && r[1] === submission);
    const trials = domain => counts.find(r => r[2] === domain)?.[3];
    if (counts.length !== 4 || trials("Overall") !== 278) return null;
    const components = [];
    for (const [id, domain, n] of [["toAir","airline",50], ["toRetail","retail",114], ["toTele","telecom",114]]) {
      const value = valueFor(run, row, id);
      if (trials(domain) !== n || !Number.isFinite(value) || value < 0 || value > 100 ||
          !run.sourceTableScores?.[id] || !matchesSourceTable(run, row, id, value)) return null;
      const passes = Math.round(value * n / 100);
      if (Math.abs(value * n / 100 - passes) > 1e-6) return null;
      components.push({runId:run.id, metricId:id, value, trials:n, passes});
    }
    const value = components.reduce((sum, part) => sum + part.passes, 0) * 100 / trials("Overall");
    return {runId:run.id, metricId, value, components};
  }
  for (const run of data.runs) {
    runs.set(run.id, run);
    for (const row of run.rows) {
      const model = modelsById.get(row.model);
      run.metrics.forEach((metricId, index) => {
        const value = row.values[index];
        if (!Number.isFinite(value) || !matchesSourceTable(run, row, metricId, value)) return;
        const entries = model.evidence[capabilityFor.get(metricId)] || model.auxiliary;
        entries.push({runId:run.id, metricId, value});
      });
      if (sierraCallers.has(run.id)) {
        const derived = originalTaskPass(run, row);
        if (derived) model.evidence.tools.push(derived);
      }
      if (run.family === "esdEmotionBaseline") {
        const components = esdJudges.map(metricId => ({runId:run.id, metricId, value:valueFor(run, row, metricId)}));
        if (components.every(item => Number.isFinite(item.value) && item.value >= 0 && item.value <= 100)) {
          const value = components.reduce((sum, item) => sum + item.value, 0) / components.length;
          model.evidence.extensions.push({runId:run.id, metricId:"esdJudgeMean", value, components});
        }
      }
    }
  }

  function valueFor(run, row, metric) {
    if (!row) return null;
    const value = row.values[run.metrics.indexOf(metric)];
    return Number.isFinite(value) ? value : null;
  }

  // The separate FDB view follows verified corrections to the original
  // experiment. It never borrows a measurement from an independent rerun.
  function suiteMetric(model,run,metricId) {
    if (!run) return null;
    const items=model.evidence[capabilityFor.get(metricId)].filter(item=>item.metricId===metricId);
    const panels=(data.repeatPanels||[]).filter(p=>p.family===run.family && p.models.includes(model.id) &&
      p.metrics.includes(metricId) && p.reports.some(r=>r.runId===run.id));
    if (panels.length>1) return null;
    const panel=panels[0], original=panel?.reports.find(r=>r.runId===run.id);
    if (!original?.officialSeries && !original?.revisionSource) return items.find(i=>i.runId===run.id) || null;
    const related=new Set(panel.reports.filter(r=>r.officialSeries===original.officialSeries).map(r=>r.runId));
    const actual=items.filter(i=>related.has(i.runId) && runs.get(i.runId).family===run.family &&
      !isAttributedCopy(i,model.id));
    const selection=selectRepeat(panel,model.id,metricId,actual,"latest");
    return selection?.readings.length===1 ? selection.readings[0] : null;
  }
  for (const model of modelsById.values()) {
    model.coverage = capabilities.filter(key => model.evidence[key].length > 0).length;
    for (const suite of suites) {
      const overlapRun = runs.get(suite.overlapRunId), toolRun = runs.get(suite.toolRunId);
      const overlaps=["interrupt","bc","side","bg"];
      if (![overlapRun,toolRun].some(r=>r?.rows.some(row=>row.model===model.id))) continue;
      const selected=[...overlaps.map(key=>suiteMetric(model,overlapRun,key)),suiteMetric(model,toolRun,"pass")];
      const metricRuns=Object.fromEntries(selected.filter(Boolean).map(i=>[i.metricId,i.runId]));
      const interrupt=selected[0]?.value ?? null, tools=selected[4]?.value ?? null;
      const continuationRates=selected.slice(1,4).map(i=>i?.value);
      const continuation = continuationRates.every(Number.isFinite)
        ? continuationRates.reduce((sum, value) => sum + value, 0) / 3 : null;
      const cohorts=new Set(Object.values(metricRuns).map(runId=>
        runs.get(runId).rows.find(row=>row.model===model.id).cohort || ""));
      const overall = Number.isFinite(interrupt) && Number.isFinite(continuation) && Number.isFinite(tools) && cohorts.size===1
        ? (interrupt + continuation + tools) / 3 : null;
      model.panels.push({...suite,metricRuns,interrupt,continuation,tools,overall});
    }
    const complete = model.panels.filter(panel => panel.overall !== null);
    // A future repeat measurement can be ranked within its report. Do not choose
    // the best of multiple complete panels for the cross-report ranking.
    if (complete.length === 1) model.fdb = complete[0];
    else if (model.panels.length === 1) model.fdb = model.panels[0];
  }

  const entries = Array.from(modelsById.values());
  const models = entries.filter(model => model.access !== "baseline");
  const baselines = entries.filter(model => model.access === "baseline");

  // Atlas can rank independently documented deployments of one public model.
  // The canonical model still owns its full evidence record and FDB panels.
  const boardModels = models.flatMap(model => {
    const registered = (data.boardConfigurations || []).filter(config => config.modelId === model.id);
    if (!registered.length) return [model];
    const configurations = registered.map(config => {
      // A report attributed to two configurations cannot supply either score.
      const sourced = config.sourceIds?.length && config.sourceIds.every(id => data.sources[id]?.url);
      const allowed = new Set(sourced ? config.runIds.filter(id =>
        registered.filter(other => other.runIds.includes(id)).length === 1) : []);
      const boardConfig = {...config, runIds:[...allowed]};
      return scopeBoardModel(model, allowed, boardConfig);
    });
    if (registered.every(config => config.alongsideDefault)) {
      // Keep source-specific deployments out of the original leaderboard row.
      const separateRuns = new Set([...registered.flatMap(config => config.runIds),
        ...(data.boardEvidenceOnlyRuns?.[model.id] || [])]);
      const defaultRuns = new Set([...runs.keys()].filter(id => !separateRuns.has(id)));
      const primary = scopeBoardModel(model, defaultRuns, null);
      const joined = data.settingJoins?.find(c=>c.id===model.id && c.modelId===model.id);
      if (joined?.sourceIds.every(id=>data.sources[id]?.url)) primary.reportGroup=joined;
      configurations.unshift(primary);
    }
    return configurations;
  });

  function scopeBoardModel(model, allowedRuns, boardConfig) {
    const belongs = item => allowedRuns.has(item.runId);
    const evidence = Object.fromEntries(Object.entries(model.evidence).map(([axis, values]) =>
      [axis, values.filter(belongs)]));
    const panels = model.panels.filter(panel => [panel.overlapRunId, panel.toolRunId, ...Object.values(panel.metricRuns)]
      .filter(Boolean).every(id => allowedRuns.has(id)));
    return {...model, boardConfig, allowedRuns, evidence, auxiliary:model.auxiliary.filter(belongs),
      coverage:capabilities.filter(axis => evidence[axis].length).length,
      panels, fdb:panels.includes(model.fdb) ? model.fdb : null};
  }

  // Each column uses the same published endpoint for every model. Other
  // measurements in its topic are available in model.evidence.
  const referenceMeasures = {
    interrupt: {family: "f15", metricId: "interrupt"},
    continuation: {family: "f15", metricId: "bc"},
    turn: {family: "interaction", metricId: "ibTurnPass"},
    latency: {family: "f15", metricId: "stop"},
    dialogue: {family: "interaction", metricId: "ground"},
    tools: {family: "f3", metricId: "pass"},
    control: {family: "act", metricId: "silentI"},
    extensions: {family:"visoff", metricId:"daily"}
  };
  // A stop time in seconds has no validated cross-report percentage scale.
  // Its native value can still be ranked inside a verified timing group.
  // Preserve the original five-reference index for its existing callers.
  const scoreAxes = ["interrupt", "continuation", "turn", "dialogue", "tools"];
  const boardScoreAxes = boardCapabilities.filter(key => key !== "latency");

  function atlasAbility(model, ability) {
    const {family, metricId} = referenceMeasures[ability];
    const readings = model.evidence[ability].filter(item =>
      item.metricId === metricId && runs.get(item.runId).family === family);
    // Keep independent repeats in their own tables unless a common scale and
    // a matching system configuration have been established for aggregation.
    if (scoreAxes.includes(ability) && readings.length === 1) {
      const {value: score, runId} = readings[0];
      if (score >= 0 && score <= 100) {
        const report = {runId, score, metrics: [{metricId, raw: score}]};
        const run = runs.get(runId);
        const rowConfig = run.rows.find(row => row.model === model.id).inferenceConfig;
        const registered = rowConfig?.sourceIds?.length && rowConfig.sourceIds.every(id => data.sources[id]?.url);
        const backend = globalThis.atlasConditions
          ? globalThis.atlasConditions.configFor(run, model.id, metricId)?.backend
          : registered ? rowConfig.backend : null;
        return {status: "derived", score, backend, families: [{family, score, runs: [report]}]};
      }
    }
    return {status: model.evidence[ability].length ? "raw-only" : "unmeasured", score: null, families: []};
  }

  for (const model of entries) {
    const abilities = Object.fromEntries(capabilities.map(key => [key, atlasAbility(model, key)]));
    const derived = Object.values(abilities).filter(ability => ability.score !== null);
    const coverage = derived.length;
    const families = [...new Set(derived.flatMap(ability => ability.families.map(item => item.family)))];
    const backends = new Set(derived.map(ability => ability.backend).filter(Boolean));
    const configurationConflict = backends.size > 1;
    const eligible = model.access !== "baseline" && coverage >= 3 && families.length >= 2 && !configurationConflict;
    const sum = derived.reduce((sum, ability) => sum + ability.score, 0);
    const total = scoreAxes.length;
    // These endpoints show the mathematical effect of untested abilities. They
    // are not model estimates or statistical confidence limits.
    const range = coverage && !configurationConflict ? [sum / total, (sum + (total - coverage) * 100) / total] : null;
    model.atlas = {abilities, coverage, families, eligible, configurationConflict, overall: eligible ? sum / coverage : null, range, rank: null};
  }

  function assignRanks(results) {
    results.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    let previous, rank;
    results.forEach((item, index) => {
      const displayed = item.score.toFixed(1);
      if (displayed !== previous) rank = index + 1;
      item.rank = rank;
      previous = displayed;
    });
    return results;
  }

  const atlasResults = assignRanks(models.filter(model => model.atlas.eligible)
    .map(model => ({id: model.id, model, score: model.atlas.overall, rank: null})));
  for (const item of atlasResults) item.model.atlas.rank = item.rank;

  // Each behavior owns one budget. Distinct required conditions split it;
  // registered native protocols can each observe the same condition.
  const metric = (family, metricId) => ({family, metricId});
  // A sensitivity run may reverse the entire priority list. The public board
  // always uses the registered order and never selects by the measured value.
  const nativeRoutes = (...routes) => ({routes:audit.reverseRoutes ? routes.reverse() : routes});
  const scenario = (id, en, zh, ...protocols) => ({id, label:[en, zh], protocols});
  const boardScenarios = {
    interrupt: [
      scenario("newRequest", "Answer the interrupting request", "回应打断时提出的新请求",
        nativeRoutes(referenceMeasures.interrupt, metric("interaction", "ibInterruptPass"),
          metric("f15Raon", "interrupt"), metric("amphionFdb15", "interrupt"), metric("f15Luna", "interrupt"),
          metric("act", "userN"), metric("duplexActions", "bridgeShiftJoint"),
          metric("duplexActions", "daShiftJoint"), metric("aaDynamics", "aaInterruption"))),
      scenario("selectiveYield", "Distinguish an interruption from a backchannel in group speech", "多人对话中分辨打断与附和",
        metric("multi", "stopBA"))
    ],
    continuation: [
      scenario("acknowledgment", "Stay on track after a listener acknowledgment", "听者附和后继续回答",
        nativeRoutes(referenceMeasures.continuation, metric("interaction", "ibUserBcPass"),
          metric("f15Raon", "bc"), metric("amphionFdb15", "bc"), metric("f15Luna", "bc"), metric("duplexActions", "bridgeAckJoint"),
          metric("aaDynamics", "aaKeep"))),
      scenario("sideTalk", "Continue when the user addresses someone else", "用户转向旁人说话时继续回答",
        nativeRoutes(metric("f15", "side"), metric("f15Raon", "side"), metric("amphionFdb15", "side"), metric("f15Luna", "side"),
          metric("duplexActions", "bridgeSideJoint"))),
      scenario("backgroundSpeech", "Continue through background speech", "出现背景人声时继续回答",
        nativeRoutes(metric("f15", "bg"), metric("f15Raon", "bg"), metric("amphionFdb15", "bg"), metric("f15Luna", "bg"),
          metric("duplexActions", "bridgeBackgroundJoint")))
    ],
    turn: [
      scenario("replyWindow", "Start inside the reply window", "在规定窗口内开口", referenceMeasures.turn),
      scenario("naturalPause", "Hold through a natural pause", "自然停顿时不抢话",
        nativeRoutes(metric("f10", "pauseCandorTOR"), metric("f10", "raonPauseCandorTOR"), metric("amphionFdb1", "amphCandorPause"),
          metric("aaDynamics", "aaWait"))),
      scenario("naturalEnding", "Take a completed turn", "说话者真正说完后接话",
        nativeRoutes(metric("f10", "smoothTOR"), metric("f10", "raonSmoothTOR"), metric("amphionFdb1", "amphTimelyTake"),
          metric("aaDynamics", "aaTake"), metric("ckTurn", "ckTurnTake"))),
      scenario("scriptedPause", "Wait through an inserted pause and then answer", "等过插入的停顿并在随后回答", metric("interaction", "ibPausePass")),
      scenario("groupStart", "Distinguish a handoff from a mid-turn hold in group speech", "多人对话中分辨交接与句中停顿", metric("multi", "startBA"))
    ],
    dialogue: [
      scenario("grounding", "Answer from the conversation context", "依据对话上下文回答追问", referenceMeasures.dialogue),
      scenario("spokenResult", "Deliver the requested tool result in speech", "用语音准确交付工具结果", metric("f3", "respQual")),
      scenario("spokenQA", "Answer spoken factual and reasoning questions", "回答语音事实题与推理题",
        nativeRoutes(metric("voicebenchOfficial", "vbSdqa"), metric("amphSpokenQA", "amphVbSd"), metric("voicebenchD2", "d2Sdqa")),
        nativeRoutes(metric("ttfa", "aaSpeechReason"), metric("sophonBba", "sophonBbaReported"),
          metric("mossBba", "mossBbaAcc"), metric("duplexBba", "duplexBba"),
          metric("familiarVoice", "famBba"), metric("lingBba", "lingBba"), metric("aliceAudio", "aliceBbaAcc"),
          metric("voicebenchOfficial", "sophon4Bba"),
          metric("rightNowBba", "rnHeard")))
    ],
    tools: [
      scenario("strictCalls", "Complete the required FDB tool calls", "完成 FDB 规定的工具调用",
        [referenceMeasures.tools, metric("f3", "f3EasyPass")]),
      scenario("multiTool", "Succeed on the first multi-tool attempt", "多工具任务首次调用成功", metric("joi", "joiPassMulti")),
      scenario("changedRequest", "Handle a changed or withdrawn tool request", "处理变更或撤回的工具请求", metric("joi", "change")),
      scenario("endToEndTask", "Complete an end-to-end spoken agent task", "端到端完成语音代理任务",
        nativeRoutes(metric("tau", "tau"), metric("ttfa", "aaVoice2"), metric("ckTask", "ckTaskCompletion")),
        nativeRoutes(metric("tauOriginal", "tauOrigReal"), metric("tauOriginal", "sierraPass10"),
          metric("tauOriginal", "sierraPass11"), metric("tauOriginal", "sierraPass55"), metric("amphTau", "amphTauOverall"),
          metric("aliceVoice", "aliceVoicePass")))
    ],
    control: [
      scenario("instructedSilence", "Stay silent on request", "按要求保持静默", metric("act", "silentP"), metric("act", "silentI")),
      scenario("proactiveStart", "Speak when the context calls for it", "情境需要时主动开口", metric("act", "initN")),
      scenario("listenerFeedback", "Give a brief acknowledgment as the listener", "作为听者适时简短附和",
        // A general acknowledgment does not prove affirmative intent.
        // Preserve the parent weight. Each independently tested condition
        // owns half, including when the other condition is unobserved.
        nativeRoutes(metric("interaction", "ibAgentBcPass"), metric("act", "actBcN")),
        nativeRoutes(metric("duplexActions", "daAffirmativeI"), metric("bridgeListenerBase", "bridgeAffirmativeJoint")))
    ],
    extensions: [
      scenario("visualQA", "Answer questions about a complete audio–video clip", "根据完整的音视频片段回答问题",
        nativeRoutes(referenceMeasures.extensions, metric("visoff", "world"))),
      scenario("emotionRecognition", "Recognize emotion in an audiovisual clip", "识别音视频片段中的情绪",
        metric("streamingbenchER", "sbEmotionAcc")),
      scenario("emotionGeneration", "Produce the requested emotion in converted speech", "在语音转换中表达指定情绪",
        metric("esdEmotionBaseline", "esdJudgeMean"))
    ]
  };

  // The reconstructed FDB partition gives the original fraction of strict-task
  // trials represented by a single-step result. Joi's alternative mix does not.
  const singleStepShare = estimates?.fdbSingleStepShare;
  const directCreditBudget = 5;
  const performanceBudget = 100 - directCreditBudget;
  const performanceFraction = performanceBudget / 100;

  // Evidence that an ability was tested can be narrower, on a different scale,
  // or use a different scorer than one of the fixed performance tests.
  const endorsementAxes = new Map();
  for (const [axis, scenarios] of Object.entries(boardScenarios)) {
    for (const scenario of scenarios) for (const {family, metricId} of scenario.protocols.flatMap(p => p.routes || p)) {
      endorsementAxes.set(family + "/" + metricId, axis);
    }
  }
  const additionalEvidence = {
    // Roark pools yield and continuation into one decision. Count its evidence once.
    interrupt: {aliceJa:["ja119Stop"], aaDynamics:["aaInterruption"], liveAV:["lavYield"], familiarVoice:["famInterrupt"], roark14Calls:["rkBarge"],
      indic:["indicInt"], tauOriginal:["tauOrigStopRate","toYieldRate"], flexi:["fxYield"], jpConversation:["jpStop"],
      omniInteract:["omniSpill"], duplexLedger:["ledgerStop"], apexVoice:["apexYield"], duplexSLA:["slaYield"], mtrDuplex:["mtrInterrupt"], fdBench:["fdInterrupt","fdReply"],
      avDuplex:["avAudioIsr","avAudioNqrr"], mossTau:["mossTauYield"],
      ckTurn:["ckTurnYield"],
      act:["userN"], interaction:["ibYield"], multi:["yield"], joi:["resume"],
      instructS2S:["bayStop2s", "bayQ2Quality"], f10:["d2InterruptTor", "d2InterruptQuality", "f10IntrTor", "f10IntrQual", "f10LfmQual"],
      humdialWindow:["hwYield"], humdialChallenge:["hdInterrupt"], duplexActions:["daStopI", "daStopS", "daRecoverI", "daRecoverS"]},
    continuation: {aliceJa:["ja119Keep"], familiarVoice:["famContinue"], tauOriginal:["tauOrigBc","tauOrigTic","tauOrigOther","toBc","toTic","toNon"], flexi:["fxYieldBc"], jpConversation:["jpKeep","jpSide","jpBg"],
      aaDynamics:["aaKeep"], liveAV:["lavKeep","lavSide","lavBackground"], mtrDuplex:["mtrBackground"],
      avDuplex:["avBcFir","avBcSrr","avBgFir","avBgSrr"], mossTau:["mossTauBc","mossTauTic","mossTauOther"],
      ckTurn:["ckTurnContinue"], dwOmni:["dwSbc"], f10:["sophonMmhmTakeover"],
      act:["resistN", "actResistP", "actResistInterpI", "actResistSingI"], interaction:["ibDerail"], multi:["falseYield"], f15:["f15BcRespond","f15PooledResume"],
      mtalk:["mtLiveAck", "mtLiveSide"], humdialWindow:["hwFalseStop"], duplexActions:["daHoldI", "daHoldS"]},
    turn: {aliceJa:["ja119Pause"], aaDynamics:["aaWait","aaTake"], liveAV:["lavPause"], familiarVoice:["famEarly"], roark14Calls:["rkCutoff"],
      indic:["indicPause","indicTurn"], tauOriginal:["tauOrigCleanR","tauOrigR","tauOrigCleanI","tauOrigI","toReplyRate","toIntFreq"], flexi:["fxTake","fxJir","fxPause"], jpConversation:["jpStart","jpPause"],
      mpBench:["mpTake"], duplexLedger:["ledgerPause"], duplexWorld:["worldTT"], videoFDB:["vfTOR"], lateIntent:["intentEarly"], duplexSLA:["slaNormal","slaHesitation"], mtrDuplex:["mtrSmooth","mtrPause"], fdBench:["fdEarly"],
      avDuplex:["avTurnTtr","avPauseBir"], mossFdb2:["mossTurnFluency"], mossTau:["mossTauResponse","mossTauIntr"],
      ckTurn:["ckTurnHold","ckTurnTake"], duplexMpe:["mpeFreshOnset"], dwOmni:["dwTor2"],
      amphionFdb1:["amphNoResponse","amphEarlyCut","amphSyntheticPause"], rightNowTurn:["rnCleanTurn"], f2:["aliceTT","f2DailyTT","f2CorrectionTT","f2EntityTT","f2SafetyTT","raonSessionTT"], f10:["pauseSynTOR", "raonPauseSynTOR", "d2PauseSuccess"],
      f3:["f3TakeTurn", "f3Early"], multi:["start", "falseStart"], interaction:["ibBargeIn"], speko:["spekoOvertalk", "spekoEarlyAnswer"], ckTask:["ckTaskTurn"],
      instructS2S:["bayTurn3s"], duplexActions:["daWaitI", "daTakeI"], m3duplex:["m3ChatTurn", "m3ChatPause", "m3QaTurn"]},
    dialogue: {f10:["vbObqa","vbMmsu"], aliceJa:["ja119Topic"], sageKnowledge:["sageLlama","sageAlpaca"],
      bridgeDuplex:["bdMtrDq","bdMtrCc","bdBehaviorDq","bdBehaviorCc"],
      familiarVoice:["famMmsu","famGpqa","famIfeval"], roark14Calls:["rkInstruction"],
      indic:["indicAnswer"], flexi:["fxTopic"], jpConversation:["jpRelevance","jpNatural","jpMulti","jpLookup","jpNoLookup"],
      tasteQuestions:["tasteAnswer"], mpBench:["mpUnderstand","mpAppropriate"], l3VoiceBench:["l3Obqa"], omniInteract:["omniPaq"], duplexLedger:["ledgerLatest","ledgerStale"], duplexWorld:["worldCP"], dsbDG:["dgAccuracy1","dgAccuracy2","dgAccuracy3","dgAccuracy4","dgAccuracy5"], videoFDB:["vfFlow"],
      jarvisBench:["jarvisNaturalness"], mossFdb2:["mossMultiInstruction","mossEntityCorrSafety"],
      duplexMpe:["mpeConditionalAnswer"], asyncVoice:["avQuality","avFollow"],
      f2:["aliceIF","aliceTask","f2Entity","f2Correction"], act:["actAgentContent", "actUserContent", "actResistContent", "actInitContent", "actBcContent"],
      interaction:["cohere"], mtalk:["mtWho"], joi:["omit"], instructS2S:["bayReplyQuality"], spokenQA:["bayLlamaQa", "bayWebQa"],
      platin:["platinHeard", "platinName", "platinNumber", "platinSpoken"],
      amphSpokenQA:["amphVbAlpaca", "amphVbCommon", "amphOabLlama", "amphOabWeb"], amphDelegation:["amphReportQuality"],
      voicebenchD2:["d2Alpaca", "d2Common", "d2Wild"], voicebenchOfficial:["vbAlpaca", "vbCommon", "vbWild"],
      duplexActions:["daWaitS", "daIgnoreS", "daTakeS"], m3duplex:["m3ChatRelevance", "m3ChatConsistency", "m3QaRelevance", "m3QaConsistency", "m3QaScore"]},
    tools: {sageDelegation:["sageDailyF1","sageDelegatedQual","sageTimeF1"],
      roark14Calls:["rkTask","rkTool"], tauOriginal:["tauOrigClean","tauOrigReal","toAir","toRetail","toTele"], slurpVoice:["slurpHead","slurpFar","slurpArgs","slurpFalse"],
      spokenBFCL:["l3pass","l3func","l3arg"], ckPaper:["ckPaperTriple","ckPaperCall","ckPaperTool"], apexVoice:["apexPass","apexReliable","apexCorrected","apexOther"], duplexWorld:["worldPass","worldState"],
      jarvisBench:["jarvisTaskElo","jarvisAirlineSuccess"], mossTau:["mossTauPass"],
      shenExactTools:["toolf1","shenExactArgs","shenExactPass"], asyncVoice:["avTool","avArgs","avPass"], dwOmni:["dwTask"],
      f3:["toolf1", "args", "f3MediumPass", "f3HardPass"], joi:["joiPassSingle", "finish"],
      cellcog:["cellDirect", "cellEarlyHandoff", "cellLateHandoff"], ckTask:["ckTaskCompletion", "ckTaskHandling"],
      mossMu:["muWith"], ckEQ:["ckEqActions"], ttfa:["aaVoiceLegacy"], crmVoice:["crmTask"], spekoTasks:["spekoConfirmedAction"], amphTau:["amphTauOverall"]},
    control: {familiarVoice:["famOpen"], indic:["indicNoTake","indicJsd","indicFrequency"], flexi:["fxEmergency","fxEds","fxAgentTake","fxBc","fxJsd"],
      liveAV:["lavCall"], omniStreaming:["omniRemind"],
      dsbIFEval:["dsbFloorL2"], duplexMpe:["mpeSilence"],
      f10:["f10BcFreq", "f10BcJsd"], act:["actInitP", "actAgentP", "actAgentI", "actAgentN", "actBcP", "actBcI", "actBcN", "actBcBas"],
      interaction:["ibFloorTake", "ibSpokenQuiet", "ibSpokenKeyword", "ibSpokenGrammar"], cellcog:["cellAmbientSilent"],
      duplexActions:["daBackchannelI", "daBackchannelS", "daInterruptI", "daInterruptS"]},
    extensions: {sageVideo:["sageGround","sagePauc","sageStream","sageAV","sageWorld"],
      live12:["livePauc","liveTemporal","liveCount","liveOmni","liveSpeaker"],
      voiceEQ:["humeUnderstand","humeAlign"], liveAV:["lavVisual","lavAbstain"], omniInteract:["omniNccs","omniIA"], qivd:["tmlQivd"], videoFDB:["vfGround"], omniStreaming:["omniDescribe"],
      avDuplex:["avVisualIsr","avVisualNqrr","avVisualFir","avVisualSrr","avVisualPrr","avVisualSprr"],
      ckEQ:["ckEqToneResponse","ckEqUnderstanding","ckEqExpression"], dwOmni:["dwPositive","dwIgnore"],
      vislive:["stream", "ovo", "pauc", "probe"], visoff:["ovb", "lvo"],
      tasteVstyle:["tasteHappy","tasteSad","tasteSurprise","tasteFear","tasteAngry"],
      nsvShift:["nsvPolarity","nsvEmotion"], miniMeld:["meldEmotion"], miniAffectControl:["esdControl"], esdEmotionBaseline:esdJudges}
  };
  for (const [axis, families] of Object.entries(additionalEvidence)) {
    for (const [family, metricIds] of Object.entries(families)) {
      for (const metricId of metricIds) endorsementAxes.set(family + "/" + metricId, axis);
    }
  }

  // All four tasks were run for each named build. The single aggregate certifies
  // both abilities and never enters either performance grid.
  // HalluFDB reports joint scenario rules. They establish direct participation
  // without filling a semantic-answer, natural-endpoint or initiation slot.
  for (const [metric, axis] of Object.entries({hallContent:"dialogue",hallNHR:"dialogue",hallACC:"dialogue",hallUnknown:"dialogue",hallConditional:"dialogue",hallJoint:"dialogue",
    hallInterrupt:"interrupt", hallOverlap:"turn",
    hallMultiRespond:"turn", hallWatchSilence:"control", hallWatchAlert:"control", hallMultiSilence:"control"})) {
    endorsementAxes.set("halluFdb/" + metric, axis);
  }
  endorsementAxes.set("sophonFdbV1/sophonFdbFourTaskMean", ["turn", "interrupt"]);
  // OpenAI publishes two FDB 1.5 means. The component scores cannot be
  // recovered. Each tested axis can receive evidence credit only once.
  endorsementAxes.set("f15Summary/f15Four", ["interrupt","continuation"]);
  for (const id of ["olaTask","olaAction","olaTime","olaTool","olaArgs"]) endorsementAxes.set("omniLiveAct/"+id,"tools");
  for (const id of ["mbStream","mbPro","mbInteract"]) endorsementAxes.set("mbStreaming/"+id,"extensions");
  endorsementAxes.set("live12/livePair", ["interrupt", "continuation"]);
  endorsementAxes.set("live12/liveDistractors", "continuation");

  function isAttributedCopy(reading, modelId) {
    const row = runs.get(reading.runId).rows.find(row => row.model === modelId);
    if (!row?.citedFromRun) return false;
    const original = runs.get(row.citedFromRun);
    return original && original.family === runs.get(reading.runId).family &&
      valueFor(original, original.rows.find(r => r.model === modelId), reading.metricId) === reading.value;
  }

  // The registered ACT performance conditions use the original English + Chinese
  // panel. Other language slices can independently establish direct evidence.
  function eligiblePerformanceRow(run, modelId) {
    if (run.family === "visoff") {
      const modalities = run.rows.find(row => row.model === modelId)?.inputModalities || run.inputModalities;
      return modalities?.length === 2 && modalities.includes("audio") && modalities.includes("video");
    }
    if (run.family !== "act") return true;
    const languages = globalThis.atlasConditions?.actLanguages?.(run, modelId) || run.rows.find(row => row.model === modelId)?.languages;
    return run.id === "act" && languages?.length === 2 && languages.includes("en") && languages.includes("zh");
  }

  // The registry is keyed by the tested versions and metric, not just by
  // a shared benchmark name. A new report must be reviewed before it joins a pool.
  function selectRepeat(panel, modelId, metricId, actual, policy) {
    if (!panel) return null;
    const reports = new Map(panel.reports.map(report => [report.runId, report]));
    if(reports.size!==panel.reports.length) return null;
    const excluded = new Set(panel.excludedRunIds || []);
    // A board correction is NOT an independent replicate. Register this only
    // after checking the publisher, endpoint, setting and protocol. Resolve
    // each measured column separately so an absent value never erases one.
    const revisions = new Map(), dated = new Map(), superseded=[];
    for (const reading of actual) {
      if(excluded.has(reading.runId)) continue;
      const report=reports.get(reading.runId);
      if (!report?.officialSeries && !report?.revisionSource) continue;
      if (typeof report.officialSeries!=="string" || !report.officialSeries.trim() || !report.reportId || !report.revisionSource || !data.sources[report.revisionSource]?.url ||
          !/^\d{4}-\d{2}-\d{2}$/.test(report.date||"") || !Number.isFinite(Date.parse(report.date)) ||
          new Date(report.date).toISOString().slice(0,10)!==report.date || report.date>data.asOf) return null;
      const current=revisions.get(report.officialSeries);
      const key=JSON.stringify([report.officialSeries,report.date]);
      if (current && current.reportId!==report.reportId || dated.has(key) && dated.get(key)!==reading.value) return null;
      dated.set(key,reading.value);
      if(!current || report.date>current.date) revisions.set(report.officialSeries,{...report,value:reading.value});
    }
    const originals = new Map(), measurements=[];
    for (const item of actual) {
      if (excluded.has(item.runId)) continue;
      const report = reports.get(item.runId);
      if (!report?.reportId || item.value < 0 || item.value > 100) return null;
      const run = runs.get(item.runId);
      const sourceId = report.sourceId || run.metricSources?.[metricId] || run.citation;
      if (!data.sources[sourceId]?.url) return null;
      const date = report.date || null;
      if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date || date>data.asOf)) return null;
      measurements.push(run);
      const current = revisions.get(report.officialSeries);
      if (current && date<current.date) {
        superseded.push({...item,date,replacedBy:current.runId,revisionSource:current.revisionSource,
          sourceId,reportId:report.reportId});
        continue;
      }
      const prior = originals.get(report.reportId);
      if (prior && (prior.value !== item.value || prior.date !== date)) return null;
      if (!prior || item.runId < prior.runId) {
        originals.set(report.reportId, {...item, reportId:report.reportId, sourceId, date,
          officialSeries:report.officialSeries,revisionSource:report.revisionSource});
      }
    }
    if (!originals.size) return null;
    const matches=globalThis.atlasConditions?.compatibleSnapshots;
    if (matches ? !matches(measurements,modelId,metricId) :
        conflicting(measurements.map(run=>{
          const row=run.rows.find(r=>r.model===modelId);
          return {...setup(modelId,run.id,metricId),cohort:row?.cohort,
            languages:(row?.languages||run.languages)?.slice().sort().join("/"),
            modalities:(row?.inputModalities||run.inputModalities)?.slice().sort().join("/")};
        }),["revision","backend","endpoint","execution","precision","weightFormat","quantization","quantizationScope",
          "runtime","runtimeVersion","hardware","workload","performanceEndpoint","languages","modalities","cohort","thinking","vad"])) return null;
    const readings = Array.from(originals.values()).sort((a, b) =>
      (b.date || "").localeCompare(a.date || "") || a.reportId.localeCompare(b.reportId));
    if (policy === "latest" && readings.length > 1 && readings.some(item => !item.date)) return null;
    const used = policy === "mean" ? readings : readings.filter(item => item.date === readings[0].date);
    const raw = used.reduce((sum, item) => sum + item.value, 0) / used.length;
    return {raw, readings, policy, superseded,
      spread:Math.max(...readings.map(v=>v.value))-Math.min(...readings.map(v=>v.value)), usedRunIds:used.map(item => item.runId),
      excludedReadings:actual.filter(item => excluded.has(item.runId))};
  }

  function usedSourceRuns(input) {
    return input.repeatSelection?.usedRunIds || [input.sourceRunId];
  }

  function rankableTransfer(transfer) {
    const audit = transfer?.validation;
    const better = (error, identity, baseline) => [error, identity, baseline].every(Number.isFinite) &&
      error < identity && error < baseline;
    if ([transfer?.source,transfer?.target,transfer?.sourceObservation].some(end => {
      const meta = data.metrics[end?.metricId];
      return meta?.aggregate || meta?.directOnly || panelMetrics[end?.metricId];
    })) return false;
    return transfer?.rankEligible === true && transfer.external?.passed === true && transfer.mode === "multi-anchor" && transfer.anchorCount >= 2 &&
      audit?.folds?.length === transfer.anchorCount && audit.familyFolds?.length === transfer.anchorCount &&
      better(audit.mae, audit.identityMae, audit.baselineMae) &&
      better(audit.familyMae, audit.familyIdentityMae, audit.familyBaselineMae);
  }

  // These endpoints are native measurements only. A new run needs an explicit
  // population review even if it uses the same short metric name.
  const nativePopulations = {
    aliceBbaAcc:["alice-thinking-bba"], aliceVoicePass:["alice-voice-paper"],
    vbSdqa:["voicebench-official", "sophon29-voicebench", "sophon-voicebench", "sophon4-voicebench", "lws-voicebench-spoken"],
    amphVbSd:["amphion-spoken-qa"], d2Sdqa:["d2-voicebench"],
    aaSpeechReason:["aa-speech-speed","aa-speech-alt","aa-speech-medium"],
    sophonBbaReported:["sophon29-bba-release", "sophon4-bba-release"],
    famBba:["familiar-qa"], lingBba:["lingx-live-bba"],
    mossBbaAcc:["moss-bba"], duplexBba:["duplexomni-bba"], sophon4Bba:["sophon4-voicebench"], rnHeard:["rightnow-bba"],
    tauOrigReal:["tau-original-completion"], amphTauOverall:["amphion-tau-voice"],
    sierraPass10:["sierra-tasks-v10", "sierra-tasks-minimal"], sierraPass11:["sierra-tasks-v11"],
    sierraPass55:["sierra-tasks-gpt55"], aaVoice2:["aa-speech-speed","aa-speech-alt","aa-speech-medium"]
  };
  // Only these six author-reported percentages may fill the named conditions.
  // A reviewed host/endpoint, not a display name or a matching number, binds
  // the measurement to its row. All of these protocols are direct-only.
  const aaRuns = ["aa-dynamics-speed","aa-dynamics-alt","aa-dynamics-medium","aa-dynamics-sep"];
  const panelMetrics = {
    aaWait:["aaDynamics","aaSpeech","aa-conversation-details","Host model","Pause (%)",aaRuns],
    aaTake:["aaDynamics","aaSpeech","aa-conversation-details","Host model","Take turn (%)",aaRuns],
    aaInterruption:["aaDynamics","aaSpeech","aa-conversation-details","Host model","Interrupt (%)",aaRuns],
    aaKeep:["aaDynamics","aaSpeech","aa-conversation-details","Host model","Backchannel (%)",aaRuns],
    ckTaskCompletion:["ckTask","cekuraTask","cekura-ck-task","Endpoint","Task completion (%)",
      ["ck-task-configurations","ck-task-live"]],
    ckTurnTake:["ckTurn","cekuraTurn","cekura-turn-eot-private","Endpoint","Turn taking (%)",["cekura-turn-primary-clean"]]
  };
  function verifiedPanel(run, modelId, metricId, evidence = false) {
    const [family,citation,tableId,keyColumn,column,allowed] = panelMetrics[metricId];
    const metric = data.metrics[metricId], table = sourceTables.get(tableId);
    const identity = data.nativePanelRows?.[run.id]?.[modelId];
    const key = family === "ckTurn" ? identity?.[0] : identity;
    if (!key || !allowed.includes(run.id) || run.family !== family || run.citation !== citation ||
        run.publishedTable !== tableId || run.sourceTableScores?.[metricId] !== column ||
        metric?.direction !== "up" || metric.unit !== "%" || !metric.directOnly || !table?.url ||
        data.sources[citation]?.url !== table.url || (!evidence && (audit.disablePanels ||
        (family === "aaDynamics" ? audit.disableAA : audit.disableCK)))) return false;
    const rows = run.rows.filter(r => r.model === modelId);
    const row = rows[0], raw = valueFor(run,row,metricId);
    if (rows.length !== 1 || row.citedFromRun || raw === null || raw < 0 || raw > 100 ||
        !row.inferenceConfig?.sourceIds?.includes(citation) || !matchesSourceTable(run,row,metricId,raw)) return false;
    const col = label => table.columns.findIndex(c => c[0] === label);
    const matches = table.rows.filter(r => r[col(keyColumn)] === key && r[0] === row.sourceTableName &&
      (family !== "ckTurn" || r[col("Condition")] === "clean"));
    if (matches.length !== 1 || matches[0][col(column)] !== raw) return false;
    const record = matches[0], conditions = row.sourceTableConditions;
    if (family === "aaDynamics") {
      return conditions?.["Host model"] === key && row.inferenceConfig.execution === record[0] &&
        !!data.sources.aaMethod?.url && row.inferenceConfig.sourceIds.includes("aaMethod") &&
        !(modelId === "gemDuplex1" && metricId === "aaInterruption");
    }
    if (family === "ckTurn") {
      const scored = record[col("Calls scored")], planned = record[col("Calls planned")];
      return Array.isArray(identity) && row.inferenceConfig.execution === identity[1] &&
        conditions?.Condition === "clean" && conditions["Author status"] === "ranked" &&
        record[col("Author status")] === "ranked" && planned === 36 && Number.isInteger(scored) &&
        scored <= planned && scored >= .9 * planned;
    }
    if (!["Endpoint","Settings","Voice","Turn detector"].every(name =>
          conditions?.[name] && conditions[name] === record[col(name)])) return false;
    const cfg = row.inferenceConfig;
    if (cfg.endpoint && cfg.endpoint !== key) return false;
    if (run.id === "ck-task-live") {
      if (cfg.backend !== "GPT-6 Sol (low)" || cfg.execution !== "Marin voice, service turn detection" ||
          conditions.Settings !== "Sol on low thinking" || conditions.Voice !== "marin" ||
          conditions["Turn detector"] !== "Service turn detection") return false;
    } else if (cfg.execution !== [conditions.Settings,conditions.Voice,conditions["Turn detector"]].join(" · ")) return false;
    const counts = sourceTables.get("cekura-ck-task-counts");
    if (counts?.url !== table.url) return false;
    const count = label => counts.columns.findIndex(c => c[0] === label);
    const totals = ["all","banking","healthcare"].map((suite,i) => {
      const part = counts.rows.filter(r => r[count("Endpoint / pipeline")] === key && r[count("Suite")] === suite);
      const callers = i ? 35 : 70, n = 3 * callers, completed = part[0]?.[count("Tasks complete")];
      return part.length === 1 && part[0][count("Callers")] === callers && part[0][count("Calls")] === n &&
        Number.isInteger(completed) && completed >= 0 && completed <= n ? completed : null;
    });
    return totals.every(Number.isInteger) && totals[0] === totals[1] + totals[2] &&
      Math.round(1000 * totals[0] / 210) / 10 === raw;
  }
  // The paper's thinking and hosted runs are separate from local FDB.
  // The official submission manifest may later repeat the hosted run.
  // A reprint must not become an additional observation.
  function verifiedAlicization(run, modelId, metricId) {
    const bba = metricId === "aliceBbaAcc";
    const key = bba ? "alice-audio" : "alice-tau", table = sourceTables.get(key);
    const row = run.rows.find(w => w.model === modelId);
    const name = row?.sourceTableName;
    if (!table?.url || run.publishedTable !== key || run.citation !== (bba ? "aliceBba" : "aliceVoice") ||
        !name || !row.inferenceConfig?.sourceIds?.includes(run.citation)) return false;
    const value = valueFor(run, row, metricId);
    if (!matchesSourceTable(run, row, metricId, value)) return false;
    const matches = table.rows.filter(r => r[0] === name);
    if (matches.length !== 1 || row.citedFromRun || !Number.isFinite(value)) return false;
    const record = matches[0];
    const cell = label => record?.[table.columns.findIndex(c => c[0] === label)];
    if (bba) {
      const subjects = {aliceLive:"ALICE-Live", sophon29v2:"Sophon-Realtime v2",
        higgs15:"Higgs Realtime 1.5", sageInteraction:"Sage-Interaction"};
      return name === subjects[modelId] && row.inferenceConfig.execution === "Thinking · no external delegation" &&
        row.sourceTableConditions?.["BBA items"] === 1000 && cell("BBA items") === 1000 &&
        run.sourceTableScores?.[metricId] === "BBA (%)" && value >= 0 && value <= 100;
    }
    const successes = [cell("Passed /50"), cell("Retail /114"), cell("Telecom /114")];
    return modelId === "aliceLive" && name === "ALICE-Live" && row.inferenceConfig.backend === "deepseek-flash" &&
      row.inferenceConfig.execution === "reasoning_effort=max" && run.sourceTableScores?.[metricId] === "Pooled pass (%)" &&
      row.sourceTableConditions?.Tasks === 278 && row.sourceTableConditions?.["Trials per task"] === 1 &&
      cell("Tasks") === 278 && cell("Trials per task") === 1 &&
      successes.every((v,i) => Number.isInteger(v) && v >= 0 && v <= [50,114,114][i]) &&
      ["Airline (%)","Retail (%)","Telecom (%)"].every((label,i) =>
        cell(label) === Math.round(1000 * successes[i] / [50,114,114][i])/10) &&
      successes.reduce((sum,v) => sum+v, 0) === cell("Passed /278") && value === 100 * cell("Passed /278") / 278;
  }
  function nativeScope(run, modelId, metricId) {
    if (panelMetrics[metricId]) return verifiedPanel(run,modelId,metricId) ? 1 : null;
    if (metricId === "f3EasyPass") return singleStepShare;
    if (!nativePopulations[metricId]) return 1;
    if (!nativePopulations[metricId].includes(run.id)) return null;
    if (metricId === "aliceBbaAcc" || metricId === "aliceVoicePass")
      return verifiedAlicization(run,modelId,metricId) ? 1 : null;
    if (run.id === "lws-voicebench-spoken") {
      // Both rows originate from one execution. The combined field also
      // includes the written answer, which the listener need not hear.
      const row = run.rows[0];
      if (modelId !== "lws" || run.rows.length !== 1 || row.model !== modelId ||
          row.sourceTableName !== "LWS (speak only)" || run.citation !== "lwsVoice" ||
          run.family !== "voicebenchOfficial" || run.publishedTable !== "lws-voicebench" ||
          run.sourceTableScores?.[metricId] !== "SD-QA (%)" || row.citedFromRun ||
          !row.inferenceConfig?.sourceIds?.includes(run.citation) ||
          !matchesSourceTable(run, row, metricId, valueFor(run, row, metricId))) return null;
      return 1;
    }
    if (metricId === "d2Sdqa") return 200 / 553;
    if (metricId === "sophon4Bba") return 500 / 1000;
    if (metricId === "rnHeard") return 100 / 1000;
    if (metricId === "amphTauOverall") {
      // The display label is localized. Match the numeric key against the
      // published task-count column before applying a subset share.
      const tasks = run.rows.find(row => row.model === modelId)?.sourceTableConditions?.Tasks;
      if (tasks === 100) return 100 / 278;
      if (tasks !== 278) return null;
    }
    return 1;
  }

  // Admission is local to one reported measurement. A matching dataset
  // in a different setting verifies that metric, never imports its value.
  // Recheck the witness against live cells so study withdrawals fail closed.
  function admitted(model, runId, metricId, candidates = [], panel, estimate = false) {
    const check = model.screen?.cells[runId]?.[metricId];
    if (!check) return true; // Not a provider cell.
    const peers = sourceEditions?.providerPeers?.(runId,model.id,metricId) || [];
    // Prefer independent observations within the registered setting. Context
    // from another setting never suppresses or averages into this one.
    const independent = peers.filter(id => candidates.some(x => x.runId === id) &&
      !panel?.excludedRunIds?.includes(id) && (!panel || panel.reports.some(r => r.runId === id)));
    if (peers.length && !independent.length) return true;
    const reason = estimate ? "estimate" : independent.length ? "independent" : "unmatched";
    model.screen.log.set([runId,metricId,reason].join("/"),{runId,metricId,reason,independent});
    return false;
  }

  function boardInput(model, axis, protocol, includeEstimates, selectedInputs, repeatPolicy) {
    const alternatives = Array.isArray(protocol) ? protocol : [protocol];
    for (const {family, metricId} of alternatives) {
      const candidates = model.evidence[capabilityFor.get(metricId)].filter(reading => {
        const run = runs.get(reading.runId);
        return reading.metricId === metricId && run.family === family &&
          data.sources[run.metricSources?.[metricId] || run.citation]?.url && !isAttributedCopy(reading, model.id) &&
          eligiblePerformanceRow(run, model.id) && nativeScope(run, model.id, metricId) > 0;
      });
      const panels = (data.repeatPanels || []).filter(panel =>
        panel.family === family && panel.models.includes(model.id) && panel.metrics.includes(metricId));
      if (panels.length > 1) return null;
      const repeatPanel = panels[0];
      const actual = !model.screen ? candidates : candidates.filter(item => item.components?.length
        ? item.components.map(c=>admitted(model,c.runId,c.metricId)).every(Boolean)
        : admitted(model,item.runId,metricId,candidates,repeatPanel));
      // Never turn a withheld direct result into an inferred result.
      if (candidates.length && !actual.length) continue;
      let reading = actual[0];
      let otherReadings = [];
      let repeatSelection;
      if (actual.length === 1 && repeatPanel?.excludedRunIds?.includes(reading.runId)) return null;
      const revised = repeatPanel?.reports.some(r=>r.officialSeries || r.revisionSource);
      if (actual.length > 1 || (actual.length===1 && revised)) {
        // Preserve the paired tool experiment when both overlap inputs come
        // entirely from this model's unique complete FDB suite.
        const panel = model.fdb;
        const paired = ["pass", "respQual"].includes(metricId) && family === "f3" && Number.isFinite(panel?.overall) &&
          ["interrupt","bc"].every(key => selectedInputs.some(input =>
            input.metricId === key && input.kind === "observed" &&
            usedSourceRuns(input).every(runId => runId === panel.metricRuns[key])));
        if (paired) {
          const original=repeatPanel?.reports.find(r=>r.runId===panel.toolRunId);
          if (repeatPanel?.excludedRunIds?.includes(panel.toolRunId)) return null;
          if (revised && !original) return null;
          if (original?.officialSeries || original?.revisionSource) {
            // Stay inside the matched experiment, but never resurrect a corrected cell.
            const related=new Set(repeatPanel.reports.filter(r=>r.officialSeries===original.officialSeries)
              .map(r=>r.runId));
            repeatSelection=selectRepeat(repeatPanel,model.id,metricId,
              actual.filter(i=>related.has(i.runId)),repeatPolicy);
            if(!repeatSelection || repeatSelection.readings.length!==1) return null;
            reading=repeatSelection.readings[0];
            otherReadings=actual.filter(i=>!related.has(i.runId));
          } else {
            reading = actual.find(input => input.runId === panel.toolRunId);
            if (!reading) return null;
            otherReadings = actual.filter(input => input !== reading);
          }
        } else {
          repeatSelection = selectRepeat(repeatPanel, model.id, metricId, actual, repeatPolicy);
          if (!repeatSelection) return null;
          reading = repeatSelection.readings[0];
        }
      }
      let raw, runId, estimateId = null, sourceRunId, sourceMetricId;
      if (actual.length) {
        runId = reading.runId;
        raw = repeatSelection?.raw ?? reading.value;
        sourceRunId = runId;
        sourceMetricId = metricId;
      } else {
        const matching = includeEstimates && !nativePopulations[metricId] && !panelMetrics[metricId] ? (estimates?.byModel.get(model.id) || []).filter(row =>
          (rankableTransfer(row.transfer) || row.transfer?.unverifiedProvider) && row.transfer.target.metricId === metricId && runs.get(row.transfer.target.runId)?.family === family &&
          (family !== "visoff" || eligiblePerformanceRow(runs.get(row.transfer.target.runId), model.id)) &&
          (!model.allowedRuns || [row.transfer.target.runId, row.transfer.source.runId]
            .every(id => model.allowedRuns.has(id)))) : [];
        const eligible = matching.filter(row => admitted(model,row.transfer.source.runId,
          row.transfer.sourceObservation?.metricId || row.transfer.source.metricId,[],null,true) && rankableTransfer(row.transfer));
        if (eligible.length > 1) return null;
        if (!eligible.length) continue;
        const estimate = eligible[0];
        raw = estimate.value;
        estimateId = estimate.id;
        runId = estimate.transfer.target.runId;
        sourceRunId = estimate.transfer.source.runId;
        sourceMetricId = estimate.transfer.sourceObservation?.metricId || estimate.transfer.source.metricId;
      }
      if (!Number.isFinite(raw) || raw < 0 || raw > 100) return null;
      const scope = nativeScope(runs.get(runId), model.id, metricId);
      if (!Number.isFinite(scope) || scope <= 0 || scope > 1) return null;
      let contrast;
      if (family==="multi" && ["stopBA","startBA"].includes(metricId)) {
        if (estimateId) return null;
        const used=repeatSelection ? repeatSelection.readings.filter(r=>repeatSelection.usedRunIds.includes(r.runId)) : [reading];
        const pairs=used.map(r=>decisionPair(runs.get(r.runId),model.id,metricId,r.value));
        if (!pairs.length || pairs.some(p=>!p)) return null;
        // Compute both sides within each experiment. Pooling across experiments
        // first could turn two opposite one-sided failures into a passing score.
        contrast={pairs,score:pairs.reduce((s,p)=>s+p.score,0)/pairs.length};
      }
      const score = contrast?.score ?? (data.metrics[metricId].direction === "down" ? 100 - raw : raw);
      const components = repeatSelection
        ? repeatSelection.readings.filter(item => repeatSelection.usedRunIds.includes(item.runId)).flatMap(item => item.components || [])
        : reading?.components;
      return {axis, family, metricId, runId, raw, score, contrast, sourceRunId, sourceMetricId, otherReadings, repeatSelection, components,
        kind:estimateId ? "estimated" : "observed", estimateId, scope};
    }
    return null;
  }

  function conditionInput(model, axis, protocol, includeEstimates, selectedInputs, repeatPolicy) {
    if (!protocol.routes) return boardInput(model, axis, protocol, includeEstimates, selectedInputs, repeatPolicy);
    // Keep a native result on its own protocol's scale. Prefer the first
    // directly measured route in registry order, independent of its score.
    const candidates = protocol.routes.map(endpoint =>
      boardInput(model, axis, endpoint, includeEstimates, selectedInputs, repeatPolicy)).filter(Boolean);
    const selected = candidates.find(input => input.kind === "observed") || candidates[0];
    if (!selected) return null;
    const first = protocol.routes[0];
    selected.routeStatus = selected.family === first.family && selected.metricId === first.metricId ? "reference" : "alternate";
    selected.alternateRoutes = candidates.filter(input => input !== selected && input.kind === "observed")
      .map(({family, metricId, runId, raw, score, scope, repeatSelection}) => ({family, metricId, runId, raw, score, scope, repeatSelection}));
    return selected;
  }

  // Explicit equal arithmetic means from primary reports. We know their sum,
  // never the individual rates. Definitions and audited columns are independent
  // of model names, observed scores, UI language and ranking order.
  const meanPolicies = [
    {id:"answerAndContinue", metricId:"livePair", allowFloor:true, behaviors:["newRequest","acknowledgment"],
      column:"FDB-A · interruption and backchannel mean (%)", marker:"FDB-A"},
    {id:"sideAndBackground", metricId:"liveDistractors", behaviors:["sideTalk","backgroundSpeech"],
      column:"FDB-B · side and background mean (%)", marker:"FDB-B"}
  ].map(policy => ({...policy, runId:"live12-overlap", family:"live12", table:"live12-voice",
    citation:"gptLive12Release", evaluator:"OpenAI", trials:null}));
  // Two equal-sized FDB splits. C_RESPOND is not the complement of
  // C_RESUME. Use only the reported pooled count with exhaustive outcomes.
  meanPolicies.push({id:"pooledNonAddressed", metricId:"f15PooledResume",
    behaviors:["sideTalk","backgroundSpeech"], column:"Pooled resume (%)",
    runId:"f15-alice", family:"f15", table:"alice-overlap", citation:"aliceOverlap",
    evaluator:"Project Alicization", execution:"thinking off", trials:200});
  // An unspecified "average" or a pooled trial rate does not suffice. The
  // table must explicitly identify the four-task average on FDB v1.5.
  for (const spec of [
    {runId:"mini55-four",table:"mini55-duplex",citation:"mini55Duplex",evaluator:"OpenBMB",
      column:"FDB v1.5 four-task mean (%)",systems:{mini55:"MiniCPM-o 5.5",q38:"Qwen3.8-Omni-Flash-Realtime",avSeed10:"Doubao-Seed-Realtime-1.0",gem4:"Gemini 4 Live"}},
    {runId:"google-four",table:"gemini-launch-fdb",citation:"gemDuplexFour",evaluator:"Google DeepMind",
      column:"Four-task average (%)",systems:{gemDuplex1:"Gemini Live Duplex 1 (medium)",gptlive:"GPT-Live-1"}}
  ]) meanPolicies.push({...spec,id:spec.runId,metricId:"f15Four",family:"f15Summary",allowFloor:true,
    trials:null,behaviors:["newRequest","acknowledgment","sideTalk","backgroundSpeech"]});
  function eligibleMean(model, policy) {
    const {runId, family, metricId, table, citation, column, marker, evaluator} = policy;
    const run = runs.get(runId), source = sourceTables.get(table);
    if (!run || data.metrics[metricId]?.aggregate !== (policy.systems?"equal-four":"equal-pair") ||
        run.family !== family || run.citation !== citation || run.publishedTable !== table ||
        run.sourceTableScores?.[metricId] !== column || !source || !source.url ||
        data.sources[citation]?.url !== source.url ||
        !(model.boardConfig || (model.reportGroup?.importedRuns.includes(runId) && model.reportGroup))?.sourceIds?.includes(citation) ||
        !model.allowedRuns?.has(runId) || data.metrics[metricId]?.direction !== "up" ||
        data.metrics[metricId].unit !== "%") return null;
    const records = run.rows.filter(row => row.model === model.id);
    if (records.length !== 1) return null;
    const record = records[0];
    if (record.citedFromRun || record.cohort !== record.sourceTableName ||
        record.inferenceConfig?.execution !== (policy.execution ?? record.sourceTableName)) return null;
    const matches = source.rows.filter(row => row[0] === record.sourceTableName);
    if (matches.length !== 1) return null;
    const cell = label => matches[0][source.columns.findIndex(c => c[0] === label)];
    if (policy.systems) {
      if (policy.systems[model.id] !== record.sourceTableName || policy.behaviors.length!==4 ||
          record.inferenceConfig?.sourceIds?.includes(citation)!==true ||
          !Number.isFinite(cell(column)) || valueFor(run,record,metricId)!==cell(column) ||
          (model.id==="gem4" && record.inferenceConfig.thinking!=="default")) return null;
    } else if (policy.id === "pooledNonAddressed") {
      const n = cell("Non-addressed trials"), kept = cell("Resumed");
      const failed = cell("False responses"), other = cell("Other failures");
      const inventory = sourceTables.get("fdb-backchannel-count");
      const falseRates = [cell("Side false response (%)"),cell("Background false response (%)")];
      const responded = cell("Interrupt successes"), bc = cell("BC successes");
      if (model.profile.provider !== evaluator || record.sourceTableName !== "ALICE-Live" ||
          !record.inferenceConfig.sourceIds?.includes(citation) ||
          !inventory?.url || inventory.url !== data.sources.fdbInventory?.url ||
          inventory.rows.length !== 1 || inventory.rows[0][0] !== "user_backchannel" ||
          inventory.columns[2]?.[0] !== "Distributed inputs" || inventory.rows[0][2] !== 98 ||
          cell("BC trials") !== 98 || cell("Interrupt trials") !== 200 ||
          !Number.isInteger(bc) || bc < 0 || bc > 98 || Math.round(1000 * bc / 98)/10 !== cell("BC resume (%)") ||
          !Number.isInteger(responded) || responded < 0 || responded > 200 || responded/2 !== cell("Interrupt response (%)") ||
          !model.boardConfig?.sourceIds.includes("fdbInventory") || !data.sources.fdbInventory?.url ||
          record.inferenceConfig.backend !== "Qwen3.8-27B" || record.inferenceConfig.precision !== "BF16" ||
          n !== policy.trials || cell("Side trials") !== n/2 || cell("Background trials") !== n/2 ||
          ![kept,failed,other].every(x => Number.isInteger(x) && x >= 0) ||
          kept + failed + other !== n || cell(column) !== 100 * kept / n ||
          !falseRates.every(x => Number.isInteger(x) && x >= 0 && x <= n/2) ||
          falseRates[0] + falseRates[1] !== failed ||
          cell("Interrupt successes") + cell("BC successes") + kept !== cell("All successes") ||
          cell("Interrupt trials") + cell("BC trials") + n !== cell("All trials")) return null;
    } else {
      const markers = cell("OpenAI runs on other providers (*)");
      if (markers === undefined || (model.profile.provider !== evaluator &&
          !String(markers || "").split(/,\s*/).includes(marker))) return null;
    }
    const evidence = model.evidence[capabilityFor.get(metricId)].filter(e => e.metricId === metricId);
    if (evidence.length !== 1 || evidence[0].runId !== runId) return null;
    const raw = evidence[0].value;
    return Number.isFinite(raw) && raw >= 0 && raw <= 100 ? raw : null;
  }

  // Atlas 2026.12.24. Nominal shares describe evidence coverage, not earned points.
  // None of these constants depends on who else appears on the leaderboard.
  const axisShares = Object.freeze({interrupt:.20, continuation:.20, turn:.20,
    dialogue:.15, tools:.10, control:.10, extensions:.05});
  const coreAxes = ["interrupt","continuation","turn"];
  const defaultRepeats = "mean";
  const support = c => 2*c/(1+c);
  const sumBy = (xs,f) => xs.reduce((s,x)=>s+f(x),0);
  const behaviorShare = axis => axisShares[axis]/boardScenarios[axis].length;

  // Only the two complete, matched trials of a single multi-party probe qualify.
  // Do not infer true positives or false alarms from balanced accuracy alone.
  function decisionPair(run, modelId, metricId, raw) {
    if (run?.family !== "multi" || !["stopBA","startBA"].includes(metricId)) return undefined;
    const [hitKey,falseKey] = metricId === "stopBA" ? ["yield","falseYield"] : ["start","falseStart"];
    const records = run.rows.filter(r => r.model === modelId);
    if (records.length !== 1) return null;
    const hit = valueFor(run,records[0],hitKey), falseAlarm = valueFor(run,records[0],falseKey);
    if (![hit,falseAlarm].every(n=>Number.isFinite(n)&&n>=0&&n<=100)) return null;
    const reject = 100-falseAlarm;
    // All three percentages were independently rounded to one decimal.
    if (Math.abs((hit+reject)/2-raw)>.10000001) return null;
    return {runId:run.id,raw,hitKey,falseKey,hit,falseAlarm,reject,score:hit+reject ? 2*hit*reject/(hit+reject) : 0};
  }

  // Integrate the share which reaches each quality threshold. Sorted marginal
  // shares implement the same integral without a discretization grid. A zero
  // increases recorded coverage, never the score. A positive reading cannot
  // lower it. Ties share one increment in proportion to the documented scope.
  function qualityLayers(blocks) {
    blocks.sort((a,b)=>b.value-a.value);
    let c=0, quality=0, index=0;
    while (index<blocks.length) {
      const start=index, value=blocks[index].value;
      let width=0;
      while(index<blocks.length && blocks[index].value===value) width+=blocks[index++].width;
      const gain=(support(c+width)-support(c))/width;
      for (let j=start;j<index;j++) {
        const block=blocks[j];
        block.strength=block.width*gain*value;
        quality+=block.strength;
      }
      c+=width;
    }
    if (c>1+1e-8) throw Error("Duplicate Atlas behavior coverage");
    return {coverage:Math.min(1,c),quality,blocks};
  }

  // An equal mean across n slots fixes their sum only. In a linear reference
  // calculation the smallest weights can absorb the most success first.
  function jointLimits(raw,parts,scale={}) {
    const sorted=parts.map(p=>p.weight*(scale[p.axis]??1)).sort((x,y)=>x-y);
    const at=weights=>performanceFraction*sumBy(weights.map((w,j)=>w*Math.max(0,Math.min(100,raw*weights.length-100*j))),x=>x);
    return [at(sorted),at(sorted.slice().reverse())];
  }

  // Return the minimum supported score, never an imputation. In a single
  // axis the equal split minimizes the symmetric convex layer integral
  // (a weighted sum of descending order statistics). Hence keep that mean
  // as ONE block. A cross-axis sum has one interruption slot and k equal
  // resistance slots. At fixed interruption x, pooling those k is sharp.
  // Between changes of order each axis is affine in x and the core minimum
  // is concave. The lowest TOTAL is therefore at a boundary or an order tie.
  function projectPerformance(inputs, means, scale={}, complete=false, extraSlots={}) {
    const count=a=>boardScenarios[a].length+(extraSlots[a]||0);
    const weighted=Object.fromEntries(boardScoreAxes.map(a=>[a,axisShares[a]*(scale[a]??1)]));
    const normalization=sumBy(boardScoreAxes,a=>weighted[a]);
    const reserve=.2*Math.min(...coreAxes.map(a=>weighted[a]));
    const base=Object.fromEntries(boardScoreAxes.map(a=>[a,[]]));
    let cross=null;
    for (const input of inputs) {
      const group=input.combinedBehaviors && means.find(g=>g.id===input.scenarioId);
      if (input.jointFloor) {
        if (cross || group.parts[0].axis!=="interrupt" || !group.parts.slice(1).every(p=>p.axis==="continuation"))
          throw Error("Unreviewed cross-ability aggregate");
        cross={input,k:group.parts.length-1,total:group.parts.length*input.raw};
      } else {
        base[input.axis].push({input,width:input.weight/axisShares[input.axis]*boardScenarios[input.axis].length/count(input.axis),value:input.score});
      }
    }
    if (complete) for (const a of boardScoreAxes) {
      const reserved=cross ? (a==="interrupt"?1:a==="continuation"?cross.k:0)/count(a) : 0;
      const missing=1-reserved-sumBy(base[a],b=>b.width);
      if (missing>1e-10) base[a].push({width:missing,value:100});
    }
    let candidates=[null];
    if (cross) {
      const {k,total}=cross, lo=Math.max(0,total-100*k),hi=Math.min(100,total);
      candidates=[...new Set([lo,hi,...base.interrupt.map(b=>b.value),...base.continuation.map(b=>total-k*b.value)])]
        .filter(x=>x>=lo&&x<=hi);
    }
    let best;
    // A minimizing split for the total need not minimize either ability.
    // Use the marginal lower bound for each column and the radar.
    const lower = Object.fromEntries(boardScoreAxes.map(a=>[a,Infinity]));
    for (const x of candidates) {
      const axes={};
      for (const a of boardScoreAxes) {
        const blocks=base[a].map(b=>({...b}));
        if (cross && (a==="interrupt"||a==="continuation")) {
          const n=a==="interrupt"?1:cross.k;
          blocks.push({input:cross.input,width:n/count(a),
            value:a==="interrupt"?x:Math.max(0,Math.min(100,(cross.total-x)/n))});
        }
        axes[a]=qualityLayers(blocks);
        lower[a]=Math.min(lower[a],axes[a].quality);
      }
      const weakest=Math.min(...coreAxes.map(a=>axes[a].quality));
      let points=0, balanceCost=0;
      for (const a of boardScoreAxes) {
        const entry=axes[a], q=entry.quality;
        const drag=coreAxes.includes(a)?reserve*Math.max(0,q-weakest):0;
        entry.deduction=performanceFraction*drag/normalization;
        entry.points=performanceFraction*(weighted[a]*q-drag)/normalization;
        balanceCost+=entry.deduction;
        for(const b of entry.blocks) b.points=q>0?entry.points*b.strength/q:0;
        points+=entry.points;
      }
      if (!best || points<best.points) best={points,axes,weakest,balanceCost};
    }
    return {...best,lower};
  }

  // Keep raw coverage separate from the score ledger. For a pooled result
  // only the joint contribution is a bound. Axis shares are bookkeeping,
  // not independent rates and never available to transfer training.
  function settlePerformance(abilities,inputs,means) {
    const projection=projectPerformance(inputs,means);
    for (const i of inputs) i.performancePoints=i.contribution=0;
    for (const a of boardScoreAxes) {
      const ability=abilities[a], part=projection.axes[a];
      ability.coveredWeight=part.coverage;
      ability.strength=part.quality;
      ability.guaranteed=projection.lower[a];
      ability.balanceCost=part.deduction;
      for (const b of part.blocks) {
        const i=b.input;
        i.performancePoints+=b.points;
        i.contribution=i.performancePoints;
        if (i.jointFloor) {
          const split=ability.inputs.find(v=>v.scenarioId===i.scenarioId);
          split.performancePoints=split.contribution=b.points;
        }
      }
    }
    for (const g of means) {
      const input=inputs.find(i=>i.scenarioId===g.id);
      if(input) g.awarded=input.performancePoints;
    }
    return projection;
  }

  // A single reported mean can occupy otherwise empty one-condition
  // behaviors. Direct splits always win, even a zero. An unresolved split or
  // overlapping claim blocks fallback. A prediction cannot displace a mean.
  function reportedMeans(model) {
    if (!model.allowedRuns) return [];
    const claims = [];
    for (const policy of meanPolicies) {
      const raw = eligibleMean(model, policy);
      if (raw === null || !admitted(model,policy.runId,policy.metricId)) continue;
      const parts = policy.behaviors.map(id => {
        const axis = boardScoreAxes.find(k => boardScenarios[k].some(s => s.id === id));
        const def = boardScenarios[axis]?.find(s => s.id === id);
        if (def?.protocols.length !== 1) return null;
        const routes = def.protocols[0].routes || [].concat(def.protocols[0]);
        const observed = routes.some(({metricId, family}) =>
          model.evidence[capabilityFor.get(metricId)].some(e =>
            e.metricId === metricId && runs.get(e.runId).family === family));
        return {id, axis, observed, weight:behaviorShare(axis)};
      });
      if (!parts.every(Boolean) || new Set(parts.map(p=>p.id)).size!==parts.length) continue;
      const [a,b] = parts;
      const limits = jointLimits(raw,parts);
      const status = parts.some(p=>p.observed) ? "occupied" :
        a.axis === b.axis && a.weight === b.weight ? "combined" :
        policy.allowFloor && !audit.disableFloor ? "floor" : "bounds";
      claims.push({...policy, raw, parts, limits, status});
    }
    const candidates = claims.filter(c => c.status === "combined" || c.status === "floor");
    for (const c of candidates) {
      if (candidates.some(p => p !== c && c.behaviors.some(id => p.behaviors.includes(id)))) c.status = "overlap";
      else if (audit.disableMeans) c.status = "withheld";
    }
    return claims;
  }

  function selectPerformance(model, includeEstimates, repeatPolicy) {
    const abilities = {};
    const inputs = [];
    const means = reportedMeans(model);
    const combined = means.filter(c => c.status === "combined" || c.status === "floor");
    // The ledger contains one input per report cell. A cross-ability floor
    // is allocated at the joint minimum for reconciliation only. Neither
    // behavior receives a guessed observation or a transferable value.
    const groups = combined.map(group => {
      const {id, raw, family, metricId, runId, behaviors} = group;
      const weight = group.parts.reduce((total, p) => total+p.weight, 0);
      const jointFloor = group.status === "floor";
      const points = 0; // Assigned only after all supported inputs are available.
      const input = {axis:group.parts[0].axis, family, runId, metricId, raw,
        score:raw,
        sourceRunId:runId, sourceMetricId:metricId, kind:"observed", estimateId:null, scope:1,
        scenarioId:id, combinedBehaviors:behaviors, trials:group.trials, jointFloor,
        scenarioWeight:weight, weight, performancePoints:points, contribution:points, coveragePoints:0,
        otherReadings:[], conditionIndex:0};
      return {group,input};
    });
    for (const axis of boardCapabilities) {
      const definitions = boardScenarios[axis] || [];
      const scenarios = definitions.map(({id, label, protocols}) => {
        const group = combined.find(c => c.behaviors.includes(id));
        if (group) return {id, label, score:null, inputs:[], testCount:1, combinedId:group.id,
          routeOrders:protocols.map(protocol => protocol.routes || [])};
        const scenarioWeight = behaviorShare(axis);
        const readings = protocols.map((protocol, conditionIndex) => {
          const reading = conditionInput(model, axis, protocol, includeEstimates, inputs, repeatPolicy);
          if (reading) reading.conditionIndex = conditionIndex;
          return reading;
        }).filter(Boolean);
        let points = 0;
        for (const reading of readings) {
          reading.scenarioId = id;
          reading.scenarioWeight = scenarioWeight;
          reading.weight = scenarioWeight * reading.scope / protocols.length;
          reading.performancePoints = reading.weight * performanceFraction * reading.score;
          reading.coveragePoints = 0;
          reading.contribution = reading.performancePoints;
          points += reading.contribution;
        }
        const score = readings.length ? points / (performanceFraction * scenarioWeight) : null;
        return {id, label, score, testCount:protocols.length, routeOrders:protocols.map(protocol => protocol.routes || []), inputs:readings};
      });
      const available = scenarios.filter(item => item.inputs.length);
      const axisInputs = available.flatMap(item => item.inputs);
      inputs.push(...axisInputs);
      for (const {group,input} of groups) {
        const parts = group.parts.filter(p => p.axis === axis);
        if (!parts.length) continue;
        if (input.axis === axis) inputs.push(input);
        if (!input.jointFloor) axisInputs.push(input);
        else {
          const weight = parts.reduce((sum,p) => sum+p.weight,0);
          const points = input.performancePoints * (weight / input.weight);
          axisInputs.push({...input, axis, weight, scenarioWeight:weight, allocatedBehaviors:parts.map(p => p.id),
            contribution:points, performancePoints:points});
        }
      }
      const coveredScenarios = available.length + scenarios.filter(item => item.combinedId).length;
      abilities[axis] = {score:null, inputs:axisInputs, scenarios, coveredScenarios};
    }
    return {abilities, inputs, means};
  }

  function setup(modelId, runId, metricId) {
    const run = runs.get(runId);
    return globalThis.atlasConditions?.configFor(run, modelId, metricId) ||
      run.rows.find(row => row.model === modelId)?.inferenceConfig;
  }
  function conflicting(configs, fields = ["backend","revision","precision","quantization","quantizationScope"]) {
    return fields.some(key =>
      new Set(configs.map(cfg => cfg?.[key]).filter(Boolean)).size > 1);
  }

  // Resolve credit from direct observations once, before considering any
  // transfer. A repeated result may establish participation even when it has
  // no uniquely comparable performance score.
  const endorsementCache = new Map();
  const sourceEditions = globalThis.atlasTransferProtocol?.(data);
  const extensionProfiles = globalThis.buildAtlasExtensions?.(data);
  function directEndorsements(model, directInputs) {
    const configs = directInputs.flatMap(i => usedSourceRuns(i).map(runId => setup(model.id, runId, i.metricId)));
    const selected = new Set(directInputs.flatMap(i => usedSourceRuns(i).map(runId => runId + "/" + i.metricId)));
    const candidates = [];
    for (const reading of [...Object.values(model.evidence).flat(), ...model.auxiliary]) {
      if (reading.components) continue; // The component observations already establish direct evidence.
      const {runId, metricId, value:raw} = reading;
      const run = runs.get(runId);
      // Keep withdrawn values in the original report, out of active evidence.
      if (sourceEditions?.archivedCell?.(runId,model.id,metricId)) continue;
      if (panelMetrics[metricId] && data.nativePanelRows?.[run.id]?.[model.id] &&
          !verifiedPanel(run,model.id,metricId,true)) continue;
      const axis = endorsementAxes.get(run.family + "/" + metricId);
      if (!axis || !data.sources[run.metricSources?.[metricId] || run.citation]?.url || raw < 0 ||
          (data.metrics[metricId].unit === "%" && raw > 100) || isAttributedCopy(reading, model.id)) continue;
      const config = setup(model.id, runId, metricId);
      const scored = selected.has(runId + "/" + metricId);
      if (scored || !conflicting([...configs, config])) {
        for (const testedAxis of [].concat(axis)) {
          candidates.push({axis:testedAxis, runId, metricId, raw, config, scored});
        }
      }
    }
    // When no scored source resolves a disagreement between additional
    // deployments, withhold those conflicting sources instead of choosing one.
    const accepted = candidates.filter(item => item.scored || candidates.every(other => !conflicting([item.config, other.config])))
      .map(({axis, runId, metricId, raw}) => ({axis, runId, metricId, raw}));
    if (extensionProfiles && !accepted.some(item => item.axis === "extensions")) {
      // Some authors publish only a table. An exact model with a native result
      // can earn the single credit even when none of its runs has a scored slot.
      const supplement = Object.values(extensionProfiles.forModel(model)).flat().find(item =>
        !item.runId && item.value >= 0 && (item.unit !== "%" || item.value <= 100));
      if (supplement) accepted.push({axis:"extensions", raw:supplement.value, supplement,
        family:supplement.tableId || "dailyServing"});
    }
    return accepted;
  }

  function boardRow(model, includeEstimates, repeatPolicy) {
    const cells = data.rankAdmission?.checks?.[model.id];
    const screen = cells && {cells,log:new Map()};
    let evaluated = screen ? {...model,screen} : model;
    let selected = selectPerformance(evaluated, includeEstimates, repeatPolicy);
    let provisional = false;
    if (screen?.log.size && !selected.inputs.some(i=>i.kind==="observed")) {
      // Preserve a readable diagnostic calculation in the verification list.
      // It is never fed into selection, including filtered or alternate views.
      const original = selectPerformance(model, includeEstimates, repeatPolicy);
      if (original.inputs.some(i=>i.kind==="observed")) {
        selected = original;
        evaluated = model;
        provisional = true;
      }
    }
    const review = screen?.log.size ? {provisional,withheld:[...screen.log.values()]} : null;
    const {abilities, inputs, means} = selected;
    const id = model.boardConfig?.id || model.id;
    const key = repeatPolicy + "/" + id;
    if (!endorsementCache.has(key)) {
      const directInputs = includeEstimates ? selectPerformance(evaluated, false, repeatPolicy).inputs : inputs;
      endorsementCache.set(key, directEndorsements(model, directInputs));
    }
    const evidence = endorsementCache.get(key);
    const projection=settlePerformance(abilities,inputs,means);
    const total = (items, key) => items.reduce((sum, item) => sum + item[key], 0);
    for (const [axis, ability] of Object.entries(abilities)) {
      ability.measuredEvidence = evidence.filter(item => item.axis === axis);
      ability.coverageCredit = ability.measuredEvidence.length ? directCreditBudget / boardScoreAxes.length : 0;
      ability.performancePoints = total(ability.inputs, "performancePoints");
      if (ability.inputs.length || ability.measuredEvidence.length)
        ability.score = performanceFraction * (ability.guaranteed || 0) + ability.coverageCredit * boardScoreAxes.length;
    }
    const measuredAxisCount = boardScoreAxes.filter(axis => abilities[axis].measuredEvidence.length).length;
    const axisCount = boardScoreAxes.filter(axis => abilities[axis].score !== null).length;
    const sourcedEvidence = evidence.filter(item => item.runId);
    const sourceRunIds = [...inputs.flatMap(usedSourceRuns), ...sourcedEvidence.map(e => e.runId)];
    const sourceFamilies = [...new Set([...sourceRunIds.map(runId => runs.get(runId).family),
      ...evidence.filter(item => item.supplement).map(item => item.family)])];
    const configurationConflict = conflicting([
      ...inputs.flatMap(i => usedSourceRuns(i).map(runId => setup(model.id, runId, i.sourceMetricId))),
      ...sourcedEvidence.map(e => setup(model.id, e.runId, e.metricId))
    ]);
    const observed = inputs.filter(item => item.kind === "observed");
    const estimated = inputs.filter(item => item.kind === "estimated");
    const measuredWeight = total(observed, "weight");
    const estimatedWeight = total(estimated, "weight");
    const unknownWeight = Math.max(0, 1 - measuredWeight - estimatedWeight);
    const measuredPerformance = total(observed, "performancePoints");
    const estimatedPerformance = total(estimated, "performancePoints");
    const coverageCredit = directCreditBudget * measuredAxisCount / boardScoreAxes.length;
    const score = axisCount && !configurationConflict ? measuredPerformance + estimatedPerformance + coverageCredit : null;
    const tier = score === null ? "unscored" : inputs.length ? "composite" : "evidence";
    const covered=measuredWeight+estimatedWeight;
    const rawQuality=covered && !inputs.some(i=>i.jointFloor)
      ? sumBy(inputs,i=>i.weight*i.score)/covered : null;
    const fullCoverageRange = score === null ? null : [score, Math.min(100,
      projectPerformance(inputs,means,{},true).points+directCreditBudget)];
    return {id, model, config:model.boardConfig || null, review, abilities, inputs, means, axisCount, sourceFamilies, configurationConflict,
      estimatedCount:estimated.length, observedCount:observed.length, tier, score, fullCoverageRange, rank:null,
      balanceCost:projection.balanceCost, weakestCore:projection.weakest, rawQuality,
      measuredWeight, estimatedWeight, unknownWeight, measuredPerformance, estimatedPerformance, measuredAxisCount, coverageCredit};
  }

  // Related settings are navigable evidence. Their measurements do not
  // earn credit here. Only the offline historical replay can opt back in.
  function linkOtherSettings(rows) {
    const byId = new Map(rows.map(row => [row.id,row]));
    for (const row of rows) {
      row.versionCredit = 0;
      row.creditAxisCount = row.measuredAxisCount;
      for (const a of Object.values(row.abilities)) {
        a.versionCredit = 0;
        a.otherRecords = [];
      }
    }
    if (audit.disableVersionCredit) return;
    for (const [modelId,ids] of Object.entries(data.creditCohorts || {})) {
      if (!Array.isArray(ids) || new Set(ids).size !== ids.length) continue;
      const members = ids.map(id => byId.get(id)).filter(r =>
        r?.model.id === modelId && Number.isFinite(r.score) && r.measuredAxisCount > 0 &&
        (!r.config || (r.config.displayTrack === "release" && r.config.runIds.length)) &&
        (!globalThis.atlasRecordTrack || globalThis.atlasRecordTrack(r.model) === "release"));
      for (const row of members) {
        for (const key of boardScoreAxes) {
          const a = row.abilities[key];
          if (a.measuredEvidence.length) continue;
          a.otherRecords = members.filter(r => r !== row && r.abilities[key].measuredEvidence.length)
            .map(r => r.id);
          if (!audit.legacyVersionCredit || !a.otherRecords.length) continue;
          a.versionCredit = directCreditBudget / boardScoreAxes.length;
          row.creditAxisCount++;
        }
        if (row.creditAxisCount === row.measuredAxisCount) continue;
        row.versionCredit = directCreditBudget * (row.creditAxisCount - row.measuredAxisCount) / boardScoreAxes.length;
        row.coverageCredit = directCreditBudget * row.creditAxisCount / boardScoreAxes.length;
        row.score = row.measuredPerformance + row.estimatedPerformance + row.coverageCredit;
        row.fullCoverageRange[0] = row.score;
      }
    }
  }

  // Freeze eligibility separately from the calculation. The release gate
  // rebuilds these IDs from the raw provider/external cells before publication.
  // An alternative scoring view cannot undo a hold on the main board.
  const verificationHolds=new Set(data.rankAdmission?.selfReportHolds||[]);
  const boards = new Map();
  function atlasBoard(basis = "mixed", repeatPolicy = defaultRepeats) {
    const mode = basis === "measured" ? "measured" : "mixed";
    const policy = repeatPolicy === "latest" ? "latest" : defaultRepeats;
    const key = mode + "/" + policy;
    if (!boards.has(key)) {
      const rows = boardModels.map(model => boardRow(model, mode === "mixed", policy));
      linkOtherSettings(rows);
      const additional=new Set(data.rankAdmission?.additionalByView?.[key]||[]);
      for(const row of rows){
        if(row.tier==="composite" && (row.review?.provisional||verificationHolds.has(row.id)||additional.has(row.id)))
          row.tier="verification";
      }
      boards.set(key, [
        ...assignRanks(rows.filter(row => row.tier === "composite")),
        ...rows.filter(row => row.tier === "evidence").sort((a,b)=>a.id.localeCompare(b.id,"en")),
        ...rows.filter(row => row.tier === "verification").sort((a,b)=>a.id.localeCompare(b.id,"en")),
        ...rows.filter(row => row.tier === "unscored")
      ]);
    }
    return boards.get(key).slice();
  }

  // Keep eligibility and every other input fixed to isolate the
  // effect of admitting alternate native overlap protocols.
  function atlasOverlapSensitivity(basis = "mixed", repeatPolicy = defaultRepeats) {
    const rows = atlasBoard(basis, repeatPolicy).map(row => {
      const excludedInputs = row.inputs.filter(input => input.combinedBehaviors ||
        input.routeStatus === "alternate" && ["newRequest", "acknowledgment", "sideTalk", "backgroundSpeech"].includes(input.scenarioId));
      const after=projectPerformance(row.inputs.filter(i=>!excludedInputs.includes(i)),row.means);
      const withheldPoints = row.measuredPerformance + row.estimatedPerformance - after.points;
      return {id:row.id, tier:row.tier, score:row.score === null ? null : row.score - withheldPoints,
        rank:null, withheldPoints, excludedInputs};
    });
    return [...assignRanks(rows.filter(row => row.tier==="composite")), ...rows.filter(row => row.tier!=="composite")];
  }

  function atlasCreditSensitivity(creditBudget, basis, repeatPolicy) {
    const fraction = (100 - creditBudget) / 100;
    const rows = atlasBoard(basis, repeatPolicy).filter(row => row.score !== null);
    const projections = rows.map(row => {
      // Use the board's grouping and full precision, including at rounding ties.
      let measured = 0, estimated = 0;
      for (const input of row.inputs) {
        const points = input.performancePoints * fraction / performanceFraction;
        if (input.kind === "estimated") estimated += points;
        else measured += points;
      }
      const credit = creditBudget * row.creditAxisCount / boardScoreAxes.length;
      return {id:row.id, model:row.model, score:measured + estimated + credit, tier:row.tier, rank:null};
    });
    return [...assignRanks(projections.filter(p=>p.tier==="composite")), ...projections.filter(p=>p.tier!=="composite")];
  }

  function measuresFor(axis) {
    if (!referenceMeasures[axis]) return [];
    const reference = referenceMeasures[axis];
    const measures = new Map([[reference.family + "/" + reference.metricId, reference]]);
    for (const run of data.runs) {
      for (const metricId of run.metrics) {
        const legacyTurnLink = axis === "turn" && capabilityFor.get(metricId) === "control";
        if (capabilityFor.get(metricId) === axis || legacyTurnLink) measures.set(run.family + "/" + metricId, {family:run.family, metricId});
      }
    }
    return [...measures.values()];
  }

  function referenceRuns(axis, measure = referenceMeasures[axis]) {
    return measure ? data.runs.filter(run => run.family === measure.family && run.metrics.includes(measure.metricId)) : [];
  }

  function referenceGroups(axis, run, metricId = referenceMeasures[axis].metricId) {
    const position = run.metrics.indexOf(metricId);
    const entries = run.rows.filter(row => modelsById.get(row.model).access !== "baseline" && Number.isFinite(row.values[position]))
      .map(row => ({model:modelsById.get(row.model), value:row.values[position], rank:null}));
    const conditions = globalThis.atlasConditions;
    const peers = new Map(entries.map(({model}) => [model.id, [model.id]]));
    for (let i = 0; i < entries.length; i++) {
      for (const second of entries.slice(i + 1)) {
        const a = entries[i].model.id, b = second.model.id;
        if (axis === "latency") {
          const group = conditions?.timingGroup(run, a, metricId);
          if (!group || group !== conditions.timingGroup(run, b, metricId)) continue;
        }
        if (conditions?.compare(run, metricId, a, b).status !== "matched") continue;
        peers.get(a).push(b);
        peers.get(b).push(a);
      }
    }
    // Identical peer sets guarantee every member has a verified direct match
    // to every other member. Never infer A–C comparability via a shared B.
    const groups = new Map();
    for (const entry of entries) {
      const signature = peers.get(entry.model.id).sort().join("|");
      if (!groups.has(signature)) groups.set(signature, []);
      groups.get(signature).push(entry);
    }
    const rankedGroups = [...groups.values()].filter(group => group.length > 1);
    for (const group of rankedGroups) {
      const direction = data.metrics[metricId].direction === "down" ? 1 : -1;
      group.sort((a, b) => direction * (a.value - b.value));
      group.forEach((entry, i) => {
        entry.rank = i && entry.value === group[i-1].value ? group[i-1].rank : i+1;
      });
    }
    return {rankedGroups, unranked:entries.filter(entry => entry.rank === null)};
  }

  function ranked(metric = "overall", report = null) {
    if (!["overall", "interrupt", "continuation", "tools"].includes(metric)) return [];
    const results = [];
    for (const model of models) {
      const panel = report ? model.panels.find(item => item.report === report) : model.fdb;
      if (Number.isFinite(panel?.overall)) {
        results.push({id: model.id, model, panel, score: panel[metric], rank: null});
      }
    }
    return assignRanks(results);
  }

  return {models, boardModels, baselines, capabilities, scoreAxes, boardScoreAxes, referenceMeasures, measuresFor, referenceRuns, referenceGroups, reports: suites.map(suite => suite.report), ranked,
    atlasBoard, atlasOverlapSensitivity, atlasCreditSensitivity, performanceBudget, directCreditBudget,
    endorsementAxes, boardScenarios, meanPolicies, jointLimits, axisShares, coreAxes, defaultRepeats, projectPerformance, atlasRanked: () => atlasResults.slice()};
};
