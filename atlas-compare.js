"use strict";

// Match only original, numeric cells from these exact records. Reprints,
// transfer estimates and a second view of the same raw cell are not co-tests.
globalThis.atlasPairEvidence = function atlasPairEvidence(selected, runs, metrics, zh, editions) {
  const byEndpoint=selected.map(r=>{
    const seen=new Map();
    for(const items of Object.values(r.model.evidence))for(const reading of items){
      const run=runs.get(reading.runId),metric=metrics[reading.metricId];
      const source=run?.rows.find(row=>row.model===r.model.id);
      if(!source||source.citedFromRun||!metric||!Number.isFinite(reading.value))continue;
      if(source.values[run.metrics.indexOf(reading.metricId)]!==reading.value)continue;
      if(editions?.archivedCell(run.id,r.model.id,reading.metricId))continue;
      seen.set(run.id+"/"+reading.metricId,{run,metric,reading});
    }
    return seen;
  });
  const [a,b]=selected.map(r=>r.model.id);
  const common=[];
  if(a!==b)for(const [key,left] of byEndpoint[0]){
    const right=byEndpoint[1].get(key);
    if(!right)continue;
    const {run,metric,reading:{metricId}}=left;
    const verdict=atlasConditions.compare(run,metricId,a,b,zh);
    common.push({key,run,metric,metricId,values:[left.reading.value,right.reading.value],
      timing:atlasConditions.isTimeMetric(metricId),verdict});
  }
  common.sort((a,b)=>a.key.localeCompare(b.key,"en"));
  return {common,byEndpoint};
};

// One comparison per registered condition represented on either side. Keep
// raw shared experiments separate from the conditions used by the composite.
// A repeated report is never an extra vote. A pooled statistic is never
// unpacked into invented per-condition observations.
globalThis.atlasHeadToHead = function atlasHeadToHead(selected, evidence){
  const rows=[];
  const index=selected.map((r,i)=>{
    const slots=new Map();
    for(const input of r.inputs){
      const ids=input.combinedBehaviors||[input.scenarioId];
      const used=input.repeatSelection?.usedRunIds||[input.runId];
      const raw=input.kind==="observed" && !input.combinedBehaviors && !input.components?.length &&
        input.sourceMetricId===input.metricId ? used.map(run=>evidence.byEndpoint[i].get(run+"/"+input.metricId)).filter(Boolean):[];
      for(const id of ids){
        const key=id+"/"+input.conditionIndex;
        slots.set(key,{input,raw});
      }
    }
    return slots;
  });
  const counts={matched:0,reports:0,one:0,other:0};
  for(const key of new Set(index.flatMap(s=>[...s.keys()]))){
    const [left,right]=index.map(map=>map.get(key)),a=left?.input,b=right?.input;
    const comparable=left?.raw.length && right?.raw.length && a.family===b.family &&
      a.metricId===b.metricId && a.scope===b.scope && selected[0].model.id!==selected[1].model.id;
    const joint=comparable?evidence.common.filter(m=>m.metricId===a.metricId &&
      [left,right].every(c=>c.raw.some(x=>x.run.id===m.run.id))):[];
    const exact=joint.filter(m=>m.verdict.status==="matched");
    let category="other",reason="protocol";
    if([left,right].some(c=>c?.input.combinedBehaviors)){reason="aggregate";}
    else if([left,right].some(c=>c?.input.kind==="estimated")){reason="estimate";}
    else if(!a||!b){category="one";reason="one";}
    else if(!left.raw.length || !right.raw.length){reason="derived";}
    else if(a.scope!==b.scope){reason="subset";}
    else if(exact.length){category="matched";reason="matched";}
    else if(comparable && !joint.length){category="reports";reason="reports";}
    else if(joint.length){reason="conditions";}
    counts[category]++;
    rows.push({key,category,reason,joint,exact,sides:[left,right]});
  }
  return {rows,counts};
};

