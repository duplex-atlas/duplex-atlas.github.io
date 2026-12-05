"use strict";

(() => {
  const root = document.getElementById("ranking-board");
  const data = globalThis.DUPLEX_ATLAS;
  const ranking = globalThis.buildAtlasRanking(data);
  const estimates = globalThis.buildAtlasEstimates(data);
  const zh = document.documentElement.lang === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const rawFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 8});
  const estimateFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 2});
  const singleAnchorFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 0});
  const multiAnchorFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 1});
  const models = new Map(ranking.models.map(model => [model.id, model]));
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
    tools: t("Task execution", "任务执行")
  };
  const indexName = t("Atlas composite", "Atlas 综合分");
  const families = {
    f10:"FDB v1.0", f15:"FDB v1.5", f3:"FDB v3", act:"DuplexAct-Bench", interaction:"InteractionBench",
    multi:"MultiPartyTurnBench", mtalk:"MultiTalkBench", joi:"Joi-Bench-Task",
    ttfa:t("Vendor launch", "厂商发布"), tau:"Tau Voice v2"
  };
  const referenceLabels = {
    interrupt:t("Answer a new request", "应答新请求"),
    continuation:t("Continue after acknowledgment", "附和后继续"),
    turn:t("Start in the turn window", "在话轮窗口内开口"),
    latency:t("Time to stop speaking", "打断后停声耗时"),
    dialogue:t("Answer grounded probes", "依据上下文回答追问"),
    tools:t("Strict tool-task Pass@1", "工具整题严格通过率")
  };
  function referenceTitle(key, compact = false) {
    const {family, metricId} = ranking.referenceMeasures[key];
    const label = compact ? referenceLabels[key] : data.metrics[metricId]?.label || referenceLabels[key];
    return (families[family] || family) + " · " + label;
  }
  function referenceReadings(model, key) {
    const {family, metricId} = ranking.referenceMeasures[key];
    return model.evidence[key].filter(item => item.metricId === metricId && runs.get(item.runId).family === family);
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
  const accessNames = {all:t("All", "全部"), open:t("Open weights", "开放权重"), hosted:t("Hosted API", "托管 API")};
  const defaults = {board:"atlas", access:"all", sort:"overall", scope:"combined", ability:"all", axis:"overall", measure:"reference", axisRun:"all", q:""};
  const state = {...defaults};
  const missingText = t("No value indexed", "本站尚未收录数值");
  const scoringHelp = t("How is this score calculated?", "这个分数怎么算？");
  const number = (value, metric) => rawFormat.format(value) + (metric.unit === "%" ? "%" : " " + metric.unit);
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
    <div class="board-tabs" role="group" aria-label="${t("Results view", "结果视图")}">
      <button type="button" id="board-view-atlas" data-view="atlas">${t("Atlas leaderboard", "Atlas 综合榜")}</button>
      <button type="button" id="board-view-fdb" data-view="fdb">${t("FDB leaderboard", "FDB 综合榜")}</button>
      <button type="button" id="board-view-capabilities" data-view="capabilities">${t("Six-capability matrix", "六项能力矩阵")}</button>
    </div>
    <div class="board-controls">
      <div class="board-access" role="group" aria-label="${t("Model access", "模型开放方式")}"></div>
      <label class="board-search-label"><span class="sr-only">${t("Search models or providers", "搜索模型或团队")}</span><input type="search" id="board-search" placeholder="${t("Find a model or provider", "搜索模型或团队")}"></label>
    </div>
    <div class="board-options">
      <label class="board-atlas-option">${t("Compare by", "比较指标")}<select id="board-atlas-sort"></select></label>
      <label id="board-axis-measure" hidden>${t("Measure", "具体指标")}<select id="board-native-measure"></select></label>
      <label id="board-axis-report" hidden>${t("Source experiment", "来源实验")}<select id="board-axis-run"></select></label>
      <a id="board-atlas-help" class="board-atlas-option" href="#atlas-method">${t("How are abilities estimated?", "能力分怎么算？")}</a>
      <label class="board-fdb-option">${t("Scope", "排名范围")}<select id="board-scope"><option value="combined">${t("Across reports · provisional", "跨报告暂列")}</option><option value="report">${t("Within each report", "报告内排名")}</option></select></label>
      <label class="board-fdb-option">${t("Rank by", "排名指标")}<select id="board-sort"></select></label>
      <a id="board-score-help" class="board-fdb-option" href="#fdb-method">${scoringHelp}</a>
      <label class="board-matrix-option">${t("Capabilities", "查看能力")}<select id="board-ability"></select></label>
      <span id="board-count" role="status"></span>
    </div>
    <div id="board-calculated-links" role="navigation" aria-label="${t("Calculated results by measure", "按指标查看推算结果")}" hidden></div>
    <div id="board-results"></div>
    <dialog id="board-evidence" aria-labelledby="board-evidence-title">
      <div class="board-dialog-head"><h2 id="board-evidence-title"></h2><button type="button" class="board-close">${t("Close", "关闭")}</button></div>
      <div class="board-dialog-body"></div>
    </dialog>`;

  const find = id => root.querySelector("#" + id);
  const output = find("board-results");
  const dialog = find("board-evidence");
  const accessGroup = root.querySelector(".board-access");
  for (const [key, name] of Object.entries(accessNames)) {
    const button = action(name, "");
    button.id = "board-access-" + key;
    button.dataset.access = key;
    accessGroup.append(button);
  }
  for (const [value, text] of Object.entries(scoreNames)) find("board-sort").add(new Option(text, value));
  find("board-ability").add(new Option(t("All six capabilities", "全部六项能力"), "all"));
  for (const key of ranking.capabilities) find("board-ability").add(new Option(dimensions[key], key));
  find("board-atlas-sort").add(new Option(indexName, "overall"));
  for (const key of ranking.capabilities) find("board-atlas-sort").add(new Option(dimensions[key], key));

  const measureId = measure => measure.family + "/" + measure.metricId;
  const estimatedMeasures = new Map(estimates.rows.map(row => [row.metricId, row]));
  function modelEstimates(model, ability) {
    return (estimates.byModel.get(model.id) || []).filter(row => row.ability === ability)
      .sort((a, b) => Number(!!b.transfer) - Number(!!a.transfer));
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
      board:["atlas", "fdb", "capabilities"], access:Object.keys(accessNames), sort:Object.keys(scoreNames),
      scope:["combined", "report"], ability:["all", ...ranking.capabilities], axis:["overall", ...ranking.capabilities]
    };
    for (const [key, options] of Object.entries(allowed)) {
      const value = params.get(key);
      state[key] = options.includes(value) ? value : defaults[key];
    }
    if (!params.has("board") && (params.has("sort") || params.has("scope"))) state.board = "fdb";
    const measure = params.get("measure");
    state.measure = ranking.measuresFor(state.axis).some(item => measureId(item) === measure)
      || estimatedMeasures.get(measure)?.ability === state.axis ? measure : "reference";
    const selectedRun = params.get("axisRun");
    state.axisRun = ranking.referenceRuns(state.axis, selectedMeasure()).some(run => run.id === selectedRun) ? selectedRun : "all";
    state.q = params.get("q") || "";
  }

  function setState(key, value) {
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

  function sourceLink(run) {
    const source = data.sources[run.citation];
    return link(source.name + " ↗", source.url, true);
  }
  function inspect(model, kind, key, text, panel) {
    const button = action(text, "board-inspect");
    button.dataset.inspect = kind;
    button.dataset.model = model.id;
    button.dataset.key = key;
    if (panel) button.dataset.report = panel.report;
    return button;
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
    const name = inspect(model, "model", "", model.name);
    const badge = inspect(model, "license", "", accessNames[model.access]);
    badge.classList.add("board-badge", "board-" + model.access);
    badge.setAttribute("aria-label", model.name + " · " + accessNames[model.access] + " · " + t("License", "许可证"));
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
  function makeTable(title, columns, kind = "score", sortKey = state.sort) {
    const scroller = el("div", "board-scroll");
    scroller.setAttribute("role", "region");
    scroller.setAttribute("aria-label", title);
    scroller.tabIndex = 0;
    const table = el("table", "board-" + kind + "-table");
    table.setAttribute("aria-label", title);
    const head = table.createTHead().insertRow();
    for (const [key, title] of columns) {
      const cell = el("th", "", title);
      cell.scope = "col";
      cell.dataset.col = key;
      if (kind === "atlas" && referenceLabels[key]) {
        cell.append(el("small", "board-reference-label", referenceTitle(key, true)));
        cell.title = referenceTitle(key);
      }
      if (key === sortKey) cell.setAttribute("aria-sort", "descending");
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

  function byName(a,b) { return a.name.localeCompare(b.name, document.documentElement.lang); }

  function atlasTable(title, note, list, ranks) {
    const group = section(title, note);
    const columns = [["rank", t("Rank", "名次")], ["model", t("Model version", "模型版本")],
      ["overall", indexName], ...Object.entries(dimensions)];
    const {scroller, body} = makeTable(title, columns, "atlas", state.axis);
    for (const model of list) {
      const atlas = model.atlas;
      const tr = body.insertRow();
      tr.dataset.model = model.id;
      tr.dataset.coverage = atlas.coverage;
      tr.dataset.families = atlas.families.length;
      const rank = ranks.get(model.id);
      const rankCell = tr.insertCell(); rankCell.dataset.col = "rank";
      if (rank) {
        tr.dataset.rank = rank;
        rankCell.textContent = String(rank);
      } else rankCell.append(emptyCell());
      const identity = modelHeader(model);
      const coverage = t(atlas.coverage + "/" + ranking.scoreAxes.length + " scored", atlas.coverage + "/" + ranking.scoreAxes.length + " 项有分");
      const measured = t(" · data in " + model.coverage + "/6 topics", " · 实测覆盖 " + model.coverage + "/6 个主题");
      const protocols = t(atlas.families.length + (atlas.families.length === 1 ? " protocol" : " protocols"), atlas.families.length + " 个协议");
      identity.append(el("small", "board-atlas-coverage", coverage + measured + " · " + protocols));
      if (atlas.configurationConflict) identity.append(el("small", "board-atlas-coverage",
        t("The scores use different inference backends.", "各项实测使用不同的推理后端。")));
      tr.append(identity);
      const total = tr.insertCell(); total.dataset.col = "overall";
      total.append(el("span", "board-phone-label", indexName));
      if (atlas.eligible) {
        const button = inspect(model, "atlas-score", "overall", atlas.overall.toFixed(1));
        button.setAttribute("aria-label", model.name + " · " + indexName + " " + atlas.overall.toFixed(1));
        total.append(button);
        tr.dataset.atlasRank = atlas.rank;
      } else total.append(el("span", "board-missing", t("Unranked", "未入总榜")));
      for (const key of ranking.capabilities) {
        const ability = atlas.abilities[key];
        const cell = tr.insertCell();
        cell.dataset.capability = key;
        cell.dataset.status = ability.status;
        cell.append(el("span", "board-phone-label", dimensions[key]),
          el("small", "board-phone-reference", referenceTitle(key, true)));
        if (ability.status === "unmeasured") {
          cell.append(el("span", "board-missing", statusText.unmeasured));
        } else {
          const readings = ability.status === "raw-only" ? referenceReadings(model, key) : [];
          const value = readings.length ? readings.map(item => number(item.value, data.metrics[item.metricId])).join(" / ")
            : ability.status === "derived" ? ability.score.toFixed(1) : statusText["raw-only"];
          const button = inspect(model, "atlas-ability", key, value);
          button.setAttribute("aria-label", [model.name, dimensions[key], referenceTitle(key), statusText[ability.status], value].join(" · "));
          cell.append(button);
        }
        appendEstimateButtons(cell, model, key);
      }
    }
    group.append(scroller);
    return group;
  }
  function renderAtlas(list) {
    if (selectedEstimate()) return renderEstimateTable(list, selectedEstimate());
    if (state.axis !== "overall") return renderReferenceTables(list);
    const ranks = new Map(ranking.atlasRanked().map(row => [row.id, row.rank]));
    const eligible = list.filter(model => ranks.has(model.id)).sort((a, b) => ranks.get(a.id) - ranks.get(b.id) || byName(a,b));
    const conflicts = list.filter(model => model.atlas.configurationConflict).sort(byName);
    const other = list.filter(model => !ranks.has(model.id) && !model.atlas.configurationConflict)
      .sort((a,b) => b.atlas.coverage - a.atlas.coverage || byName(a,b));
    const groups = [];
    if (eligible.length) groups.push(atlasTable(t("Provisional Atlas ranking", "Atlas 综合暂列"),
      t("The composite averages available behavioral percentages. Coverage, test items and system settings can differ. Choose a single measure to compare models within its source experiment. Stop latency is shown in seconds.",
        "综合分取已有行为百分比的平均值，模型间的覆盖、试题和配置可能不同。选择单项指标可在来源实验内比较。停声延迟按实测秒数展示。"), eligible, ranks));
    if (conflicts.length) groups.push(atlasTable(t("Different tested configurations", "受测配置不同"),
      t("The reports identify different inference backends for these capability scores. Each result is available individually. A composite would combine different systems.",
        "原报告表明各项能力使用了不同的推理后端。各项成绩可单独查看，综合分留空。"), conflicts, ranks));
    if (other.length) groups.push(atlasTable(t("Below the coverage threshold", "综合分覆盖不足"),
      t("A rank requires at least three reference percentages from at least two benchmark protocols.", "至少有三项参考行为百分比，且来自至少两个评测协议，才进入综合排名。"), other, ranks));
    return groups;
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
    if (!body.rows.length) return [el("p", "board-empty", t("No calculated results match these filters.", "当前筛选条件下没有此项推算结果。"))];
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
        const title = run.name + " · " + (matched ? t("Matched conditions", "可比条件组") : t("Reported measurements", "原表实测"));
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
        sectionNode.querySelector(".board-section-head").append(sourceLink(run));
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
    if (!sections.length) sections.push(el("p", "board-empty", t("No matching measurement in this experiment.", "所选实验中没有符合筛选条件的实测值。")));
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
      const {family} = runs.get(reading.runId);
      const id = family + "/" + reading.metricId;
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
    const dimensionsShown = state.ability === "all" ? ranking.capabilities : [state.ability];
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
      head.append(el("small", "board-coverage", t(model.coverage + "/6 capabilities", "覆盖 " + model.coverage + "/6 项")));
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

  function update() {
    for (const b of root.querySelectorAll("[data-view]")) b.setAttribute("aria-pressed", b.dataset.view === state.board);
    for (const b of accessGroup.children) b.setAttribute("aria-pressed", b.dataset.access === state.access);
    const matrix = state.board === "capabilities";
    const atlas = state.board === "atlas";
    root.querySelectorAll(".board-fdb-option").forEach(node => node.hidden = state.board !== "fdb");
    root.querySelectorAll(".board-atlas-option").forEach(node => node.hidden = !atlas);
    root.querySelector(".board-matrix-option").hidden = !matrix;
    find("board-scope").value = state.scope;
    find("board-sort").value = state.sort;
    find("board-ability").value = state.ability;
    find("board-atlas-sort").value = state.axis;
    const withinExperiment = atlas && state.axis !== "overall";
    find("board-axis-report").hidden = !withinExperiment || !!selectedEstimate();
    find("board-axis-measure").hidden = !withinExperiment;
    if (withinExperiment) {
      const nativeSelect = find("board-native-measure");
      const measures = ranking.measuresFor(state.axis);
      nativeSelect.replaceChildren(...measures.map((item,index) => new Option(
        (families[item.family] || item.family) + " · " + data.metrics[item.metricId].label, index ? measureId(item) : "reference")));
      for (const row of estimatedMeasures.values()) {
        if (row.ability === state.axis) nativeSelect.add(new Option(t(...row.label) + " · " + estimateLabel(row, false), row.metricId));
      }
      nativeSelect.value = state.measure === measureId(measures[0]) ? "reference" : state.measure;
      const reportSelect = find("board-axis-run");
      reportSelect.replaceChildren(new Option(t("All experiments", "全部来源实验"), "all"),
        ...ranking.referenceRuns(state.axis, selectedMeasure()).map(run => new Option(run.name, run.id)));
      reportSelect.value = state.axisRun;
    }
    find("board-search").value = state.q;
    const words = state.q.trim().normalize("NFKC").toLowerCase().split(/\s+/);
    const list = ranking.models.filter(model => {
      const name = (model.name + " " + model.profile.provider).normalize("NFKC").toLowerCase();
      return (state.access === "all" || model.access === state.access) && words.every(word => name.includes(word));
    });
    const shortcuts = find("board-calculated-links");
    shortcuts.replaceChildren();
    if (atlas && !withinExperiment) {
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
    shortcuts.hidden = !shortcuts.childElementCount;
    if (!shortcuts.hidden) shortcuts.prepend(el("strong", "", t("Calculated results", "推算结果")));
    const eligible = new Set((atlas ? ranking.atlasRanked() : ranking.ranked()).map(entry => entry.id));
    const count = list.filter(model => eligible.has(model.id)).length;
    find("board-count").textContent = matrix
      ? t(list.length + " model versions", list.length + " 个模型版本")
      : t(count + " ranked overall · " + list.length + " model versions", count + " 个有综合排名 · " + list.length + " 个模型版本");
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
    if (!list.length) {
      output.replaceChildren(el("p", "board-empty", t("No models match these filters.", "没有符合筛选条件的模型。")));
    } else if (atlas) output.replaceChildren(...renderAtlas(list));
    else output.replaceChildren(...(matrix ? renderMatrix(list) : renderScores(list)));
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
      group.append(el("h3", "", run.name), sourceLink(run));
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
    return [...Object.values(model.evidence).flat(), ...model.auxiliary];
  }
  function addTransferEvidence(group, model, row) {
    const {source, target, anchors, validation, sourceValue} = row.transfer;
    const referenceName = observation => (families[runs.get(observation.runId).family] || runs.get(observation.runId).short) +
      " · " + data.metrics[observation.metricId].label;
    group.append(el("p", "", t("Estimated endpoint · ", "目标数据集估分 · ") + referenceName(target)));
    const sourceReading = el("p");
    sourceReading.append(t("Observed for ", "源实测 · ") + model.name + " · ",
      link(referenceName(source) + " " + estimateFormat.format(sourceValue) + "%", metricLink(source.runId, source.metricId, model.id)));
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
        : t("Holding out whole model families", "逐次留出同一系列的全部模型");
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

  function addAtlasAbility(container, model, key) {
    const ability = model.atlas.abilities[key];
    for (const row of modelEstimates(model, key)) addEstimate(container, model, row);
    const reference = ranking.referenceMeasures[key];
    const heading = t("Reference measure · ", "参考指标 · ") + referenceTitle(key);
    container.append(el("h3", "", heading));
    if (ability.status === "unmeasured") {
      container.append(el("p", "board-missing", statusText.unmeasured));
      return;
    }
    if (ability.status === "raw-only") {
      const repeats = referenceReadings(model, key);
      if (repeats.length > 1) {
        const summary = el("ul", "board-index-inputs");
        for (const item of repeats) {
          const entry = el("li");
          entry.append(link(runs.get(item.runId).name, metricLink(item.runId, item.metricId, model.id)),
            " · " + number(item.value, data.metrics[item.metricId]));
          summary.append(entry);
        }
        container.append(el("p", "", t("Multiple reports give this reference measure. Each value keeps its tested configuration.",
          "多份报告给出了这个参考指标。每个数值均对应各自的受测配置。")), summary);
      }
      if (key === "latency") {
        container.append(el("p", "board-intro", t("Stop times use their original units. A common calibration across the reported hardware, serving paths and clocks has not been established for this endpoint.",
          "停声耗时保留原始单位。当前资料尚未为不同硬件、服务路径和时钟下的停声端点建立统一校准。")),
          link(t("Hardware and timing calibration", "硬件与计时校准"), "#hardware-calibration"));
      } else {
        container.append(el("p", "board-intro", t("The collected results are shown with their original protocols and settings.", "以下实测按各自的协议和条件展示。")));
      }
      addBehaviorEvidence(container, model, behaviorGroups(model.evidence[key], key));
      return;
    }
    container.append(el("p", "board-computed", ability.score.toFixed(1) + " / 100"),
      el("p", "board-intro", data.metrics[reference.metricId].definition));
    const used = new Set();
    for (const family of ability.families) {
      const group = el("section", "board-source board-index-source");
      group.append(el("h3", "", (families[family.family] || family.family) + " · " + family.score.toFixed(1)));
      for (const entry of family.runs) {
        const run = runs.get(entry.runId);
        const original = run.rows.find(row => row.model === model.id);
        const detail = el("div", "board-index-run");
        detail.dataset.run = entry.runId;
        detail.append(el("h4", "", run.name + " · " + entry.score.toFixed(1)), sourceLink(run));
        const inputs = el("ul", "board-index-inputs");
        for (const input of entry.metrics) {
          const {metricId, raw} = input;
          used.add(entry.runId + "/" + metricId);
          const metric = data.metrics[metricId];
          const line = el("li"); line.dataset.metric = metricId;
          line.append(link(metric.label, metricLink(entry.runId, metricId, model.id)), " · " + number(raw, metric));
          inputs.append(line);
        }
        detail.append(inputs);
        for (const note of [run.sample, original?.cohort, original?.setup, run.caveat]) {
          if (note) detail.append(el("p", "", note));
        }
        appendConditions(detail, run, model);
        group.append(detail);
      }
      container.append(group);
    }
    const other = model.evidence[key].filter(item => !used.has(item.runId + "/" + item.metricId));
    if (other.length) {
      container.append(el("h3", "board-related-title", t("Related published measures", "其他公开实测指标")));
      addBehaviorEvidence(container, model, behaviorGroups(other, key));
    }
  }

  function addAtlasComposite(container, model) {
    const atlas = model.atlas;
    const covered = ranking.capabilities.filter(key => atlas.abilities[key].status === "derived");
    container.append(el("p", "board-computed", atlas.overall.toFixed(1) + " / 100"),
      el("p", "", t("Provisional mean of " + atlas.coverage + " reference scores from " + atlas.families.length + " protocols.",
        "综合分是 " + atlas.coverage + " 项已收录参考指标得分的平均值，来自 " + atlas.families.length + " 个评测协议。")));
    const formula = "(" + covered.map(key => rawFormat.format(atlas.abilities[key].score)).join(" + ") + ") ÷ " + covered.length;
    container.append(el("p", "board-calculation", formula + " → " + atlas.overall.toFixed(1)));
    if (atlas.coverage < ranking.scoreAxes.length) {
      const range = atlas.range.map(value => value.toFixed(1)).join("–");
      container.append(el("p", "", t(
        "The five-behavior mean could range from " + range + " if every missing percentage were 0 or 100. Stop latency is reported in seconds.",
        "五项行为全覆盖时的均分范围为 " + range + "。两个端点分别将全部缺项设为 0 或 100。停声延迟另列秒数。")));
    }
    for (const key of ranking.capabilities) {
      const ability = atlas.abilities[key];
      const value = ability.status === "derived" ? ability.score.toFixed(1) : statusText[ability.status];
      if (ability.status === "unmeasured" && !modelEstimates(model, key).length) {
        container.append(el("p", "board-atlas-absent", dimensions[key] + " · " + value));
        continue;
      }
      const details = el("details", "board-atlas-detail");
      details.append(el("summary", "", dimensions[key] + " · " + referenceLabels[key] + " · " + value));
      addAtlasAbility(details, model, key);
      container.append(details);
    }
  }

  function showEvidence(button) {
    const {inspect:kind, key, report} = button.dataset;
    const model = models.get(button.dataset.model);
    const body = dialog.querySelector(".board-dialog-body");
    const title = find("board-evidence-title");
    const subtitle = {model:t("Published evidence", "已公开结果"), license:t("Access and license", "开放方式与许可"),
      score:scoreNames[key], capability:dimensions[key], "atlas-score":indexName, "atlas-ability":dimensions[key],
      estimate:t("Calculated result", "推算结果")};
    title.textContent = model.name + " · " + subtitle[kind];
    body.replaceChildren();
    if (kind === "license") {
      body.append(el("h3", "", accessNames[model.access]));
      license(body, model);
    } else if (kind === "model") {
      body.append(el("p", "board-intro", model.profile.feature));
      for (const row of estimates.byModel.get(model.id) || []) addEstimate(body, model, row);
      const values = allReadings(model);
      if (values.length) addEvidence(body, model, values);
      else body.append(el("p", "board-empty", t("This profile has no published numeric result in the current snapshot.", "当前快照已收录模型资料，尚无公开数值。")));
      const details = el("details", "board-license");
      details.append(el("summary", "", t("Access, license and model sources", "开放方式、许可与模型来源")));
      license(details, model); body.append(details);
    } else if (kind === "estimate") {
      const row = estimates.byModel.get(model.id).find(row => row.metricId === key);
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
      const values = allReadings(model).filter(e => (e.runId === panel.overlapRunId || e.runId === panel.toolRunId) && allowed.has(e.metricId));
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
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector(".board-close").focus({preventScroll:true});
  }

  root.querySelector(".board-tabs").addEventListener("click", event => {
    const button = event.target.closest("button[data-view]");
    if (button) setState("board", button.dataset.view);
  });
  accessGroup.addEventListener("click", event => {
    const button = event.target.closest("button[data-access]");
    if (button) setState("access", button.dataset.access);
  });
  for (const [key, id] of [["scope","board-scope"],["sort","board-sort"],["ability","board-ability"],["axis","board-atlas-sort"],["measure","board-native-measure"],["axisRun","board-axis-run"]]) {
    find(id).addEventListener("change", event => setState(key, event.target.value));
  }
  find("board-search").addEventListener("input", event => setState("q", event.target.value));
  output.addEventListener("click", event => {
    const button = event.target.closest("button[data-inspect]");
    if (button) showEvidence(button);
  });
  dialog.querySelector(".board-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target.closest("a") && !event.target.closest("a[target]")) dialog.close();
  });
  window.addEventListener("popstate", () => {
    if (dialog.open) dialog.close();
    readState();
    update();
  });
  readState();
  update();
})();
