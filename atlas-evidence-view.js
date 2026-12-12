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
  function studyLabel(row,key) {
    const records=audit.describe(row).evidence.filter(x=>x.role!=="secondary" && (x.origin||x).study===key);
    return join(records.map(roleName));
  }
  policy();
  globalThis.atlasEvidenceView={roles,roleName,sources,button,rowNote,panel,studyLabel};
})();
