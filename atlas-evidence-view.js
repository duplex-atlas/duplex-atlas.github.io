"use strict";

(() => {
  const data=globalThis.DUPLEX_ATLAS, audit=globalThis.atlasProvenance;
  const zh=document.documentElement.lang==="zh-CN";
  const t=(en,cn)=>zh?cn:en;
  const roles={
    entry:t("Challenge entry","参赛提交"),reference:t("Human reference","人类参照"),
    provider:t("Provider test","厂商自测"),external:t("Third-party test","第三方实测"),
    linked:t("Team overlap","团队有关联"),unknown:t("Operator unconfirmed","测评方未确认"),
    secondary:t("Secondary source","转引记录"),mixed:t("Multiple source types","多类来源"),
    estimate:t("Estimate input","推算依据"),none:t("No scored evidence","暂无计分证据")
  };
  const compact={
    provider:t("Self-test","自测"),external:t("Third party","第三方"),linked:t("Affiliated","关联团队"),
    unknown:t("Unclear","未确认"),mixed:t("Mixed","多来源"),estimate:t("Estimate","推算")
  };
  const roleName=c=>c.submitted && c.role==="provider"?t("Provider submission","厂商提交"):
    c.submitted && c.role==="external"?t("Third-party submission","第三方提交"):roles[c.role];
  const runs=new Map(data.runs.map(r=>[r.id,r]));
  const join=values=>[...new Set(values)].join(t(", ","、"));
  function el(tag,cls,text) {
    const e=document.createElement(tag);
    if (cls) e.className=cls;
    if (text!=null) e.textContent=text;
    return e;
  }
  function citation(text,url) {
    const a=el("a","",text+" ↗");
    a.href=url;
    a.target="_blank";
    a.rel="noopener noreferrer";
    return a;
  }
  function help(text) {
    const a=el("a","",text);
    a.href="#evidence-policy";
    return a;
  }
  function note(item) {
    const card=el("article","origin-review");
    const open=item.status==="open";
    card.dataset.case=item.id;
    card.dataset.status=item.status;
    const status=el("span","origin-label",open?t("Under review","专项复核中"):t("Different protocols","口径不同"));
    card.append(status,el("strong","",t(...item.title)));
    const sources=el("div","origin-links");
    for(const [label,cell] of [[t("Original","原始报告"),item.a],[t("Comparison","对照来源"),item.b]]){
      const unit=cell.metric==="respQual"?" / 100":"%";
      const link=citation(label+" · "+cell.value+unit,cell.url);
      link.title=data.sources[cell.citation].name;
      sources.append(link);
    }
    card.append(sources,el("p","",t(...item.note)));
    return card;
  }
  function award(a) {
    const card=el("article","origin-review");
    card.dataset.status="verified";
    card.append(el("span","origin-label",t("Independently reproduced","独立复现")),
      el("strong","",data.models[a.model].name+" · "+data.metrics[a.metric].label),
      el("p","",[a.review.release,a.review.configuration,a.review.benchmark,a.review.language,a.review.denominator,a.review.toleranceRule].join(" · ")));
    const links=el("div","origin-links");
    for (const c of [a.a,a.b]) links.append(citation(c.team+" · "+c.value+" "+data.metrics[c.metric].unit,c.url));
    links.append(citation(t("Public decision","复核依据"),a.url));
    card.append(links);
    return card;
  }
  function policy() {
    const target=document.getElementById("origin-decisions");
    const stats=document.getElementById("origin-stats");
    if(!target || !stats)return;
    const open=audit.cases.filter(c=>c.status==="open").length;
    const counts=[
      [audit.records.size,t("model–test rows reviewed","条已核对的模型测试记录")],
      [open,t("differences under review","处差异复核中")],
      [audit.awards.length,t("verified reproductions","项独立复现认证")]
    ];
    for(const [value,label] of counts) {
      const e=el("span");
      e.append(el("strong","",value)," "+label);
      stats.append(e);
    }
    for(const a of audit.awards)target.append(award(a));
    for(const item of audit.cases)target.append(note(item));
    const pending=[...audit.records.values()].filter(c=>c.role==="unknown");
    if(!pending.length)return;
    const queue=el("details","entry-integrity");
    queue.id="operator-checks";
    const title=t("Tests with an unconfirmed operator","实际运行方待确认的测试");
    queue.append(el("summary","",title+" · "+pending.length),el("p","",t(
      "These tables give measurements but leave the operator unclear. The public results remain eligible under the usual rules. We welcome original reports that identify who ran each test.",
      "以下原表已公布数值，实际运行方仍待确认。各项结果继续按统一规则审核计分。欢迎补充能确认测评方的公开报告。")));
    const list=el("ul","origin-pending");
    for(const id of new Set(pending.map(x=>x.runId))){
      const group=pending.filter(c=>c.runId===id);
      const run=runs.get(id);
      const item=el("li");
      item.append(citation(run.name,data.sources[run.citation].url)," · ",join(group.map(x=>data.models[x.model].name)));
      list.append(item);
    }
    const submit=document.getElementById("suggest-evidence");
    queue.append(list,citation(t("Submit public evidence","补充公开依据"),submit.href));
    target.after(queue);
  }
  function rowNote(run,model) {
    const report=audit.forRow(run,model);
    const area=el("div","origin-byline");
    if(!report)return area;
    area.dataset.role=report.role;
    const label=el("span","",roleName(report));
    if (report.role!=="unknown" && report.role!=="secondary") label.append(" · "+report.team);
    area.append(label);
    if(report.proof)area.append(citation(report.submitted?t("Submission","提交记录"):t("Related work","相关报告"),report.proof));
    if(report.note)area.append(t(...report.note));
    if(report.role==="secondary") {
      const row=runs.get(run).rows.find(r=>r.model===model);
      const original=runs.get(row.citedFromRun);
      if(original)area.append(citation(t("Original report","原始报告"),data.sources[original.citation].url));
    }
    for(const item of audit.cases.filter(x=>x.model===model && [x.a.runId,x.b.runId].includes(run))) {
      const link=help(item.status==="open"?t("Under review","专项复核中"):t("Different protocols","口径不同"));
      link.dataset.case=item.id;
      area.append(link);
    }
    return area;
  }

  const sources=info=>join(info.measured.map(roleName)) || roles[info.role];
  function button(row,button,full=false) {
    const info=audit.describe(row);
    const labels=sources(info);
    const submitted=info.measured.length>0 && info.measured.every(x=>x.submitted);
    const caption=submitted && info.role==="provider"? t("Provider entry","厂商提交") :
      submitted && info.role==="external"? t("Third-party entry","第三方提交") : compact[info.role] || roles[info.role];
    const open=info.reviews.filter(x=>x.status==="open").length;
    const verified=info.awards.length;
    button.classList.add("origin-button");
    button.dataset.role=info.role;
    button.textContent=full ? t("Evidence sources","实测来源")+" · "+labels : caption;
    let description=t("Evidence sources","实测来源")+" · "+row.model.name+" · "+labels;
    if(open || verified){
      const value=open?t("Under review","专项复核中"):t("Reproduced","独立复现");
      const status=el("span","origin-label",value+" ×"+(open || verified));
      status.dataset.status=open?"open":"verified";
      button.append(" ",status);
      description+=" · "+value;
    }
    button.setAttribute("aria-label",description);
    button.title=description;
    return button;
  }

  function panel(row,dimensions,metricLink) {
    const section=el("div","origin-panel");
    section.dataset.record=row.id;
    const info=audit.describe(row);
    const caption=el("p","origin-intro",t(
      "Direct tests use the same scoring rules regardless of who ran them. Each ability earns credit once. A badge adds no points.",
      "厂商自测和第三方实测按相同规则计分。每项能力只拿一次背书，徽章不加分。"));
    if(row.versionCredit)caption.append(" ",t(
      "These labels describe tests on the selected setting. The score detail also lists other settings supporting "+row.versionCredit.toFixed(3)+" participation points.",
      "这里标注的是本配置的来源。另有 "+row.versionCredit.toFixed(3)+" 分背书来自同版其他配置，点开总分可核对记录。"));
    caption.append(" ",help(t("V1 evidence policy →","V1 来源审核规则 →")));
    section.append(caption);
    for(const a of info.awards)section.append(award(a));
    for(const review of info.reviews)section.append(note(review));
    const categories=[
      ["score",t("Measured performance","计入表现分的实测")],
      ["estimate",t("Measured inputs to estimates","用于推算的原始实测")],
      ["credit",t("Evidence for tested abilities","其他实测背书")]
    ];
    const prepared=info.evidence.filter(e=>e.role!=="secondary" && e.role!=="reference");
    if(prepared.some(e=>e.submitted))section.append(el("p","origin-intro",t(
      "Submission labels identify the submitting organization. Its evaluator may differ.",
      "提交类标签标明公开登记的提交方，实际运行方可能另有其人。")));
    for (const [use,label] of categories) {
      const list=new Map();
      for(const item of prepared){
        if(!item.uses.has(use) || (use==="credit" && (item.uses.has("score")||item.uses.has("estimate"))))continue;
        const id=[item.team,item.role,item.submitted].join("/");
        if(!list.has(id))list.set(id,[]);
        list.get(id).push(item);
      }
      if (!list.size) continue;
      const box=el("section","origin-group");
      box.dataset.use=use;
      box.append(el("h3","",label));
      if(use==="estimate")box.append(el("p","",t("The target was inferred. A match here cannot certify it.",
        "目标项仍为推算，不能凭输入数据获得复现认证。")));
      for(const records of list.values()) {
        const item=records[0];
        const block=el("details","origin-team");
        block.dataset.role=item.role;
        const summary=el("summary");
        const axes=join(records.flatMap(x=>[...x.axes].map(k=>dimensions[k])));
        summary.append(el("strong","",item.team),el("span","origin-label",roleName(item)),el("small","",axes));
        block.append(summary);
        const refs=el("div","origin-links"),seen=new Set();
        function add(text,url) {
          if(seen.has(url))return;
          seen.add(url);
          refs.append(citation(text,url));
        }
        for(const e of records) {
          if(e.proof)add(e.submitted?t("Submission","提交记录"):t("Related report","相关报告"),e.proof);
          const original=e.origin||e;
          add(data.sources[original.citation].name,original.url);
          if(e.origin)add(t("Secondary table","转引表"),e.url);
        }
        const cells=el("ul","origin-metrics");
        for(const e of records) {
          const metric=data.metrics[e.metric];
          const entry=el("li");
          const display=metric.unit==="%" ? e.value+"%" : [e.value,metric.unit].filter(Boolean).join(" ");
          const a=el("a","",runs.get(e.runId).short+" · "+metric.label+" · "+display);
          a.href=metricLink(e.runId,e.metric,row.model.id);
          entry.append(a);
          cells.append(entry);
        }
        block.append(refs,cells);
        box.append(block);
      }
      section.append(box);
    }
    return section;
  }
  // These examples explain the registered protocols. Use the current record's
  // own evidence and original units, never a preferred score or a sibling setup.
  const originalTaskMetrics=["amphTauOverall","amphTauAir","amphTauRetail","amphTauTel"];
  const creditExamples = {
    tools: [
      {run:"moss-fdb3", metrics:["mossToolSuccess","toolf1","args","mossSemanticSuccess"],
        why:t("OpenMOSS reports tool success and semantic success separately. Strict FDB Pass@1 requires every expected call, correct arguments and no extra calls. The report does not confirm all three checks.",
          "OpenMOSS 分开报告了工具调用成功率和语义任务成功率。FDB 严格 Pass@1 要求一次完成全部调用、参数正确且没有多余调用。原报告未确认是否同时执行这三项检查。")},
      {run:"moss-tau", metrics:["mossTauPass"],
        why:t("The report names τ-Voice without a version or task count. Original τ-Voice and 2.0 each have a separate share. This rate cannot be assigned to either one.",
          "原表仅写 τ-Voice，未注明版本和题量。原版与 2.0 各有独立份额，这个成功率暂时无法归入其中任何一版。")},
      {run:"amphion-tau-voice", metrics:originalTaskMetrics,
        why:t("The original English τ-Voice score pools tasks across three domains. It covers the original half of service completion. The individual domains add no extra points.",
          "原版英语 τ-Voice 合并三个领域的任务，整体成功率计入端到端任务的原版份额。分领域成绩不额外加分。")}
    ],
    dialogue: [
      {run:"ledger-memory", metrics:["ledgerLatest","ledgerStale"],
        why:t("This test asks whether the model recalls a corrected fact. InteractionBench also tests constraints, missing information and false premises. One type of question cannot supply its full grounding score.",
          "这组题考查能否记住更正后的事实。InteractionBench 还考查遵守限制、识别未提供的信息和错误前提。只测最新值无法还原整套上下文得分。")},
      {run:"hallufdb-en-content", metrics:["hallContent","hallNHR","hallACC"],
        why:t("HalluFDB pairs misleading questions with controls. Its content score measures factual reliability. It cannot replace a grounding, spoken delivery or spoken QA result.",
          "HalluFDB 将诱导性问题与对照题配对，内容分衡量回答的事实可靠性。其题集和评分规则与上下文追问、工具结果口头交付和语音问答均有差别。")},
      {run:"amphion-spoken-qa", metrics:["amphVbAlpaca","amphVbCommon","amphOabLlama","amphOabWeb"],
        why:t("Only the separately reported SD-QA split can fill the factual condition. The other question sets and instruction ratings stay on their own scales.",
          "其中单列的 SD-QA 可以用于事实题。其他问答集和指令评分各自保留原有尺度。")},
      {run:"duplex-mpe-explicit", metrics:["mpeConditionalAnswer"],
        why:t("This accuracy counts only requests that elicited speech in a group conversation. The scoring panel uses a different question set and denominator.",
          "多人对话中的这项正确率只统计模型已开口回答的请求，与主榜上下文问答的题集和分母不同。")}
    ],
    control: [
      {family:"f10", metrics:["f10BcFreq","f10BcJsd"],
        why:t("Frequency counts how often the model acknowledges a speaker. JSD measures how its timing distribution differs from the reference. Neither gives the share of opportunities with an appropriate acknowledgment.",
          "频率统计模型多久附和一次，JSD 衡量附和时机的分布与参照相差多远。主榜需要的是在应该附和的机会中，有多少次适时附和。")},
      {family:"duplexMpe", metrics:["mpeSilence"],
        why:t("Staying quiet when someone else is addressed tests who should respond. The scored silence test asks the model explicitly to remain silent.",
          "别人被点名时保持安静考查能否识别说话对象。主榜的静默项考查能否遵守明确的静默指令。")}
    ]
  };
  function addReportStanding(card, run, model, ids, number) {
    const standings=ids.map(id=>atlasConditions.reportStanding(data,run,model,id)).filter(Boolean);
    if(!standings.length)return;
    const detail=el("details","report-standing"), summary=el("summary");
    detail.append(summary);
    if(standings.length>1){
      const label=el("label","report-switch",t("Rank by","按指标排序"));
      const select=el("select");
      for(const {metricId} of standings)select.add(new Option(data.metrics[metricId].label,metricId));
      select.addEventListener("change",()=>show(standings[select.selectedIndex]));
      label.append(select);detail.append(label);
    }
    const note=run.id==="amphion-spoken-qa"?t("Standalone systems in Table 4, including the two turn-based references. Delegated systems are separate.",
      "表 4 的独立系统，包含两个轮流对话参照，不含外接后端的系统。"):
      run.id==="familiar-qa"?t("Two spoken systems with matching deadlines. Big Bench Audio uses 750 s. The written reference and 120 s result stay in the source table.",
      "只比较时限相同的两个语音系统。Big Bench Audio 使用 750 秒，书面参照及 120 秒结果保留在原表。"):
      run.id==="duplexomni-bba"?t("All seven rows in Table 1. Only verified configurations can contribute to Atlas.",
      "表 1 全部七行。只有核实配置的结果才能进入主榜。"):
      run.id==="sophon4-voicebench"?t("Four systems on the same replay. Big Bench Audio uses 500 even-numbered items.",
      "同场复测四个系统，Big Bench Audio 使用 500 道偶数编号题。"):
      run.id==="amphion-tau-voice"?t("Full English set of 278 tasks (50 airline, 114 retail, 114 telecom). The 100-task API subset is excluded.",
      "完整英语卷含航空 50 题、零售 114 题、电信 114 题，共 278 题。排除 100 题 API 子集。"):
      run.id==="ledger-memory"?t("All 2,188 questions about updated facts count, including unanswered items.",
        "均按全部 2,188 道最新值问题计算，含未回答的题目。"):
      run.id==="hallufdb-en-content"?t("The full English table includes systems without a confirmed release. One Moshi control was excluded after transcription failed.",
        "按完整英语原表排序，含未确认具体版本的系统。Moshi 有一道对照题因转写失败被排除。"):
        t("OpenMOSS comparison. Exact API versions and settings are not fully disclosed. Positions apply only to this report.",
          "按 OpenMOSS 原表排序。部分 API 版本和设置未披露，名次仅供本报告内参考。");
    const scope=el("p","report-scope"),list=el("ol","report-peers");
    function show({metricId,peers,current,tied}){
      const metric=data.metrics[metricId];
      detail.dataset.metric=metricId;
      const place=(tied?t("Tied ","并列 "):"")+"#"+current.rank+" / "+peers.length;
      summary.replaceChildren(el("strong","",place)," ",t("in this test","表内名次")," · ",metric.label);
      const direction=metric.direction==="down"?t("↓ Lower is better","↓ 越低越好"):t("↑ Higher is better","↑ 越高越好");
      scope.textContent=direction+" · "+note;
      list.setAttribute("aria-label",run.name+" · "+metric.label);
      list.replaceChildren();
      for(const peer of peers){
        const item=el("li");
        item.value=peer.rank;
        if(peer.selected)item.setAttribute("aria-current","true");
        item.append(el("span","peer-rank","#"+peer.rank),el("span","",peer.name),
          el("strong","",number(peer.value,metric)));
        list.append(item);
      }
    }
    show(standings[0]);
    detail.append(scope,list);
    card.append(detail);
  }
  function creditPreviews(ability, key) {
    const examples=[];
    for(const example of creditExamples[key]||[]){
      const entry=ability.measuredEvidence.find(item=>
        (example.run?example.run===item.runId:runs.get(item.runId)?.family===example.family) &&
        example.metrics.includes(item.metricId));
      if(entry)examples.push({...example,run:runs.get(entry.runId)});
      if(examples.length===2)break;
    }
    return examples;
  }
  const nativePanels = {
    "familiar-qa":["famBba","famMmsu","famGpqa","famIfeval"],
    "amphion-spoken-qa":["amphVbSd"],"duplexomni-bba":["duplexBba"],"moss-bba":["mossBbaAcc"],
    "sophon4-voicebench":["vbSdqa","sophon4Bba"],"amphion-tau-voice":originalTaskMetrics
  };
  function hasReportContext(ability) {
    return ability.inputs.some(i=>nativePanels[i.runId]?.includes(i.metricId));
  }
  function creditPanel(row, key, {metricLink, number, creditResultLink}) {
    const a=row.abilities[key], evidence=a.measuredEvidence;
    const scored=a.inputs.length>0;
    const credit=(a.coverageCredit*7).toFixed(1), points=a.coverageCredit.toFixed(2);
    const block=el("section","credit-panel");
    block.dataset.axis=key;
    if(scored)block.append(el("h3","",t("Compare within the original tests","查看同场实测与名次")),
      el("p","credit-explainer",t(
        "The inputs above earn performance points. Test coverage adds +"+points+" overall once. Ranks in each report are for reference.",
        "已采用的成绩在上方计入表现分。本项实测背书只加一次，为综合分贡献 "+points+" 分。原表内的名次仅供参考。")));
    else block.append(el("h3","",t("Test results outside the Atlas score","实测结果与计分范围")),
      el("p","credit-explainer",t(
        "These tests earn "+credit+" credit points once (+"+points+" overall). Their results stay on the original scales. No performance value enters the composite or radar.",
        "本项已获 "+credit+" 分实测背书，给综合分加 "+points+" 分。下列成绩按原始口径展示，暂不计入主榜表现分，雷达图留空。")));
    function add(run, ids, why){
      const test=run.rows.find(w=>w.model===row.model.id);
      if(!test)return;
      const recorded=ids.filter(id=>Number.isFinite(test.values[run.metrics.indexOf(id)]));
      if(!recorded.length)return;
      const card=el("article","credit-source");
      card.dataset.run=run.id;
      const heading=el("h4");
      const citationId=run.metricSources?.[recorded[0]]||run.citation;
      heading.append(citation(run.short,data.sources[citationId].url));
      const fact=audit.reading(run.id,row.model.id,recorded[0]);
      if(fact)heading.append(el("small","",roleName(fact)));
      const values=el("dl","credit-values");
      for(const id of recorded){
        const metric=data.metrics[id], term=el("div"), raw=test.values[run.metrics.indexOf(id)];
        const link=el("a","",number(raw,metric));
        const url=new URL(metricLink(run.id,id,row.model.id));
        url.searchParams.set("highlight",row.model.id);
        link.href=url.href;
        link.title=metric.definition;
        link.setAttribute("aria-label",run.short+" · "+metric.label+" · "+link.textContent);
        const dd=el("dd");dd.append(link);
        term.append(el("dt","",metric.label)," ",dd);values.append(term," ");
      }
      card.append(heading,values);
      addReportStanding(card,run,row.model.id,recorded,number);
      card.append(el("p","",why));
      block.append(card);
    }
    const shown=new Set();
    if(scored)for(const input of a.inputs){
      const ids=nativePanels[input.runId];
      if(!ids || shown.has(input.runId))continue;
      shown.add(input.runId);
      const run=runs.get(input.runId);
      const counted=a.inputs.filter(i=>i.runId===run.id).map(i=>data.metrics[i.metricId].label);
      add(run,ids,t("Included above · ","上方已计入 · ")+counted.join(" / "));
    }
    const previews=creditPreviews(a,key);
    for(const example of previews)if(!shown.has(example.run.id))add(example.run,example.metrics,example.why);
    if(!previews.length&&!scored){
      const sample=evidence[0];
      if(sample.supplement)block.append(creditResultLink(sample,row.model.id));
      else {
        const run=runs.get(sample.runId);
        add(run,evidence.filter(x=>x.runId===run.id).map(x=>x.metricId).slice(0,3),run.caveat||run.method);
      }
    }
    if(!scored)block.append(el("p","credit-targets",t("Scored behaviors · ","计分行为 · ")+
      a.scenarios.map(s=>t(...s.label)).join(t(" · ","、"))));
    return block;
  }
  function studyLabel(row,key) {
    const records=audit.describe(row).evidence.filter(x=>x.role!=="secondary" && (x.origin||x).study===key);
    return join(records.map(roleName));
  }
  policy();
  globalThis.atlasEvidenceView={roles,roleName,sources,button,rowNote,panel,studyLabel,creditPreviews,creditPanel,hasReportContext};
})();