// Compare two actual scored records. A shared link pins both configurations and
// the score policy, so changing a filter cannot silently pick a different size.
globalThis.createAtlasComparison = function createAtlasComparison(api) {
  const {root, state, atlasRows, ranking, t, el, action, link, displayName, configLabel, dimensions, measuredAbilities,
    metricLink, recordDetails, inspect, number, timings, scoreText, data, runs} = api;
  const zh=document.documentElement.lang==="zh-CN";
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
  const permitted = row => (row?.rank || row?.tier==="evidence") && atlasRecordTrack(row.model)==="release";
  // Only share the literal model identity. A release family may include
  // different sizes or versions, which must keep their individual names.
  function commonModel(selected) {
    if (selected.length !== 2) return "";
    const [a,b] = selected.map(row=>row.model);
    const left=configLabel(a),right=configLabel(b);
    return a.id===b.id && left && right && left!==right ? a.name : "";
  }
  function sync() {
    for (const id of ids) if (!permitted(atlasRows().get(id))) ids.delete(id);
    const active = state.board === "atlas" && state.axis === "overall";
    bar.hidden = !active || !ids.size;
    compare.disabled = !ids.size;
    compare.textContent=ids.size===1?t("Find a model","查找模型"):t("Compare","对比");
    root.classList.toggle("has-selection", !bar.hidden);
    const selected=rows(), shared=commonModel(selected);
    const prompt=ids.size===1?t("Pick one more","再选一个"):t("Compare two","双模型对比");
    chosen.replaceChildren(el("strong",shared?"":"versus-prompt",shared||prompt));
    for (const row of selected) {
      const b = action("","versus-choice");
      const name=displayName(row.model);
      b.append(el("span","",shared?configLabel(row.model):name),el("span","","×"));
      b.title=name;
      b.setAttribute("aria-label",t("Remove ","移除 ")+name);
      b.addEventListener("click",event=>{ids.delete(row.id);afterRemoval(event);});
      chosen.append(b);
    }
    for(const box of root.querySelectorAll("input[data-compare-record]")){
      box.checked=ids.has(box.dataset.compareRecord);
      box.disabled=!box.checked && ids.size>=2;
      box.closest("tr,.awaiting-record").classList.toggle("comparison-selected",box.checked);
    }
  }
  const radarKeys=["radarAxes","radarScale","radarMean"];
  const comparisonKeys=["versus","revision","vsView","vsStatus","vsRun","vsTiming",...radarKeys];
  function saveSelection(){
    root.querySelector("#pick-warning")?.remove();
    const url=new URL(location.href);
    if(url.searchParams.has("versus"))for(const name of comparisonKeys)url.searchParams.delete(name);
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
  function afterRemoval(event){
    sync();saveSelection();
    // Keyboard activation destroys or hides the focused button. Put the next
    // action in reach without opening a touch keyboard on pointer activation.
    if(event.detail===0){
      const next=ids.size?compare:root.querySelector("#board-search");
      next.focus({preventScroll:true});
      if(!ids.size)next.scrollIntoView({block:"center",behavior:"instant"});
    }
  }
  reset.addEventListener("click",event=>{ids.clear();afterRemoval(event);});
  function shareLink(){
    const url=new URL(location.href);
    url.search=new URLSearchParams({versus:[...ids].join(","),basis:state.basis,repeats:state.repeats,revision:data.revision});
    url.hash="leaderboard";
    return url.href;
  }
  function open(){
    const selected=rows();
    if(selected.length!==2)return;
    const url=new URL(shareLink());
    if(state.clock)url.searchParams.set("clock",state.clock);
    const bar=el("div","versus-actions");
    const explain=t("Each column shows one setting. A dash marks a missing result. Measured zeros appear as 0.",
      "每列固定一个配置。横线表示缺少计分结果，实测零分会显示为 0。");
    const sourcePolicy=state.basis==="measured"?t("Measured only","仅实测"):t("Measured + estimated","实测＋推算");
    const repeats=state.repeats==="mean"?t("Report mean","报告均值"):t("Latest report","最新报告");
    const copy=action(t("Copy link","复制链接"),"versus-primary");
    const fallback=el("input","versus-url");
    fallback.readOnly=true;fallback.hidden=true;fallback.value=url.href;fallback.setAttribute("aria-label",t("Comparison link","对比链接"));
    const back=action(t("↑ Overview","↑ 对比概览"),"board-clear");
    back.hidden=true;
    head.replaceChildren(title,back,copy,close);
    const params=new URLSearchParams(location.search);
    const prefs=new URLSearchParams();
    if(params.has("versus") && params.get("vsView")==="radar"){
      for(const [key,value] of [["radarAxes","7"],["radarScale","relative"],["radarMean","off"]])
        if(params.get(key)===value)prefs.set(key,value);
    }
    function saveSection(section,{status,run,timing}={}){
      for(const key of ["vsView","vsStatus","vsRun","vsTiming",...radarKeys])url.searchParams.delete(key);
      if(section==="radar")for(const [key,value] of prefs)url.searchParams.set(key,value);
      if(section)url.searchParams.set("vsView",section);
      if(status && status!=="all")url.searchParams.set("vsStatus",status);
      if(run)url.searchParams.set("vsRun",run);
      if(timing)url.searchParams.set("vsTiming","1");
      fallback.value=url.href;
      fallback.hidden=true;copy.disabled=false;
      copy.textContent=t("Copy link","复制链接");
    }
    let focused=null;
    function showHeader(){
      const moved=!!focused || body.scrollTop>145;
      back.hidden=!moved;
      title.classList.toggle("sr-only",moved);
    }
    function overview(){
      focused=null;
      for(const element of body.children)element.hidden=false;
      radar.open=false;
      evidence.open=false;
      body.scrollTop=0;
      saveSection("");
      showHeader();
      copy.focus({preventScroll:true});
    }
    back.addEventListener("click",overview);
    body.onscroll=showHeader;
    copy.addEventListener("click",async()=>{
      try {await navigator.clipboard.writeText(url.href);copy.textContent=t("Copied","已复制");}
      catch {fallback.hidden=false;fallback.focus();fallback.select();}
    });
    bar.append(el("span","",sourcePolicy+" · "+repeats+" · "+data.revision),fallback);
    body.replaceChildren(bar);
    const original=new URLSearchParams(location.search).get("revision");
    if(original && original!==data.revision)
      body.append(el("p","versus-notice",t("This link was shared on an earlier release. Values below use the latest snapshot.",
        "此链接来自旧版，下方显示最新快照中的成绩。")));
    const shared=commonModel(selected);
    function comparisonTable(){
      const table=el("table","versus-table");
      if(shared)table.createCaption().textContent=shared;
      const header=table.createTHead().insertRow();
      header.append(el("th","",t("Metric","指标")));
      for (const r of selected){
        const name=displayName(r.model);
        const th=el("th","",shared?configLabel(r.model):name);
        th.scope="col";
        if(shared)th.setAttribute("aria-label",name);
        const extra=recordDetails(r).filter(label=>!name.toLowerCase().includes(label.toLowerCase()));
        if(extra.length)th.append(el("small","",extra.join(" · ")));
        header.append(th);
      }
      return table;
    }
    const table=comparisonTable();
    const tbody=table.createTBody();
    const line=(name,fn,cls="")=>{
      const tr=tbody.insertRow();tr.className=cls;
      const th=el("th","",name);th.scope="row";tr.append(th);
      for(const r of selected)fn(tr.insertCell(),r);
    };
    line(t("Atlas score","Atlas 综合分"),(cell,r)=>{
      const score=inspect(r.model,"atlas-score","overall",r.inputs.length?scoreText(r.score,r.estimatedCount):t("Unranked","未排名"));
      cell.append(score,el("small","",r.inputs.length?measuredAbilities(r):t("Evidence credit only","仅实测背书")));
    },"versus-summary");
    line(t("Performance + credit","表现分＋背书分"),(cell,r)=>{
      cell.textContent=r.inputs.length?(r.measuredPerformance+r.estimatedPerformance).toFixed(3)+" + "+r.coverageCredit.toFixed(3):
        t("Test credit only","仅实测背书");
      cell.append(el("small","",(100*r.measuredWeight).toFixed(1)+"%"+t(" measured by weight"," 实测权重覆盖")));
    });
    line(t("Scored behaviors","可计分行为"),(cell,r)=>{
      const covered=Object.values(r.abilities).reduce((n,a)=>n+a.coveredScenarios,0);
      const total=Object.values(r.abilities).reduce((n,a)=>n+a.scenarios.length,0);
      cell.append(el("strong","",covered+" / "+total));
      if (r.inputs.some(i=>i.combinedBehaviors))cell.append(el("small","",t("Includes two scored together","含两项合计")));
      if(r.estimatedCount)cell.append(el("small","",r.estimatedCount+t(" estimated inputs"," 个推算输入")));
    });

    for(const axis of ranking.boardScoreAxes){
      line(dimensions[axis],(cell,r)=>{
        const a=r.abilities[axis];
        if(a.otherRecords?.length && !a.inputs.length && !a.measuredEvidence.length){cell.append(api.creditButton(r,axis));return;}
        if(!Number.isFinite(a.score)){cell.append("—",el("small","",t("No score","暂无分数")));return;}
        if(!a.inputs.length){cell.append(api.creditButton(r,axis));return;}
        const estimated=a.inputs.some(i=>i.kind==="estimated");
        const label=a.inputs.some(i=>i.jointFloor)?t("Lower bound","单项下限"):estimated?t("Includes estimate","含推算"):t("Measured","实测");
        cell.append(inspect(r.model,"atlas-ability",axis,scoreText(a.score,estimated)),el("small","",label+" · "+a.coveredScenarios+"/"+a.scenarios.length+t(" behaviors"," 个行为")));
        const meter=el("span","versus-meter");
        meter.style.setProperty("--share",Math.max(0,Math.min(100,a.score))+"%");
        meter.setAttribute("aria-hidden","true");cell.append(meter);
      });
    }
    const clocks=selected.map(r=>timings.get(r.id));
    const timingStart=tbody.rows.length;
    line(t("Latency (s) · not scored","延迟（秒）· 仅供参考，不计分")+" · "+api.clocks[state.clock],(cell,r)=>{
      const item=timings.get(r.id);
      if(!item){cell.textContent="—";return;}
      cell.append(link(number(item.value,item.metric),metricLink(item.runId,item.metricId,r.model.id)),
        el("small","",item.metric.label+" · "+(item.run.short||item.run.name)));
    },"versus-timing");
    if(clocks.some(Boolean))line(t("Timing context","计时条件"),(cell,r)=>{
      const item=timings.get(r.id);
      cell.textContent=item?item.configuration||t("See linked setup","见原始测试条件"):"—";
    });
    const details=el("details","versus-details");
    details.append(el("summary","",t("Behavior scores and original reports","逐项行为得分和原始报告")));
    const detailTable=comparisonTable();
    const detailBody=detailTable.createTBody();
    for(const metric of new Set(ranking.meanPolicies.map(p=>p.metricId))){
      const claims=selected.map(r=>r.means.find(c=>c.metricId===metric));
      if(!claims.some(Boolean))continue;
      const tr=detailBody.insertRow();
      tr.dataset.reportedMean=metric;
      const label=el("th","",data.metrics[metric].label);
      label.scope="row";
      label.append(el("small","versus-diff",t("Reported mean","报告均值")));
      tr.append(label);
      claims.forEach((claim,i)=>{
        const td=tr.insertCell();
        if(!claim){td.textContent="—";return;}
        td.append(link(number(claim.raw,data.metrics[claim.metricId]),
          metricLink(claim.runId,claim.metricId,selected[i].model.id)));
        const text=claim.status==="combined" ? "+"+claim.awarded.toFixed(3)+t(" composite points once"," 分合计一次") :
          claim.status==="floor" ? t("Joint floor counted once +","合计下限仅计一次 +")+claim.awarded.toFixed(3) :
          claim.status==="bounds" ? claim.limits.map(n=>n.toFixed(2)).join("–")+t(" points · excluded"," 分 · 未计入") :
          t("No additional points","不另加分");
        td.append(el("small","",text));
      });
    }
    for(const axis of ranking.boardScoreAxes)for(const s of selected[0].abilities[axis].scenarios){
      const tr=detailBody.insertRow();
      const th=el("th","",t(...s.label));th.scope="row";tr.append(th);
      const records=selected.map(r=>r.abilities[axis].scenarios.find(v=>v.id===s.id));
      const inputs=records.map(o=>o.inputs);
      const flat=inputs.flat();
      let status;
      if(flat.some(i=>i.kind==="estimated"))status=t("Includes estimate","含推算");
      else if(flat.some(i=>i.repeatSelection?.usedRunIds.length>1))status=t("Report mean","复测平均");
      else if(inputs.every(items=>items.length)){
        const tests=inputs.map(items=>items.map(i=>i.family+"."+i.metricId).sort().join("/"));
        const sources=inputs.map(items=>items.map(i=>i.sourceRunId+"/"+i.sourceMetricId).sort().join("/"));
        if(tests[0]!==tests[1])status=t("Different tests","评测口径不同");
        else if(sources[0]!==sources[1])status=t("Different reports","不同报告");
        else{
          const pair=selected.map(r=>r.model.id);
          const checks=inputs[0].map(i=>atlasConditions.compare(runs.get(i.sourceRunId),i.sourceMetricId,...pair,zh));
          status=pair[0]!==pair[1] && checks.every(v=>v.status==="matched")?t("Matched","协议匹配")
            :t("Check conditions","须核实条件");
        }
      }
      if(status)th.append(el("small","versus-diff",status));
      records.forEach((record,i)=>{
        const td=tr.insertCell();
        if(record.combinedId){td.append(el("small","",t("Included in the pair only","仅按合计计入")));return;}
        if(!record.inputs.length){td.textContent="—";return;}
        td.append(el("strong","",scoreText(record.score,record.inputs.some(v=>v.kind==="estimated"))));
        for(const reading of record.inputs){
          const repeats=reading.repeatSelection;
          const sourceIds=repeats?.usedRunIds.length?repeats.usedRunIds:[reading.sourceRunId];
          if(sourceIds.length>1)td.append(el("small","mean-count",t("Mean of ","平均 · ")+sourceIds.length+t(" reports"," 份报告")));
          for(const id of sourceIds){
            const run=runs.get(id);
            if(!run)continue;
            const item=repeats?.readings.find(x=>x.runId===id);
            const name=(reading.kind==="estimated"?t("Estimate via ","推算自 "):"")+(run.short||run.name);
            if(reading.components?.length){
              const note=el("small","",name+" · ");
              for(const [part,c] of reading.components.entries()){
                if(part)note.append(" / ");
                const metric=data.metrics[c.metricId];
                note.append(link(metric.label+" "+number(c.value,metric),metricLink(c.runId,c.metricId,selected[i].model.id)));
              }
              td.append(note);
              continue;
            }
            const source=link(name,metricLink(run.id,item?.metricId||reading.sourceMetricId,selected[i].model.id));
            const caption=el("small","");
            if(record.testCount>1 && !item){
              const metric=data.metrics[reading.metricId];
              caption.append(metric.label+" "+number(reading.raw,metric)+" · ");
            }
            if(item && sourceIds.length>1)caption.append(number(item.value,data.metrics[item.metricId])+" · ");
            caption.append(source);td.append(caption);
          }
        }
      });
    }
    details.append(el("p","versus-note",t("A dash means no performance score for this behavior. Scores based on different tests, report means or estimates are flagged.",
      "横线表示该行为暂无表现分。不同评测、复测均值和含推算的结果均单独标记。")),detailTable);
    const overlap=el("details","versus-details versus-common");
    const {common,byEndpoint}=atlasPairEvidence(selected,runs,data.metrics,zh,api.editions);
    const comparison=atlasHeadToHead(selected,{common,byEndpoint});
    const categories={matched:t("Matched tests","同场可比"),reports:t("Across reports","跨报告同指标"),
      one:t("One side only","仅一方有分项"),other:t("Not comparable","不可直接比较")};
    const explanations={
      aggregate:t("A combined result constrains multiple behaviors. No separate rate was reported.","合计结果约束多个行为，没有独立公布的分项值。"),
      estimate:t("At least one input is an estimate. It cannot establish a head-to-head result.","至少一方是推算，不能作为共同实测。"),
      one:t("Only one setting has an admitted input for this condition. A gap does not establish failure.","这个条件只有一方有准入结果，缺项不能判负。"),
      derived:t("One input is derived from components. Check its source before comparing.","有一方是由组成项还原的结果，请先核对来源。"),
      subset:t("Different fractions of the task set were evaluated.","两侧覆盖的任务比例不同。"),
      matched:t("Only common experiments with matched conditions are shown here.","这里只展示双方参与且协议匹配的共同实验。"),
      reports:t("The metric is shared. Samples, judges or settings can differ between reports.","协议和指标相同，跨报告样本、裁判或配置可能不同。"),
      protocol:t("The selected protocols or tested settings are different.","所选协议或测试条件不同。")
    };
    const summaryBox=el("section","duel-overview");
    const intro=el("div","duel-intro");
    intro.append(el("strong","",t("Head-to-head","直接对比")),el("span","",t("Conditions used in either score","两侧任一方计分的条件")));
    const facts=el("div","duel-counts");
    const evidence=el("details","versus-details duel-evidence");
    evidence.append(el("summary","",t("Head-to-head · scored conditions","直接对比 · 计分条件")));
    const switches=el("div","joint-choices duel-filters");
    switches.setAttribute("role","group");
    switches.setAttribute("aria-label",t("Select comparison type","选择对比类型"));
    const conditionGrid=comparisonTable(),entries=[];
    const subtitle=el("p","versus-note",t("One row per condition. Only matched measurements from the same experiment allow a direct comparison. Lower is better for ↓. See shared experiments for diagnostic metrics and timings.",
      "每个条件一行。仅同场且协议匹配的实测可直接对比。↓ 表示越低越好。共同实验页还包含诊断指标与计时。"));
    for(const item of comparison.rows){
      const [id,index]=item.key.split("/"),spec=atlasInsights.contracts[id],part=spec.conditions[Number(index)];
      const section=conditionGrid.createTBody(),tr=section.insertRow();
      section.dataset.conditionKey=item.key;
      section.dataset.pairType=item.category;
      const label=el("th","",t(...part.name));
      label.scope="row";
      label.append(el("small","",categories[item.category]));
      tr.append(label);
      for(const [i,side] of item.sides.entries()){
        const cell=tr.insertCell();
        if(!side){cell.append("—");continue;}
        const raw=item.category==="matched"?item.exact.map(v=>byEndpoint[i].get(v.key)):side.raw;
        if(!raw.length){
          const name=side.input.kind==="estimated"?t("Estimated","推算"):side.input.combinedBehaviors?t("Combined","合计"):t("Derived","折算");
          const inspectKey=side.input.combinedBehaviors?"atlas-score":"atlas-ability";
          cell.append(inspect(selected[i].model,inspectKey,inspectKey==="atlas-score"?"overall":spec.axis,name));
        }
        for(const {reading,run,metric} of raw){
          const value=link(number(reading.value,metric),metricLink(run.id,reading.metricId,selected[i].model.id));
          value.title=metric.definition;
          cell.append(value,el("small","",(metric.direction==="down"?"↓ ":"")+run.short+" · "+metric.label));
        }
      }
      const note=section.insertRow().insertCell();
      note.colSpan=3;note.className="joint-reason";
      note.textContent=item.reason==="conditions"?item.joint.map(x=>x.verdict.reason).join(" "):explanations[item.reason];
      if(item.category==="matched")note.append(" ",item.exact[0].verdict.reason);
      entries.push([section,item.category]);
    }
    function showEvidenceType(category="all"){
      const key=Object.hasOwn(categories,category)&&comparison.counts[category]>0?category:"all";
      for(const [block,type] of entries)block.hidden=key!=="all"&&key!==type;
      for(const button of switches.children)button.setAttribute("aria-pressed",String(button.dataset.pairFilter===key));
      saveSection("evidence",{status:key});
    }
    for(const [key,name] of Object.entries({all:t("All","全部"),...categories})){
      const count=key==="all"?comparison.rows.length:comparison.counts[key];
      const filter=action(name+" · "+count,"");
      filter.dataset.pairFilter=key;
      filter.disabled=!count;
      filter.addEventListener("click",()=>showEvidenceType(key));
      switches.append(filter);
      if(key==="all")continue;
      const fact=action("","");
      fact.dataset.pairCategory=key;
      fact.disabled=!count;
      fact.append(el("strong","",String(count)),el("span","",name));
      fact.onclick=()=>{showEvidenceType(key);goTo(evidence);};
      facts.append(fact);
    }
    const warning=comparison.counts.matched?t("Compare only the matched conditions. Counts do not indicate wins.",
      "只在同场可比的条件下比较。数量不表示胜场。"):t("No matched condition supports a direct win claim. Compare coverage and the individual reports.",
        "没有同场可比的计分条件，不能据此判定直接胜负。请核对覆盖范围和原始报告。");
    if(comparison.rows.length){
      summaryBox.append(intro,facts,el("p","versus-note",warning));
      evidence.append(switches,subtitle,conditionGrid);
    }else{
      const emptyInfo=t("Both settings have test evidence only. Open either record to inspect its reported measurements.",
        "两项配置目前只有实测背书，均没有可直接比较的计分结果。可查看各自的原始实测。");
      summaryBox.append(el("p","versus-note",emptyInfo));
      evidence.append(el("p","versus-note",emptyInfo));
      const links=el("div","versus-paths");
      for(const row of selected)links.append(inspect(row.model,"model","",displayName(row.model)));
      evidence.append(links);
    }
    const matched=common.filter(item=>item.verdict.status==="matched").length;
    const summary=el("summary","",t("Same experiment and metric","同一实验的同一指标")+" · "+common.length);
    overlap.append(summary,el("p","versus-note",common.length?t(
      "Only matched protocols support a direct comparison for that metric. Each result describes its tested setting.",
      "仅协议匹配的指标可直接比较，结论限于各自受测配置。"):t(
      "No shared original measurements for these settings. Atlas scores can reflect different test coverage.",
      "所选配置没有共同的原始实测。综合分差异可能来自测项覆盖范围。")));
    let showConditions;
    if(common.length){
      const filterPanel=el("div","joint-filters");
      const choices=el("div","joint-choices");
      choices.setAttribute("role","group");
      choices.setAttribute("aria-label",t("Protocol checks","协议条件检查"));
      const counts={all:common.length,matched:0,conditional:0,different:0,insufficient:0};
      const names={all:t("All","全部"),matched:t("Matched","协议匹配"),conditional:t("Conditional","附条件"),
        different:t("Different","条件不同"),insufficient:t("Unverified","证据不足")};
      const reports=new Map();
      for(const item of common){
        counts[item.verdict.status]++;
        reports.set(item.run.id,item.run);
      }
      const experiment=el("select","joint-run"),time=el("input","joint-timing");
      experiment.setAttribute("aria-label",t("Filter by experiment","按实验筛选"));
      experiment.add(new Option(t("All experiments","全部实验"),""));
      for(const run of reports.values())experiment.add(new Option(run.name,run.id));
      time.type="checkbox";
      const only=el("label","joint-clock");
      only.append(time,t("Timing only","只看计时"));
      const line=el("div","joint-row"),result=el("output","joint-count");
      const reset=action(t("Reset","重置"),"board-clear");
      if(reports.size>1)line.append(experiment);
      if(common.some(x=>x.timing))line.append(only);
      line.append(result,reset);
      filterPanel.append(choices,line);
      const both=comparisonTable();
      both.classList.add("joint-grid");
      const filters=action(t("↑ Filters","↑ 筛选"),"board-clear");
      filters.addEventListener("click",()=>goTo(overlap));
      both.tHead.rows[0].cells[0].replaceChildren(filters);
      const emptyMessage=t("No measurements match these conditions. Reset to see all shared results.",
        "没有符合这些条件的实测。重置可查看全部共同结果。");
      const noMatches=el("p","versus-note",emptyMessage);
      noMatches.setAttribute("role","status");
      const directions={up:t("↑ Higher is better","↑ 越高越好"),down:t("↓ Lower is better","↓ 越低越好"),
        descriptive:t("Descriptive only","仅描述现象")};
      const entries=common.map(item=>{
        const {run,metric,metricId,values,verdict}=item;
        const block=both.createTBody(),tr=block.insertRow(),name=el("th","",metric.label);
        block.dataset.joint=item.key;
        block.dataset.verdict=verdict.status;
        name.scope="row";
        name.append(el("small","",run.short||run.name));
        if(verdict.status==="matched" || metric.direction==="descriptive")
          name.append(el("small","direction-note",directions[metric.direction]));
        tr.append(name);
        for(const [i,r] of selected.entries()){
          const value=link(number(values[i],metric),metricLink(run.id,metricId,r.model.id));
          value.title=metric.definition;
          tr.insertCell().append(value);
        }
        const reason=block.insertRow().insertCell();
        reason.colSpan=3;reason.className="joint-reason";
        reason.append(el("strong","",verdict.label)," ",verdict.reason);
        return {block,item};
      });
      let selectedStatus="all";
      function applyConditions(){
        noMatches.textContent=emptyMessage;
        let count=0;
        for(const {block,item} of entries){
          block.hidden=(selectedStatus!=="all" && item.verdict.status!==selectedStatus)
            || (!!experiment.value && item.run.id!==experiment.value) || (time.checked && !item.timing);
          if(!block.hidden)count++;
        }
        for(const button of choices.children)button.setAttribute("aria-pressed",String(selectedStatus===button.dataset.status));
        result.textContent=count+" / "+common.length;
        both.hidden=!count;
        noMatches.hidden=!!count;
        reset.hidden=selectedStatus==="all"&&!experiment.value&&!time.checked;
        saveSection("joint",{status:selectedStatus,run:experiment.value,timing:time.checked});
      }
      showConditions=(status="all",run="",timing=false)=>{
        const stale=(status&&!Object.hasOwn(counts,status)) || (run&&!reports.has(run)) ||
          (timing&&!common.some(x=>x.timing));
        selectedStatus=Object.hasOwn(counts,status)?status:"all";
        experiment.value=reports.has(run)?run:"";
        time.checked=timing && common.some(x=>x.timing);
        applyConditions();
        if(stale){
          // An obsolete shared experiment must never silently broaden to all runs.
          both.hidden=true;
          for(const {block} of entries)block.hidden=true;
          copy.disabled=true;
          result.textContent="0 / "+common.length;
          reset.hidden=noMatches.hidden=false;
          noMatches.textContent=t("The linked experiment or filter is unavailable for these settings. Reset to see the current shared measurements.",
            "分享链接中的实验或条件已不适用于这两个配置。重置后可查看当前共同实测。");
        }
      };
      for(const [key,n] of Object.entries(counts)){
        if(!n && key!=="matched")continue;
        const button=action(names[key]+" · "+n,"");
        button.dataset.status=key;
        button.setAttribute("aria-pressed",String(key==="all"));
        button.addEventListener("click",()=>{selectedStatus=key;applyConditions();});
        choices.append(button);
      }
      experiment.addEventListener("change",applyConditions);
      time.addEventListener("change",applyConditions);
      reset.addEventListener("click",()=>{showConditions();choices.firstChild.focus({preventScroll:true});});
      result.textContent=common.length+" / "+common.length;
      reset.hidden=noMatches.hidden=true;
      overlap.append(filterPanel,both,noMatches);
    }
    // A common protocol alone is insufficient for a head-to-head. Preserve
    // raw reports separately and never align timing, estimates or averages.
    const disjoint=comparison.rows.filter(row=>row.category==="reports");
    const separate=el("details","versus-details versus-separate");
    if(disjoint.length){
      separate.append(el("summary","",t("Same metric in different reports","相同指标，来自不同报告")+" · "+disjoint.length),
        el("p","versus-note",t("Each link opens a raw measurement. Reports share a metric and protocol. Settings and dates can differ, so these results cannot establish a direct winner.",
          "每个链接打开一项原始实测。双方使用同一评测指标，但配置与时间可能不同，不能据此认定同场胜负。")));
      separate.open=!common.length;
      const grid=comparisonTable();
      const items=grid.createTBody();
      for(const {sides} of disjoint){
        const obs=sides[0].raw;
        const tr=items.insertRow(),title=el("th","",obs[0].metric.label);
        title.scope="row";tr.append(title);
        for(const [i,r] of selected.entries()){
          const cell=tr.insertCell();
          for(const {reading,run,metric} of sides[i].raw){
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
    const radar=el("details","versus-details versus-radar");
    const onChange=values=>{
      for(const [key,value] of Object.entries(values))if(value)prefs.set(key,value);else prefs.delete(key);
      saveSection("radar");
    };
    radar.append(el("summary","",t("Overlay ability profiles","叠加对比能力雷达图")),
      api.profileChart(selected,{params:prefs,onChange}));
    const paths=el("div","versus-paths");
    paths.setAttribute("role","group");
    paths.setAttribute("aria-label",t("Comparison views","对比视图"));
    function goTo(target){
      focused=target;
      for(const element of body.children)element.hidden=element!==target && element!==bar && !element.classList.contains("versus-notice");
      target.open=true;
      body.scrollTop=0;
      showHeader();
      target.querySelector("summary").focus({preventScroll:true});
    }
    function jump(target,text,section,status){
      const b=action(text,"");
      b.dataset.jump=status||section;
      b.addEventListener("click",()=>{
        if(target===overlap)showConditions(status);
        else saveSection(section);
        goTo(target);
      });
      paths.append(b);
    }
    if(common.length){
      if(matched)jump(overlap,t("Matched","协议匹配")+" · "+matched+"/"+common.length,"joint","matched");
      else paths.append(el("span","",t("0 matched protocols","0 项确认可比")));
      jump(overlap,t("Same experiment","共同实测")+" · "+common.length,"joint");
    }else paths.append(el("span","",t("No shared measurements","无同实验共同实测")));
    if(disjoint.length)jump(separate,t("Different reports","跨报告同指标")+" · "+disjoint.length,"reports");
    jump(radar,t("Radar","雷达图"),"radar");
    jump(details,t("Behavior breakdown","逐项行为"),"behaviors");
    body.insertBefore(paths,bar.nextSibling);
    body.append(summaryBox,table,el("p","versus-note",explain),evidence,radar,overlap);
    if(disjoint.length)body.append(separate);
    body.append(details);
    for(const [target,section] of [[evidence,"evidence"],[overlap,"joint"],[separate,"reports"],[details,"behaviors"],[radar,"radar"]]){
      target.querySelector("summary")?.addEventListener("click",event=>{
        event.preventDefault();
        if(focused===target){overview();return;}
        if(target===overlap && showConditions)showConditions();
        else if(target===evidence)showEvidenceType();
        else saveSection(section);
        goTo(target);
      });
    }
    if(!modal.open)modal.showModal();
    body.scrollTop=0;
    showHeader();
    const section=params.has("versus") && params.get("vsView");
    if(section==="evidence"){
      showEvidenceType(params.get("vsStatus"));goTo(evidence);
    }else if(section==="joint" && showConditions){
      showConditions(params.get("vsStatus"),params.get("vsRun"),params.get("vsTiming")==="1");
      goTo(overlap);
    }else if(section==="radar"){
      saveSection(section);
      goTo(radar);
    }else if(section==="behaviors" || (section==="reports" && disjoint.length)){
      saveSection(section);
      goTo(section==="reports"?separate:details);
    }else if(section){
      bar.after(el("p","versus-notice",t("This shared evidence view is unavailable. Showing the two settings below.",
        "分享的证据视图当前不可用，以下保留两项受测配置。")));
    }
    const previous=history.state?.atlasComparison;
    if(previous && previous.ids===[...ids].join(",")){
      const target=body.querySelectorAll("a")[previous.source];
      if(target?.getClientRects().length)target.focus({preventScroll:true});
      body.scrollTop=previous.top;
    }
  }
  compare.addEventListener("click",()=>{
    if(ids.size===1){
      const search=root.querySelector("#board-search");
      search.focus({preventScroll:true});
      search.select();
      search.scrollIntoView({block:"center",behavior:"instant"});
    }else open();
  });
  // A source opens another document. Keep the exact comparison, filters and
  // position on the previous history entry, without adding them to the source.
  function preserveSourceReturn(event){
    const source=event.target.closest("a[href]");
    if(!source || source.target || event.defaultPrevented || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey)return false;
    const target=new URL(source.href),current=new URL(location.href);
    if(target.origin!==current.origin || target.pathname!==current.pathname || target.search===current.search)return false;
    const shared=new URL(body.querySelector(".versus-url").value);
    current.searchParams.delete("pick");
    for(const name of ["vsView","vsRun","vsStatus","vsTiming",...radarKeys])current.searchParams.delete(name);
    for(const [name,value] of shared.searchParams)current.searchParams.set(name,value);
    current.hash="leaderboard";
    const where={ids:[...ids].join(","),top:body.scrollTop,source:[...body.querySelectorAll("a")].indexOf(source)};
    history.replaceState({...history.state,atlasComparison:where},"",current);
    return true;
  }
  modal.addEventListener("click",event=>{
    if(event.target.closest("a") && !preserveSourceReturn(event) && !event.ctrlKey && !event.metaKey && !event.shiftKey)modal.close();
    const b=event.target.closest("[data-inspect]");
    if(b)api.showEvidence(b);
  });
  const releaseNav=()=>{if(modal.open && location.hash!=="#leaderboard")modal.close();};
  window.addEventListener("hashchange",releaseNav);
  window.addEventListener("popstate",releaseNav);
  root.querySelector("#board-evidence").addEventListener("click",event=>{
    if(modal.open && event.target.closest("a") && !event.target.closest("a[target]") &&
      !preserveSourceReturn(event) && !event.ctrlKey && !event.metaKey && !event.shiftKey)modal.close();
  });
  modal.addEventListener("close",()=>{
    const url=new URL(location.href);
    if(modal.open)return;
    if((document.activeElement===document.body || modal.contains(document.activeElement)) && !bar.hidden && bar.getClientRects().length)
      compare.focus({preventScroll:true});
    if(!url.searchParams.has("versus"))return;
    for(const key of comparisonKeys)url.searchParams.delete(key);
    if(ids.size)url.searchParams.set("pick",[...ids].join(","));
    const previous={...history.state};
    delete previous.atlasComparison;
    history.replaceState(previous,"",url);
    window.dispatchEvent(new CustomEvent("atlas:boardchange",{detail:url.href}));
  });
  function restore(){
    const query=new URLSearchParams(location.search);
    const compareNow=query.get("versus") && (!location.hash || location.hash==="#leaderboard");
    const param=compareNow?query.get("versus"):query.get("pick");
    if(!param)return;
    ids.clear();
    const redirects=globalThis.DUPLEX_ATLAS?.recordRedirects;
    const requested=param.split(",").map(id=>Object.hasOwn(redirects||{},id)?redirects[id]:id);
    for(const id of requested.slice(0,2))if(permitted(atlasRows().get(id)))ids.add(id);
    sync();
    if(compareNow && ids.size===2 && requested.length===2)open();
    else if(ids.size!==requested.length || compareNow){
      saveSelection();
      const duplicate=ids.size===1 && requested.length===2 && requested[0]===requested[1];
      const note=el("span","policy-flag",duplicate
        ?t(" · Same setting twice. Pick a different second setting."," · 两侧是同一配置，请再选一个不同配置。")
        :requested.length>2?t(" · Only two settings can be compared. Review the selection."," · 只能对比两个配置，请检查已勾选项。")
        :t(" · Incomplete comparison. Check the selected settings."," · 对比配置不完整，请检查已勾选项。"));
      for(const id of new Set(requested)){
        const row=atlasRows().get(id);
        if(row?.tier!=="verification")continue;
        note.append(" ",link(displayName(row.model)+t(" · On hold"," · 待核验"),
          "?review="+encodeURIComponent(row.id)+"#verification"));
      }
      note.id="pick-warning";
      root.querySelector("#board-count").append(note);
    }
  }
  return {addCheck,sync,restore,selection:()=>[...ids]};
};
