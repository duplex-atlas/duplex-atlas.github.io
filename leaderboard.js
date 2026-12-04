"use strict";

(() => {
  const root = document.getElementById("ranking-board");
  const data = globalThis.DUPLEX_ATLAS;
  const ranking = globalThis.buildAtlasRanking(data);
  const zh = document.documentElement.lang === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const rawFormat = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 8});
  const models = new Map(ranking.models.map(model => [model.id, model]));
  const runs = new Map(data.runs.map(run => [run.id, run]));
  const reports = {
    orig: t("Original FDB papers", "FDB 原论文"),
    qwen: t("Qwen Audio report", "Qwen Audio 报告"),
    venus: t("Realtime-Venus report", "Realtime-Venus 报告")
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
  const defaults = {board:"atlas", access:"all", sort:"overall", scope:"combined", ability:"all", axis:"overall", q:""};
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
      <label class="board-atlas-option">${t("Rank by", "排名指标")}<select id="board-atlas-sort"></select></label>
      <a id="board-atlas-help" class="board-atlas-option" href="#atlas-method">${t("How are abilities estimated?", "能力分怎么算？")}</a>
      <label class="board-fdb-option">${t("Scope", "排名范围")}<select id="board-scope"><option value="combined">${t("Across reports · provisional", "跨报告暂列")}</option><option value="report">${t("Within each report", "报告内排名")}</option></select></label>
      <label class="board-fdb-option">${t("Rank by", "排名指标")}<select id="board-sort"></select></label>
      <a id="board-score-help" class="board-fdb-option" href="#fdb-method">${scoringHelp}</a>
      <label class="board-matrix-option">${t("Capabilities", "查看能力")}<select id="board-ability"></select></label>
      <span id="board-count" role="status"></span>
    </div>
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
  for (const key of ranking.capabilities) find("board-atlas-sort").add(new Option(dimensions[key] + " · " + referenceLabels[key], key));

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
    state.q = params.get("q") || "";
  }

  function setState(key, value) {
    state[key] = value;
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
  function abilityRanks(key) {
    const scores = ranking.models.filter(model => Number.isFinite(model.atlas.abilities[key].score))
      .sort((a, b) => b.atlas.abilities[key].score - a.atlas.abilities[key].score || a.id.localeCompare(b.id));
    const ranks = new Map();
    let previous, rank;
    scores.forEach((model, i) => {
      const displayed = model.atlas.abilities[key].score.toFixed(1);
      if (displayed !== previous) rank = i + 1;
      ranks.set(model.id, rank);
      previous = displayed;
    });
    return ranks;
  }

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
      const coverage = t(atlas.coverage + "/6 scored", atlas.coverage + "/6 项有分");
      const measured = model.coverage === atlas.coverage ? "" : t(" · " + model.coverage + "/6 with data", " · 有记录 " + model.coverage + "/6 项");
      const protocols = t(atlas.families.length + (atlas.families.length === 1 ? " protocol" : " protocols"), atlas.families.length + " 个协议");
      identity.append(el("small", "board-atlas-coverage", coverage + measured + " · " + protocols));
      tr.append(identity);
      const total = tr.insertCell(); total.dataset.col = "overall";
      total.append(el("span", "board-phone-label", indexName));
      if (atlas.eligible) {
        const button = inspect(model, "atlas-score", "overall", atlas.overall.toFixed(1));
        button.setAttribute("aria-label", model.name + " · " + indexName + " " + atlas.overall.toFixed(1));
        total.append(button);
        tr.dataset.atlasRank = atlas.rank;
        if (state.axis !== "overall") total.append(el("small", "board-atlas-position", t("Overall #", "综合第 ") + atlas.rank));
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
          const value = ability.status === "derived" ? ability.score.toFixed(1) : statusText["raw-only"];
          const button = inspect(model, "atlas-ability", key, value);
          button.setAttribute("aria-label", [model.name, dimensions[key], referenceTitle(key), statusText[ability.status], value].join(" · "));
          cell.append(button);
        }
      }
    }
    group.append(scroller);
    return group;
  }
  function renderAtlas(list) {
    const overall = state.axis === "overall";
    const ranks = overall ? new Map(ranking.atlasRanked().map(row => [row.id, row.rank])) : abilityRanks(state.axis);
    const eligible = list.filter(model => ranks.has(model.id)).sort((a, b) => ranks.get(a.id) - ranks.get(b.id) || byName(a,b));
    const other = list.filter(model => !ranks.has(model.id)).sort((a,b) => b.atlas.coverage - a.atlas.coverage || byName(a,b));
    const groups = [];
    const axis = dimensions[state.axis];
    if (eligible.length) groups.push(atlasTable(overall ? t("Provisional Atlas ranking", "Atlas 综合暂列") : axis,
      overall ? t("Each column scores one reference behavior. The composite averages the available columns. Coverage and evaluation settings vary across models.", "每列对一项指定行为计分。综合分取有分列的平均值，各模型的覆盖范围和评测条件可能不同。")
        : referenceTitle(state.axis), eligible, ranks));
    if (other.length) groups.push(atlasTable(overall ? t("Below the coverage threshold", "综合分覆盖不足") : t("Without a reference score in this column", "该列暂无参考指标得分"),
      overall ? t("A rank requires at least three reference scores from at least two benchmark protocols.", "至少有三项参考指标得分，且来自至少两个评测协议，才进入综合排名。")
        : t("Select “See measures” to inspect the available evidence.", "点击「查看实测」可查阅已收录的行为指标。"), other, ranks));
    return groups;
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
        if (!first) { cell.append(el("span", "board-missing", statusText.unmeasured)); continue; }
        cell.append(measureButton(model, key, first));
        if (more.length) {
          const detail = el("details", "board-matrix-measures");
          detail.append(el("summary", "", t(more.length + (more.length === 1 ? " other measure" : " other measures"), "另有 " + more.length + " 项指标")));
          for (const group of more) detail.append(measureButton(model, key, group));
          cell.append(detail);
        }
      }
    }
    sectionNode.append(scroller);
    return [sectionNode];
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
    find("board-search").value = state.q;
    const words = state.q.trim().normalize("NFKC").toLowerCase().split(/\s+/);
    const list = ranking.models.filter(model => {
      const name = (model.name + " " + model.profile.provider).normalize("NFKC").toLowerCase();
      return (state.access === "all" || model.access === state.access) && words.every(word => name.includes(word));
    });
    const eligible = new Set((atlas ? ranking.atlasRanked() : ranking.ranked()).map(entry => entry.id));
    const count = list.filter(model => eligible.has(model.id)).length;
    find("board-count").textContent = matrix
      ? t(list.length + " model versions", list.length + " 个模型版本")
      : t(count + " ranked overall · " + list.length + " model versions", count + " 个有综合排名 · " + list.length + " 个模型版本");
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
    const reference = ranking.referenceMeasures[key];
    const heading = t("Reference measure · ", "参考指标 · ") + referenceTitle(key);
    container.append(el("h3", "", heading));
    if (ability.status === "raw-only") {
      container.append(el("p", "board-intro", t("This version has no score for the reference measure. Published measurements in this topic are listed below.", "该版本的参考指标暂无得分，以下为本站收录的相关行为实测。")));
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
          const {metricId, raw, median, peerCount, converted} = input;
          used.add(entry.runId + "/" + metricId);
          const metric = data.metrics[metricId];
          const line = el("li"); line.dataset.metric = metricId;
          line.append(link(metric.label, metricLink(entry.runId, metricId, model.id)), " · " + number(raw, metric));
          if (Number.isFinite(median)) {
            line.append(el("span", "board-formula", t("Clock-cohort median ", "同条件中位数 ") +
              rawFormat.format(median) + t(" s across " + peerCount + " versions", " 秒，" + peerCount + " 个版本")),
              el("span", "board-formula", "100 × " + rawFormat.format(median) + " ÷ (" + rawFormat.format(median) +
                " + " + rawFormat.format(raw) + ") → " + converted.toFixed(1)));
          }
          inputs.append(line);
        }
        detail.append(inputs);
        for (const note of [run.sample, original?.cohort, original?.setup, run.caveat]) {
          if (note) detail.append(el("p", "", note));
        }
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
    if (atlas.coverage < ranking.capabilities.length) {
      const range = atlas.range.map(value => value.toFixed(1)).join("–");
      container.append(el("p", "", t(
        "The six-reference mean could range from " + range + " if every missing reference score were 0 or 100.",
        "六项全覆盖的敏感性范围为 " + range + "。两个端点分别将全部缺项设为 0 或 100，仅表示缺测对均分可能产生的影响。")));
    }
    for (const key of ranking.capabilities) {
      const ability = atlas.abilities[key];
      const value = ability.status === "derived" ? ability.score.toFixed(1) : statusText[ability.status];
      if (ability.status === "unmeasured") {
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
      score:scoreNames[key], capability:dimensions[key], "atlas-score":indexName, "atlas-ability":dimensions[key]};
    title.textContent = model.name + " · " + subtitle[kind];
    body.replaceChildren();
    if (kind === "license") {
      body.append(el("h3", "", accessNames[model.access]));
      license(body, model);
    } else if (kind === "model") {
      body.append(el("p", "board-intro", model.profile.feature));
      const values = allReadings(model);
      if (values.length) addEvidence(body, model, values);
      else body.append(el("p", "board-empty", t("This profile has no published numeric result in the current snapshot.", "当前快照已收录模型资料，尚无公开数值。")));
      const details = el("details", "board-license");
      details.append(el("summary", "", t("Access, license and model sources", "开放方式、许可与模型来源")));
      license(details, model); body.append(details);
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
  for (const [key, id] of [["scope","board-scope"],["sort","board-sort"],["ability","board-ability"],["axis","board-atlas-sort"]]) {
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
