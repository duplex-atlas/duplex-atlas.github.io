"use strict";

// Match only original, numeric cells from these exact records. Reprints,
// transfer estimates and a second view of the same raw cell are not co-tests.
globalThis.atlasPairEvidence = function atlasPairEvidence(selected, runs, metrics, zh) {
  const byEndpoint=selected.map(r=>{
    const seen=new Map();
    for(const items of Object.values(r.model.evidence))for(const reading of items){
      const run=runs.get(reading.runId),metric=metrics[reading.metricId];
      const source=run?.rows.find(row=>row.model===r.model.id);
      if(!source||source.citedFromRun||!metric||!Number.isFinite(reading.value))continue;
      if(source.values[run.metrics.indexOf(reading.metricId)]!==reading.value)continue;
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
  const permitted = row => row?.rank && atlasRecordTrack(row.model)==="release";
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
      box.closest("tr").classList.toggle("comparison-selected",box.checked);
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
    const bar=el("div","versus-actions");
    const explain=t("One record per column. A dash means no scored input, not a measured zero.",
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
      const score=inspect(r.model,"atlas-score","overall",scoreText(r.score,r.estimatedCount));
      cell.append(score,el("small","",r.inputs.length?measuredAbilities(r):t("Evidence credit only","仅实测背书")));
    },"versus-summary");
    line(t("Performance + credit","表现分＋背书分"),(cell,r)=>{
      cell.textContent=(r.measuredPerformance+r.estimatedPerformance).toFixed(3)+" + "+r.coverageCredit.toFixed(3);
      if (r.versionCredit) cell.append(el("small","",r.versionCredit.toFixed(3)+t(" credit from other settings"," 分来自同版其他配置背书")));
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
        if(a.versionCredit && !a.inputs.length){cell.append(api.creditButton(r,axis));return;}
        if(!Number.isFinite(a.score)){cell.append("—",el("small","",t("No score","暂无分数")));return;}
        if(!a.inputs.length){cell.append(api.creditButton(r,axis));return;}
        const estimated=a.inputs.some(i=>i.kind==="estimated");
        const label=a.inputs.some(i=>i.jointFloor)?t("Floor share","下限分摊"):estimated?t("Includes estimate","含推算"):t("Measured","实测");
        cell.append(inspect(r.model,"atlas-ability",axis,scoreText(a.score,estimated)),el("small","",label+" · "+a.coveredScenarios+"/"+a.scenarios.length+t(" behaviors"," 个行为")));
        const meter=el("span","versus-meter");
        meter.style.setProperty("--share",Math.max(0,Math.min(100,a.score))+"%");
        meter.setAttribute("aria-hidden","true");cell.append(meter);
      });
    }
    const clocks=selected.map(r=>timings.get(r.id));
    const timingStart=tbody.rows.length;
    line(t("Latency (s) · not scored","延迟（秒）· 仅供参考，不计分"),(cell,r)=>{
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
    for(const policy of ranking.meanPolicies){
      const claims=selected.map(r=>r.means.find(c=>c.id===policy.id));
      if(!claims.some(Boolean))continue;
      const tr=detailBody.insertRow();
      tr.dataset.reportedMean=policy.metricId;
      const label=el("th","",data.metrics[policy.metricId].label);
      label.scope="row";
      label.append(el("small","versus-diff",t("Reported mean","报告均值")));
      tr.append(label);
      claims.forEach((claim,i)=>{
        const td=tr.insertCell();
        if(!claim){td.textContent="—";return;}
        td.append(link(number(claim.raw,data.metrics[claim.metricId]),
          metricLink(claim.runId,claim.metricId,selected[i].model.id)));
        const text=claim.status==="combined" ? "+"+claim.limits[0].toFixed(3)+t(" composite points once"," 分合计一次") :
          claim.status==="floor" ? claim.limits.map(n=>n.toFixed(2)).join("–")+t(" · floor counted once +"," · 合计下限仅计一次 +")+claim.limits[0].toFixed(3) :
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
    const {common,byEndpoint}=atlasPairEvidence(selected,runs,data.metrics,zh);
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
      const grid=comparisonTable();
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
    body.append(table,el("p","versus-note",explain),radar,overlap);
    if(disjoint.length)body.append(separate);
    body.append(details);
    for(const [target,section] of [[overlap,"joint"],[separate,"reports"],[details,"behaviors"],[radar,"radar"]]){
      target.querySelector("summary")?.addEventListener("click",event=>{
        event.preventDefault();
        if(focused===target){overview();return;}
        if(target===overlap && showConditions)showConditions();
        else saveSection(section);
        goTo(target);
      });
    }
    if(!modal.open)modal.showModal();
    body.scrollTop=0;
    showHeader();
    const section=params.has("versus") && params.get("vsView");
    if(section==="joint" && showConditions){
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
    const requested=param.split(",");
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
      note.id="pick-warning";
      root.querySelector("#board-count").append(note);
    }
  }
  return {addCheck,sync,restore,selection:()=>[...ids]};
};
