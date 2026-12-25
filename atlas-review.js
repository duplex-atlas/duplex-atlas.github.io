"use strict";
// The board never derives a performance score from these diagnostics.
// Rank changes and stress tests describe release families, not a filtered row.
globalThis.createAtlasReview=function createAtlasReview(api){
  const {data,ranking,t,el,link,inspect,dimensions,displayName,nativeProtocol,creditResultLink,originButton,origins,state}=api;
  const audit=globalThis.atlasInsights;
  const sources=new Map(globalThis.atlasSourceAudit.output.map(r=>[r.id,r]));
  const changes=new Map(audit.changes.map(c=>[c.id,c]));
  const rank=r=>Number.isFinite(r)?"#"+r:"—";
  const span=([a,b])=>a===b?rank(a):rank(a)+"–"+rank(b);
  const range=list=>{
    const values=list.filter(Number.isFinite);
    return values.length?span([Math.min(...values),Math.max(...values)]):"—";
  };
  const point=x=>Number.isFinite(x)?x.toFixed(1):"—";
  const coverage=row=>(row.measuredWeight*100).toFixed(1)+"%";
  const viewNames=[t("Measured + estimated · mean","实测加推算 · 均值"),t("Measured + estimated · latest","实测加推算 · 最新"),
    t("Measured only · mean","只用实测 · 均值"),t("Measured only · latest","只用实测 · 最新")];
  const detailLink=(id,section="source-check")=>"?candidate="+encodeURIComponent(id)+"#"+section;
  function movement(c){
    if(!c||c.from===c.to)return "";
    if(c.from==null)return t("NEW","新");
    return (c.from>c.to?"↑":"↓")+Math.abs(c.from-c.to);
  }
  function decorate(parent,g){
    const r=g.representative,v=audit.stability[g.id],src=sources.get(g.id),change=changes.get(g.id);
    if(!v || !src || !r.inputs.length)return;
    parent.dataset.release=g.id;
    const identity=parent.querySelector(".board-model");
    const normal=state.basis==="mixed" && state.repeats==="mean";
    const arrow=movement(change);
    if(normal && arrow){
      const item=link(arrow,"#news");
      item.className="rank-movement "+(!change.from?"new":change.from>change.to?"gain":"loss");
      item.title=t("Default release rank","默认系列总排名")+" · "+audit.previous+" → "+audit.revision+
        " · "+rank(change.from)+" → "+rank(change.to)+(change.recordChanged?t(" · Setting changed"," · 代表配置有变"):"");
      item.setAttribute("aria-label",item.title);
      parent.querySelector(".ranking-number")?.after(item);
    }
    const published=normal && r.id===src.record;
    const risk=published && src.performanceSources===1;
    const label=!published?t("Stability","稳定性"):risk?t("1 source","单一来源"):t(src.performanceSources+" sources",src.performanceSources+" 份来源");
    const button=inspect(r.model,"stability",g.id,label+" · "+range(v.views));
    button.classList.add("stability-chip");
    if(risk)button.classList.add("single-source");
    button.title=(published?t("Default representative · direct performance sources and release rank under four policies",
      "默认代表配置的直接表现来源数，以及全系列在四种口径下的名次范围"):t("Release rank under four policies","全系列在四种口径下的名次范围"))+" · "+button.textContent;
    button.setAttribute("aria-label",g.name+" · "+button.title);
    identity.querySelector(".board-atlas-coverage")?.after(button);
    const tag=el("span","source-short",label);
    if(new Set(v.views).size>1)button.classList.add("varying");
    const bounds=el("span","policy-range"," · "+range(v.views));
    button.replaceChildren(tag,bounds);
  }
  function detail(body,id,row){
    const v=audit.stability[id],src=sources.get(id),c=changes.get(id);
    if(!v || !src)return;
    const box=el("section","rank-review");
    const part=(title,text)=>{
      box.append(el("h3","",title),el("p","",text));
    };
    const current=src.rank,prior=c?c.from:current;
    part(t("Published ranking","默认榜变动"),audit.previous+" → "+audit.revision+" · "+rank(prior)+" → "+rank(current)+
      " · "+point(c?c.then:src.score)+" → "+point(src.score)+(c?.recordChanged?t(" · Different representative"," · 已更换代表配置"):""));
    const checked=api.defaultRows().get(src.record);
    if(checked){
      const proof=origins.describe(checked);
      const reviewed=new Set(proof.awards.map(a=>a.metric)).size;
      const description=src.performanceSources===1?t("One original source supplies all directly scored results.","直接计表现分的结果均来自同一份原始来源。"):
        t(src.performanceSources+" distinct sources supply directly scored results.",src.performanceSources+" 份来源提供了直接计表现分的结果。");
      part(t("Evidence behind the default rank","默认排名的证据"),
        displayName(checked.model)+" · "+coverage(checked)+t(" of nominal weight measured. "," 的名义权重有实测覆盖。")+
        description+" "+(reviewed?t(reviewed+" metrics have a reviewed replication.",reviewed+" 个指标通过独立复现审核。"):
          t("No metric here has a reviewed replication. A source count alone cannot verify independence.",
            "尚无指标通过独立复现审核。多份来源也可能来自同一团队。")));
      if(checked.id!==row.id)box.append(el("p","policy-flag",t("The filtered record differs from this representative.","当前选择与默认代表配置不同。")));
      box.append(originButton(checked,true));
    }
    part(t("Four ranking settings","四种计分口径"),t("The best eligible configuration is selected again in each view. The release rank spans ",
      "每种口径都会重选该系列最优合格配置。名次范围为 ")+range(v.views)+t(". This range describes sensitivity to policy choices. It has no statistical confidence level.","。这是口径敏感性检查，不能解读为统计置信区间。"));
    const list=el("ul","review-views");
    audit.policies.forEach((name,i)=>{
      const [basis,repeats]=name.split("/"),entry=el("li");
      const href="?"+new URLSearchParams({basis,repeats,series:id})+"#leaderboard";
      entry.append(link(viewNames[i],href),el("strong","",rank(v.views[i])));
      if(v.records[i]!==src.record)entry.append(el("small","",v.records[i]||t("No rank","无排名")));
      list.append(entry);
    });
    box.append(list);
    part(t("If other tests had priority","颠倒候选协议优先级"),
      t("Reversing every native protocol list changes the default ranking from ","把各项的同一条件备选协议倒序，默认榜名次从 ")+
      rank(current)+t(" to "," 变为 ")+rank(v.reverse)+t(". Direct results still take precedence over estimates.","。实测仍优先于推算。"));
    box.append(link(t("See the behavior rules →","逐项查看准入规则 →"),"#protocol-audit"));
    const here=src.changes.filter(s=>!s.rank);
    part(t("Remove one publication at a time","逐份撤除来源"),
      t("Across "+audit.summary.sourceGroups+" tests, every release loses the same source. In the measured-only mean view the remaining ranks span ",
        "共 "+audit.summary.sourceGroups+" 次，每次对全榜撤除同一份来源。在仅实测、报告均值口径下，保有名次时的范围为 ")+
      (v.withdrawal?span(v.withdrawal):"—")+t(". In "+v.absent+" cases the release cannot be ranked.",
        "。其中 "+v.absent+" 次失去排名资格。"));
    if(here.length){
      const note=el("p","review-caution",t("Keeping peers fixed, removing any of these leaves no qualifying score. ",
        "若其他模型不动，单独撤除以下任一来源后，本系列将失去排名资格。"));
      for(const item of here){
        const s=data.sources[item.citation];
        note.append(" ",link(s?.name||item.study,s?.url||item.url,true));
      }
      box.append(note);
    }
    box.append(link(t("Inspect every withdrawal with peers fixed →","查看固定其他模型时的逐项撤除结果 →"),detailLink(id)));
    body.append(box);
  }
  function pending(groups,comparison,settings=false){
    const section=el("section","awaiting-section");
    section.id=settings?"unranked-settings":"awaiting-results";
    const title=el("h2","",settings?t("Matching settings without a score","匹配到未计表现分的配置"):t("Awaiting comparable results","待补可比结果"));
    section.append(title,el("p","",settings?t("The matching evidence belongs to another setting. Open the series for the ranked configuration.",
      "匹配的实测属于该系列其他配置。点系列名称查看主榜代表配置。"):t("These releases have documented tests. None of their settings has an admitted performance result yet. A measured zero would qualify.",
      "这些系列有可查的实测，目前没有一个配置能计入表现分。符合条件的实测即使为零，也可以获得排名。")));
    const grid=el("div","awaiting-grid");
    for(const g of [...groups].sort((a,b)=>a.name.localeCompare(b.name,"en"))){
      const card=el("article","awaiting-release");
      if(!settings)card.dataset.awaiting=g.id;
      const title=el("h3");
      title.append(settings?link(g.name,"?series="+encodeURIComponent(g.id)+"#leaderboard"):g.name);
      card.append(title);
      for(const r of g.members){
        const line=el("div","awaiting-record");
        line.dataset.evidenceSetting=r.id;
        comparison.addCheck(line,r);
        const name=displayName(r.model);
        line.append(inspect(r.model,"model","",name===g.name?t("Test details","受测详情"):name),originButton(r));
        for(const key of ranking.boardScoreAxes){
          const evidence=r.abilities[key].measuredEvidence;
          if(!evidence.length)continue;
          const fact=el("div","awaiting-fact");
          fact.append(inspect(r.model,"atlas-ability",key,dimensions[key]),creditResultLink(evidence[0],r.model.id));
          line.append(fact);
        }
        card.append(line);
      }
      grid.append(card);
    }
    section.append(grid,link(t("Contribute a public result →","提交公开实测 →"),"#get-listed"));
    return section;
  }
  function columns(g){
    const v=audit.stability[g.id],change=changes.get(g.id);
    return [coverage(g.representative).slice(0,-1),sources.get(g.id)?.performanceSources,
      change?change.from:v?.views[0],v?.views[0],v?.views.join(" / "),v?.withdrawal?.join(" – "),v?.absent,state.clock];
  }
  function register(){
    const mount=document.getElementById("protocol-audit");
    if(!mount)return;
    const summary=audit.protocols;
    mount.append(el("h2","method-heading",t("Which results count?","哪些实测可以计分？")),
      el("p","",t(summary.behaviors+" behaviors cover "+summary.conditions.length+" conditions and "+summary.endpoints+" protocol–metric pairs. A behavior's conditions split its weight equally. An untested condition stays empty. Within one condition, use the first qualifying direct result in the published order.",
      summary.behaviors+" 项行为分成 "+summary.conditions.length+" 个条件，共 "+summary.endpoints+" 个协议与指标组合。每个行为内部按条件等分权重，缺一项就留空一项。同一条件内按所列次序选取首个合格实测。")),
      el("p","",t("Each report keeps its own scorer. Overlap counts settings with more than one eligible native result. The stress test reverses only the indicated protocol list and recomputes all ranks, including moves caused by peers. A downward arrow means lower is better.",
        "保留原报告判分方式。重叠数指有多个合格原生结果的公开配置数。压力测试仅倒序当前条件的协议，再重算全榜，包含其他模型引起的移位。向下箭头表示原始值越低越好。")));
    // The published tables contain domains or judges for calculated results.
    // Keep the actual denominators one click away as well as the raw values.
    const reconstructed={
      sierraPass10:"tau-voice",sierraPass11:"tau-voice",sierraPass55:"tau-voice",esdJudgeMean:"esd-conversion-baselines"
    };
    const blocks=el("div","protocol-grid"),panels=[];
    for(const [axis,items] of Object.entries(ranking.boardScenarios)){
      const col=el("section","protocol-axis");
      col.append(el("h3","",dimensions[axis]+" · "+Math.round(ranking.axisShares[axis]*100)+"%"));
      for(const b of items){
        const panel=el("details","protocol-rule");
        panel.dataset.behavior=b.id;
        panels.push(panel);
        panel.append(el("summary","",t(...b.label)));
        const spec=audit.contracts[b.id];
        spec.conditions.forEach((c,i)=>{
          const report=summary.conditions.find(s=>s.id===b.id && s.index===i);
          const part=el("div","protocol-condition");
          part.append(el("strong","",t(...c.name)+" · "+(100*ranking.axisShares[axis]/items.length/spec.conditions.length).toFixed(2)+"%"),
            el("p","",t(...c.rule)));
          const order=el("ol");
          for(const signed of c.order){
            const [family,metricId]=signed.replace(/^-/,"").split("/");
            const item=el("li"),metric=data.metrics[metricId];
            const runs=data.runs.filter(r=>r.family===family && r.metrics.includes(metricId));
            const title=[nativeProtocol({family,metricId}),metric.label].join(" · ")+(signed.startsWith("-")?" ↓":"");
            const ref=ranking.measuresFor(axis).some(m=>m.family===family && m.metricId===metricId);
            const source=runs[0];
            if(ref)item.append(link(title,"?"+new URLSearchParams({axis,measure:family+"/"+metricId})+"#leaderboard"));
            else if(source)item.append(link(title,"?"+new URLSearchParams({run:source.id,metric:metricId})+"#explore"));
            else if(reconstructed[metricId]){
              item.append(link(title,"?sourceTable="+reconstructed[metricId]+"#published"));
              if(family==="tauOriginal")item.append(" · ",link(t("Trial counts","试验次数"),"?sourceTable=tau-voice-counts#published"));
            }else item.append(el("span","",title));
            item.dataset.endpoint=family+"/"+metricId;
            item.title=metric.definition;
            order.append(item);
          }
          part.append(order);
          if(report.mode==="native")part.append(el("small","",t(report.overlap+" settings overlap. Reversing this priority changes "+report.changedScores+
            " scores and "+report.changedRanks+" ranks. Largest move "+report.largestMove+".",
            report.overlap+" 个配置有多个可选实测。倒序后 "+report.changedScores+" 个分数和 "+report.changedRanks+" 个名次变化，最大移动 "+report.largestMove+" 名。")));
          panel.append(part);
        });
        col.append(panel);
      }
      blocks.append(col);
    }
    const toggle=el("button","board-clear",t("Expand all","展开全部"));
    toggle.type="button";
    toggle.setAttribute("aria-expanded","false");
    toggle.onclick=()=>{
      const open=panels.some(p=>!p.open);
      for(const p of panels)p.open=open;
      updateToggle();
    };
    function updateToggle(){
      const open=panels.every(p=>p.open);
      toggle.textContent=open?t("Collapse all","收起全部"):t("Expand all","展开全部");
      toggle.setAttribute("aria-expanded",String(open));
    }
    for(const panel of panels)panel.addEventListener("toggle",updateToggle);
    mount.append(toggle,blocks,link(t("Download the reviewed criteria and protocol order","下载准入细则与顺序"),(document.documentElement.lang==="zh-CN"?"../":"./")+"research/behavior-contracts.json"));
  }
  register();
  return {decorate,detail,pending,columns};
};
