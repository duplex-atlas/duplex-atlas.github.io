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
  const tracks = {
    release:t("Release records","发布模型记录"), condition:t("Study-specific setup","研究专用配置"),
    wrapper:t("Evaluator pipeline","评测组装系统"), sweep:t("Parameter sweep","参数扫描"),
    unidentified:t("Unresolved version","版本待确认"), baseline:t("Research baseline","研究基线"),
    pending:t("Awaiting identity review","身份待审")
  };
  const stats = [
    [groups.length,t("ranked releases","个发布模型上榜"),"#leaderboard"],
    [data.publishedTables.length,t("source tables","张来源表"),"#published"],
    [records.filter(r=>atlasRecordTrack(r.model)!=="release").length,t("research records","条研究记录"),"#records"]
  ];
  for (const [value,label,href] of stats) {
    const card=link("",href); card.append(node("strong",value),node("span",label)); byId("release-stats").append(card);
  }
  let exactRecord=null;
  function recordList() {
    const track=byId("record-track").value, query=byId("record-search").value.trim().toLowerCase();
    const visible=records.filter(({model})=>{
      const k=atlasRecordTrack(model);
      if(exactRecord && model.id!==exactRecord && atlasVariantFor(model).id!==exactRecord)return false;
      return (track==="research"?k!=="release":track==="all"||k===track) &&
        [model.name,model.id,atlasVariantFor(model).id,model.boardConfig?.label,model.boardConfig?.labelZh,model.id,atlasVariantFor(model).name].join(" ").toLowerCase().includes(query);
    }).sort((a,b)=>a.model.name.localeCompare(b.model.name,"en") || (a.model.boardConfig?.id||"").localeCompare(b.model.boardConfig?.id||"","en"));
    byId("record-total").textContent=t(visible.length+" records",visible.length+" 条记录");
    const fragment=document.createDocumentFragment();
    for(const {model} of visible){
      const tr=node("tr"), name=node("th",model.name), label=model.boardConfig && (zh?model.boardConfig.labelZh:model.boardConfig.label);
      name.scope="row"; if(label)name.append(node("small",label));
      const evidence=node("td"), ids=model.boardConfig?.sourceIds || model.profile.sources || [];
      for(const id of ids.slice(0,3)){
        const source=data.sources[id]; if(source)evidence.append(link(source.name,source.url));
      }
      tr.append(name,node("td",tracks[atlasRecordTrack(model)]),evidence);fragment.append(tr);
    }
    byId("record-list").replaceChildren(fragment);
  }
  for(const [k,v] of Object.entries(tracks))byId("record-track").add(new Option(v,k));
  byId("record-track").onchange=recordList; byId("record-search").oninput=()=>{exactRecord=null;recordList();};
  function restoreRecordSearch(){
    if(location.hash!=="#records") return;
    const q=new URLSearchParams(location.search).get("record");
    exactRecord=q;
    if(q){byId("record-search").value=q;byId("record-track").value="all";}
    recordList();
  }
  recordList(); restoreRecordSearch(); window.addEventListener("hashchange",restoreRecordSearch);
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
