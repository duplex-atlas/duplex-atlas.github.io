"use strict";

// These are evidence profiles. Each item retains its native endpoint and tested
// configuration. Adding an item here does not add a performance or coverage score.
globalThis.buildAtlasExtensions = function buildAtlasExtensions(data, zh = globalThis.document?.documentElement.lang === "zh-CN") {
  const axes = ["vision", "emotionPerception", "emotionGeneration"];
  const local = pair => pair[zh ? 1 : 0];
  const items = new Map();
  function add(modelId, axis, item) {
    if (!data.models[modelId] || !Number.isFinite(item.value) || !item.sourceUrl) return;
    if (!items.has(modelId)) items.set(modelId, []);
    items.get(modelId).push({axis, ...item});
  }

  const runMetrics = [
    ["live12-video", "vision", ["livePauc","liveTemporal","liveCount","liveOmni","liveSpeaker"], "live12-video"],
    ["liveav-moments", "vision", ["lavVisual","lavAbstain"], "liveav-moments"],
    ["hume-voiceeq-sts", "emotionPerception", ["humeUnderstand","humeAlign"], "hume-voiceeq-sts"],
    ["video-fdb-perception", "vision", ["vfGround"], "video-fdb-perception"],
    ["omni-streaming", "vision", ["omniDescribe"], "omni-streaming"],
    ["vislive", "vision", ["stream", "ovo", "pauc", "probe"], "venus-vision"],
    ["visoff", "vision", ["world", "daily", "ovb", "lvo"], "venus-vision"],
    ["openbmb-clip-qa", "vision", ["daily", "world"]],
    ["daily-av-author", "vision", ["daily"], "dailyomni-av"],
    ["world-av-author", "vision", ["world"], "worldsense-official"],
    ["nsv-shift", "emotionPerception", ["nsvPolarity","nsvEmotion"], "nsv-emotion"],
    ["streamingbench-er-author", "emotionPerception", ["sbEmotionAcc"], "streamingbench-omnisource"],
    ["affect-perception", "emotionPerception", ["meldEmotion"]],
    ["affect-generation", "emotionGeneration", ["esdMatchEmotion2vec", "esdMatchQwen3", "esdMatchWavlm"]],
    // Expresso in this same table evaluates expressive styles without a separate emotion endpoint.
    ["affect-generation-openbmb", "emotionGeneration", ["esdControl"]]
  ];
  for (const [runId, axis, metricIds, tableId] of runMetrics) {
    const run = data.runs.find(item => item.id === runId);
    if (!run) continue;
    for (const metricId of metricIds) {
      const index = run.metrics.indexOf(metricId);
      const metric = data.metrics[metricId];
      if (index < 0 || !metric) continue;
      for (const row of run.rows) {
        add(row.model, axis, {runId, metricId, tableId, value:row.values[index], unit:metric.unit,
          title:run.name, label:metric.label, context:row.setup || run.sample, caveat:run.caveat,
          sourceUrl:data.sources[run.citation]?.url});
      }
    }
  }

  // Source-table names are exact version matches. Generic API family names and
  // unidentified Qwen3-Omni checkpoints cannot identify a dated Live API or the Instruct weights.
  const vita = ["vita15", "VITA-1.5"];
  const mini = ["mini", "MiniCPM-o 4.5"];
  const venus = ["vo", "Realtime-Venus-Omni"];
  const qwen = ["q3", "Qwen3-Omni-30B-A3B-Instruct (Open)"];
  const accuracy = ["Accuracy", "准确率"];
  const audiovisual = ["Audio + video input", "音视频输入"];
  const videoOnly = ["Video-only input", "仅视频输入"];
  const tableSpecs = [
    {tableId:"duplexomni-main", models:[mini, ["avDuplexOmni","DuplexOmni"]], column:"Daily-Omni (%)",
      label:accuracy,context:["Streaming · exact input track not specified", "流式评测 · 未指明具体输入轨道"]},
    {tableId:"streamingbench-realtime", models:[vita], column:"Real-Time Visual Understanding (%)", label:accuracy, frames:"Frames"},
    {tableId:"lvomnibench-official", models:[mini], column:"Average", where:{Modality:"A + V"}, label:accuracy, context:audiovisual},
    {tableId:"omnivideobench-official", models:[vita], column:"Overall (%)", frames:"Frames", label:accuracy},
    {tableId:"dailyomni-v", models:[qwen], column:"Average", label:accuracy, context:videoOnly},
    {tableId:"omnipro-probe", models:[mini], column:"Mean", label:["Mean probe accuracy", "探测模式平均准确率"]},
    {tableId:"omnipro-online", models:[mini], column:"Mean", label:["Mean online F1", "在线模式平均 F1"], context:audiovisual, unit:"/100"},
    // The A+V ablation reprints the online F1 above. Audio-only has no visual input.
    {tableId:"omnipro-inputs", models:[mini], column:"Mean", where:{Input:"V"},
      label:["Mean online F1", "在线模式平均 F1"], context:videoOnly, unit:"/100"},
    {tableId:"venus-memory", models:[mini, venus],
      columns:["LVOmni [10,30)", "LVOmni [30,60)", "LVOmni [60,90)", "CGBench [40,50)", "CGBench [50,60)",
        "CGBench [60,65)", "LongVideo [15,40)", "LongVideo [40,60)"],
      context:["Accuracy by video duration (minutes), without memory augmentation", "按视频时长（分钟）统计准确率，未启用记忆增强"]}
  ];
  for (const spec of tableSpecs) {
    const table = data.publishedTables.find(item => item.id === spec.tableId);
    if (!table) continue;
    const columnIndex = title => table.columns.findIndex(pair => pair[0] === title);
    for (const [modelId, sourceName] of spec.models) {
      const rows = table.rows.filter(row => row[0] === sourceName &&
        Object.entries(spec.where || {}).every(([key, value]) => row[columnIndex(key)] === value));
      if (rows.length !== 1) continue;
      const row = rows[0];
      for (const title of spec.columns || [spec.column]) {
        const index = columnIndex(title);
        if (index < 0) continue;
        const frames = spec.frames && row[columnIndex(spec.frames)];
        const context = frames ? local([`${frames} frames`, `${frames} 帧`]) : spec.context && local(spec.context);
        add(modelId, spec.axis || "vision", {value:row[index], tableId:table.id, sourceUrl:table.url,
          title:local(table.title), label:local(spec.label || table.columns[index]), unit:spec.unit || "%", context});
      }
    }
  }

  const serving = data.servingComparison;
  if (serving?.benchmark === "Daily-Omni" && serving.sources.includes("dailyServing")) {
    for (const row of serving.rows) {
      add(serving.model, "vision", {sourceUrl:data.sources.dailyServing?.url, title:"vLLM-Omni · Daily-Omni",
        label:local([`${row.stages}-stage serving accuracy`, `${row.stages} 阶段部署准确率`]),
        context:local([`${serving.samples} audiovisual questions · ${serving.deviceCount} × ${serving.device}`,
          `${serving.samples} 道音视频题 · ${serving.deviceCount} × ${serving.device}`]), value:row.accuracyPct, unit:"%"});
    }
  }

  function forModel(model) {
    const evidence = Object.fromEntries(axes.map(axis => [axis, []]));
    const allowedRuns = model.allowedRuns || (model.boardConfig && new Set(model.boardConfig.runIds));
    for (const item of items.get(model.id) || []) {
      if (model.boardConfig && !item.runId) continue;
      if (item.runId && allowedRuns && !allowedRuns.has(item.runId)) continue;
      evidence[item.axis].push(item);
    }
    return evidence;
  }
  return {axes, forModel};
};
