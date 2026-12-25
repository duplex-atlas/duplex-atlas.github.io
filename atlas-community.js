"use strict";

// Set to the publisher's verified public HTTPS sponsor profile when it is live.
globalThis.atlasSupport = {donationUrl:null};

globalThis.renderAtlasCommunity = function renderAtlasCommunity(data, ranking, rows) {
  const zh = document.documentElement.lang === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const byId = id => document.getElementById(id);
  const node = (tag, value) => {
    const n = document.createElement(tag);
    if (value !== undefined) n.textContent = value;
    return n;
  };
  const link = (title, url) => Object.assign(node("a", title), {href:url});
  const records = rows.map(r=>({model:r.model,rank:r.rank,score:r.score}));
  for (const model of ranking.baselines) records.push({model,rank:null,score:null});
  const groups = groupAtlasVariants(rows,rows);
  renderAtlasEntry({data,ranking,groups,zh,t,node,link,byId});
  const tracks = {
    release:t("Release records","发布模型记录"), condition:t("Study-specific setup","研究专用配置"),
    wrapper:t("Evaluator pipeline","评测组装系统"), sweep:t("Parameter sweep","参数扫描"),
    unidentified:t("Unresolved version","版本待确认"), baseline:t("Research baseline","研究基线"),
    pending:t("Awaiting identity review","身份待审")
  };
  const wave=byId("leaderboard").querySelector(".atlas-wave");
  for(let i=0;i<76;i++){
    const bar=node("i");
    const x=i/75;
    const envelope=.08+.68*Math.exp(-Math.pow((x-.24)/.1,2))+.92*Math.exp(-Math.pow((x-.6)/.15,2))+.46*Math.exp(-Math.pow((x-.87)/.05,2));
    bar.style.setProperty("--h",(5+90*envelope*(.3+.7*Math.abs(Math.sin(i*1.83))))+"%");
    bar.style.setProperty("--wave","hsl("+(258-100*x)+" 86% 75%)");
    wave.append(bar);
  }
  const stats = [
    [groups.length,t("ranked releases","个发布模型上榜"),"#leaderboard"],
    [data.publishedTables.length,t("source tables","张来源表"),"#published"],
    [records.filter(r=>atlasRecordTrack(r.model)!=="release").length,t("research records","条研究记录"),"#records"]
  ];
  for (const [value,label,href] of stats) {
    const card=link("",href); card.append(node("strong",value),node("span",label)); byId("release-stats").append(card);
  }
  const smallRecords=matchMedia("(max-width:700px)");
  smallRecords.addEventListener("change",()=>{
    for(const box of byId("record-list").querySelectorAll("details"))box.open=!smallRecords.matches;
  });
  let exactRecord=null;
  function recordList() {
    const track=byId("record-track").value, query=byId("record-search").value.trim().toLowerCase();
    const matches=records.filter(({model})=>{
      if(exactRecord && model.id!==exactRecord && atlasVariantFor(model).id!==exactRecord)return false;
      return (exactRecord || atlasSearch.test([model.name,model.id,atlasVariantFor(model).id,model.boardConfig?.label,model.boardConfig?.labelZh,
          atlasVariantFor(model).name,atlasVariantFor(model).nameZh,model.profile.provider,...(model.profile.aliases||[])],query));
    });
    const visible=matches.filter(({model})=>{
      const k=atlasRecordTrack(model);
      return track==="research"?k!=="release":track==="all"||k===track;
    }).sort((a,b)=>a.model.name.localeCompare(b.model.name,"en") || (a.model.boardConfig?.id||"").localeCompare(b.model.boardConfig?.id||"","en"));
    byId("record-total").textContent=t(visible.length+" records",visible.length+" 条记录");
    const fragment=document.createDocumentFragment();
    for(const {model} of visible){
      const tr=node("tr"), name=node("th",model.name), label=model.boardConfig && ((zh && model.boardConfig.labelZh)||model.boardConfig.label);
      name.scope="row"; if(label)name.append(node("small",label));
      const evidence=node("td"), ids=model.boardConfig?.sourceIds || model.profile.sources || [];
      const references=[...new Set(ids)].map(id=>data.sources[id]).filter(Boolean);
      const sources=node("details");
      sources.open=!smallRecords.matches;
      const toggle=node("summary",t(references.length===1?"Source":"Sources","来源")+" · "+references.length);
      toggle.setAttribute("aria-label",model.name+" · "+toggle.textContent);
      sources.append(toggle);
      for(const source of references)sources.append(link(source.name,source.url));
      evidence.append(sources);
      const kind=atlasRecordTrack(model);
      const status=node("td",tracks[kind]);
      const rowId=model.boardConfig?.id||model.id;
      tr.dataset.record=rowId;
      if(kind==="release" && globalThis.atlasRecordLinks)status.append(atlasRecordLinks.slot(model.id,"",rowId));
      tr.append(name,status,evidence);fragment.append(tr);
    }
    // For a single release, show all its eligible settings together before
    // configurations that belong only to a particular study.
    if(exactRecord){
      const position=tr=>Number(tr.querySelector("[data-position]")?.dataset.position??Infinity);
      fragment.append(...[...fragment.children].sort((a,b)=>position(a)-position(b)));
    }
    byId("record-list").replaceChildren(fragment);
    if(!visible.length)byId("record-total").textContent=t("No records match these filters.","此筛选下没有匹配记录。");
    if(matches.length>visible.length && (query || exactRecord)){
      const expand=node("button",t("All types · ","全部类型 · ")+matches.length);
      expand.type="button";expand.id="all-record-types";
      expand.onclick=()=>{byId("record-track").value="all";changeRecords();byId("record-track").focus();};
      byId("record-total").append(" ",expand);
    }
  }
  for(const [k,v] of Object.entries(tracks))byId("record-track").add(new Option(v,k));
  function changeRecords(){
    recordList();
    const url=new URL(location.href),track=byId("record-track").value;
    for(const [key,value] of [["record",exactRecord],["recordsQuery",!exactRecord && byId("record-search").value],["recordTrack",track]]){
      if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
    }
    history.replaceState(history.state,"",url);
    window.dispatchEvent(new CustomEvent("atlas:boardchange",{detail:url.href}));
  }
  byId("record-track").onchange=changeRecords;
  byId("record-search").oninput=()=>{exactRecord=null;changeRecords();};
  function modelNameForRecord(id){
    const group=groups.find(g=>g.id===id);
    return (zh && group?.nameZh)||group?.name||data.models[id]?.name||id;
  }
  function restoreRecordSearch(){
    if(location.hash!=="#records") return;
    const params=new URLSearchParams(location.search);
    exactRecord=params.get("record");
    const q=params.get("recordsQuery");
    const track=params.get("recordTrack");
    byId("record-search").value=exactRecord?modelNameForRecord(exactRecord):q||"";
    byId("record-track").value=[...byId("record-track").options].some(o=>o.value===track)?track:
      exactRecord||q?"all":"research";
    recordList();
  }
  recordList(); restoreRecordSearch(); window.addEventListener("hashchange",restoreRecordSearch);

  // This projection is built from the same commit as the data release. Never
  // combine a cached summary with another revision of the live board.
  const audit=globalThis.atlasInsights;
  const research=byId("reliability-body"),news=byId("release-diff");
  const reportBase="https://github.com/duplex-atlas/duplex-atlas.github.io/blob/main/";
  const modelName=modelNameForRecord;
  const score=n=>Number.isFinite(n)?n.toFixed(1):"—";
  const rank=n=>n?"#"+n:"—";
  const number=v=>Number.isFinite(v)?v.toFixed(2):"—";
  function dataGrid(labels,rows,caption){
    const scroll=node("div");scroll.className="scrolltable insight-table";scroll.tabIndex=0;
    scroll.setAttribute("role","region");scroll.setAttribute("aria-label",caption);
    const table=node("table"),head=table.createTHead().insertRow(),body=table.createTBody();
    for(const name of labels)head.append(Object.assign(node("th",name),{scope:"col"}));
    for(const values of rows){
      const row=body.insertRow();
      for(const [i,value] of values.entries()){
        const cell=i?node("td"):Object.assign(node("th"),{scope:"row"});
        cell.append(value instanceof Node?value:document.createTextNode(value));row.append(cell);
      }
    }
    scroll.append(table);return scroll;
  }
  function facts(items){
    const list=node("div");list.className="insight-facts";
    for(const [headline,tag] of items){const panel=node("div");panel.append(node("strong",headline),node("span",tag));list.append(panel);}
    return list;
  }
  function heading(name,desc){
    const section=node("section");section.append(node("h2",name),node("p",desc));research.append(section);return section;
  }
  if(audit?.revision===data.revision){
    const {summary:s,external:e,screen}=audit;
    const paper=reportBase+"research/validation-study.md";
    const results=reportBase+"research/releases/"+data.revision;
    const basis=t("Default score · reviewed report mean · ","默认综合分 · 取经核验的报告均值 · ")+data.revision;
    const nav=node("p");nav.className="insight-links";
    nav.append(link(t("Try different weights →","试算其他权重 →"),"#weight-simulator"),link(t("Validation study","验证研究"),paper),link(t("Input audit","输入审计"),results+".json"),
      link(t("Sensitivity results","敏感性结果"),results+"-sensitivity.json"),link(t("Screened pairs","候选映射"),results+"-screen.json"));
    research.append(node("p",basis),facts([
      [s.releases-s.coverageOnly+" / "+s.releases,t("Releases with performance points","有表现分的发布系列")],
      [String(s.affectedByEstimates),t("Scores affected by estimates","受推算影响的综合分")],
      [s.affectLeader+" / "+s.sourceGroups,t("Source removals that change the leader","逐组移除来源后榜首发生变化")]]),nav);
    const m=audit.masking;
    const omit=heading(t("Can a score improve by hiding a weak result?","少报一项弱成绩，分数会更高吗？"),
      t("For each measured-only representative with at least two separate results, we hid one scored behavior at a time. An aggregate was removed as a unit. We kept the setting and test credit fixed and disabled substitute tests.",
        "选取仅实测榜中至少有两组可单独计分结果的代表配置，每次移除一个行为的表现分。只有合计成绩的行为一起移除。保持配置和实测背书不变，不用其他测试补位。"));
    omit.append(facts([[String(m.testedReleases),t("Eligible releases","可检验系列")],
      [m.rewardedMasks+" / "+m.masks,t("Omissions that raise a measured-only average","按已测项加权平均时，缺报后涨分")],
      [m.fixedGains+" / "+m.masks,t("Omissions that raise the Atlas score","按综合榜规则，缺报后涨分")]]));
    omit.append(node("p",t("The observed-weight average rewards at least one omission for "+m.rewardedReleases+" releases. With the current coverage rule, hiding a zero leaves performance unchanged. New evidence can still lower a score when it replaces an estimate or an earlier measurement.",
      "按已测项求加权平均时，"+m.rewardedReleases+" 个系列可以通过少报至少一项获得更高分。综合榜规则下，隐藏零分不会改变表现分。若后续实测替换推算或旧实测，总分仍可能下降。")));
    const impact=heading(t("Which scores use estimates?","哪些分数用到了推算？"),
      t("Removing all estimates changes "+s.rerankedByEstimates+" ranks, including releases overtaken by others. The last column varies only the estimated inputs from 0 to 100. These bounds describe sensitivity. Sampling uncertainty is a separate question.",
        "关闭全部推算后有 "+s.rerankedByEstimates+" 个名次变化，包含被其他模型超过的情况。最后一列仅把已有推算输入在 0 到 100 之间取遍，给出压力测试下可能的名次范围。这个范围不代表统计置信度。"));
    if(audit.performance.length)impact.append(dataGrid([t("Release","发布系列"),t("Default","默认"),t("Measured only","只用实测"),t("Possible ranks","名次范围")],
      audit.performance.map(r=>[modelName(r.id),rank(r.rank)+" · "+score(r.score),rank(r.directRank)+" · "+score(r.direct),rank(r.bounds.best)+" – "+rank(r.bounds.worst)]),
      t("Estimate sensitivity","推算敏感性")));
    impact.append(link(t("View measured-only ranking →","查看仅实测排名 →"),"?basis=measured#leaderboard"));
    const replication=audit.followUps?.find(r=>r.bridge==="transferCandorFromSynthetic");
    if(replication?.attempted){
      const r=replication, a=r.fresh;
      const check=heading(t("Do the estimates hold up on newly added papers?","补录论文后，推算还可靠吗？"),
        t("We replayed the pause rule frozen in "+r.reference+" on "+r.attempted+" more configurations. Each study has one vote, shared equally among its model lineages. We dropped related anchors before each prediction and abstained on "+r.abstentions+". These are retrospective tests.",
        "把 "+r.reference+" 版的停顿推算公式原样用于补录的 "+r.attempted+" 套配置。论文等权，论文内各模型谱系等权。预测前剔除同源参照，另有 "+r.abstentions+" 套未能给出预测。这是对已发表研究的回测。"));
      check.id="replication-results";
      const status=node("p",!a.n?t("No supported predictions in this group.","本组没有可用预测。"):a.gain<0?
        t("Error rose by "+number(-a.gain)+" percentage points versus copying the synthetic result on these additions. Treat the estimated ranks with caution.",
          "在补录样本上，推算比直接沿用合成停顿读数多错 "+number(-a.gain)+" 个百分点。查看含推算的名次时请留意这个风险。"):
        t("On the additions the estimated error was "+number(a.prediction)+" points. The copy baseline had "+number(a.copy)+" points of error.",
          "补录样本上的推算误差为 "+number(a.prediction)+" 个百分点，直接沿用原值的误差为 "+number(a.copy)+" 个百分点。"));
      status.className="evidence-notice";
      const batch=r.latest;
      if(r.perBatch.length>1 && batch?.n && !batch.beatsBoth){
        const comparison=batch.trainingMean<=batch.copy
          ? t("the training mean","训练集目标均值")
          : t("copying the synthetic rate","直接沿用合成停顿值");
        const baseline=number(Math.min(batch.trainingMean,batch.copy));
        status.append(" ",node("strong",t("Latest check · ","最近一轮复核 · ")+batch.revision+" "),
          t("The rule covered "+batch.n+" of "+batch.attempted+" cases. Its mean absolute error was "+number(batch.prediction)+
            " points, versus "+baseline+" for "+comparison+".",
            "共 "+batch.attempted+" 组，可推算 "+batch.n+" 组。推算平均绝对误差为 "+number(batch.prediction)+
            " 个百分点，"+comparison+"的误差为 "+baseline+" 个百分点。"));
      }
      if(r.perStudy.some(s=>s.study==="arxiv:2612.23558")){
        status.append(" ",link(t("Correction to Bridge-Duplex Table 10","Bridge-Duplex 表 10 录入更正"),
          reportBase+"reviews/2026.12.18.1.md"+(zh?"#本次更正":"")),
          t(" · Atlas had swapped the synthetic and Candor pause rates. This replay uses the corrected inputs.",
            " · Atlas 曾将合成与自然停顿的抢话率录反。此次复核使用更正后的数据。"));
      }
      for(const b of r.perBatch.filter(x=>x.amendedIn)){
        status.append(" ",t("The "+b.revision+" cohort includes a later revision. We keep each study in its original cohort and count it once. ",
          b.revision+" 批次含后续修订。每份研究归入首次收录的批次，只计一次。"),
          link(t("See the update","查看修订"),reportBase+"reviews/"+b.amendedIn+".md"));
      }
      if(a.beatsBoth && batch?.beatsBoth && r.abstentions>0){
        status.append(" ",t("The estimate had lower average error than both baselines in the latest batch and across all follow-ups. Review remains open because the rule withheld predictions for "+r.abstentions+
          " configurations.",
          "最近一批和全部补录样本中，推算误差均低于两种对照。仍有 "+r.abstentions+" 套配置未满足推算条件，保留复核提示。"));
      }
      const columns=[t("Study set","研究范围"),t("Tests","配置"),t("Estimate","推算"),t("Copy","沿用原值"),t("Mean","训练均值")];
      const describe=(label,s)=>[label,s.n,number(s.prediction),number(s.copy),number(s.trainingMean)];
      check.append(status,dataGrid(columns,[
        describe(t("Original checks","原验证集"),r.previous),
        describe(t("Later additions","新增验证集"),a),
        ...(r.perBatch.length>1?r.perBatch.map(b=>describe("↳ "+b.revision,b)):[]),
        describe(t("Combined","合并"),r.combined)
      ],t("Mean absolute error in percentage points · lower is better","平均绝对误差，单位为百分点，越低越好")));
      const detail=node("details");
      detail.className="method-fits";
      const papers={"arxiv:2609.29217":"AdaptDuplex","arxiv:2610.12214":"DiffuPlex · Listen & Speak","arxiv:2610.12201":"SteerablePlex",
        "arxiv:2612.21921":"Fish ATD","arxiv:2612.23558":"Bridge-Duplex"};
      detail.append(node("summary",t("Inspect each new study and the uncertainty","查看每篇论文及误差的不确定性")),
        dataGrid(columns,r.perStudy.map(x=>describe(link(papers[x.study]||x.study,x.url),x)),t("New papers · percentage points","新增论文 · 百分点")));
      if(r.freshCI&&a.studies>1){
        const spansZero=r.freshCI[0]<=0&&r.freshCI[1]>=0;
        const better=r.perStudy.filter(x=>x.gain>0).length, tied=r.perStudy.filter(x=>x.gain===0).length;
        detail.append(node("p",t(
          "Compared with copying, estimates improved on "+better+" studies, tied on "+tied+" and did worse on "+(a.studies-better-tied)+". The study bootstrap gives a 95% interval of "+r.freshCI.map(number).join(" to ")+" points for the reduction in error."+(spansZero?" This range includes zero.":""),
          "相对直接沿用原值，推算在 "+better+" 份研究中更准，"+tied+" 份持平，"+(a.studies-better-tied)+" 份误差更高。误差降幅按研究重采样的 95% 区间为 "+r.freshCI.map(number).join(" 至 ")+" 个百分点。"+(spansZero?"区间跨过零。":""))));
      }
      if(r.overlap&&r.overlap.priorModel.n)detail.append(dataGrid(columns,[
        describe(t("Prior model","此前测过的模型"),r.overlap.priorModel),
        describe(t("New model","新模型"),r.overlap.unseenModel),
        describe(t("New lineage","新谱系"),r.overlap.unseenLineage)
      ],t("Overlap with the original validation group. New lineages are a subset of new models.",
        "与原验证集的重合情况。新谱系是新模型的一部分。")));
      const wins=r.additions.filter(x=>x.after<x.before).length;
      detail.append(node("p",t("Under provider grouping the error was "+number(r.byProvider.prediction)+" points versus "+number(r.byProvider.copy)+" for copying. Adding one publication to training at a time reduced error on other studies in "+wins+" of "+r.additions.length+" trials.",
        "按厂商分组时，推算与沿用原值的误差分别为 "+number(r.byProvider.prediction)+" 和 "+number(r.byProvider.copy)+" 个百分点。尝试逐篇补入训练参照，在 "+r.additions.length+" 次试验中，有 "+wins+" 次降低了其余研究的误差。")),
        link(t("Study design & findings","研究设计与结论"),reportBase+"research/replication-study.md"),
        document.createTextNode(" · "),link(t("Inspect the replication data →","查看复核数据 →"),results+"-sensitivity.json"));
      check.append(detail);
    }
    function renderTrial(){
      const choice=byId("weight-simulator");
      research.append(choice);
      choice.hidden=false;
      const form=node("div"),result=node("div");
      form.className="weight-controls";
      const setting=node("select"),level=node("select"),description=node("p");
      setting.id="weight-ability";level.id="weight-level";description.id="weight-outcome";
      description.setAttribute("role","status");
      for(const [labelText,select] of [[t("Change one factor","调整项目"),setting],[t("Relative weight or points","相对权重或分值"),level]]){
        const label=node("label",labelText);label.append(select);form.append(label);
      }
      const axes={
        dialogue:t("Dialogue quality","对话质量"),interrupt:t("Interruption handling","真实打断处理"),
        continuation:t("False interruption resistance","抗误打断"),turn:t("Turn-taking","话轮切换"),
        tools:t("Task execution","任务执行"),control:t("Initiative and control","交互主动性与控制"),
        extensions:t("Multimodal and affect","多模态与情感"),credit:t("Direct evidence budget","实测背书总分")
      };
      for(const [key,title] of Object.entries(axes))setting.add(new Option(title,key));
      const reset=node("button",t("Reset weights","恢复权重"));
      reset.type="button";reset.className="weight-reset";
      const copy=node("button",t("Share trial","分享试算"));
      copy.type="button";copy.id="weight-copy";
      copy.title=t("Copy a link including the weight, search and trial filters.","复制包含权重、搜索和试算筛选的链接。");
      const fallback=node("input");fallback.id="weight-url";fallback.type="url";
      fallback.readOnly=true;fallback.hidden=true;
      fallback.setAttribute("aria-label",t("Trial link","试算链接"));
      const feedback=node("span");feedback.id="weight-feedback";feedback.setAttribute("role","status");
      const tools=node("div");tools.className="weight-actions";tools.append(reset,copy);
      form.append(tools);
      const find=node("input"),view=node("select"),clear=node("button",t("Clear filters","清除筛选"));
      find.type="search";find.id="weight-find";find.placeholder=t("Find a release","搜索发布系列");
      find.setAttribute("aria-label",find.placeholder);
      view.id="weight-view";view.setAttribute("aria-label",t("Filter trial results","筛选试算结果"));
      view.add(new Option(t("All releases","全部系列"),"all"));
      view.add(new Option(t("Rank changed","名次有变化"),"moved"));
      view.add(new Option(t("Setting changed","代表配置有变化"),"switched"));
      clear.type="button";clear.className="board-clear";
      const filter=node("div");filter.className="weight-filter";
      const count=node("output");count.id="weight-count";
      filter.append(find,view,count,clear);
      const intro=choice.querySelector("p"),detail=node("div");
      detail.id="weight-detail";detail.hidden=true;
      let basis,repeats,baseRows,before,pin="",projected=[],grid;
      const changed=g=>before.get(g.id).leader.id!==g.leader.id;
      const moved=g=>before.get(g.id).rank!==g.rank;
      const searchIndex=new Map(groups.map(g=>[g.id,atlasSearch.index([g.name,g.nameZh,...g.members.map(r=>r.model.name)])]));
      const settingName=model=>[model.name,(zh&&model.boardConfig?.labelZh)||model.boardConfig?.label].filter(Boolean).join(" · ");
      const trialKeys=["weight","factor","wSeries","wFind","wView"];
      function saveTrial(){
        const url=new URL(location.href);
        const params=new URLSearchParams({weight:setting.value,factor:level.value});
        if(pin)params.set("wSeries",pin);
        else if(find.value.trim())params.set("wFind",find.value.trim());
        if(view.value!=="all")params.set("wView",view.value);
        const share=new URL(url);
        share.search=new URLSearchParams({basis,repeats,snapshot:data.revision,...Object.fromEntries(params)});
        share.hash="weight-simulator";
        fallback.value=share.href;
        fallback.hidden=true;feedback.textContent="";
        for(const key of trialKeys)url.searchParams.delete(key);
        for(const [key,value] of params)url.searchParams.set(key,value);
        url.hash=share.hash;
        try{history.replaceState(history.state,"",url);}
        catch(error){if(error.name!=="SecurityError")throw error;}
        window.dispatchEvent(new CustomEvent("atlas:boardchange",{detail:url.href}));
      }
      copy.onclick=async()=>{
        saveTrial();
        try{
          await navigator.clipboard.writeText(fallback.value);
          feedback.textContent=t("Trial link copied, including filters.","已复制试算链接，含当前筛选。");
        }catch{
          fallback.hidden=false;fallback.focus();fallback.select();
          feedback.textContent=t("Copy the selected trial link.","链接已选中，可手动复制。");
        }
      };
      function explainTrial(g){
        const base=before.get(g.id),original=base.leader;
        const fixed=g.members.find(r=>r.id===original.id);
        const line=node("div");line.className="weight-detail-top";
        const heading=node("h3",modelName(g.id));
        heading.tabIndex=-1;
        line.append(heading,node("strong",rank(base.rank)+" → "+rank(g.rank)));
        const facts=node("div");facts.className="weight-comparison";
        const stages=[
          [t("Original","原权重"),original],
          [t("New weights · same setting","新权重 · 原配置"),fixed]
        ];
        if(changed(g))stages.push([t("New weights · new setting","新权重 · 新配置"),g.leader]);
        for(const [label,row] of stages){
          const tile=node("div");tile.dataset.record=row.id;
          tile.append(node("small",label),node("strong",score(row.score)),node("span",settingName(row.model)));
          facts.append(tile);
        }
        const caption=node("p");
        if(changed(g)){
          caption.textContent=score(fixed.score)===score(g.leader.score)
            ?t("The settings tie at one decimal. Full scores, then record IDs, determine the displayed setting.",
              "新旧配置按一位小数显示并列。先按未舍入分数、再按记录 ID 确定代表配置。")
            :t("The trial rank uses the new representative. The middle value isolates the effect of the weight change.",
              "试算名次采用新配置。中间一项固定原配置，单独显示权重变化的影响。");
          const params=new URLSearchParams({versus:original.id+","+g.leader.id,basis,repeats,revision:data.revision});
          caption.append(" ",link(t("Compare original evidence →","核查两种配置的原始证据 →"),"?"+params+"#leaderboard"));
        }else{
          caption.textContent=t("The same setting leads this release under both weights.","两套权重使用同一代表配置。");
          const params=new URLSearchParams({example:original.id,basis,repeats,revision:data.revision});
          caption.append(" ",link(t("See original score inputs →","核查原分数输入 →"),"?"+params+"#score-example"));
        }
        detail.replaceChildren(line,facts,caption);
      }
      function filterTrial(){
        const matches=atlasSearch.compile(find.value),token=atlasSearch.versionKey(find.value);
        const exact=/\d/.test(token)?projected.filter(g=>[g.name,g.nameZh].some(name=>name && atlasSearch.versionKey(name)===token)):[];
        const selected=pin || (exact.length===1 && exact[0].id);
        const results=projected.filter(g=>(selected?g.id===selected:matches(searchIndex.get(g.id))) &&
          (view.value==="all" || (view.value==="moved"?moved(g):changed(g))));
        const shown=new Set(results.map(g=>g.id));
        for(const row of grid.querySelectorAll("tbody tr"))row.hidden=!shown.has(row.dataset.series);
        grid.hidden=results.length<2;
        grid.scrollTop=grid.scrollLeft=0;
        detail.hidden=results.length>1;
        if(results.length===1)explainTrial(results[0]);
        else if(!results.length)detail.replaceChildren(node("p",t("No matching release in this trial. Clear filters to keep the current weights.",
          "此次试算没有匹配的系列。清除筛选可保留当前权重。")));
        else detail.replaceChildren();
        count.textContent=results.length+" / "+projected.length;
        clear.hidden=!pin&&!find.value&&view.value==="all";
        result.querySelector(".weight-leader").hidden=!!(pin||find.value||view.value!=="all");
      }
      function chooseSeries(id){
        pin=id;find.value=modelName(id);view.value="all";
        filterTrial();saveTrial();
        detail.querySelector("h3").focus({preventScroll:true});
        detail.scrollIntoView({behavior:"instant",block:"nearest"});
      }
      function drawWeights(){
        const axis=setting.value,amount=Number(level.value);
        const policy=axis==="credit"?{points:amount,basis,repeats}:{axis,multiplier:amount};
        projected=atlasWeightScenario(ranking,baseRows,policy);
        const movedCount=projected.filter(moved).length,switchCount=projected.filter(changed).length;
        const top=projected.filter(g=>g.rank===1).map(g=>modelName(g.id)).join(" / ");
        const share=axis==="credit"?t(amount+" evidence points · "+(100-amount)+" performance points",amount+" 分实测背书 · "+(100-amount)+" 分表现"):
          t(axes[axis]+" carries "+(100*amount*ranking.axisShares[axis]/(1+(amount-1)*ranking.axisShares[axis])).toFixed(1)+"% of nominal performance",
            axes[axis]+"占表现分名义权重的 "+(100*amount*ranking.axisShares[axis]/(1+(amount-1)*ranking.axisShares[axis])).toFixed(1)+"%");
        description.textContent=t(share+". Across all releases, "+movedCount+" change rank and "+switchCount+" change setting.",
          share+"。全榜 "+movedCount+" 个系列名次变化，"+switchCount+" 个更换代表配置。");
        view.options[1].text=t("Rank changed","名次有变化")+" · "+movedCount;
        view.options[2].text=t("Setting changed","代表配置有变化")+" · "+switchCount;
        grid=dataGrid([t("Release · select to inspect","系列 · 点开看配置"),t("Base","原名次"),t("Trial","试算"),t("Shift","变化"),t("Score","综合分")],
          projected.map(g=>{
            const base=before.get(g.id),change=base.rank-g.rank;
            const delta=node("span",change?(change>0?"↑ ":"↓ ")+Math.abs(change):"—");
            delta.className=change>0?"rank-up":change<0?"rank-down":"";
            const name=node("button",modelName(g.id));name.type="button";name.className="weight-open";
            name.onclick=()=>chooseSeries(g.id);
            const scores=score(base.leader.score)+" → "+score(g.leader.score);
            const line=node("small",scores);line.className="mobile-weight-score";name.append(line);
            if(changed(g)){
              const flag=node("small",t("Changed setting","已换配置"));flag.className="weight-switched";name.append(flag);
            }
            return [name,rank(base.rank),rank(g.rank),delta,scores];
          }),t("What-if ranking · original and trial ranks","试算排名 · 原名次和试算名次"));
        grid.classList.add("weight-table");
        grid.querySelectorAll("tbody tr").forEach((row,i)=>{row.dataset.series=projected[i].id;});
        const head=node("div");head.className="weight-leader";
        head.append(node("small",t("WHAT-IF LEADER","试算榜首")),node("strong",top));
        result.replaceChildren(head,grid);
        filterTrial();
      }
      function changeFactor(requested){
        const budget=setting.value==="credit";
        level.parentElement.firstChild.nodeValue=budget?t("Points","背书分值"):t("Weight","相对权重");
        const values=budget?[0,5,10,15]:[0,0.5,1,2];
        level.replaceChildren();
        for(const value of values){
          const normal=value===(budget?5:1);
          const label=(budget?value+t(" pts"," 分"):value+"×")+(normal?t(" · base"," · 原权重"):"");
          level.add(new Option(label,String(value),normal,normal));
        }
        if(values.map(String).includes(requested))level.value=requested;
      }
      function restoreTrial(){
        const params=new URLSearchParams(location.search);
        basis=params.get("basis")==="measured"?"measured":"mixed";
        repeats=params.get("repeats")==="latest"?"latest":"mean";
        baseRows=basis==="mixed"&&repeats==="mean"?rows:ranking.atlasBoard(basis,repeats);
        before=new Map(groupAtlasVariants(baseRows,baseRows).map(g=>[g.id,g]));
        const scope=[basis==="mixed"?t("Measured + estimated","实测＋推算"):t("Measured only","仅实测"),
          repeats==="latest"?t("Latest report","采用最新复测"):t("Report mean","复测取平均"),data.revision];
        intro.textContent=scope.join(" · ")+t(". Try one change across all releases. Rankings on the main board stay unchanged.",
          "。每次改一项权重，在全榜重选代表配置。试算不改变主榜。");
        if(params.has("snapshot")&&params.get("snapshot")!==data.revision)intro.prepend(t("Data updated since sharing. ","分享后数据已更新。"));
        setting.value=Object.hasOwn(axes,params.get("weight"))?params.get("weight"):"dialogue";
        changeFactor(params.get("factor"));
        if((params.has("weight") && params.get("weight")!==setting.value) ||
          (params.has("factor") && params.get("factor")!==level.value)){
          changeFactor();
          intro.prepend(t("Unsupported trial link. Showing the original weights. ","链接含不支持的试算条件，已恢复原权重。"));
        }
        pin=params.get("wSeries")||"";
        find.value=pin?modelName(pin):params.get("wFind")||"";
        view.value=["moved","switched"].includes(params.get("wView"))?params.get("wView"):"all";
        feedback.textContent="";fallback.hidden=true;
        drawWeights();
      }
      setting.onchange=reset.onclick=()=>{changeFactor();drawWeights();saveTrial();};
      level.onchange=()=>{drawWeights();saveTrial();};
      find.oninput=()=>{pin="";filterTrial();saveTrial();};
      view.onchange=()=>{filterTrial();saveTrial();};
      clear.onclick=()=>{find.value="";view.value="all";pin="";filterTrial();saveTrial();find.focus({preventScroll:true});};
      choice.append(form,fallback,feedback,description,filter,detail,result);
      restoreTrial();
      window.addEventListener("hashchange",()=>{
        if(["#weight-simulator","#reliability","#replication-results"].includes(location.hash))restoreTrial();
      });
    }
    renderTrial();
    const source=heading(t("What if one source disappeared?","如果移除一组来源会怎样？"),
      t("The test removes one publication or project at a time, including repeated citations, and recomputes the direct-only ranking. "+s.affectScore+" groups change at least one score or the set of ranked releases. The table lists every removal that changes first place.",
        "每次移除一篇论文或一个项目及其重复引用，重新计算仅实测榜。共 "+s.affectScore+" 组来源会改变至少一项分数或上榜范围。下表列出所有会改变榜首的情况。"));
    if(audit.shocks.length)source.append(dataGrid([t("Removed source","移除来源"),t("New leader","重算榜首")],
      audit.shocks.map(r=>[link(r.title,r.url),r.top.map(modelName).join(" / ")]),t("Leader sensitivity","榜首稳定性")));
    source.append(node("p",t("Reversing the priority of comparable tests changes "+s.affectedByRouteOrder+" release scores and "+s.rerankedByRouteOrder+" ranks. Switching from the reviewed mean to the most recent result changes "+audit.repeatChanges+" ranks.",
      "把同一行为的实测来源优先顺序全部反转，会改变 "+s.affectedByRouteOrder+" 个系列的分数和 "+s.rerankedByRouteOrder+" 个名次。把核验后报告均值切换为最新复测，会改变 "+audit.repeatChanges+" 个名次。")));
    const fit=heading(t("Original pause validation","初始验证集的停顿推算"),
      t("On "+e.n+" reported settings from "+e.studies+" external study groups, we held out related model families and predicted the Candor rate from synthetic pauses. Each study has the same weight. Within a study, each model lineage has the same weight.",
        "用合成停顿结果预测 Candor 自然对话的停顿抢话率。在 "+e.studies+" 组外部研究的 "+e.n+" 个配置上，剔除与被测模型同谱系的参照，再进行预测。各研究等权，研究内各模型谱系等权。"));
    fit.append(facts([[number(e.mae),t("Estimate MAE · pp","推算平均绝对误差 · 百分点")],
      [number(e.copy),t("Copy source · pp","照搬来源分 · 百分点")],[number(e.mean),t("Training mean · pp","训练目标均值 · 百分点")]]));
    fit.append(node("p",t("The largest individual miss was "+number(e.largest)+" percentage points. The observed advantage over copying is "+number(e.gain)+" pp. A study-level bootstrap puts the 95% interval at "+e.interval.map(number).join("–")+" pp. These checks reuse published studies. Future outcomes remain to be tested.",
      "单次误差最大为 "+number(e.largest)+" 个百分点。相对照搬来源分，平均误差减少 "+number(e.gain)+" 个百分点，按研究重采样的 95% 区间为 "+e.interval.map(number).join(" 至 ")+" 个百分点。这里用已发布的数据回测，仍需未来实测验证。")));

    const moreFits=node("details");moreFits.className="method-fits";
    const methodNames={source:t("Copy source","照搬来源"),trainingMean:t("Training target mean","训练目标均值"),
      meanOffset:t("Global mean shift","全局均值偏移"),medianOffset:t("Global median shift","全局中位数偏移"),
      linear:t("Linear regression","线性回归"),nearest:t("Nearest offset","最近邻偏移"),localMean:t("3 neighbors · mean","3 个近邻 · 均值"),
      localMedian:t("3 neighbors · median (live)","3 个近邻 · 中位数（现行）"),localFive:t("5 neighbors · median","5 个近邻 · 中位数")};
    moreFits.append(node("summary",t("Compare prediction methods","查看不同推算方法的误差")),
      node("p",t("Absolute errors on the same supported cases, in percentage points. Small differences can be noise.",
        "在各种算法都能预测的同一批样本上比较平均绝对误差，单位为百分点。微小差距可能来自噪声。")),
      dataGrid([t("Method","方法"),t("Supported","各自可推算"),t("Common-set MAE","共同样本误差")],
        audit.alternatives.map(a=>[methodNames[a.method]||a.method,a.reported+" / "+e.n,a.commonMae==null?"—":a.commonMae.toFixed(3)]),
        t("Sensitivity to predictor","换用其他预测方法")));
    fit.append(moreFits);
    const controls=heading(t("What happens if we ignore protocol differences?","忽略协议差异会怎样？"),
      t("These controls test the same mapping on other scoring rules. It loses to copying on the Raon report. Neither report enters the external validation set. Cases outside the training range receive no estimate.",
      "把同一个换算方法用在评分规则不同的报告上，在 Raon 报告中甚至不如直接照搬。这两份报告只用于压力测试。超出参照范围的样本不作推算。"));
    const controlNames={"amphion-fdb1":t("AmphionLive · scorer","AmphionLive · 评分器变更"),"f10-raon":t("Raon · threshold","Raon · 阈值变更")};
    controls.append(dataGrid([t("Protocol","协议"),t("Predicted / total","可推算 / 总数"),t("Estimate MAE","推算误差"),t("Copy MAE","照搬误差"),t("Mean MAE","均值误差")],
      audit.controls.map(c=>[link(controlNames[c.id]||c.id,c.url),c.n+" / "+(c.n+c.missing),number(c.prediction),number(c.source),number(c.trainingMean)]),t("Protocol shifts · pp","协议变化 · 百分点")));
    const gains=audit.additions.filter(r=>r.after<r.before).length;
    const more=heading(t("Does a larger training set help?","加入新报告能提升预测吗？"),
      t("Add one study at a time and test on the same remaining cases before and after. Lower mean absolute error (MAE) is better. "+gains+" of "+audit.additions.length+" additions reduce this error. A study can still add useful direct measurements.",
      "每次将一份报告加入训练，前后都在其余报告的同一批样本上验证。平均绝对误差越低越好。"+audit.additions.length+" 次尝试中有 "+gains+" 次减少误差。新增报告仍可提供有用的直接实测。"));
    const studyNames={"f10-author-results":t("FDB authors","FDB 作者榜"),"f10-qwen":"Qwen","f10-personaplex-release":"PersonaPlex","f10-moshirag":"MoshiRAG","moss-fdb1":"MOSS-Live","kyutai-fdb1":"Kyutai"};
    more.append(dataGrid([t("Added study","新增报告"),t("Matched cases","可比样本"),t("Before · pp","原误差 · 百分点"),t("After · pp","新误差 · 百分点")],
      audit.additions.map(a=>[link(studyNames[a.study]||a.study,a.url),String(a.n),number(a.before),number(a.after)]),t("Study addition","逐篇增量验证")));
    const review=heading(t("Searching for new estimates","还可以推算哪些缺项？"),
      t("We screened "+screen.screened+" directed pairs with at least four shared lineages, including "+screen.withinStudy+" within a single report. "+screen.missing+" had a missing target and "+screen.apparentWins+" beat both simple baselines in a diagnostic test. A usable prediction also needs matching behavior, comparable settings and separate validation studies.",
      "在至少有四个共同模型谱系的指标间，筛查了 "+screen.screened+" 个有方向的组合，含 "+screen.withinStudy+" 个同报告组合。"+screen.missing+" 个有缺项，"+screen.apparentWins+" 个在初步回测中超过两种简单基准。计入排名前还需核实行为相同、条件可比，并在独立报告上验证。"));
    review.append(link(t("Read the decisions for each pair →","查看逐项判定 →"),results+"-screen.json"));
    if(audit.previous){
      const kind=c=>c.held&&!c.to?"held":c.awaiting?"awaiting":c.group?"grouped":c.to==null?"removed":c.from==null?"new":
        c.then!==c.now?"score":"rank";
      const moved=audit.changes.filter(c=>c.to && c.from && c.to!==c.from).length;
      const diff=node("details"),summary=node("summary",t("Inspect rank changes","查看名次变动明细")+" · "+audit.previous+" → "+audit.revision);
      const title=t("Change log","更新明细");
      const releaseLink=id=>link(modelName(id),"?series="+encodeURIComponent(id)+"#leaderboard");
      news.append(facts([[String(audit.newTables),t("Source tables added, net","净新增来源表")],[String(audit.newRuns),t("Evaluation protocols added, net","净新增评测协议")],[String(moved),t("Releases that changed rank","名次变化的发布系列")]]));
      const kinds={all:t("All changes","全部变动"),score:t("Score changed","分数变化"),new:t("New","新上榜"),
        rank:t("Rank only","仅名次变化"),held:t("On hold","待核验"),grouped:t("Grouped","合并"),awaiting:t("Awaiting scores","待补可比结果"),removed:t("Removed","移出")};
      const filter=node("div");filter.className="change-filter";
      filter.setAttribute("role","group");filter.setAttribute("aria-label",t("Filter changes","筛选变动"));
      const search=node("input");search.type="search";search.id="change-search";
      search.placeholder=t("Find a release in this update","查找本次更新中的模型");
      search.setAttribute("aria-label",search.placeholder);
      const count=node("span");count.id="change-count";count.setAttribute("role","status");
      const tools=node("div");tools.className="change-tools";tools.append(search,count);
      const list=node("div");
      const order=Object.keys(kinds);
      const ordered=[...audit.changes].sort((a,b)=>order.indexOf(kind(a))-order.indexOf(kind(b)) || (a.to??a.from)-(b.to??b.from));
      const nameFor=c=>c.to?modelName(c.id):c.name;
      const changeScore=c=>{
        if(c.now==null)return score(c.then)+" → —";
        if(c.then==null||c.then===c.now)return score(c.now);
        // Small changes can be invisible at the leaderboard's one-decimal precision.
        const places=score(c.then)===score(c.now)?4:1;
        return c.then.toFixed(places)+" → "+c.now.toFixed(places);
      };
      const describe=c=>{
        const item=node("div");
        const badge=node("span",kinds[kind(c)]);
        badge.className="change-kind "+kind(c);
        const holdLink=text=>link(text,"?review="+encodeURIComponent(c.held)+"#verification");
        item.append(c.to?releaseLink(c.id):c.held?holdLink(c.name):c.awaiting?link(c.name,"?coverage=credit&series="+encodeURIComponent(c.id)+"#leaderboard"):node("span",c.name),badge);
        if(c.recordChanged)item.append(node("small",t(" · Different representative"," · 代表配置变更")));
        if(c.held&&c.to)item.append(" · ",holdLink(t("Previous setting on hold","原配置待核验")));
        if(c.group)item.append(" → ",releaseLink(c.group));
        return item;
      };
      let selected="all";
      function drawChanges(){
        for(const b of filter.children)b.setAttribute("aria-pressed",String(b.dataset.change===selected));
        const matches=ordered.filter(c=>(selected==="all"||kind(c)===selected) &&
          atlasSearch.test([nameFor(c),c.name,c.group&&modelName(c.group)],search.value));
        count.textContent=matches.length+" / "+ordered.length;
        if(!matches.length){
          list.replaceChildren(node("p",t("No matching changes. Try all changes or clear the search.","没有匹配的变动，可切换到全部变动或清空搜索。")));
          return;
        }
        list.replaceChildren(dataGrid([t("Release","系列"),t("Rank","名次"),t("Score","综合分")],
          matches.map(c=>[describe(c),c.from===c.to?rank(c.to):rank(c.from)+" → "+rank(c.to),changeScore(c)]),title));
      }
      for(const [id,label] of Object.entries(kinds)){
        const total=id==="all"?ordered.length:ordered.filter(c=>kind(c)===id).length;
        if(!total && id!=="all")continue;
        const b=node("button",label+" · "+total);b.type="button";b.dataset.change=id;
        b.addEventListener("click",()=>{
          selected=id;
          diff.open=true;
          drawChanges();
          const url=new URL(location.href);
          if(id==="all")url.searchParams.delete("change");else url.searchParams.set("change",id);
          history.replaceState(history.state,"",url);
          window.dispatchEvent(new CustomEvent("atlas:boardchange",{detail:url.href}));
        });
        filter.append(b);
      }
      search.addEventListener("input",drawChanges);
      const initial=new URLSearchParams(location.search).get("change");
      if(initial && [...filter.children].some(b=>b.dataset.change===initial)){selected=initial;diff.open=true;}
      if(audit.changes.length)news.append(filter);
      else{
        news.append(node("p",t("The "+groups.length+" release scores and ranks are unchanged. See the release notes below for evidence updates.",
          "本次 "+groups.length+" 个系列的分数和名次均未变化。下方记录了证据更新。")));
        tools.hidden=true;
      }
      diff.append(summary,node("p",t("Rank only means the Atlas score stayed the same while the release moved. Open a name to see the current series.",
        "仅名次变化表示综合分保持不变、名次发生移动。点击模型名可查看该系列的当前配置和证据。")),tools,list);
      if(audit.changes.length)drawChanges();
      else{tools.remove();list.remove();diff.querySelector("p").remove();}
      diff.append(link(t("All releases · CSV","所有系列 · CSV"),reportBase+"reviews/"+audit.revision+"-rank-changes.csv"));news.append(diff);
    }
  }else{
    const status=t("This page needs the matching release. Refresh to load it.","本页与数据的版本不一致，请刷新后查看。");
    research.append(node("p",status));news.append(node("p",status));
  }
  for (const change of data.changes) {
    const li=node("li"),time=node("time",change.date);time.dateTime=change.date;
    li.append(time,node("strong",change.id),node("p",change.text));
    if(change.id===data.revision)li.append(link(t("Release audit","查看本版审计"),"https://github.com/duplex-atlas/duplex-atlas.github.io/blob/main/reviews/"+change.id+".md"));
    byId("release-news").append(li);
  }
  const url=globalThis.atlasSupport.donationUrl;
  if(url){
    try{const verified=new URL(url);if(verified.protocol==="https:" && !verified.username && !verified.password){
      byId("funding-state").replaceChildren(link(t("Support Duplex Atlas","支持 Duplex Atlas"),verified.href));
    }}catch{ /* An incomplete profile keeps the default status visible. */ }
  }
  const statsLink=byId("traffic-link"),badge=byId("traffic-badge");
  const privacy=navigator.globalPrivacyControl===true || navigator.doNotTrack==="1";
  const toggle=byId("traffic-toggle");
  let enabled=true;try{enabled=localStorage.getItem("atlas-traffic")!=="off";}catch{}
  const updateToggle=()=>{toggle.textContent=enabled?t("Turn counting off on this device","关闭此设备的计数"):t("Enable counting on this device","开启此设备的计数");};
  updateToggle();
  toggle.onclick=()=>{enabled=!enabled;try{localStorage.setItem("atlas-traffic",enabled?"on":"off");}catch{} updateToggle();
    byId("traffic-status").textContent=t("Preference applies on the next page load.","设置在下次加载页面时生效。");};
  if(privacy){toggle.hidden=true;byId("traffic-status").textContent=t("Your browser requests privacy. This load is excluded.","浏览器已发送隐私信号，本次访问跳过计数。");}
  if(location.hostname==="duplex-atlas.github.io" && !privacy && enabled){
    badge.referrerPolicy="no-referrer";badge.onload=()=>{badge.hidden=false;};
    badge.onerror=()=>{byId("traffic-status").textContent=t("The counter is currently unavailable.","计数服务暂时无法访问。");};
    badge.src="https://hits.sh/duplex-atlas.github.io.svg?view=today-total&label=views";
  }
  statsLink.referrerPolicy="no-referrer";
};
