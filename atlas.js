"use strict";

(() => {
  const data = globalThis.DUPLEX_ATLAS;
  const byId = (id) => document.getElementById(id);
  const language = document.documentElement.lang;
  const label = (en, zh) => language === "zh-CN" ? zh : en;
  const missing = label("Not listed", "未收录");
  const {models, metrics, runs, sources} = data;
  const modelIds = Object.keys(models);
  const runById = new Map(runs.map(run => [run.id, run]));
  const format = new Intl.NumberFormat(language, {maximumFractionDigits: 4});
  const query = new URLSearchParams(location.search);
  let visibleCards = 9;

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
    const separator = metric.unit === "%" ? "" : " ";
    return format.format(value) + separator + metric.unit;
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
    const controls = {run:"run", metric:"metric", a:"model-a", b:"model-b", pair:"compare-run"};
    for (const [param, id] of Object.entries(controls)) {
      url.searchParams.set(param, byId(id).value);
    }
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
    languageLink.href = target.href;
  }
  syncLanguageLink();
  window.addEventListener("hashchange", () => syncLanguageLink());

  function matchText(values, input) {
    const words = input.normalize("NFKC").trim().toLowerCase().split(/\s+/);
    const target = values.join(" ").normalize("NFKC").toLowerCase();
    return words.every(word => target.includes(word));
  }

  function accessClass(access) {
    if (access === label("Hosted API", "托管 API")) return "hosted";
    if (access === label("Research baseline", "研究基线")) return "baseline";
    return "open";
  }

  function badge(model) {
    return element("span", "access-tag " + accessClass(model.access), model.access);
  }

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
    for (const label of headers) {
      const th = element("th", "", label);
      th.scope = "col";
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
    return element("span", value === null ? "missing" : "numeric", measure(value, metric));
  }

  function resetMetrics(preferred) {
    const run = runById.get(byId("run").value);
    const select = byId("metric");
    select.replaceChildren(...run.metrics.map(id => new Option(metrics[id].label, id)));
    restore(select, preferred, run.metrics[0]);
  }

  function scaleMax(metric, values) {
    if (metric.unit !== "s") return 100;
    const largest = Math.max(0.01, ...values);
    const base = 10 ** Math.floor(Math.log10(largest));
    return [1, 2, 4, 5, 8, 10].find(n => n * base >= largest) * base;
  }

  function renderChart() {
    const run = runById.get(byId("run").value);
    const key = byId("metric").value;
    const metric = metrics[key];
    const index = run.metrics.indexOf(key);
    byId("chart-source").textContent = run.name;
    byId("chart-title").textContent = metric.label;
    byId("direction").textContent = metric.direction === "up"
      ? label("↑ Higher is better", "↑ 越高越好") : label("↓ Lower is better", "↓ 越低越好");
    byId("metric-def").textContent = metric.definition;
    const access = byId("access").value;
    const term = byId("chart-search").value;
    const selected = run.rows.filter(row => {
      const model = models[row.model];
      return (!access || access === model.access) &&
        matchText([model.name, model.provider, model.scope, row.setup || ""], term);
    });
    const reported = selected.filter(row => cellValue(row, index) !== null);
    const max = scaleMax(metric, run.rows.map(row => cellValue(row, index)).filter(v => v !== null));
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
        bar.href = sources[run.citation].url;
        bar.rel = "noopener noreferrer";
        bar.target = "_blank";
        bar.title = [model.name, measure(value, metric), row.setup || run.sample, label("Open source", "打开原表")].join(" · ");
        bar.setAttribute("aria-label", [model.name, model.access, measure(value, metric), label("View source", "查看原表")].join(label(", ", "，")));
        const cell = element("span", "bar-cell");
        const fill = element("span", value === 0 ? "bar-zero" : "bar-fill");
        if (value > 0) fill.style.width = Math.min(100, 100 * value / max) + "%";
        cell.append(fill);
        bar.append(element("span", "bar-label", model.name), cell,
          element("span", "bar-value", measure(value, metric)));
        plot.append(bar);
      }
      const axisRow = element("div", "axis-row");
      axisRow.setAttribute("aria-hidden", "true");
      const axis = element("div", "axis");
      for (let i = 0; i <= 4; i++) axis.append(element("span", "", format.format(max * i / 4)));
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
          renderChart();
          byId("chart-search").focus();
        });
        empty.append(clear);
      }
      plot.append(empty);
    }
    byId("raw-table").replaceChildren(table([label("Model version", "模型版本"), metric.label, label("Test conditions", "运行条件")], selected.map(row =>
      [models[row.model].name, numberCell(cellValue(row, index), metric),
        [row.cohort, row.setup || run.sample].filter(Boolean).join(" · ")])));
    byId("protocol").replaceChildren(element("h4", "", run.title),
      element("p", "", run.method), infoList([[label("Sample and report", "样本与报告"), run.sample], [label("Comparability", "比较边界"), run.caveat]]),
      links([run.citation, ...run.links]));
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
    const ra = valuesFor(run, a), rb = valuesFor(run, b);
    byId("profiles").replaceChildren(profile(a), profile(b));
    const shared = run.metrics.filter((_, idx) => cellValue(ra, idx) !== null && cellValue(rb, idx) !== null).length;
    const conditionsDiffer = ra && rb && (ra.cohort || "") !== (rb.cohort || "");
    const tag = byId("pair-state");
    tag.className = "state-tag" + (!shared || conditionsDiffer ? " warn" : "");
    if (shared) {
      const common = label(shared + (shared === 1 ? " shared metric" : " shared metrics"), "同表有值 " + shared + " 项");
      tag.textContent = conditionsDiffer ? label("Different conditions · ", "条件有别 · ") + common : common;
    } else {
      tag.textContent = ra || rb ? label("Results for one model only", "仅一侧有报告值") : label("Neither model is listed", "两侧均未收录");
    }
    byId("pair-table").replaceChildren(table([label("Metric", "指标"), "A · " + models[a].name, "B · " + models[b].name],
      run.metrics.map((id, i) => {
        const metric = metrics[id];
        return [metric.label + (metric.direction === "up" ? " ↑" : " ↓"),
          numberCell(cellValue(ra, i), metric), numberCell(cellValue(rb, i), metric)];
      })));
    const evidence = byId("pair-evidence");
    evidence.replaceChildren(element("p", "", run.caveat));
    for (const [letter, row] of [["A", ra], ["B", rb]]) {
      if (row && (row.cohort || row.setup)) {
        evidence.append(element("p", "", letter + " · " + [row.cohort, row.setup].filter(Boolean).join(" · ")));
      }
    }
    evidence.append(sourceLink(run.citation));
    const coverageLabel = (row, r) => {
      if (!row) return missing;
      const count = row.values.filter(v => Number.isFinite(v)).length;
      return count ? count + " / " + r.metrics.length + label(" reported", " 项") : missing;
    };
    byId("coverage").replaceChildren(table([label("Experiment", "实验组"), label("Model A", "模型 A"), label("Model B", "模型 B")], runs.map(r => {
      const choose = element("button", "use-in-pair", r.name);
      choose.type = "button";
      choose.addEventListener("click", () => {
        byId("compare-run").value = r.id;
        renderCompare();
        saveView();
        byId("compare-run").focus();
      });
      return [choose, coverageLabel(valuesFor(r, a), r), coverageLabel(valuesFor(r, b), r)];
    })));
  }

  function changePair(changed, previous) {
    const other = byId(changed.id === "model-a" ? "model-b" : "model-a");
    if (other.value === changed.value) {
      other.value = previous !== changed.value ? previous : modelIds.find(id => id !== changed.value);
    }
    for (const name of ["model-a","model-b"]) byId(name).dataset.previous = byId(name).value;
    bestRunForPair();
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
    card.append(summary, element("p", "feature", model.feature), infoList(profileFields(model)), links(model.sources), compare);
    return card;
  }

  function renderLibrary() {
    const access = byId("lib-access").value;
    const term = byId("library-search").value;
    const hits = modelIds.filter(id => {
      const model = models[id];
      return (!access || model.access === access) &&
        matchText([model.name, model.provider, model.scope, model.feature], term);
    });
    const items = hits.slice(0, visibleCards).map(modelCard);
    byId("catalog").replaceChildren(...(items.length ? items : [element("p", "empty", label("No matching models.", "没有匹配的条目。"))]));
    byId("lib-count").textContent = label("Showing ", "显示 ") + items.length + label(" of ", " / ") + hits.length + label("", " 条");
    byId("more-models").hidden = items.length >= hits.length;
  }

  function drawSignal() {
    const canvas = byId("signal-canvas");
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    ctx.strokeStyle = "#2c4949";
    ctx.lineWidth = 0.65;
    for (let x = 0; x <= width; x += 20) {
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,height); ctx.stroke();
    }
    for (let y = 12; y < height; y += 18) {
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(width,y); ctx.stroke();
    }
    const first = .39, second = .54, third = .77;
    ctx.fillStyle = "rgba(238,159,100,.10)";
    ctx.fillRect(width * first,0,width * (second-first),height);
    const channels = [
      {y:.39,color:"#97e4c2",bursts:[[first,.68],[.69,.73]],phase:21},
      {y:.73,color:"#f3a984",bursts:[[.012,.145],[.16,.33],[.35,second],[third,.91],[.92,.988]],phase:39}
    ];
    for (const channel of channels) {
      const mid = height * channel.y;
      ctx.strokeStyle = channel.color; ctx.lineWidth = 1;
      ctx.globalAlpha = .55;ctx.beginPath();ctx.moveTo(0,mid);ctx.lineTo(width,mid);ctx.stroke();ctx.globalAlpha=1;
      ctx.lineWidth = Math.max(1.3,width/305);
      for (let x = 1; x < width; x += 2.5) {
        const t = x/width;
        const span = channel.bursts.find(([a,b]) => t >= a && t <= b);
        if (!span) continue;
        const pos = (t-span[0])/(span[1]-span[0]);
        const envelope = Math.pow(Math.sin(Math.PI*pos), .65);
        const texture = .18+.82*Math.abs(Math.sin(x*.51+channel.phase)*Math.cos(x*.053))*(.55+.45*Math.abs(Math.sin(x*.163)));
        const amp = height * .16 * envelope * texture;
        ctx.beginPath();ctx.moveTo(x,mid-amp);ctx.lineTo(x,mid+amp);ctx.stroke();
      }
    }
    ctx.font = "11px 'Segoe UI','Microsoft YaHei',sans-serif";
    for (const [x,caption,y] of [[first,label("User interrupts","用户插话"),height*.17],[second,label("Model stops","停声"),height*.95],[third,label("Reply","重新回应"),height*.17]]) {
      ctx.strokeStyle="#83a398"; ctx.setLineDash([2,4]);ctx.lineWidth=.8;
      ctx.beginPath();ctx.moveTo(width*x,0);ctx.lineTo(width*x,height);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle="#dce7d7";ctx.fillText(caption,Math.min(width*x+4, width-ctx.measureText(caption).width-2),y);
    }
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
  restore(byId("model-a"),query.get("a"),"gptlive");
  restore(byId("model-b"),query.get("b"),"gem38");
  if (byId("model-a").value === byId("model-b").value) {
    byId("model-b").value = modelIds.find(id => id !== byId("model-a").value);
  }
  restore(byId("compare-run"),query.get("pair"),"multi");
  byId("run").addEventListener("change", () => {
    resetMetrics(byId("metric").value); renderChart(); saveView();
  });
  byId("metric").addEventListener("change", () => { renderChart(); saveView(); });
  byId("access").addEventListener("change", renderChart);
  byId("chart-search").addEventListener("input", renderChart);
  for (const id of ["model-a","model-b"]) {
    const select = byId(id);
    select.addEventListener("change", () => {
      const previous = select.dataset.previous || modelIds.find(other => other !== select.value);
      changePair(select,previous);
    });
    select.dataset.previous = select.value;
  }
  byId("compare-run").addEventListener("change", () => { renderCompare(); saveView(); });
  for (const [id,event] of [["library-search","input"],["lib-access","change"]]) {
    byId(id).addEventListener(event, () => { visibleCards = 9; renderLibrary(); });
  }
  byId("more-models").addEventListener("click", () => { visibleCards += 9; renderLibrary(); });
  for (const change of data.changes) {
    const entry = element("div", "change-item");
    const time = element("time", "", change.date);
    time.dateTime = change.date;
    entry.append(time,element("p", "", change.text));
    byId("changes").append(entry);
  }
  renderChart(); renderCompare(); renderLibrary(); drawSignal();
  const observer = new ResizeObserver(drawSignal);
  observer.observe(byId("signal-canvas").parentElement);
})();
