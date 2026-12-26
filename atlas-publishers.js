"use strict";
// Who issued the self-report? These are public bylines or submitters. They
// are neither model parent companies nor an accreditation of the results.
// Every key maps to an explicit provider operator in atlas-provenance.js.
// A proof is an Atlas citation ID or a first-party affiliation URL.
globalThis.atlasPublisherRegister = [
  // Stable id, operator, category, display name, Chinese name, attribution proof.
  ["alicization","Project Alicization","project","Project Alicization","Project Alicization","aliceFdb",
    "The project team reports these tests. The use of Qwen and FDB does not indicate a rerun by either team.",
    "报告由项目团队署名。使用 Qwen 主干与 FDB 工具，不能据此认定 Qwen 或 FDB 团队做了复测。"],
  ["qwen","Qwen","company","Alibaba Group · Qwen","阿里巴巴 · Qwen","https://arxiv.org/pdf/2609.25176v1#page=1"],
  ["openai","OpenAI","company","OpenAI","OpenAI","gptLive12Release"],
  ["google","Google DeepMind","company","Google DeepMind","Google DeepMind","gempost"],
  ["nvidia","NVIDIA","company","NVIDIA","英伟达 NVIDIA","https://arxiv.org/pdf/2609.21967v2#page=1"],
  ["fish","Fish Audio","company","Fish Audio","Fish Audio","fishFixed",
    "The authors corrected a client error. The revised overlap cells supersede the earlier readings.",
    "作者更正过一次客户端错误。相关重叠语音测试已采用更正后的单元格。"],
  ["openbmb","OpenBMB","project","OpenBMB · MiniCPM","OpenBMB · MiniCPM","https://openbmb.cn/docs/en/",
    "OpenBMB publishes under its community name. Individual runs link to the exact MiniCPM report or release.",
    "按 OpenBMB 社区署名归档。具体测试链接到对应的 MiniCPM 论文或发布记录。"],
  ["openmoss","OpenMOSS","research","OpenMOSS · Shanghai Innovation Institute","OpenMOSS · 上海创智学院","https://github.com/OpenMOSS",
    "The team identifies its host institute. Collaborators are not counted as separate checks.",
    "团队主页列明依托机构。合作单位没有因此被计为其他复测方。"],
  ["liveact","LiveAct","research","LiveAct · ICT, CAS / UCAS","LiveAct · 中科院计算所、国科大","https://arxiv.org/html/2612.32383v1"],
  ["sage","Xu et al. · Sage-Interaction","research","Sage-Interaction · Shanghai AI Laboratory","Sage-Interaction · 上海人工智能实验室","https://arxiv.org/pdf/2612.02084v1#page=1"],
  ["lingx","LingX Intelligence","company","LingX Intelligence","聆芯智语 · LingX","lingLaunch"],
  ["aura","AURA","company","AURA · Huawei Research","AURA · 华为研究","https://arxiv.org/html/2604.04184v1"],
  ["avartha","Avartha","company","Avartha","Avartha","https://avartha.ai/"],
  ["resia","Resia","company","Resia","Resia","fullplexDocs"],
  ["phonic","Phonic","company","Phonic","Phonic","https://phonic.ai/blog/phonic-1"],
  ["smallest","Smallest AI","company","Smallest AI","Smallest AI","hydraDoc"],
  ["kyutai-gradium","Kyutai & Gradium","joint","Kyutai / Gradium","Kyutai、Gradium","https://arxiv.org/html/2606.11167v1"],
  ["gander","Gander","joint","Gander · Tencent Hunyuan / ZJU / SJTU","Gander · 腾讯混元、浙大、上海交大","https://arxiv.org/html/2609.08977v3"],
  ["sophon","Adventists AI","company","Adventists AI · Sophon","Adventists AI · Sophon","https://adventists.ai/",
    "The project also publishes a paper with university coauthors. The model releases and submissions use the Adventists AI name.",
    "团队论文另有高校合作者。模型发布与榜单提交沿用 Adventists AI 署名。"],
  ["familiar","Familiar","company","Familiar","Familiar","familiarReport"],
  ["taste","Chen et al. · TASTE2","joint","TASTE2 · MediaTek / NTU / NVIDIA","TASTE2 · 联发科、台大、英伟达","https://arxiv.org/pdf/2609.08956v1#page=1"],
  ["lws","Zhang et al. · LWS","joint","LWS · CUHK-Shenzhen / ModelBest / PKU","LWS · 港中大（深圳）、面壁智能、北大","https://arxiv.org/html/2606.07547v2"],
  ["amphion","Amphion","joint","Amphion Technology / CUHK-Shenzhen","Amphion Technology、港中大（深圳）","amphionLive"],
  ["rightnow","RightNow AI","project","RightNow AI","RightNow AI","rightNowCard",
    "The model card attributes the release to RightNow AI. It does not establish a separate operator for this test.",
    "模型卡署名 RightNow AI。现有资料未确认另有独立运行方。"],
  ["bayling","BayLing","research","BayLing · ICT, CAS / UCAS","百聆 · 中科院计算所、国科大","https://arxiv.org/html/2606.14528v1"],
  ["lychee","Lychee-FD","research","Lychee-FD · HIT Shenzhen and partners","Lychee-FD · 哈工大（深圳）等","https://arxiv.org/html/2607.06540v2"],
  ["venus","Realtime-Venus","joint","Realtime-Venus · Ant Group / Tsinghua","Realtime-Venus · 蚂蚁集团、清华大学","https://arxiv.org/pdf/2609.13814v3#page=1"],
  ["krafton","KRAFTON","company","KRAFTON","KRAFTON","raonCard"],
  ["moshirag","MoshiRAG","joint","MoshiRAG · TTIC / Kyutai / Gradium","MoshiRAG · TTIC、Kyutai、Gradium","https://arxiv.org/html/2604.12928v3"],
  ["avera","AveraLabs","company","AveraLabs","AveraLabs","https://arxiv.org/html/2611.14774v1"],
  ["duplexomni","DuplexOmni","research","DuplexOmni · Xi’an Jiaotong University","DuplexOmni · 西安交通大学","https://arxiv.org/html/2606.09186v1"],
  ["d2mix","D2-Omni","project","D2-Omni · course project","D2-Omni · 课程项目","d2mixReport"],
  ["l3voice","Aswin Chandrasekaran","byline","L3Voice · Aswin Chandrasekaran","L3Voice · Aswin Chandrasekaran","https://arxiv.org/pdf/2612.14970v1#page=1"],
  ["madel121","MAdel121","byline","MAdel121","MAdel121","lfm3fdCard"],
  // Source attribution is also retained for non-ranking protocols.
  ["xlive","X-Live","research","X-Live · SJTU and partners","X-Live · 上海交大等","https://arxiv.org/html/2612.14829v1"],
  ["d2","D2","joint","D2 · MIT CSAIL / MIT-IBM and partners","D2 · MIT CSAIL、MIT-IBM 等","https://arxiv.org/html/2610.17124v1"],
  ["humdial","HumDial-FDBench","research","HumDial · NPU / Nanjing University","HumDial · 西北工业大学、南京大学","humChallenge"],
  ["fdb","Full-Duplex-Bench","joint","Full-Duplex-Bench · NTU / NVIDIA","Full-Duplex-Bench · 台大、英伟达","https://arxiv.org/html/2604.04847v1"],
  ["jd","JD.com","company","JD.com","京东","joySite"],
  ["multitalk","MultiTalk","research","MultiTalk · CUHK MMLab","MultiTalk · 香港中文大学多媒体实验室","https://arxiv.org/html/2609.36903v1"]
];
// Public dataset names are reviewed per report. Record mixed-dataset tables
// by metric. An evaluation family may contain several datasets and a dataset
// may be evaluated by different protocols. This index never pools scores.
globalThis.atlasPublisherDatasets = [
  ["f10-qwen","qa10","FDB v1.0"],
  ["shen-executable-tools-timing","shenTiming",{pauseSynTOR:"FDB v1.0",pauseCandorTOR:"FDB v1.0",smoothTOR:"FDB v1.0",f10IntrTor:"FDB v1.0",vbObqa:"VoiceBench OBQA",vbMmsu:"VoiceBench MMSU"}],
  ["sophon-29b-fdb1","sophon29Card","FDB v1.0"],
  ["f10-fish-open","fishFirst","FDB v1.0"],
  ["f10-personaplex-release","persCheckpoints","FDB v1.0"],
  ["f10-listen","listenfdb1Table","FDB v1.0"],
  ["f10-steerable","steerablefdb1Table","FDB v1.0"],
  ["f10-bridge-duplex","bdFdb1","FDB v1.0"],
  ["f10-raon","raonPause","FDB v1.0"],
  ["f10-nemotron","nem10","FDB v1.0"],
  ["f10-sage","sageAudio","FDB v1.0"],
  ["kyutai-fdb1","kyutaiFdb1","FDB v1.0"],
  ["f10-moshirag","ragFDB1","FDB v1.0"],

  ["amphion-fdb15","amphionFdb15","FDB v1.5"],
  ["f15-fish-open","fishFirst","FDB v1.5"],
  ["f15-venus","venus15","FDB v1.5"],
  ["f15-sage","sageAudio","FDB v1.5"],
  ["f15-nemotron","nem15","FDB v1.5"],
  ["f15-moshirag","ragFDB15","FDB v1.5"],
  ["f15-bridge-duplex","bdFdb15","FDB v1.5"],

  ["f3-openai","gptFdTools","FDB v3"],
  ["f3-tml-minimal","tmlinteractionTable","FDB v3"],
  ["f3-tml-xhigh","tmlinteractionTable","FDB v3"],
  ["f3-qwen","qa3","FDB v3"],
  ["shen-executable-tools","shenTools","FDB v3"],
  ["moss-fdb3","openMossTable4","FDB v3"],
  ["f3-nemotron","nem3","FDB v3"],
  ["amphion-fdb3","amphionFdb3","FDB v3"],

  ["tau","gempost","τ-Voice 2.0"],
  ["live12-tau","gptLive12Release","τ-Voice 2.0"],

  ["openbmb-clip-qa","miniOmniClipQA",{daily:"Daily-Omni",world:"WorldSense"}],
  ["visoff","vision",{daily:"Daily-Omni",world:"WorldSense"}]
];


