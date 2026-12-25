"use strict";

// Each release contributes its overall representative once. The roster is
// captured before text, access, coverage, and ability filters change the table.
globalThis.atlasRadarStats = function atlasRadarStats(groups, keys) {
  return Object.fromEntries(keys.map(key=>{
    const values=groups.map(g=>g.leader.abilities[key])
      .filter(a=>a.inputs.length && Number.isFinite(a.score)).map(a=>a.score);
    const n=values.length;
    const mean=n ? values.reduce((sum,x)=>sum+x,0)/n : null;
    const sd=n ? Math.sqrt(values.reduce((sum,x)=>sum+(x-mean)**2,0)/n) : null;
    return [key,{n,mean,sd,scalable:n>=4 && sd>1e-9}];
  }));
};

// This is a display transform. Keep the unclipped coordinate for the table.
globalThis.atlasRadarValue = function atlasRadarValue(value, stats, relative) {
  if(!Number.isFinite(value))return null;
  if(!relative)return value;
  return stats.scalable ? 50+20*(value-stats.mean)/stats.sd : null;
};

globalThis.createAtlasRadar = function createAtlasRadar(api){
  const {el,action,t,atlasRows,ranking,displayName,dimensions,inspect,creditButton,state}=api;
  const cache=new WeakMap();
  const axisNames={
    interrupt:t("Interrupt","真实打断"),continuation:t("Resist false stops","抗误打断"),
    turn:t("Turn-taking","话轮时机"),dialogue:t("Dialogue","对话质量"),
    tools:t("Tasks","任务执行"),control:t("Initiative & control","主动与控制"),
    extensions:t("Multimodal & affect","多模态与情感")
  };
  const compact={
    interrupt:t("Interrupt","真实打断"),continuation:t("Resist|false stops","抗误打断"),
    turn:t("Turn-|taking","话轮时机"),dialogue:t("Dialogue","对话质量"),
    tools:t("Tasks","任务执行"),control:t("Initiative|& control","主动与控制"),
    extensions:t("Multimodal|& affect","多模态|与情感")
  };
  const names=[t("Model A","模型 A"),t("Model B","模型 B")];
  const status={missing:t("No score","暂无分数"),
    estimate:t("Includes estimate","含推算"),measured:t("Measured","实测")};
  const axisState=a=>!Number.isFinite(a.score)?"missing":!a.inputs.length?"credit":
    a.inputs.some(input=>input.kind==="estimated")?"estimate":"measured";
  function reference(){
    const list=atlasRows();
    if(!cache.has(list)){
      const all=Array.from(list.values()),groups=groupAtlasVariants(all,all);
      cache.set(list,{stats:atlasRadarStats(groups,ranking.boardScoreAxes),total:groups.length});
    }
    return cache.get(list);
  }
  const svg=(tag,attributes={},text)=>{
    const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const fmt=x=>Number.isFinite(x)?x.toFixed(1):"—";
  function draw(keys,series,focusAxis){
    const plot=svg("svg",{viewBox:"0 0 384 316","aria-hidden":"true",focusable:"false","class":"profile-plot"});
    const n=keys.length;
    const pos=(i,r)=>{
      const angle=i*Math.PI*2/n;
      return [192+Math.sin(angle)*r,158-Math.cos(angle)*r].map(q=>+q.toFixed(2));
    };
    const point=(i,v)=>pos(i,Math.min(100,Math.max(0,v))*1.14);
    for(const ring of [100,75,50,25]){
      const points=keys.map((_,i)=>point(i,ring).join(",")).join(" ");
      plot.append(svg("polygon",{points,"class":"radar-ring ring-"+ring}));
    }
    keys.forEach((key,i)=>{
      const [x,y]=point(i,100);
      plot.append(svg("line",{x1:192,y1:158,x2:x,y2:y,"class":"radar-spoke", "data-spoke":key}));
    });
    for(const v of [25,50,75,100]){
      const [x,y]=point(0,v);
      plot.append(svg("text",{x:x+6,y:y+4,"class":"radar-tick"},v));
    }
    for(const {id,values,estimated} of series){
      const layer=svg("g",{"data-trace":id});
      const points=values.map((value,i)=>Number.isFinite(value)?point(i,value):null);
      if(points.every(Boolean)){
        layer.append(svg("polygon",{points:points.map(x=>x.join(",")).join(" "),"class":"radar-whole"}));
      }else{
        points.forEach((a,i)=>{
          const b=points[(i+1)%n];
          if(a&&b)layer.append(svg("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1]}));
        });
      }
      points.forEach((p,i)=>{
        if(!p || id==="mean")return;
        const [x,y]=p, attrs={"data-point":keys[i],"data-estimate":String(!!estimated[i])};
        layer.append(id==="b"?svg("path",{...attrs,d:"M"+x+" "+(y-5.1)+"l5.1 5.1 -5.1 5.1 -5.1 -5.1Z"}):
          svg("circle",{...attrs,cx:x,cy:y,r:4.2}));
      });
      plot.append(layer);
    }
    keys.forEach((key,i)=>{
      const [cx,cy]=pos(i,145);
      const x=Math.max(44,Math.min(340,192+(cx-192)*1.1)),parts=compact[key].split("|");
      const group=svg("g",{"data-axis":key,"class":"radar-caption"});
      const y=cy-(parts.length-1)*8+5;
      group.append(svg("rect",{x:x-45,y:cy-18,width:90,height:36,fill:"transparent"}));
      parts.forEach((s,j)=>group.append(svg("text",{x,y:y+16*j,"text-anchor":"middle"},s)));
      group.addEventListener("click",()=>focusAxis(key));
      plot.append(group);
    });
    return plot;
  }
  return function profile(rows,{params=new URLSearchParams(),onChange=null}={}){
    const {stats,total}=reference(),both=rows.length===2;
    let seven=params.get("radarAxes")==="7",relative=params.get("radarScale")==="relative";
    let average=params.get("radarMean")!=="off";
    const root=el("section","ability-profile");
    root.setAttribute("aria-label",t("Ability radar","能力雷达图"));
    root.dataset.profiles=rows.map(r=>r.id).join(",");
    const toolbar=el("div","profile-tools");
    const heading=el("h3","",t("Ability radar","能力雷达图"));
    const axes=action("","profile-axes"),scale=el("select","profile-scale");
    scale.setAttribute("aria-label",t("Chart scale","图表刻度"));
    scale.add(new Option(t("Atlas points","原始分"),"raw"));
    scale.add(new Option(t("Relative scale","相对刻度"),"relative"));
    scale.value=relative?"relative":"raw";
    const mean=el("label","profile-mean"),check=el("input");
    check.type="checkbox";check.checked=average;
    mean.append(check,el("span","mean-dash"),t("Average","均值线"));
    const tools=el("div","profile-switches");tools.append(scale,axes,mean);toolbar.append(heading,tools);
    const legend=el("div","profile-names");
    rows.forEach((row,j)=>{
      const badge=el("span","profile-key "+(j?"key-b":"key-a"),both?["A","B"][j]:"");
      badge.setAttribute("aria-hidden","true");
      const label=el("span","");label.append(badge,displayName(row.model));legend.append(label);
    });
    const area=el("div","profile-view");
    const note=el("p","profile-notes");
    note.setAttribute("role","status");
    const more=el("details","profile-how");
    more.append(el("summary","",t("Scale, sample and missing data","刻度、样本与缺测说明")));
    const policy=(state.basis==="measured"?t("Measured only","仅实测"):t("Measured + estimated","实测＋推算"))+
      " · "+(state.repeats==="mean"?t("Report mean","复测取平均"):t("Latest report","复测取最新"));
    more.append(el("p","",policy+" · "+t("Each of the "+total+" series supplies one overall representative before filtering. Axis averages use only representatives with a performance input for that ability, including measured zero. Counts can differ by axis.",
      "筛选前的 "+total+" 个系列各取一个综合榜代表。每轴仅用该能力有表现输入的代表求算术均值，包含实测零分。各轴参照数可能不同。")));
    more.append(el("p","",t("Points include any evidence credit. A missing or credit-only axis stays open and does not enter the mean. A hollow marker includes an estimate. Select a table value to check its sources.",
      "原始能力分包含该项实测背书分。缺测和仅背书只在表里标记，图上留空，也不进入均值。空心标记含推算。点表中数值可查证据。")));
    more.append(el("p","",t("Relative = 50 + 20 × (points − mean) / population standard deviation. At least four series and a positive spread are required. Only the drawing is bounded to 0–100. The table keeps the values. Relative scaling affects only the chart. A cross-ability mean supplies a separate lower bound on each axis. Latency has zero weight.",
      "相对值 = 50 + 20 ×（原始分 − 均值）÷ 总体标准差。至少 4 个参照系列且标准差大于零才折算。图上仅绘制 0–100 范围，表格保留实际值。相对刻度只影响雷达图。跨能力均值在各轴分别显示单项下限。延迟权重为零。")));
    const refList=el("dl","radar-reference");
    for(const key of ranking.boardScoreAxes){
      const v=stats[key];
      refList.append(el("dt","",axisNames[key]),el("dd","",t("Mean ","均值 ")+fmt(v.mean)+" · σ "+fmt(v.sd)+" · n="+v.n));
    }
    more.append(refList);
    root.append(toolbar,legend,area,note,more);
    function render(){
      const keys=ranking.boardScoreAxes.filter(k=>seven||k!=="extensions");
      axes.textContent=seven?t("7 axes","七轴"):t("6 axes","六轴");
      axes.setAttribute("aria-pressed",String(seven));
      axes.title=seven?t("Switch to six voice abilities","切换到六项语音能力"):t("Add multimodal and affect","加入多模态与情感");
      axes.setAttribute("aria-label",axes.textContent+" · "+axes.title);
      root.dataset.scale=relative?"relative":"raw";
      root.dataset.axes=String(keys.length);
      const selected=rows.map((row,j)=>({
        id:j?"b":"a",
        estimated:keys.map(k=>axisState(row.abilities[k])==="estimate"),
        values:keys.map(k=>{
          const a=row.abilities[k];
          return a.inputs.length?atlasRadarValue(a.score,stats[k],relative):null;
        })
      }));
      const hasValues=selected.some(s=>s.values.some(Number.isFinite));
      const means=keys.map(k=>atlasRadarValue(stats[k].mean,stats[k],relative));
      const series=average&&hasValues?[{id:"mean",values:means},...selected]:selected;
      const linkAxis=key=>{
        const row=area.querySelector('tr[data-axis="'+key+'"]');
        const target=row.querySelector("button")||row;
        target.focus({preventScroll:true});row.scrollIntoView({behavior:"instant",block:"nearest"});
      };
      const diagram=el("div","profile-figure");
      if(hasValues)diagram.append(draw(keys,series,linkAxis));
      else diagram.append(el("p","no-profile",t("No performance values to plot for this selection. See the evidence in the table.",
        "当前选择没有可绘制的表现数据，可在表中查看证据状态。")));
      const table=el("table","profile-table");
      table.setAttribute("aria-label",t("Profile points and reference counts","能力读数及各轴参照数"));
      const head=table.createTHead().insertRow();
      const titles=[t("Ability","能力"),...rows.map((_,j)=>both?["A","B"][j]:relative?t("Relative","相对值"):t("Points","得分")),t("Mean","均值")];
      titles.forEach((s,i)=>{
        const th=el("th","",s);th.scope="col";
        if(i>0&&i<=rows.length)th.setAttribute("aria-label",s+" · "+displayName(rows[i-1].model));
        head.append(th);
      });
      const body=table.createTBody();
      for(const key of ranking.boardScoreAxes){
        const ref=stats[key],inChart=keys.includes(key);
        const tr=body.insertRow();tr.dataset.axis=key;tr.tabIndex=-1;
        const useRelative=relative&&inChart&&ref.scalable;
        const excluded=relative&&inChart&&!ref.scalable;
        const th=el("th","",axisNames[key]);th.scope="row";th.title=dimensions[key];
        if(!inChart || excluded){
          th.append(el("small","",excluded?t("Raw · low support","原分 · 参照不足"):t("Off chart · points","图外 · 原分")));
          tr.className="off-chart";
        }
        tr.append(th);
        rows.forEach((r,j)=>{
          const a=r.abilities[key],td=tr.insertCell(),kind=axisState(a),value=atlasRadarValue(a.score,ref,useRelative);
          td.dataset.state=kind;
          if(kind==="missing" && a.otherRecords?.length)td.append(creditButton(r,key));
          else if(kind==="missing")td.append(el("span","",t("N/A","缺测")));
          else if(kind==="credit")td.append(creditButton(r,key));
          else{
            const x=(kind==="estimate"?"≈":"")+fmt(value);
            const b=inspect(r.model,"atlas-ability",key,x);
            const joint=a.inputs.some(i=>i.jointFloor);
            b.title=dimensions[key]+" · "+(joint?t("Individual lower bound","单项下限"):status[kind])+" · "+fmt(a.score)+" / 100";
            b.setAttribute("aria-label",x+" · "+names[j]+" · "+displayName(r.model)+" · "+b.title);
            td.append(b);
            if(useRelative)td.append(el("small","",fmt(a.score)+t(" pts"," 分")));
            if(joint)td.append(el("small","",t("Lower bound","单项下限")));
            else if(kind==="estimate")td.append(el("small","",status.estimate));
          }
        });
        const m=tr.insertCell();m.dataset.peers=String(ref.n);
        m.append(fmt(atlasRadarValue(ref.mean,ref,useRelative)),el("small","","n="+ref.n));
      }
      area.replaceChildren(diagram,table);
      const hints=[];
      if(relative)hints.push(t("Mean 50 · 20 per standard deviation. Small figures show original points.","均值为 50，每个标准差为 20。小字为原始分。"));
      if(selected.some(s=>s.values.some(x=>x!=null&&(x>100||x<0))))hints.push(t("Out-of-range points sit on the chart boundary. Read the table for exact values.","超出 0–100 的点画在边界，详见表格实际值。"));
      if(relative&&keys.some(k=>!stats[k].scalable))hints.push(t("A scale needs four series and nonzero spread.","少于 4 个系列或无差异的轴不折算。"));
      if(selected.some(s=>s.values.some(x=>x===null)))hints.push(t("Gaps have no Atlas performance score. Select credit to see measurements and scoring criteria.","留空表示没有主榜表现分。点背书分可查看原始实测和计分条件。"));
      if(selected.some(s=>s.estimated.some(Boolean)))hints.push(t("Hollow markers include estimates.","空心点含推算。"));
      hints.push(t("n = series with performance results. Chart settings do not change ranks.","n 为有表现输入的参照系列数。图表设置不影响排名。"));
      note.textContent=hints.join(" ");
    }
    function change(){
      render();
      if(onChange)onChange({radarAxes:seven?"7":"",radarScale:relative?"relative":"",radarMean:average?"":"off"});
    }
    axes.addEventListener("click",()=>{seven=!seven;change();});
    scale.addEventListener("change",()=>{relative=scale.value==="relative";change();});
    check.addEventListener("change",()=>{average=check.checked;change();});
    render();
    return root;
  };
};
