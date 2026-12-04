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
    {name: label("I interrupt", "我打断它"), run: "f15-orig", metrics: ["stop", "interrupt", "ibInterruptPass", "ibYield", "reply", "userN", "jint", "resume"],
      question: label("How quickly does the model stop when I interrupt?", "我打断它后，模型多久会停声？")},
    {name: label("I say “mm-hmm”", "我说“嗯哼”"), run: "f15-orig", metrics: ["bc", "ibUserBcPass", "ibDerail", "falseYield"],
      question: label("Does the model keep talking when I say “mm-hmm”?", "听到我说“嗯哼”，模型会继续说吗？")},
    {name: label("Someone else speaks", "旁边有人说话"), run: "f15-orig", metrics: ["side", "bg", "resistN"],
      question: label("Does it keep talking when I address someone else?", "我转向别人说话时，模型会继续讲吗？")},
    {name: label("We take turns", "我们轮流说话"), run: "interaction-timing", metrics: ["ibTurnPass", "ibOnsetMs", "ibPausePass", "ibBargeIn", "ibAgentBcPass", "ibFloorTake", "timing", "task", "whisper", "ground", "cohere", "silentP", "silentI", "initN", "pauseSynTOR", "pauseCandorTOR", "smoothTOR", "smoothLatency", "f3TakeTurn", "f3Early", "firstAudio"],
      question: label("Does the reply start within the turn-taking window?", "模型能在规定的话轮窗口内开始回答吗？")},
    {name: label("I give it a task", "我请它办事"), run: "f3-orig", metrics: ["pass", "joiPassSingle", "joiPassMulti", "joiConcurrent", "respQual", "f3Filler", "f3FirstWord", "f3FirstCall", "f3CompletionLatency", "toolf1", "args", "toolS", "toolM", "annS", "annM", "status", "change", "finish", "omit", "tau"],
      question: label("Can the model complete the task with the right tool calls?", "模型能用正确的工具完成任务吗？")},
    {name: label("We talk in a group", "我们多人交谈"), run: "multi", metrics: ["startBA", "stopBA", "start", "falseStart", "yield", "mtTotal", "mtEN", "mtZH", "mtWho", "mtNoise"],
      question: label("Can the model tell when it is its turn to speak?", "模型能判断什么时候轮到自己说话吗？")},
    {name: label("I show it a video", "我给它看视频"), run: "vislive", metrics: ["stream", "ovo", "pauc", "probe", "world", "daily", "ovb", "lvo"],
      question: label("Can the model answer questions as the video unfolds?", "模型能边看视频边回答问题吗？")}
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
    const controls = {run:"run", metric:"metric", a:"model-a", b:"model-b", pair:"compare-run"};
    for (const [param, id] of Object.entries(controls)) {
      url.searchParams.set(param, byId(id).value);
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
    languageLink.href = target.href;
  }
  // A bare URL opens the leaderboard. Historical shares can specify only an
  // experiment or pair in the query string, without an anchor.
  const routes = {
    leaderboard: "leaderboard", top: "leaderboard", explore: "explore", compare: "explore",
    library: "library", methodology: "methodology", "atlas-method": "methodology",
    "fdb-method": "methodology", updates: "methodology"
  };
  const innerAnchors = ["compare", "updates", "atlas-method", "fdb-method"];
  const homeTitle = document.title;
  function showPage(scroll) {
    const hash = location.hash.slice(1);
    const params = new URLSearchParams(location.search);
    let target = Object.hasOwn(routes, hash) ? hash : "leaderboard";
    if (!hash && !params.has("board")) {
      if (params.has("run") || params.has("metric")) target = "explore";
      else if (params.has("pair") || params.has("a") || params.has("b")) target = "compare";
    }
    const page = routes[target];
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
    syncLanguageLink();
    if (scroll) {
      if (innerAnchors.includes(target)) byId(target).scrollIntoView({behavior:"instant"});
      else window.scrollTo({top:0, behavior:"instant"});
    }
  }
  byId("board-date").dateTime = data.asOf;
  byId("board-date").textContent = data.asOf;
  showPage(false);
  window.addEventListener("hashchange", () => showPage(true));
  window.addEventListener("atlas:boardchange", event => syncLanguageLink(new URL(event.detail)));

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
    return element("span", value === null ? "missing" : "numeric", measure(value, metric));
  }

  function resetMetrics(preferred) {
    const run = runById.get(byId("run").value);
    const select = byId("metric");
    select.replaceChildren(...run.metrics.map(id => new Option(metrics[id].label, id)));
    restore(select, preferred, run.metrics.includes("stop") ? "stop" : run.metrics[0]);
  }

  function changeReport(run, metric) {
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
    return pairSelection().filter(id => valuesFor(run, id));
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

  function renderReportTable(run, key, rows) {
    const container = byId("report-table");
    const metricKeys = [key, ...run.metrics.filter(id => id !== key)];
    const index = run.metrics.indexOf(key);
    const ascending = (metrics[key].direction === "down") !== reverseSort;
    const sorted = rows.slice().sort((a, b) => {
      const first = cellValue(a, index), second = cellValue(b, index);
      if (first === second) return 0;
      if (first === null) return 1;
      if (second === null) return -1;
      return ascending ? first - second : second - first;
    });
    const headings = metricKeys.map(id => {
      const metric = metrics[id];
      const arrow = metric.direction === "up" ? "\u00a0↑" : "\u00a0↓";
      const heading = element("button", "metric-sort", (shortLabels[id] || metric.label) + arrow);
      heading.type = "button";
      heading.dataset.metric = id;
      heading.title = metric.definition;
      heading.setAttribute("aria-label", label("Sort by ", "按此指标排序：") + metric.label);
      if (id === key) heading.append(element("small", "sort-order", ascending
        ? label("Low to high", "从低到高") : label("High to low", "从高到低")));
      heading.addEventListener("click", () => {
        changeMetric(id, key === id && !reverseSort);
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
        const ids = reportSelection(run).filter(id => id !== row.model);
        if (box.checked && ids.length < 2) ids.push(row.model);
        setPair(ids);
        byId("compare-run").value = run.id;
        updateSelection(run);
        renderCompare();
        saveView();
      });
      pick.append(box, element("span", "", name));
      identity.append(pick);
      if (row.cohort) identity.append(element("small", "row-cohort", row.cohort));
      if (row.setup) {
        const setup = element("details", "row-setup");
        setup.append(element("summary", "", label("Test setup", "测试设置")), element("p", "", row.setup));
        identity.append(setup);
      }
      return [identity, ...metricKeys.map(id => numberCell(cellValue(row, run.metrics.indexOf(id)), metrics[id]))];
    });
    const result = table([label("Model version", "模型版本"), ...headings], entries);
    const grid = result.querySelector("table");
    grid.setAttribute("aria-label", run.name);
    grid.tHead.rows[0].cells[1].setAttribute("aria-sort", ascending ? "ascending" : "descending");
    container.replaceChildren(result);
    if (!entries.length) container.append(element("p", "empty", label("No models match these filters.", "没有符合筛选条件的模型。")));
    updateSelection(run);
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
    const source = sourceLink(run.citation);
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
    renderReportTable(run, key, selected);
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
    const tag = byId("pair-state");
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
    const shared = run.metrics.filter((_, idx) => cellValue(ra, idx) !== null && cellValue(rb, idx) !== null).length;
    const conditionsDiffer = ra && rb && (ra.cohort || "") !== (rb.cohort || "");
    tag.className = "state-tag" + (!shared || conditionsDiffer ? " warn" : "");
    if (shared) {
      const common = label(shared + (shared === 1 ? " shared metric" : " shared metrics"), "同表有值 " + shared + " 项");
      tag.textContent = conditionsDiffer ? label("Different conditions · ", "条件有别 · ") + common : common;
    } else {
      tag.textContent = ra && rb ? label("No shared metric values", "没有共同有值的指标")
        : ra || rb ? label("Results for one model only", "仅一侧有报告值") : label("Neither model is listed", "两侧均未收录");
    }
    // Put shared values first, with the selected metric leading its group.
    const lead = run.id === byId("run").value ? byId("metric").value : "";
    const metricOrder = run.metrics.map((id, index) => ({id, index, shared: cellValue(ra, index) !== null && cellValue(rb, index) !== null}));
    metricOrder.sort((x, y) => Number(y.shared) - Number(x.shared) || Number(y.id === lead) - Number(x.id === lead));
    byId("pair-table").replaceChildren(table([label("Metric", "指标"), "A · " + models[a].name, "B · " + models[b].name],
      metricOrder.map(({id, index: i}) => {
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
    if (other.value && other.value === changed.value) other.value = previous;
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
  if (byId("model-a").value === byId("model-b").value) byId("model-b").value = "";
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
    byId("compare-run").value = byId("run").value;
    renderCompare();
    saveView();
  });
  byId("access").addEventListener("change", renderChart);
  byId("chart-search").addEventListener("input", renderChart);
  for (const id of ["model-a","model-b"]) {
    const select = byId(id);
    select.addEventListener("change", () => {
      changePair(select, select.dataset.previous);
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
  renderChart(); renderCompare(); renderLibrary();
  if (innerAnchors.includes(location.hash.slice(1))) {
    requestAnimationFrame(() => showPage(true));
  }
})();