// Institution filters operate on the evidence used for each exact setting.
// A publisher's record on another model never clears a check for this one.
globalThis.buildAtlasPublishers=function buildAtlasPublishers(data,audit,defaultRows,register=globalThis.atlasPublisherRegister,datasets=globalThis.atlasPublisherDatasets){
  const byTeam=new Map(),byId=new Map(),warnings=[],cache=new WeakMap();
  const types=["company","research","joint","project","byline"];
  const proofTypes=["all","sole","mixed","credit","matched","paired","external","core","confirmed"];
  const runs=new Map(data.runs.map(r=>[r.id,r]));
  const core=["interrupt","continuation","turn"];
  const clean=x=>!!(x && !x.origin && !x.copy && x.team?.trim() && x.study);
  const external=x=>clean(x) && x.role==="external" && !x.submitted;
  const distinct=a=>[...new Set(a)];
  for(const [id,team,type,en,zh,ref,note,noteZh] of register){
    const url=ref?.startsWith("https://")?ref:data.sources[ref]?.url;
    if(!/^[a-z0-9-]+$/.test(id)||["all","self",...types].includes(id)||!types.includes(type)||
      !/^https:\/\//.test(url||"")||!team||!en||!zh||!!note!==!!noteZh||byId.has(id)||byTeam.has(team)){
      warnings.push("Invalid publisher registration "+id);
      continue;
    }
    const entry={id,team,type,name:[en,zh],url,note:note?[note,noteZh]:null};
    byTeam.set(team,entry);
    byId.set(id,entry);
  }
  for(const row of audit.records.values())if(row.role==="provider"&&!byTeam.has(row.team))
    warnings.push("Review the original publisher of "+row.runId+"/"+row.model);
  const kind=x=>clean(x) && x.role==="provider";
  const published=row=>atlasRecordTrack(row.model)==="release" && Number.isFinite(row.score);
  const datasetByRun=new Map(),unmapped=new Set();
  for(const [id,citation,name,reason] of datasets){
    const run=runs.get(id);
    const text=x=>typeof x==="string" && x.trim().length>0;
    const valid=x=>text(x) || (x===null && text(reason));
    if(!run || run.citation!==citation || !data.sources[citation]?.url?.startsWith("https://") ||
        datasetByRun.has(id) || !(valid(name) || name && typeof name==="object" &&
        Object.keys(name).length && Object.entries(name).every(([k,v])=>run.metrics.includes(k)&&valid(v)))){
      warnings.push("Review dataset attribution for "+id);
      continue;
    }
    datasetByRun.set(id,name);
  }
  function dataset(x){
    const source=datasetByRun.get(x.runId);
    const name=typeof source==="string"?source:source?.[x.metric];
    if(source===null || name===null)return null; // Explicitly reviewed and unresolved.
    if(!name){
      const id=x.runId+"/"+x.metric;
      if(!unmapped.has(id))warnings.push("Review dataset of matching measurement "+id);
      unmapped.add(id);
    }
    return name;
  }
  // A different public configuration of the same model can provide context
  // without contributing to this row. Copies, estimates and submission-only
  // entries cannot serve as the external side of a comparison.
  const externalIndex=new Map(),cellKey=x=>x.model+"/"+x.metric;
  for(const row of defaultRows.filter(published)){
    for(const item of audit.describe(row).measured.filter(external)){
      if(!externalIndex.has(cellKey(item)))externalIndex.set(cellKey(item),new Map());
      externalIndex.get(cellKey(item)).set(item.runId,item);
    }
  }
  const inputKey=x=>[x.runId,x.metric].join("/");
  function describe(row){
    if(cache.has(row))return cache.get(row);
    const info=audit.describe(row);
    const performance=info.measured.filter(x=>x.uses.has("score"));
    const others=performance.filter(external);
    const externalCore=distinct(row.inputs.filter(i=>i.kind==="observed" && core.includes(i.axis) &&
      audit.inputsFor(i,row.model.id).some(external)).map(i=>i.axis));
    const self=info.measured.filter(kind);
    const byline=distinct(self.map(x=>byTeam.get(x.team)).filter(Boolean));
    const own=performance.filter(kind);
    const pairs=[];
    for(const a of self){
      if(a.submitted)continue;
      for(const b of externalIndex.get(cellKey(a))?.values()||[]){
        if(a.team.trim().toLowerCase()===b.team.trim().toLowerCase() || a.study===b.study)continue;
        const name=dataset(a),other=dataset(b);
        if(!name || name!==other)continue;
        const here=info.measured.find(x=>x.runId===b.runId && x.metric===a.metric && external(x));
        const both=!!(a.uses.has("score") && here?.uses.has("score"));
        const award=info.awards.find(v=>v.first===a.runId && v.repeat===b.runId && v.metric===a.metric && v.model===a.model);
        const preferred=!!(here?.uses.has("score") && !a.uses.has("score") &&
          row.review?.withheld.some(x=>x.metricId===a.metric&&x.runId===a.runId&&x.independent.includes(b.runId)));
        pairs.push({a,b,award,dataset:name,both,preferred,here:!!here});
      }
    }
    const confirmed=pairs.filter(p=>p.award);
    // An estimate can affect points but never verifies a provider test.
    const direct=row.inputs.filter(input=>input.kind==="observed");
    const providerOnly=own.length>0 && direct.length>0 && direct.every(input=>{
      const sources=audit.inputsFor(input,row.model.id);
      return sources.length && sources.every(kind);
    });
    const selfOnly=providerOnly && direct.length===row.inputs.length;
    const status=!self.length?"none":!own.length?"credit":selfOnly?"sole":"mixed";
    // A combined mean or repeated report still contributes just one input.
    // Attribute its points only when every contributing source is independent.
    const independent=direct.filter(i=>{
      const sources=audit.inputsFor(i,row.model.id);
      return sources.length && sources.every(external);
    });
    const externalPoints=independent.reduce((s,i)=>s+i.performancePoints,0);
    const result={self,own,others,byline,status,providerOnly,pairs,confirmed,externalCore,info,externalPoints,
      externalInputs:independent.length};
    cache.set(row,result);
    return result;
  }
  // Group by public byline. Each setting/run/metric counts once even if
  // several external teams report it. Comparisons grant no score or badge.
  const directory=new Map();
  for(const row of defaultRows){
    if(!published(row))continue;
    const result=describe(row);
    for(const pub of result.byline){
      let item=directory.get(pub.id);
      if(!item){
        item={pub,series:new Set(),settings:new Set(),scored:new Set(),studies:new Set(),
          own:new Set(),provisional:new Set(),comparable:new Set(),pairs:new Map(),creditPairs:new Map(),confirmed:new Set(),pending:new Map(),sources:new Map()};
        directory.set(pub.id,item);
      }
      item.series.add(atlasVariantFor(row.model).id);
      item.settings.add(row.id);
      for(const cell of result.self.filter(c=>c.team===pub.team)){
        const key=row.id+"/"+inputKey(cell);
        if(cell.uses.has("score")){
          if(row.tier==="verification")item.provisional.add(key);
          else {item.scored.add(row.id);item.own.add(key);}
        }
        item.studies.add(cell.study);
        const proof=cell.submitted?cell.proof:null;
        const label=runs.get(cell.runId).short||runs.get(cell.runId).name;
        if(cell.url)item.sources.set(JSON.stringify([cell.url,proof]),{url:cell.url,label,proof,model:cell.model});
        for(const c of audit.issuesFor(cell))if(c.status==="open")item.pending.set(c.id,c);
      }
      for(const pair of result.pairs.filter(p=>p.a.team===pub.team)){
        const {a,b,award}=pair;
        const key=row.id+"/"+inputKey(a),scored=row.tier!=="verification"&&a.uses.has("score");
        if(scored)item.comparable.add(key);
        (scored?item.pairs:item.creditPairs).set(key+"/"+inputKey(b),{...pair,row});
        if(scored&&award)item.confirmed.add(key);
      }
    }
  }
  // A comparison of a credit-only self-report cannot corroborate performance.
  // A cited copy or an estimate cannot be the independent side of a pair.
  function requiresVerification(row){
    if(!published(row))return false;
    const x=describe(row);
    return !!row.review?.provisional || x.own.some(cell=>!x.pairs.some(p=>
      p.a.runId===cell.runId && p.a.metric===cell.metric && p.a.uses.has("score")));
  }
  function matches(row,publisher="all",check="all"){
    if(publisher==="all"&&check==="all")return true;
    const x=describe(row);
    if(publisher!=="all" && !(publisher==="self"?x.self.length:
      x.byline.some(p=>p.id===publisher||p.type===publisher)))return false;
    if(check==="all")return true;
    if(check==="sole"||check==="mixed"||check==="credit")return x.status===check;
    if(check==="external")return x.others.length>0;
    if(check==="core")return x.externalCore.length===core.length;
    if(check==="matched" || check==="paired" || check==="confirmed")return x.pairs.some(pair=>{
      const pub=byTeam.get(pair.a.team);
      if(!["all","self",pub?.id,pub?.type].includes(publisher))return false;
      return check==="matched" || (check==="paired"?pair.preferred:!!pair.award);
    });
    return false;
  }
  // Inspect the selected setting before narrowing expanded rows. A qualifying
  // sibling must never replace the displayed representative or change its rank.
  function screen(groups,publisher="all",check="all"){
    if(publisher==="all"&&check==="all")return groups;
    const keep=row=>matches(row,publisher,check);
    return groups.filter(g=>keep(g.representative)).map(g=>({...g,members:g.members.filter(keep)}));
  }
  return {byTeam,byId,types,proofTypes,directory,describe,matches,screen,requiresVerification,warnings,
    keys:["all","self",...types,...directory.keys()]};
};
