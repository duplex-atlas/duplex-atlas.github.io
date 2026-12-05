"use strict";

(() => {
  const data = globalThis.DUPLEX_ATLAS.hardwareCalibration;
  const controls = document.getElementById("calibration-controls");
  const stack = document.getElementById("calibration-stack");
  const source = document.getElementById("calibration-device");
  const duration = document.getElementById("calibration-duration");
  const result = document.getElementById("calibration-result");
  const rows = document.getElementById("calibration-rows");
  const zh = document.documentElement.lang === "zh-CN";
  const fmt = new Intl.NumberFormat(document.documentElement.lang, {maximumSignificantDigits: 4});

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
      tr.insertCell().textContent = Number.isFinite(value) ? value.toFixed(2) : missing;
    }
  }
  data.devices.forEach((name, i) => source.add(new Option(name, String(i))));
  stack.value = String(data.configurations.findIndex(c => c.runtime === "llama.cpp-omni" && c.precision === "FP16"));

  function updateEstimate() {
    const c = data.configurations[Number(stack.value)];
    const from = Number(source.value), to = 1 - from;
    const seconds = duration.valueAsNumber;
    const [fromName, toName] = [data.devices[from], data.devices[to]];
    if (!Number.isFinite(seconds) || seconds <= 0 || !duration.validity.valid) {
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
      ? "估算处理耗时：" + fromName + " 约 " + fromSeconds + " 秒，" + toName + " 约 " + toSeconds + " 秒。目标设备耗时约为源设备的 " + ratio + " 倍。"
      : "Estimated processing time on " + fromName + " is " + fromSeconds + " s, and on " + toName + " it is " + toSeconds + " s. The target takes about " + ratio + "× the source time.";
  }
  controls.addEventListener("input", updateEstimate);
  controls.addEventListener("change", updateEstimate);
  updateEstimate();
})();
