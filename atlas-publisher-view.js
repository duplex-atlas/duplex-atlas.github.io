"use strict";
globalThis.createPublisherView=function createPublisherView({engine,audit,data,el,link,t,find,state,metricLink,setState,displayName}){
  const defaults=engine.atlasBoard("mixed","mean");
  const book=buildAtlasPublishers(data,audit,defaults);
  const {describe,directory,byId}=book;
  const holds=defaults.filter(r=>r.tier==="verification");
  const reviewLink=id=>id?"?review="+encodeURIComponent(id)+"#verification":"?#verification";
  const names={
    all:t("All publishers","全部发布方"),self:t("Any self-report","含自报实测"),
    company:t("Companies","企业"),research:t("Academic & research","高校与研究机构"),
    joint:t("Industry and research","产学研联合署名"),project:t("Project or community","项目与开源社区"),
    byline:t("Individual or account","个人或账号署名")
  };
  const checks={all:t("All evidence","全部证据"),sole:t("All performance self-reported","表现分仅来自自报"),
    mixed:t("Self-report plus other inputs","自报与其他结果共同计分"),
    credit:t("Self-report for credit only","自报只计背书"),
    matched:t("Same-dataset comparison","同数据集有外部对照"),
    paired:t("Independent result used in place of self-report","同配置优先采用第三方实测"),
    external:t("Any external performance","有外部实测计表现分"),
    core:t("All three core abilities tested externally","三项核心能力均有外部实测"),
    confirmed:t("Reviewed reproduction of a self-report","自报有审核通过的独立复现")};
  const short={sole:t("Self-reported performance only","表现分全由自报支撑"),
    mixed:t("Mixed performance evidence","表现分包含自报和其他输入"),
    credit:t("Self-report supports credit only","自报只作背书"),
    none:t("No self-report on this setting","本配置无自报")};
  const sourceName=pub=>t(...pub.name);
  const quantity=(n,singular,plural)=>n+" "+(n===1?singular:plural);
  const titleFor=key=>names[key]||sourceName(byId.get(key));
  const shortLinks=pub=>"?publisher="+encodeURIComponent(pub.id)+"#leaderboard";
  const display=[...directory.values()].sort((a,b)=>a.pub.name[0].localeCompare(b.pub.name[0],"en"));
  const addGroup=(select,title)=>{
    const group=el("optgroup");group.label=title;
    select.append(group);return group;
  };
  const selector=find("board-publisher"),proof=find("board-publisher-check");
  const filter=find("board-publisher-more"),strip=find("publisher-strip");
  let expanded=false;
  selector.add(new Option(names.all,"all"));
  selector.add(new Option(names.self,"self"));
  const classes=addGroup(selector,t("By organization type","按发布方类型"));
  for(const type of book.types)classes.append(new Option(names[type],type));
  const institutions=addGroup(selector,t("By reporting team","按自报机构或团队"));
  for(const {pub} of display)institutions.append(new Option(sourceName(pub),pub.id));
  for(const [id,text] of Object.entries(checks))proof.add(new Option(text,id));
  filter.addEventListener("click",()=>{
    expanded=strip.hidden;
    if(!expanded){state.publisher="all";setState("check","all");}
    else {controls(true);proof.focus({preventScroll:true});}
  });
  function controls(enabled){
    const active=state.publisher!=="all"||state.check!=="all";
    find("board-publisher-option").hidden=!enabled;
    selector.value=state.publisher;
    selector.title=titleFor(state.publisher);
    proof.value=state.check;
    strip.hidden=!enabled||(!active&&!expanded);
    filter.setAttribute("aria-expanded",String(!strip.hidden));
    filter.textContent=strip.hidden?t("Checks","核验"):t("Reset","重置");
    if(!enabled||strip.hidden)return;
    const label=find("publisher-caption");
    label.replaceChildren(el("strong","",titleFor(state.publisher)));
    const org=byId.get(state.publisher);
    if(org)label.append(" · ",link(names[org.type]+" ↗",org.url,true));
    label.append(el("small","",t("Filters the current representative. Ranks and scores stay fixed.",
       "只筛当前代表配置，保留原全榜名次与分数。")));
    const summary=find("publisher-context");
    const text=state.check==="core"?t("Requires external measurements of interruption handling, false-stop resistance and turn-taking on this setting.",
      "打断处理、抗误打断和话轮时机三项都须有本配置的外部直接计分实测。"):
      state.check==="matched"?t("Same model, dataset and metric. Includes credit-only tests and external results from other settings.",
        "同模型、同数据集、同指标。包含仅作背书的实测及其他配置下的外部结果。"):
      state.check==="paired"?t("For a matched result in this setting the independent test supplies the performance score.",
        "同配置同项有合格第三方复测时，采用第三方实测计表现分，自报只保留背书。"):
      state.check==="confirmed"?t("Two original runs must clear a documented independent review of one reported metric.",
        "同一自报指标的两次原始实测必须经过公开的独立复现审核。"):
      state.check==="external"?t("Requires a directly scored third-party measurement. A submission alone does not qualify.",
        "需有第三方直接计分实测，仅向外部榜单提交不算。"):
      t("Use the source label beside each model to see who ran its tests.","点模型旁的来源标签查看具体测试方。");
    const issuer=org?.id||(book.types.includes(state.publisher)?state.publisher:"");
    summary.replaceChildren(el("small","",text),link(org?t("View this publisher →","查看本机构档案 →"):t("Publisher records →","发布机构档案 →"),
      (issuer?"?issuer="+issuer:"?")+"#publishers"));
  }
  function filesFor(row){
    const info=describe(row);
    return [state.publisher,state.check,info.byline.map(p=>p.id).join(" / "),info.byline.map(sourceName).join(" / "),
      [...new Set(info.byline.map(p=>names[p.type]))].join(" / "),info.status,
      info.own.length,info.pairs.length,info.pairs.filter(x=>x.preferred).length,
      [...new Set(info.pairs.map(x=>x.dataset))].sort().join(" / "),info.confirmed.length,info.externalCore.length,
      info.externalInputs,info.externalPoints.toFixed(4),(row.review?.withheld||[]).map(c=>c.runId+"/"+c.metricId+"/"+c.reason).join(" | ")];
  }
  const headers=[t("Publisher filter","发布机构筛选"),t("Evidence check","核验筛选"),t("Self-report publisher ID","自报机构 ID"),
    t("Self-report publisher","自报发布方"),t("Publisher type","发布方类型"),t("Self-report role","自报作用"),
    t("Self-reported scored cells","自报计分实测数"),t("Same-dataset pairs incl. credit","同数据集对照数（含背书）"),
    t("Independent results preferred","同配置优先采用第三方的对照数"),t("Matched datasets","有对照的数据集"),
    t("Reviewed reproductions","已审核复现配对数"),t("Core areas with external tests","有外部计分实测的核心能力数"),
    t("Independent inputs","第三方独立计分项"),t("Independent performance points","第三方实测贡献分"),
    t("Withheld provider inputs and reasons","未计表现的自报来源及原因")];
  function badge(row,button,full){
    const res=describe(row);
    if(!res.byline.length)return button;
    const subtitle=res.byline.map(sourceName).join(" / ")+" · "+short[res.status];
    button.dataset.publisher=res.byline.map(p=>p.id).join(" ");
    button.dataset.selfReport=res.status;
    button.title=subtitle+" · "+button.title;
    button.setAttribute("aria-label",button.title);
    if(!full && res.status==="sole"){
      button.classList.add("only-self");
      // Preserve pending review labels and identify hosted provider submissions.
      button.firstChild.nodeValue=res.self.every(x=>x.submitted)?
        t("Provider entry only","仅自报提交计分"):t("Self-test only","仅自测计分");
    }
    return button;
  }
  function addReview(body,row){
    if(row.tier==="verification")return;
    const info=describe(row);
    if(row.observedCount){
      const note=el("p","publisher-contribution",t(
        "Independent tests contribute "+info.externalPoints.toFixed(2)+" points from "+info.externalInputs+" of "+row.observedCount+" measured inputs. This excludes test credit and estimates.",
        "本配置 "+row.observedCount+" 个实测计分项中，"+info.externalInputs+" 项完全来自独立第三方，贡献 "+info.externalPoints.toFixed(2)+" 分。这里不含实测背书和推算。"));
      note.dataset.independent=info.externalInputs;
      body.append(note);
    }
    const joined=data.settingJoins?.find(c=>c.id===row.id);
    if(joined){
      const details=el("details","publisher-pairs setting-sources");
      details.append(el("summary","",t("Reports for this setting","同配置报告")+" · "+joined.setting));
      const list=el("ul");
      for(const key of joined.sourceIds){
        const item=el("li"),source=data.sources[key];
        item.append(link(source.name,source.url,true));list.append(item);
      }
      details.append(el("p","",t(
        "Complementary tests fill separate behaviors. Within one behavior Atlas selects the first eligible protocol in the published order. A subset never adds another vote to a full test.",
        "不同报告可以补充不同的行为。对同一行为，按预先公布的顺序选择合格协议。子集不会给完整测试再加一票。")),list);
      body.append(details);
    }
    const entries=row.review?.withheld||[];
    if(!entries.length)return;
    const detail=el("details","publisher-pairs withheld-inputs"),list=el("ol");
    detail.append(el("summary","",t("Why these results do not score","以下结果为何不计表现分")+" · "+entries.length));
    for(const x of entries){
      const m=data.metrics[x.metricId],cell=audit.reading(x.runId,row.model.id,x.metricId);
      const li=el("li");li.dataset.reason=x.reason;li.dataset.metric=x.metricId;
      const reason=x.reason==="independent"?t("Independent result takes priority in this setting","同配置优先采用独立第三方实测"):
        x.reason==="estimate"?t("Estimate uses an unverified provider result","估算的来源是未经对照的自测"):
        t("Self-report lacks an independent match for this metric and dataset","这一指标和数据集缺少独立对照");
      li.append(el("small","",reason),el("strong","",m.label));
      if(cell){
        const value=Number(cell.value.toFixed(5))+(/^[%/]/.test(m.unit)?m.unit:" "+m.unit);
        li.append(link(value,metricLink(x.runId,x.metricId,row.model.id))," · ",link(t("Source ↗","原文 ↗"),cell.url,true));
      }
      list.append(li);
    }
    detail.append(list);body.append(detail);
  }
  function addByline(body,row){
    const info=describe(row);
    addReview(body,row);
    if(!info.byline.length)return;
    const panel=el("section","publisher-byline");
    panel.dataset.selfReport=info.status;
    panel.append(el("strong","",short[info.status]));
    for(const pub of info.byline){
      const why=el("p","");
      why.append(link(sourceName(pub)+" ↗",pub.url,true)," · "+names[pub.type]);
      panel.append(why);
      if(pub.note)panel.append(el("p","",t(...pub.note)));
    }
    const observed=info.own.length;
    const studies=new Set(info.self.map(x=>x.study)).size;
    const matched=new Set(info.pairs.filter(p=>p.a.uses.has("score")).map(p=>p.a.runId+"/"+p.a.metric)).size;
    const preferred=info.pairs.filter(p=>p.preferred).length;
    const line=el("p","",t("The self-reports come from "+studies+(studies===1?" source. ":" sources. ")+observed+(observed===1?" result contributes":" results contribute")+" to performance.",
      "自报来自 "+studies+" 份来源，"+observed+" 条实测计入表现分。"));
    if(observed&&info.pairs.length)line.append(t(" Of these, "+matched+(matched===1?" has":" have")+" an external match on the same dataset.",
      "其中 "+matched+" 条有同数据集外部对照。"));
    if(row.tier==="verification")line.textContent=t("Unranked. These "+observed+" inputs are shown for review only.",
      "暂不排名。以下 "+observed+" 条自报仅用于展示待核验的计算过程。");
    panel.append(line);
    if(info.pairs.length){
      panel.append(el("p","",t("Independent results took priority in "+quantity(preferred,"comparison","comparisons")+". "+quantity(info.confirmed.length,"pair has","pairs have")+" passed reproduction review.",
        "其中 "+preferred+" 对优先采用了同配置的第三方实测。通过独立复现审核的有 "+info.confirmed.length+" 对。")));
      const pairs=info.pairs.map(c=>({...c,row}));
      for(const scored of [true,false]){
        const items=pairs.filter(c=>c.a.uses.has("score")===scored);
        if(items.length)panel.append(pairList(items,scored));
      }
    }else panel.append(el("p","",t(
      "Atlas has no same-dataset comparison for this model's self-reports in this setting. Reproduction remains unverified.",
      "本配置的自报实测暂无同数据集、同指标的外部对照。独立复现情况待核。")));
    const nav=el("div","publisher-links");
    for(const pub of info.byline){
      const rec=directory.get(pub.id);
      if(rec)nav.append(link(t("Team record · ","机构档案 · ")+sourceName(pub),"?issuer="+pub.id+"#publishers"));
    }
    nav.append(link(t("All publishers","全部发布机构"),"?#publishers"));
    panel.append(nav);
    body.append(panel);
  }
  function pairList(list,scored){
    const detail=el("details","publisher-pairs");
    detail.dataset.scope=scored?"scored":"credit";
    const title=scored?t("Compare scored self-reports","对照计入表现分的自报实测"):t("Compare credit-only self-reports","对照只作背书的自报实测");
    detail.append(el("summary","",title+" · "+list.length));
    const items=el("ol");
    for(const {a,b,row,award,dataset,both,here,preferred} of list){
      const li=el("li"),metric=data.metrics[a.metric];
      li.dataset.both=String(both);
      li.dataset.dataset=dataset;
      const direction=metric.direction==="down"?t("Lower is better","越低越好"):
        metric.direction==="up"?t("Higher is better","越高越好"):t("Descriptive","仅说明");
      const scope=preferred?t("Independent result scored","采用第三方实测计分"):!here?t("External result from a different setting","外部结果来自其他配置"):
        scored?t("Only the self-report is scored","仅自报计表现分"):t("Self-report for credit only","自报只计背书");
      li.append(el("small","",dataset+" · "+scope),el("strong","",row.model.name+" · "+metric.label+" · "+direction));
      for(const [label,cell] of [[t("Self-report","自报"),a],[b.team,b]]){
        const line=el("div"),value=Number(cell.value.toFixed(5))+(/^[%/]/.test(metric.unit)?metric.unit:" "+metric.unit);
        const entry=link(value,metricLink(cell.runId,cell.metric,cell.model));
        entry.setAttribute("aria-label",[label,dataset,metric.label,value].join(" · "));
        line.append(el("span","",label),entry,link(t("Source ↗","原文 ↗"),cell.url,true));
        li.append(line);
      }
      if(award)li.append(link(t("Independent review","复现审核"),award.url,true));
      items.append(li);
    }
    detail.append(items);
    return detail;
  }
  function render(){
    const mount=document.getElementById("publishers"),url=new URL(location.href);
    const pick=url.searchParams.get("issuer");
    let exact=directory.has(pick)?pick:"";
    const liveGroups=groupAtlasVariants(defaults,defaults);
    const leaders=liveGroups.map(g=>g.leader);
    const heading=el("h2","",t("Self-reports by publisher","按发布机构核对自报成绩"));
    heading.id="publishers-title";
    const description=el("p","publisher-note",t(
      "This directory identifies the team behind each self-report, including named submissions hosted elsewhere. Publisher identity carries no ranking weight and implies no endorsement.",
      "按实际署名或提交成绩的团队归档。第三方网站托管的厂商提交仍算自报。机构归属只说明出处，不等于机构担保，也不给分数加权。"));
    const stats=el("div","publisher-kpis");
    const total=key=>display.reduce((s,e)=>s+e[key].size,0);
    for(const [value,name] of [
      [display.length,t("Reporting teams","自报发布方")],
      [total("own"),t("Self-reported scored values","自报计分实测")],
      [total("provisional"),t("Provisional values outside ranking","暂缓配置的待核验值")],
      [total("confirmed"),t("Independently reproduced","通过独立复现审核")]]){
      const n=el("div");n.append(el("strong","",String(value)),el("span","",name));stats.append(n);
    }
    const note=el("p","publisher-note",t(
      "Totals use all public settings and the default report mean. Each self-report needs its own independent match on the same model, dataset and metric. Another setting can supply context only. Within the same setting, eligible independent measurements take precedence. Counts exclude duplicate reports. A match alone does not establish reproduction.",
      "按默认报告均值统计全部公开配置。每项计分自报都要有同模型、同数据集、同指标的第三方原始实测。其他配置只提供对照。同配置优先采用可比的第三方实测。重复报告只算一次，有对照不代表通过独立复现审核。"));
    const menu=el("div","publisher-links");
    if(holds.length)menu.append(link(t("Awaiting checks","待核验配置")+" · "+holds.length,reviewLink()));
    for(const [key,label] of [["matched",t("Same dataset, including credit","同数据集有对照（含背书）")],["paired",t("Independent result preferred","优先采用第三方")],["core",t("Three core areas tested externally","三项核心均有外部实测")]]){
      const n=leaders.filter(r=>book.matches(r,"all",key)).length;
      menu.append(link(label+" · "+n,"?check="+key+"#leaderboard"));
    }
    const controls=el("div","publisher-search"),search=el("input"),type=el("select"),result=el("span");
    search.type="search";search.id="issuer-search";
    search.placeholder=t("Find a publisher, team or model","搜索机构、团队或模型");
    search.setAttribute("aria-label",search.placeholder);
    type.id="issuer-type";
    type.setAttribute("aria-label",t("Publisher type","发布方类型"));
    for(const id of ["all",...book.types])type.add(new Option(names[id],id));
    if(book.types.includes(pick))type.value=pick;
    result.setAttribute("role","status");
    controls.append(search,type,result);
    const list=el("div","publisher-list"),cards=[];
    const bySeries=new Map();
    for(const r of defaults)if(atlasRecordTrack(r.model)==="release"){
      const g=atlasVariantFor(r.model);bySeries.set(g.id,t(g.name,g.nameZh||g.name));
    }
    const normalize=s=>s.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu,"");
    for(const item of display){
      const {pub}=item,card=el("details","publisher-record"),head=el("summary");
      card.dataset.issuer=pub.id;
      const chosen=leaders.filter(r=>book.matches(r,pub.id,"all")).length;
      const count=(n,en,cn)=>el("span","",n+" "+t(en,cn));
      head.append(el("strong","",sourceName(pub)),el("span","publisher-kind",names[pub.type]),
        count(item.own.size,"scored","条计分实测"),count(item.provisional.size,"awaiting checks","条暂缓核验"));
      card.append(head);
      const details=el("div","publisher-body");
      const authors=el("p","");
      authors.append(link(t("Attribution source ↗","署名依据 ↗"),pub.url,true),
        " · "+t("Report label ","报告署名 ")+pub.team);
      details.append(authors);
      if(pub.note)details.append(el("p","",t(...pub.note)));
      const summary=t(quantity(item.studies.size,"source","sources")+" across "+quantity(item.settings.size,"setting","settings")+". Self-reported results count toward performance in "+quantity(item.scored.size,"setting","settings")+". ",
        item.studies.size+" 份来源。"+item.settings.size+" 个配置有自报实测，"+item.scored.size+" 个计入表现分。")+
        t(quantity(item.pairs.size,"comparison","comparisons")+" for scored self-reports. "+quantity(item.confirmed.size,"scored value","scored values")+" passed reproduction review.",
        "计分自报有 "+item.pairs.size+" 对同数据集对照。"+item.confirmed.size+" 条计分自报通过独立复现审核。");
      details.append(el("p","",summary));
      if(item.pending.size){
        const disputed=el("p","publisher-open",t("Unresolved discrepancy · ","待核实的来源差异 · "));
        for(const issue of item.pending.values())disputed.append(link(t(...issue.title),"#evidence-policy"));
        details.append(disputed);
      }
      const nav=el("div","publisher-links");
      const pending=holds.filter(r=>describe(r).byline.includes(pub));
      if(pending.length)nav.append(link(t("Awaiting checks · ","查看待核验配置 · ")+pending.length,reviewLink(pub.id)));
      if(chosen)nav.append(link(t("Ranked representatives · ","主榜当前代表配置 · ")+chosen,shortLinks(pub)));
      for(const id of item.series)nav.append(link(bySeries.get(id),"?record="+encodeURIComponent(id)+"#records"));
      details.append(nav);
      if(item.pairs.size)details.append(pairList([...item.pairs.values()],true));
      if(item.creditPairs.size)details.append(pairList([...item.creditPairs.values()],false));
      const refs=el("details","publisher-sources"),refsList=el("ul");
      refs.append(el("summary","",t("Table links and submissions","表格链接与提交记录")+" · "+item.sources.size));
      for(const src of item.sources.values()){
        const entry=el("li");
        entry.append(link(src.label,src.url,true));
        if(src.proof && src.proof!==src.url)entry.append(" · ",link(t("Submission · ","提交记录 · ")+data.models[src.model].name,src.proof,true));
        refsList.append(entry);
      }
      refs.append(refsList);
      details.append(refs);
      card.append(details);list.append(card);
      const terms=[...pub.name,pub.id,pub.team,...[...item.series].map(id=>bySeries.get(id))].map(normalize);
      cards.push({pub,card,terms});
      if(pick===pub.id){search.value=sourceName(pub);card.open=true;}
    }
    function narrow(){
      const term=normalize(search.value);let shown=0;
      for(const {pub,card,terms} of cards){
        card.hidden=exact?pub.id!==exact:
          (type.value!=="all"&&type.value!==pub.type)||(!!term&&!terms.some(s=>s.includes(term)));
        if(!card.hidden)shown++;
      }
      result.textContent=shown+" / "+display.length;
    }
    function searchDirectory(){
      // A team permalink is exact. Free-text search can also find coauthors.
      exact="";
      const next=new URL(location.href);
      if(next.searchParams.has("issuer")){
        next.searchParams.delete("issuer");
        try{history.replaceState(null,"",next);}catch(e){if(e.name!=="SecurityError")throw e;}
      }
      narrow();
    }
    type.addEventListener("change",searchDirectory);
    search.addEventListener("input",searchDirectory);
    narrow();
    mount.replaceChildren(heading,description,stats,note,menu,controls,list);
  }
  // This directory has no rank order. Include only actual scored holds,
  // keeping related participation-only records in the source archive.
  function renderVerification(){
    const section=document.getElementById("verification");
    const params=new URLSearchParams(location.search);
    const requested=params.get("review");
    const admitted=new Map(groupAtlasVariants(defaults,defaults).map(g=>[g.id,g.leader]));
    const heading=el("h2","",t("Awaiting third-party checks","待第三方核验"));
    heading.id="verification-title";
    const why=el("p","publisher-note",t(
      "These settings have no rank. All performance results come from the model provider. None has a third-party result for the same model, named dataset and metric. Open a setting to inspect its measurements.",
      "以下配置暂不排名。全部表现分来自模型方自报，参与计分的指标都缺少同模型、同数据集、同指标的第三方实测。展开配置可核对原始数值。"));
    const how=el("p","publisher-note",t(
      "Each new independent match can qualify only the corresponding metric. Other self-reports keep participation credit. A reprint, estimate or credit-only comparison cannot qualify a different result. A matching dataset does not establish independent reproduction.",
      "新增第三方对照只能核验对应的这一项。其他自报可保留实测背书。转载、推算以及仅背书项的对照均不能替另一项取得表现分。同数据集对照不等于通过独立复现。"));
    const nav=el("div","publisher-links");
    nav.append(link(t("Submit a public test →","补充公开实测 →"),"#get-listed"),
      link(t("Publisher records","发布机构档案"),"?#publishers"),link(t("Back to rankings","返回主榜"),"?#leaderboard"));
    const controls=el("div","publisher-search verification-search"),search=el("input"),result=el("span");
    search.id="verification-search";search.type="search";
    search.placeholder=t("Model, setting or publisher","模型、配置或发布机构");
    search.setAttribute("aria-label",search.placeholder);
    result.setAttribute("role","status");
    controls.append(search,result);
    const normalize=s=>s.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu,"");
    const list=el("div","publisher-list"),cards=[];
    const ordered=[...holds].sort((a,b)=>displayName(a.model).localeCompare(displayName(b.model),"en",{numeric:true})||a.id.localeCompare(b.id,"en"));
    for(const row of ordered){
      const id=row.id,group=atlasVariantFor(row.model),other=admitted.get(group.id);
      const info=describe(row),setting=displayName(row.model),team=info.byline.map(sourceName).join(" / ");
      const card=el("details","publisher-record"),head=el("summary"),body=el("div","publisher-body");
      card.dataset.review=id;
      head.append(el("strong","",setting),el("span","publisher-kind",team),
        el("span","",t(quantity(info.own.length,"result","results"),info.own.length+" 条计分实测")),
        el("span","verification-tag",t("Unranked","暂不排名")));
      if(other){
        const replacement=el("p","publisher-open",t("This release is ranked using a different setting. ","同系列由其他合格配置参排。"));
        replacement.append(link(displayName(other.model)+" →","?series="+encodeURIComponent(group.id)+"#leaderboard"));
        body.append(replacement);
      }
      if(info.pairs.length)body.append(el("p","",t(
        "External comparisons here cover participation credit only. No scored self-report has a match.",
        "已有外部对照的自报仅用于背书。计入表现分的自报仍无对照。")));
      const cells=el("ul","verification-cells");
      for(const cell of info.own){
        const metric=data.metrics[cell.metric],run=data.runs.find(r=>r.id===cell.runId);
        const value=Number(cell.value.toFixed(5))+(/^[%/]/.test(metric.unit)?metric.unit:" "+metric.unit);
        const item=el("li");
        const name=link(run.short+" · "+metric.label,metricLink(cell.runId,cell.metric,cell.model));
        item.append(name,el("strong","",value),link(t("Source ↗","原文 ↗"),cell.url,true));
        cells.append(item);
      }
      const links=el("div","publisher-links");
      links.append(link(t("Score calculation","查看计算过程"),"?example="+encodeURIComponent(id)+"#score-example"),
        link(t("All records","全部记录"),"?record="+encodeURIComponent(group.id)+"#records"));
      for(const pub of info.byline)links.append(link(sourceName(pub),"?issuer="+encodeURIComponent(pub.id)+"#publishers"));
      links.append(link(t("Link to this setting","本配置链接"),reviewLink(id)));
      body.append(cells,links);
      card.append(head,body);list.append(card);
      const terms=[id,group.name,group.nameZh,setting,team,...info.byline.map(p=>p.team)].filter(Boolean).map(normalize);
      cards.push({card,terms,id,series:group.id,byline:info.byline});
    }
    const exact=cards.some(c=>c.id===requested);
    const chosen=cards.filter(c=>exact?c.id===requested:requested&&(c.series===requested||c.byline.some(p=>p.id===requested)));
    if(chosen.length){
      for(const c of chosen)c.card.open=true;
      nav.prepend(link(t("Show all settings","全部待核验配置")+" · "+cards.length,"?#verification"));
    }else if(requested)nav.prepend(el("span","",t("This setting is not on the current hold list.","此配置不在本期待核验名单。")));
    const filter=locked=>{
      const key=normalize(search.value);let n=0;
      for(const c of cards){
        c.card.hidden=locked?!chosen.includes(c):!!key&&!c.terms.some(s=>s.includes(key));
        if(!c.card.hidden)n++;
      }
      result.textContent=t(n+" of "+cards.length+" settings",n+" / "+cards.length+" 个配置");
    };
    search.addEventListener("input",()=>{
      const url=new URL(location.href);
      if(url.searchParams.has("review")){
        url.searchParams.delete("review");
        try{history.replaceState(history.state,"",url);}catch(e){if(e.name!=="SecurityError")throw e;}
      }
      filter(false);
    });
    filter(!!chosen.length);
    const rule=el("details","verification-rule");
    rule.append(el("summary","",t("How does a setting qualify?","怎样恢复参排？")),how);
    section.replaceChildren(heading,why,rule,nav,controls,list);
  }
  render();
  renderVerification();
  function reset(){expanded=false;state.publisher="all";state.check="all";}
  return {book,controls,headers,filesFor,badge,addByline,addReview,reset,reviewLink};
};
