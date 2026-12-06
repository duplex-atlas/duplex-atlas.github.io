"use strict";

(() => {
  const atlas = globalThis.DUPLEX_ATLAS;
  const data = atlas.hardwareCalibration;
  const conditions = globalThis.atlasConditions;
  const controls = document.getElementById("calibration-controls");
  const mode = document.getElementById("calibration-mode");
  const quality = document.getElementById("calibration-quality");
  const observed = document.getElementById("calibration-observed");
  const stack = document.getElementById("calibration-stack");
  const source = document.getElementById("calibration-device");
  const duration = document.getElementById("calibration-duration");
  const result = document.getElementById("calibration-result");
  const rows = document.getElementById("calibration-rows");
  const zh = document.documentElement.lang === "zh-CN";
  const fmt = new Intl.NumberFormat(document.documentElement.lang, {maximumSignificantDigits: 4});
  const servingRows = document.getElementById("serving-results");
  for (const [key, title, unit] of [
    ["accuracyPct", zh ? "任务正确率" : "Task accuracy", "%"],
    ["meanRequestSeconds", zh ? "平均整请求耗时" : "Mean end-to-end request time", "s"],
    ["meanFirstAudioSeconds", zh ? "平均首音包时间" : "Mean time to first audio packet", "s"],
    ["meanFirstTextSeconds", zh ? "平均首次文本输出时间" : "Mean time to first text output", "s"],
    ["throughput", zh ? "处理吞吐量" : "Throughput", zh ? " 请求/秒" : " req/s"],
    ["meanAudioRtf", zh ? "平均音频实时因子" : "Mean audio real-time factor", ""],
    ["meanTpot", zh ? "阶段 0 平均每输出 token 耗时" : "Stage 0 mean time per output token", "ms"],
    ["meanItl", zh ? "阶段 0 平均 token 间延迟" : "Stage 0 mean inter-token latency", "ms"],
    ["medianTpot", zh ? "阶段 0 每输出 token 耗时中位数" : "Stage 0 median time per output token", "ms"],
    ["medianItl", zh ? "阶段 0 token 间延迟中位数" : "Stage 0 median inter-token latency", "ms"]
  ]) {
    const tr = servingRows.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = title;
    tr.append(heading);
    for (const deployment of atlas.servingComparison.rows) {
      const value = deployment[key];
      tr.insertCell().textContent = conditions.displayUnit(unit) === "s"
        ? conditions.formatSeconds(value, unit) + " s" : value.toFixed(2) + unit;
    }
  }
  const results = [];
  for (const run of atlas.runs) {
    const row = run.rows.find(r => r.model === data.model);
    if (!row) continue;
    const group = document.createElement("optgroup");
    group.label = run.name;
    for (const [i, metricId] of run.metrics.entries()) {
      if (conditions.isTimeMetric(metricId) || !Number.isFinite(row.values[i])) continue;
      const value = fmt.format(row.values[i]);
      const metric = atlas.metrics[metricId];
      const id = run.id + "/" + metricId;
      group.append(new Option(metric.label + " · " + value + (metric.unit === "%" ? "%" : " " + metric.unit), id));
      results.push({id, run, metricId});
    }
    if (group.children.length) quality.append(group);
  }
  quality.value = "multi/yield";

  for (const [i, config] of data.configurations.entries()) {
    const name = config.runtime + " · " + config.precision;
    stack.add(new Option(name, String(i)));
    const tr = rows.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = name;
    tr.append(heading);
    for (const [j, value] of config.rtf.entries()) {
      const exhausted = config.outOfMemory?.includes(j);
      const missing = exhausted ? (zh ? "显存不足" : "Out of memory") : (zh ? "未收录" : "Not reported");
      tr.insertCell().textContent = Number.isFinite(value) ? value.toFixed(2) + " / " + config.memoryGB[j] + " GB" : missing;
    }
  }
  data.devices.forEach((name, i) => source.add(new Option(name, String(i))));
  stack.value = String(data.configurations.findIndex(c => c.runtime === "llama.cpp-omni" && c.precision === "FP16"));

  function showQualityResult(selection) {
    const {run, metricId} = selection;
    const cfg = conditions.configFor(run, data.model, metricId);
    const precision = cfg?.precision || (zh ? "原文未明确" : "undisclosed for this evaluation");
    const source = document.createElement("a");
    source.href = atlas.sources[run.citation].url;
    source.textContent = zh ? "能力评测原表" : "Capability result";
    observed.replaceChildren((zh ? "该成绩使用的推理精度：" : "Inference precision for this result: ") + precision + (zh ? "。" : ". "), source);
    // Table 35 and Table 4 describe the same deployment. The counts and
    // timing boundary are from the experiment, not from the RTF benchmark.
    if (run.id !== "multi" || !["yield", "start"].includes(metricId)) return;
    const timing = atlas.runs.find(r => r.id === "multi-latency");
    const timeMetric = metricId === "yield" ? "mptStopP50" : "mptOnsetP50";
    const link = conditions.linkPerformance(run, metricId, data.model, {run:timing, metricId:timeMetric, modelId:data.model}, zh);
    if (link.status !== "same-run") return;
    const row = timing.rows.find(r => r.model === data.model);
    const seconds = conditions.formatSeconds(row.values[timing.metrics.indexOf(timeMetric)], atlas.metrics[timeMetric].unit);
    const label = metricId === "yield" ? (zh ? "打断后停声中位数" : "median stopping time") : (zh ? "话轮结束后起声中位数" : "median reply onset");
    const ref = document.createElement("a");
    ref.href = atlas.sources[timing.citation].url;
    ref.textContent = zh ? "同配置时延原表" : "Timing in the same deployment";
    observed.append((zh ? "。同一受测配置的" + label + "为 " + seconds + " s。" : ". Observed " + label + " in this deployment: " + seconds + " s. "), ref);
  }

  function updateEstimate() {
    const linked = mode.value === "linked";
    const selection = results.find(r => r.id === quality.value);
    document.getElementById("calibration-quality-label").hidden = !linked;
    observed.hidden = !linked;
    observed.replaceChildren();
    if (linked && selection) showQualityResult(selection);
    const tests = data.configurations.map(configuration => linked && selection
      ? conditions.linkPerformance(selection.run, selection.metricId, data.model, {calibration:data, configuration, modelId:data.model}, zh)
      : null);
    for (const [i, option] of [...stack.options].entries()) option.disabled = linked && !tests[i]?.canEstimate;
    const allowed = [...stack.options].filter(option => !option.disabled);
    for (const el of [stack, source, duration]) el.disabled = !allowed.length;
    if (!allowed.length) {
      stack.selectedIndex = -1;
      const why = tests.find(test => test?.status === "unknown") || tests.find(Boolean);
      result.textContent = (zh ? "该能力成绩没有可核实的跨硬件时延换算。" : "No verified hardware conversion for this capability result. ") + (why?.reason || "");
      return;
    }
    if (stack.selectedIndex < 0 || stack.selectedOptions[0].disabled) {
      stack.value = (allowed.find(option => data.configurations[Number(option.value)].precision === "FP16") || allowed[0]).value;
    }
    if (linked) {
      source.value = String(tests[Number(stack.value)].sourceDeviceIndex);
      source.disabled = true;
    }
    const c = data.configurations[Number(stack.value)];
    const from = Number(source.value), to = 1 - from;
    const seconds = duration.valueAsNumber;
    const [fromName, toName] = [data.devices[from], data.devices[to]];
    if (!Number.isFinite(seconds) || seconds <= 0 || !duration.validity.valid || c.rtf.some(rtf => rtf && !Number.isFinite(seconds * rtf))) {
      result.textContent = zh ? "请输入大于零的音频时长（秒）。" : "Enter an audio duration greater than zero.";
      return;
    }
    if (![c.rtf[from], c.rtf[to]].every(value => Number.isFinite(value) && value > 0)) {
      const oom = c.outOfMemory?.map(i => data.devices[i]).join(", ");
      result.textContent = oom
        ? (zh ? oom + " 在此配置下显存不足。该行缺少成对实测，无法换算。" : oom + " ran out of memory in this configuration. A paired conversion is unavailable.")
        : (zh ? "缺少成对实测，无法换算。" : "A paired measurement is unavailable.");
      return;
    }
    const fromSeconds = fmt.format(seconds * c.rtf[from]);
    const toSeconds = fmt.format(seconds * c.rtf[to]);
    const ratio = (c.rtf[to] / c.rtf[from]).toFixed(2);
    result.textContent = zh
      ? "估算处理耗时：" + fromName + " 约 " + fromSeconds + " s，" + toName + " 约 " + toSeconds + " s。目标设备耗时约为源设备的 " + ratio + " 倍。"
      : "Estimated processing time on " + fromName + " is " + fromSeconds + " s, and on " + toName + " it is " + toSeconds + " s. The target takes about " + ratio + "× the source time.";
  }
  controls.addEventListener("input", updateEstimate);
  controls.addEventListener("change", updateEstimate);
  updateEstimate();
})();
