"use strict";

// Compare two actual scored records. A shared link pins both configurations and
// the score policy, so changing a filter cannot silently pick a different size.
globalThis.createAtlasComparison = function createAtlasComparison(api) {
  const {root, state, atlasRows, ranking, t, el, action, link, displayName, dimensions, measuredAbilities,
    metricLink, recordDetails, inspect, number, timings, scoreText, data, runs} = api;
  const ids = new Set();
  const bar = el("div", "versus-bar");
  bar.setAttribute("role","group");
  bar.hidden = true;
  bar.setAttribute("aria-label",t("Comparison selection","模型对比选择"));
  const chosen = el("div","versus-selection");
  chosen.setAttribute("aria-live","polite");
  const compare = action(t("Compare","对比"), "versus-primary");
  const reset = action(t("Clear","清空"),"versus-reset");
  bar.append(chosen,reset,compare);
  const modal = el("dialog","versus-dialog");
  modal.id = "release-comparison";
  modal.setAttribute("aria-labelledby","versus-title");
  const head = el("div","board-dialog-head");
  const title = el("h2","",t("Side-by-side comparison","并排对比"));
  title.id = "versus-title";
  const close = action(t("Close","关闭"),"board-close");
  close.addEventListener("click",()=>modal.close());
  head.append(title,close);
  const body = el("div","versus-body");
  modal.append(head,body);
  root.append(bar,modal);
  const rows = () => [...ids].map(id=>atlasRows().get(id)).filter(Boolean);
  const permitted = row => row?.rank && atlasRecordTrack(row.model)==="release";
  function sync() {
    for (const id of ids) if (!permitted(atlasRows().get(id))) ids.delete(id);
    const active = state.board === "atlas" && state.axis === "overall";
    bar.hidden = !active || !ids.size;
    compare.disabled = !ids.size;
    compare.textContent=ids.size===1?t("Find a model","查找模型"):t("Compare","对比");
    root.classList.toggle("has-selection", !bar.hidden);
    chosen.replaceChildren(el("strong","",ids.size===1?t("Pick one more","再选一个"):t("Compare two","双模型对比")));
    for (const row of rows()) {
      const b = action("","versus-choice");
      b.append(el("span","",displayName(row.model)),el("span","","×"));
      b.title=displayName(row.model);
      b.setAttribute("aria-label",t("Remove ","移除 ")+displayName(row.model));
      b.addEventListener("click",()=>{ids.delete(row.id);sync();saveSelection();});
      chosen.append(b);
    }
    for(const box of root.querySelectorAll("input[data-compare-record]")){
      box.checked=ids.has(box.dataset.compareRecord);
      box.disabled=!box.checked && ids.size>=2;
      box.closest("tr").classList.toggle("comparison-selected",box.checked);
    }
  }
  function saveSelection(){
    const url=new URL(location.href);
    if(ids.size)url.searchParams.set("pick",[...ids].join(","));
    else url.searchParams.delete("pick");
    history.replaceState(history.state,"",url);
    window.dispatchEvent(new CustomEvent("atlas:boardchange",{detail:url.href}));
  }
  function addCheck(cell,row){
    const label=el("label","versus-check");
    const box=el("input","");
    box.type="checkbox";box.dataset.compareRecord=row.id;
    const labelText=t("Compare ","对比 ")+displayName(row.model);
    box.setAttribute("aria-label",labelText);label.title=labelText;
    label.append(box);
    cell.append(label);
  }
  root.addEventListener("change",event=>{
    const box=event.target.closest("input[data-compare-record]");
    if(!box)return;
    if(box.checked && ids.size<2)ids.add(box.dataset.compareRecord);
    else ids.delete(box.dataset.compareRecord);
    sync();saveSelection();
  });
  reset.addEventListener("click",()=>{ids.clear();sync();saveSelection();});
  function shareLink(){
    const url=new URL(location.href);
    url.search=new URLSearchParams({versus:[...ids].join(","),basis:state.basis,repeats:state.repeats,revision:data.revision});
    url.hash="leaderboard";
    return url.href;
  }
  function open(){
    const selected=rows();
    if(selected.length!==2)return;
    const url=shareLink();
    const bar=el("div","versus-actions");
    const explain=t("Each column uses one setup. A dash means no score is available.",
      "每列固定使用一个配置。横线表示暂无相应分数。");
    const sourcePolicy=state.basis==="measured"?t("Measured only","仅实测"):t("Measured + estimated","实测＋推算");
    const repeats=state.repeats==="mean"?t("Report mean","报告均值"):t("Latest report","最新报告");
    const copy=action(t("Copy link","复制链接"),"versus-primary");
    const fallback=el("input","versus-url");
    fallback.readOnly=true;fallback.hidden=true;fallback.value=url;fallback.setAttribute("aria-label",t("Comparison link","对比链接"));
    copy.addEventListener("click",async()=>{
      try {await navigator.clipboard.writeText(url);copy.textContent=t("Copied","已复制");}
      catch {fallback.hidden=false;fallback.select();}
    });
    bar.append(el("span","",sourcePolicy+" · "+repeats+" · "+data.revision),copy,fallback);
    body.replaceChildren(bar);
    const original=new URLSearchParams(location.search).get("revision");
    if(original && original!==data.revision)
      body.append(el("p","versus-notice",t("This link was shared on an earlier release. Values below use the latest snapshot.",
        "此链接来自旧版，下方显示最新快照中的成绩。")));
    const table=el("table","versus-table");
    const header=table.createTHead().insertRow();
    header.append(el("th","",t("Metric","指标")));
    for (const r of selected){
      const th=el("th","",displayName(r.model));
      th.scope="col";th.append(el("small","",recordDetails(r).join(" · ")));header.append(th);
    }
    const tbody=table.createTBody();
    const line=(name,fn,cls="")=>{
      const tr=tbody.insertRow();tr.className=cls;
      const th=el("th","",name);th.scope="row";tr.append(th);
      for(const r of selected)fn(tr.insertCell(),r);
    };
    line(t("Atlas score","Atlas 综合分"),(cell,r)=>{
      const score=inspect(r.model,"atlas-score","overall",scoreText(r.score,r.estimatedCount));
      cell.append(score,el("small","",r.inputs.length?measuredAbilities(r):t("Evidence credit only","仅实测背书")));
    },"versus-summary");
    line(t("Performance + credit","表现分＋背书分"),(cell,r)=>{
      cell.textContent=(r.measuredPerformance+r.estimatedPerformance).toFixed(3)+" + "+r.coverageCredit.toFixed(3);
    });
    line(t("Scored behaviors","可计分行为"),(cell,r)=>{
      const covered=Object.values(r.abilities).reduce((n,a)=>n+a.coveredScenarios,0);
      const total=Object.values(r.abilities).reduce((n,a)=>n+a.scenarios.length,0);
      cell.append(el("strong","",covered+" / "+total));
      if(r.estimatedCount)cell.append(el("small","",r.estimatedCount+t(" estimated inputs"," 个推算输入")));
    });

    for(const axis of ranking.boardScoreAxes){
      line(dimensions[axis],(cell,r)=>{
        const a=r.abilities[axis];
        if(!Number.isFinite(a.score)){cell.textContent="—";return;}
        const estimated=a.inputs.some(i=>i.kind==="estimated");
        const label=estimated?t("Includes estimate","含推算"):a.inputs.length?t("Measured","实测"):t("Evidence only","仅背书");
        cell.append(inspect(r.model,"atlas-ability",axis,scoreText(a.score,estimated)),el("small","",label));
        const meter=el("span","versus-meter");
        meter.style.setProperty("--share",Math.max(0,Math.min(100,a.score))+"%");
        meter.setAttribute("aria-hidden","true");cell.append(meter);
      });
    }
    const clocks=selected.map(r=>timings.get(r.id));
    const timingStart=tbody.rows.length;
    line(dimensions.latency,(cell,r)=>{
      const item=timings.get(r.id);
      if(!item){cell.textContent="—";return;}
      cell.append(link(number(item.value,item.metric),metricLink(item.runId,item.metricId,r.model.id)),
        el("small","",item.metric.label+" · "+(item.run.short||item.run.name)));
    });
    if(clocks.some(Boolean))line(t("Timing context","计时条件"),(cell,r)=>{
      const item=timings.get(r.id);
      cell.textContent=item?item.configuration||t("See linked setup","见原始测试条件"):"—";
    });
    const details=el("details","versus-details");
    details.append(el("summary","",t("Behavior scores and original reports","逐项行为得分和原始报告")));
    const detailTable=el("table","versus-table");
    detailTable.append(table.tHead.cloneNode(true));
    const detailBody=detailTable.createTBody();
    for(const axis of ranking.boardScoreAxes)for(const s of selected[0].abilities[axis].scenarios){
      const tr=detailBody.insertRow();
      const th=el("th","",t(...s.label));th.scope="row";tr.append(th);
      const records=selected.map(r=>r.abilities[axis].scenarios.find(v=>v.id===s.id));
      const origins=records.map(o=>o.inputs.map(item=>item.family+"."+item.metricId).join("/"));
      if(origins[0] && origins[1] && origins[0]!==origins[1])th.append(el("small","versus-diff",t("Different tests","评测口径不同")));
      records.forEach((record,i)=>{
        const td=tr.insertCell();
        if(!record.inputs.length){td.textContent="—";return;}
        td.append(el("strong","",scoreText(record.score,record.inputs.some(v=>v.kind==="estimated"))));
        for (const reading of record.inputs){
          const run=runs.get(reading.sourceRunId);
          if(!run)continue;
          const name=(reading.kind==="estimated"?t("Estimate via ","推算自 "):"")+(run.short||run.name);
          const source=link(name,metricLink(run.id,reading.sourceMetricId,selected[i].model.id));
          const caption=el("small","");caption.append(source);td.append(caption);
        }
      });
    }
    details.append(detailTable);
    const overlap=el("details","versus-details versus-common");
    const byEndpoint=selected.map(r=>{
      const seen=new Map();
      for(const items of Object.values(r.model.evidence))for(const reading of items){
        const run=runs.get(reading.runId),metric=data.metrics[reading.metricId];
        const source=run?.rows.find(row=>row.model===r.model.id);
        if(!source||source.citedFromRun||!metric||!Number.isFinite(reading.value))continue;
        if(source.values[run.metrics.indexOf(reading.metricId)]!==reading.value)continue;
        seen.set(run.id+"/"+reading.metricId,{run,metric,reading});
      }
      return seen;
    });
    const common=[...byEndpoint[0].keys()].filter(k=>byEndpoint[1].has(k)).sort();
    const summary=el("summary","",t("Measured in the same report","同一报告的实测对照")+" · "+common.length);
    overlap.append(summary,el("p","versus-note",common.length?t(
      "Both records share the report and metric. Check conditions before comparing. An API and a local run can have different clocks.",
      "两条记录来自同一报告的同一指标。对比前请检查条件，API 和本地运行的计时方式可能不同。"):t(
      "These configurations have no shared original measurements in an indexed report. Their Atlas scores can reflect different test coverage.",
      "这两个配置没有同一报告内的共同原始测量。综合分差异可能来自测试覆盖范围。")));
    if(common.length){
      const both=el("table","versus-table");
      both.append(table.tHead.cloneNode(true));
      const cases=both.createTBody();
      for(const key of common){
        const {run,metric}=byEndpoint[0].get(key);
        const tr=cases.insertRow(),name=el("th","",metric.label);
        name.scope="row";name.append(el("small","",run.short||run.name));tr.append(name);
        for(const [i,r] of selected.entries()){
          const {reading}=byEndpoint[i].get(key);
          const value=link(number(reading.value,metric),metricLink(run.id,reading.metricId,r.model.id));
          value.title=metric.definition;
          tr.insertCell().append(value);
        }
      }
      overlap.append(both);
    }
    // A common protocol alone is insufficient for a head-to-head. Preserve
    // raw reports separately and never align timing, estimates or averages.
    const direct=selected.map((r,i)=>{
      const eligible=new Set(r.inputs.filter(x=>x.kind==="observed" && x.metricId===x.sourceMetricId)
        .map(x=>[x.family,x.metricId].join("/")));
      const map=new Map();
      for(const observation of byEndpoint[i].values()){
        const {run,reading,metric}=observation;
        const key=[run.family,reading.metricId].join("/");
        if(!eligible.has(key)||metric.unit!=="%")continue;
        if(!map.has(key))map.set(key,[]);
        map.get(key).push(observation);
      }
      return map;
    });
    const disjoint=[...direct[0]].filter(([key,l])=>{
      const r=direct[1].get(key);
      return r && !l.some(a=>r.some(b=>a.run.id===b.run.id));
    });
    const separate=el("details","versus-details versus-separate");
    if(disjoint.length){
      separate.append(el("summary","",t("Same metric in different reports","相同指标，来自不同报告")+" · "+disjoint.length),
        el("p","versus-note",t("Each link opens a raw measurement. The protocol and percentage are shared, but the model setups and test dates can differ. No head-to-head winner is inferred.",
          "每个链接打开一项原始实测。双方使用同一评测指标，但配置与时间可能不同，不能据此认定同场胜负。")));
      separate.open=!common.length;
      const grid=el("table","versus-table");
      grid.append(table.tHead.cloneNode(true));
      const items=grid.createTBody();
      for(const [key,obs] of disjoint){
        const tr=items.insertRow(),title=el("th","",obs[0].metric.label);
        title.scope="row";tr.append(title);
        for(const [i,r] of selected.entries()){
          const cell=tr.insertCell();
          for(const {reading,run,metric} of direct[i].get(key)){
            const value=link(number(reading.value,metric),metricLink(run.id,reading.metricId,r.model.id));
            value.title=metric.definition;
            cell.append(value,el("small","",run.name));
          }
        }
      }
      separate.append(grid);
    }
    const sameClock=clocks.every(Boolean) && clocks[0].runId===clocks[1].runId &&
      clocks[0].metricId===clocks[1].metricId && clocks[0].cohort && clocks[0].cohort===clocks[1].cohort;
    if(clocks.every(Boolean) && !sameClock){
      const warning=tbody.insertRow(timingStart).insertCell();
      warning.colSpan=3;warning.className="versus-notice";
      warning.textContent=t("Timing conditions differ or are unverified. Do not compare these two speeds.",
        "未确认使用相同的计时和部署条件，以下两个延迟不能直接比快慢。");
    }
    const paths=el("div","versus-paths");
    paths.setAttribute("role","group");
    paths.setAttribute("aria-label",t("Compare original evidence","对照原始证据"));
    function jump(target,text){
      const b=action(text,"");
      const handle=target.querySelector("summary");
      b.addEventListener("click",()=>{
        target.open=true;
        handle.focus({preventScroll:true});
        body.scrollTop+=handle.getBoundingClientRect().top-body.getBoundingClientRect().top-6;
      });
      paths.append(b);
    }
    if(common.length)jump(overlap,t("Same report","同报告实测")+" · "+common.length);
    else paths.append(el("span","",t("No same-report measurements","无同报告共同实测")));
    if(disjoint.length)jump(separate,t("Different reports","跨报告同指标")+" · "+disjoint.length);
    jump(details,t("Behavior breakdown","逐项行为"));
    body.insertBefore(paths,bar.nextSibling);
    body.append(table,el("p","versus-note",explain),overlap);
    if(disjoint.length)body.append(separate);
    body.append(details);
    if(!modal.open)modal.showModal();
    body.scrollTop=0;
  }
  compare.addEventListener("click",()=>{
    if(ids.size===1){
      const search=root.querySelector("#board-search");
      search.focus({preventScroll:true});
      search.select();
      search.scrollIntoView({block:"center",behavior:"instant"});
    }else open();
  });
  modal.addEventListener("click",event=>{
    if(event.target.closest("a"))modal.close();
    const b=event.target.closest("[data-inspect]");
    if(b)api.showEvidence(b);
  });
  const releaseNav=()=>{if(modal.open && location.hash!=="#leaderboard")modal.close();};
  window.addEventListener("hashchange",releaseNav);
  window.addEventListener("popstate",releaseNav);
  root.querySelector("#board-evidence").addEventListener("click",event=>{
    if(modal.open && event.target.closest("a") && !event.target.closest("a[target]"))modal.close();
  });
  modal.addEventListener("close",()=>{
    const url=new URL(location.href);
    if(!url.searchParams.has("versus"))return;
    url.searchParams.delete("versus");url.searchParams.delete("revision");
    if(ids.size)url.searchParams.set("pick",[...ids].join(","));
    history.replaceState(history.state,"",url);
    window.dispatchEvent(new CustomEvent("atlas:boardchange",{detail:url.href}));
  });
  function restore(){
    const query=new URLSearchParams(location.search);
    const compareNow=query.get("versus") && (!location.hash || location.hash==="#leaderboard");
    const param=compareNow?query.get("versus"):query.get("pick");
    if(!param)return;
    ids.clear();
    for(const id of param.split(",").slice(0,2))if(permitted(atlasRows().get(id)))ids.add(id);
    sync();
    if(compareNow && ids.size===2)open();
    else if(ids.size!==param.split(",").length || compareNow){
      const status=root.querySelector("#board-count");
      status.append(t(" · A shared record is unavailable in this release."," · 分享的记录在此版本中不可用。"));
    }
  }
  return {addCheck,sync,restore,selection:()=>[...ids]};
};
