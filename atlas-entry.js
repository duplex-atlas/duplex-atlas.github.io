"use strict";

// The public rank card always uses the full default board. Do not let URL
// filters, trial weights, an alternate setting or a user-supplied score leak in.
globalThis.renderAtlasEntry=function renderAtlasEntry({data,ranking,groups,zh,t,node,link,byId}){
  const select=byId("candidate"),summary=byId("entry-summary");
  if(!select || !groups.length)return;
  const roster=[...groups].sort((a,b)=>b.leader.score-a.leader.score || a.id.localeCompare(b.id,"en"));
  const first=roster[0];
  const name=g=>zh&&g.nameZh?g.nameZh:g.name;
  const setting=g=>{
    const m=g.leader.model,c=m.boardConfig;
    const label=c && ((zh&&c.labelZh)||c.label);
    return [m.name!==name(g)?m.name:"",label].filter(Boolean).join(" · ")||g.leader.id;
  };
  const fixed=v=>v.toFixed(1);
  const tie=g=>roster.some(o=>o!==g && g.rank===o.rank);
  const rank=g=>(tie(g)?t("Tied ","并列 "):"")+"#"+g.rank;
  const axes=ranking.boardScoreAxes;
  const labels={
    interrupt:t("Interruption","真实打断"),continuation:t("False stop resistance","抗误打断"),
    turn:t("Turn-taking","话轮时机"),dialogue:t("Dialogue","对话质量"),tools:t("Tasks","任务执行"),
    control:t("Initiative & control","主动与控制"),extensions:t("Multimodal & affect","多模态与情感")
  };
  const local=(params,hash)=>{
    const url=new URL(location.href);
    url.search=new URLSearchParams(params);url.hash=hash;return url.href;
  };
  const boardUrl=g=>local({series:g.id,snapshot:data.revision},"leaderboard");
  const proofUrl=g=>local({candidate:g.id,snapshot:data.revision},"get-listed");
  const conditions={basis:"mixed",repeats:"latest",revision:data.revision};
  const snapshotUrl=rev=>new URL((zh?"../":"./")+"research/releases/"+encodeURIComponent(rev)+".json",location.href).href;
  const runs=new Map(data.runs.map(r=>[r.id,r]));
  const sample=new Map();
  // Examples show how an existing measurement was collected. They are not
  // predictions or a guarantee that a future report will meet the protocol.
  for(const g of roster)for(const input of g.leader.inputs){
    if(input.kind!=="observed"||sample.has(input.scenarioId))continue;
    for(const {runId,metricId} of [input,...(input.components||[])]){
      const run=runs.get(runId);
      if(!run?.metrics.includes(metricId))continue;
      sample.set(input.scenarioId,{run,metricId});break;
    }
  }
  const box=(tag,cl,value)=>Object.assign(node(tag,value),{className:cl});
  const button=(label,cl)=>Object.assign(box("button",cl,label),{type:"button"});
  for(const g of roster)select.add(new Option(rank(g)+" · "+name(g),g.id));
  function details(g){
    const checklist=box("details","entry-checklist");
    const gaps=axes.map(key=>[key,g.leader.abilities[key].scenarios.filter(s=>!s.inputs.some(i=>i.kind==="observed"))]);
    const count=gaps.reduce((total,[,list])=>total+list.length,0);
    const title=node("summary",t("Behaviors without a direct performance score","尚无直接表现分的行为")+" · "+count);
    checklist.append(title,node("p",t("These behaviors have no direct performance input for this record. Some have credit or an estimate. Each example links to a public test. Coverage and quality both matter, and a new result can change a score in either direction.",
      "仅列该记录尚无直接表现分的行为，其中可能已有实测背书或推算。每个示例都链接到公开测试。覆盖度和表现都影响总分，更新实测可能使分数升高或降低。")));
    for(const [key,list] of gaps){
      if(!list.length)continue;
      const section=node("section"),ul=node("ul");
      section.append(node("h4",labels[key]),ul);
      for(const s of list){
        const li=node("li"),ref=sample.get(s.id);
        const text=node("span",t(...s.label));
        if(s.inputs.some(i=>i.kind==="estimated"))text.append(node("small",t(" · Estimated"," · 已推算")));
        li.append(text);
        if(ref){
          const a=link(ref.run.short+" →",local({run:ref.run.id,metric:ref.metricId},"explore"));
          a.dataset.scenario=s.id;li.append(a);
        }else li.append(link(t("Scoring guide →","计分说明 →"),"#atlas-method"));
        ul.append(li);
      }
      checklist.append(section);
    }
    return checklist;
  }
  function render(g,notice="",old=null){
    select.value=g.id;select.title=select.selectedOptions[0].textContent;
    const row=g.leader,other=g===first?roster[1]:first;
    const card=box("section","entry-card");
    card.dataset.release=g.id;card.dataset.record=row.id;
    const status=box("div","entry-standing");
    const profile=box("div","entry-identity");
    profile.append(node("h3",name(g)),node("p",setting(g)));
    const standing=box("div","entry-number");
    standing.append(node("strong",rank(g)),node("small",t("of "+roster.length+" releases","共 "+roster.length+" 个系列")));
    status.append(standing,profile);
    const headline=box("div","entry-points");
    const measured=row.measuredAxisCount+"/"+axes.length;
    const evidence=!row.inputs.length?t("Credit only","仅背书"):row.estimatedCount?t("Includes estimates","含推算"):t("Measured inputs","实测输入");
    headline.append(node("strong",fixed(row.score)),node("span",t("Atlas points","Atlas 综合分")),
      node("span",measured+t(" tested"," 实测背书")),node("span",evidence));
    const policy=box("p","entry-policy",t("Default board · latest reports · ","默认主榜 · 最新复测 · ")+data.revision);
    const open=link(t("Verify rank","核对名次"),boardUrl(g));
    const calc=link(t("Check score","复核计算"),local({example:row.id,...conditions},"score-example"));
    const archive=link(t("Snapshot JSON","当期快照 JSON"),snapshotUrl(data.revision));archive.target="_blank";archive.rel="noopener";
    const verify=box("div","entry-verify");verify.append(open,calc,archive);
    card.append(status,headline,policy,verify);
    const actions=box("div","entry-actions"),copy=button(t("Copy rank link","复制排名链接"),"entry-copy");
    const save=button(t("Save card · PNG","保存排名卡 · PNG"),"entry-save");
    const input=node("input");input.readOnly=true;input.hidden=true;input.value=proofUrl(g);
    input.setAttribute("aria-label",t("Rank link","排名链接"));
    copy.addEventListener("click",async()=>{
      try{await navigator.clipboard.writeText(input.value);copy.textContent=t("Rank link copied","已复制排名链接");}
      catch{input.hidden=false;input.focus();input.select();}
    });
    save.addEventListener("click",async()=>{
      save.disabled=true;
      try{await document.fonts.ready;download(g,evidence,measured);}
      catch{save.textContent=t("Use the rank link","请复制排名链接");}
      finally{save.disabled=false;}
    });
    actions.append(copy,save,input);
    const overview=box("div","entry-overview");overview.append(card,actions);
    const panel=box("div","entry-next");
    if(other){
      const gap=(Number(fixed(first.leader.score))-Number(fixed(row.score))).toFixed(1);
      panel.append(node("h3",g.rank===1?(tie(g)?t("Joint leader","并列榜首"):t("Current leader","当前榜首")):
        t(gap+" points to the leader","与榜首相差 "+gap+" 分")));
      const compare=link(t("Compare with ","雷达图对比 ")+name(other)+" →",
        local({versus:row.id+","+other.leader.id,vsView:"radar",...conditions},"leaderboard"));
      compare.className="entry-versus";
      panel.append(compare);
    }
    const grid=box("div","entry-axes");
    for(const key of axes){
      const ability=row.abilities[key];
      const cell=box("div","entry-axis");
      cell.dataset.key=key;
      cell.dataset.proof=ability.inputs.length?"score":ability.measuredEvidence.length?"credit":"missing";
      const v=ability.inputs.length?(ability.inputs.some(i=>i.kind==="estimated")?"≈ ":"")+fixed(ability.score):
        ability.measuredEvidence.length?t("Credit only","仅背书"):t("No score","缺测");
      cell.append(node("span",labels[key]),node("strong",v));
      grid.append(cell);
    }
    panel.append(grid,details(g));
    const request=new URL(byId("suggest-evidence").href);
    request.searchParams.set("title","[Evidence] "+name(g)+" · "+data.revision);
    request.searchParams.set("release",name(g)+" · Atlas "+data.revision+" · "+row.id);
    const submit=link(t("Submit results for ","为 ")+name(g)+t(" ↗"," 提交证据 ↗"),request.href);
    submit.target="_blank";submit.rel="noopener noreferrer";submit.className="entry-correction";
    panel.append(submit);
    const view=box("div","entry-comparison");view.append(overview,panel);
    const update=box("p","sr-only",name(g)+" · "+rank(g)+" · "+fixed(row.score));
    update.setAttribute("role","status");summary.replaceChildren(view,update);
    if(notice){
      const note=box("p","entry-notice",notice);
      if(old && old!==data.revision && /^\d{4}\.\d{2}\.\d{2}\.\d+$/.test(old) && old>="2026.12.12.1" && data.changes.some(x=>x.id===old)){
        const archive=link(t("Original snapshot","分享时的快照")+" · "+old,snapshotUrl(old));
        archive.target="_blank";archive.rel="noopener";note.append(" ",archive);
      }
      summary.prepend(note);
    }
  }
  function load(){
    if(byId("support").hidden)return;
    const params=new URLSearchParams(location.search);
    const id=params.get("candidate"),g=roster.find(x=>x.id===id);
    const old=params.get("snapshot");
    const notice=id&&!g?t("This release is not on the current board. Showing the leader.","该系列不在当前主榜上，已显示榜首。"):
      old&&old!==data.revision?t("This shared view has been updated. The card shows the current release.","分享时的榜单已更新，卡片展示当前版本。"):"";
    render(g||first,notice,old);
  }
  select.addEventListener("change",()=>{
    const g=roster.find(x=>x.id===select.value);
    if(!g)return;
    render(g);
    const url=proofUrl(g);
    history.replaceState(history.state,"",url);
    window.dispatchEvent(new CustomEvent("atlas:boardchange",{detail:url}));
  });
  load();window.addEventListener("hashchange",load);

  // Render the dated card locally. Its link and numbers come solely from the
  // published roster, even if a shared URL contains unrelated query fields.
  function download(g,evidence,measured){
    const canvas=node("canvas");canvas.width=1200;canvas.height=630;
    const ctx=canvas.getContext("2d"),row=g.leader;
    const bg=ctx.createLinearGradient(0,0,1200,630);
    bg.addColorStop(0,"#0b1731");bg.addColorStop(.55,"#232052");bg.addColorStop(1,"#092f3d");
    ctx.fillStyle=bg;ctx.fillRect(0,0,1200,630);
    const accent="#93f5dc",pale="#c8d3f5";
    const write=(text,x,y,pt,max,color="#fff",weight=620)=>{
      ctx.fillStyle=color;
      do{ctx.font=weight+" "+pt+"px "+getComputedStyle(document.body).fontFamily;pt--;}
      while(ctx.measureText(text).width>max && pt>20);
      ctx.fillText(text,x,y,max);
    };
    ctx.lineCap="round";ctx.lineWidth=7;
    for(let i=0;i<5;i++){
      const h=[7,15,24,12,6][i];ctx.beginPath();ctx.strokeStyle=accent;
      ctx.moveTo(64+i*11,66-h);ctx.lineTo(64+i*11,66+h);ctx.stroke();
    }
    write("Duplex Atlas",132,78,40,330);
    write(t("Full-duplex voice leaderboard","全双工语音排行榜"),467,77,29,460,pale,500);
    write(data.asOf,960,77,30,190,accent);
    write(name(g),60,191,70,1080);
    const record=[...new Set([setting(g),row.id])].join("  ·  ");
    write(t("Ranked record","主榜代表")+"   "+record,62,239,29,1080,pale,500);
    const stats=[
      [rank(g),t("of "+roster.length+" releases","共 "+roster.length+" 个系列")],
      [fixed(row.score),t("Atlas composite","Atlas 综合分")],
      [measured,t("Directly tested","实测背书")]];
    stats.forEach(([value,label],i)=>{
      const left=62+i*376;
      write(value,left,368,96,340,i===0?accent:"#fff",690);
      write(label,left,415,32,340,pale);
    });
    write(evidence+t("  ·  Default ranking  ·  Latest reports","  ·  默认综合榜  ·  最新复测"),62,488,29,1080,accent,570);
    ctx.fillStyle="#ffffff44";ctx.fillRect(62,516,1076,1);
    write("duplex-atlas.github.io/"+(zh?"zh/":"")+"?candidate="+encodeURIComponent(g.id)+"&snapshot="+data.revision+"#get-listed",
      62,576,27,1076,"#e5edff",520);
    const out=link("",canvas.toDataURL("image/png"));
    out.download="duplex-atlas-"+g.id+"-"+data.revision+(zh?"-zh":"")+".png";
    document.body.append(out);out.click();out.remove();
  }
};
