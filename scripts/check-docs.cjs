"use strict";
const path=require("node:path"),fs=require("node:fs"),assert=require("node:assert/strict");
require("../atlas-data.js");
const d=globalThis.DUPLEX_ATLAS,root=path.resolve(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const current=require("../research/releases/"+d.revision+".json");
const tableCount=d.publishedTables.length;
const configurations=current.configurationSensitivity.reduce((total,group)=>total+group.scoredRecords,0);
const pending=current.awaiting.length;
assert.equal(pending,current.data.awaiting);
assert.equal(current.board.length,current.data.groups);
const records=current.board.reduce((total,group)=>total+group.members,0);
assert.equal(records,current.configurationSensitivity.reduce((total,group)=>total+group.records,0));
const researchRecords=Object.entries(current.data.counts).filter(([type])=>type!=="release")
  .reduce((n,[,count])=>n+count,0);
const expandable=current.board.filter(group=>group.members>1).length;
const families=new Set(d.runs.map(run=>run.family)).size;
const tests=d.runs.flatMap(t=>t.rows.flatMap(row=>row.values.filter(Number.isFinite))).length;
const review="reviews/"+d.revision+".md";
const docs=["README.md","README.zh-CN.md","ROADMAP.md",review,"research/protocol.md","research/validation-study.md","research/replication-study.md",
  ".agents/skills/duplex-atlas-scoring/SKILL.md",".agents/skills/duplex-atlas-scoring/references/scoring-rules.md",
  ".agents/skills/duplex-atlas-estimates/SKILL.md",".agents/skills/duplex-atlas-estimates/references/estimation-rules.md"];
let links=0;
for(const file of docs){
  const text=read(file);
  if(file.startsWith("README")){
    for(const token of [d.revision,tableCount,tests.toLocaleString("en-US"),current.data.groups,d.runs.length,review])
      assert.ok(text.includes(String(token)),file+" missing "+token);
    const cn=file.includes("zh-CN");
    const currentChangeLink=text.split("<details>")[0];
    assert.ok(currentChangeLink.includes("reviews/"+d.revision+"-rank-changes.csv"),file+" stale news export");
    for(const phrase of ["#protocol-audit","#publishers","#verification","?check=matched#leaderboard","?check=paired#leaderboard","?clock=stop#leaderboard","?coverage=credit#leaderboard","vsView=evidence#leaderboard",
      "reviews/"+d.revision+"-rule-replay.csv",cn?pending+" 个系列待补可比成绩":pending+" series awaiting comparable scores",
      cn?(records-configurations)+" 条补充记录":(records-configurations)+" additional records"])
      assert.ok(currentChangeLink.includes(phrase),file+" missing in current section "+phrase);
    const counts=cn?
      [current.data.groups+" 个上榜系列",configurations+" 条有分配置",tableCount+" 张来源表",researchRecords+" 条研究记录",
       expandable+" 个系列可展开",families+" 个场景协议族",d.runs.length+" 组评测"]:
      [current.data.groups+" ranked series",configurations+" scored configurations",tableCount+" source tables",
       researchRecords+" research records",expandable+" series with multiple",families+" scenario families",d.runs.length+" runs"];
    for(const phrase of counts)assert.ok(text.includes(phrase),file+" stale count, expected "+phrase);
  }
  for(const match of text.matchAll(/\]\(([^)\s]+)\)/g)){
    const [location,fragment]=match[1].split("#");
    if(location.startsWith("https://")){
      if(!location.startsWith("https://duplex-atlas.github.io/"))continue;
      const target=new URL(location);
      const page=target.pathname==="/zh/"?"zh/index.html":"index.html";
      if(fragment==="replication-results"){
        // The replication section is rendered only when follow-up tests exist.
        assert.ok(read(page).includes("atlas-community.js") && read(page).includes('id="reliability"'));
        assert.ok(read("atlas-community.js").includes('check.id="replication-results"') &&
          read("atlas.js").includes('"replication-results":"reliability"'));
        const {followUps}=require("../research/releases/"+d.revision+"-sensitivity.json");
        assert.ok(followUps.some(r=>r.bridge==="transferCandorFromSynthetic" && r.attempted>0));
      }else if(fragment)assert.ok(read(page).includes('id="'+fragment+'"'),file+" invalid site fragment "+fragment);
      if(target.searchParams.has("sourceTable"))assert.ok(d.publishedTables.some(t=>t.id===target.searchParams.get("sourceTable")),file+" missing table "+location);
      if(target.searchParams.has("run"))assert.ok(d.runs.some(r=>r.id===target.searchParams.get("run")),file+" missing run "+location);
    }else if(location){
      assert.ok(!location.includes(":")&&!path.isAbsolute(location));
      const dest=path.resolve(root,path.dirname(file),decodeURIComponent(location));
      assert.ok((dest===root||dest.startsWith(root+path.sep)) && fs.existsSync(dest),file+" missing "+location);
    }
    links++;
  }
}
// Check the worked examples against the actual representatives, even on
// releases where a new report only changes a tie or a competing series.
for(const name of ["conditions","transfer","estimates","extensions","ranking","families","provenance","publishers"])
  require("../atlas-"+name+".js");
const engine=buildAtlasRanking(d,buildAtlasEstimates(d));
function currentExample(policy){
  const rows=engine.atlasBoard("mixed",policy);
  const group=groupAtlasVariants(rows,rows).find(g=>g.id==="mini");
  assert.equal(group.leader.id,"mini","revisit the MiniCPM-o 4.5 worked example after a representative change");
  const response=group.leader.inputs.find(i=>i.metricId==="interrupt");
  return {rank:group.rank,score:group.leader.score.toFixed(1),response:response.raw};
}
const mean=currentExample("mean"),latest=currentExample("latest");
const amphion=engine.atlasBoard("mixed","mean").find(r=>r.id==="amphionLive9b");
const currentRows=engine.atlasBoard("mixed","mean");
const currentGroups=groupAtlasVariants(currentRows,currentRows);
const firstThree=currentGroups.slice(0,3);
const pub=buildAtlasPublishers(d,atlasProvenance,currentRows);
const publishers=[...pub.directory.values()];
const amount=key=>publishers.reduce((n,p)=>n+p[key].size,0);
const preferred=publishers.flatMap(p=>[...p.creditPairs.values()]).filter(p=>p.preferred).length;
assert.equal(amount("own"),amount("comparable"),"Every active provider input needs a match");
const held=currentRows.filter(r=>r.tier==="verification");
assert.equal(held.length,current.data.verification);
assert.deepEqual(held.map(r=>r.id).sort(),current.verification.flatMap(g=>g.held).sort());
assert.ok(held.every(r=>!r.rank&&pub.requiresVerification(r)));
assert.ok(currentGroups.every(g=>!pub.requiresVerification(g.leader)));
for(const file of ["README.md","README.zh-CN.md"]){
  const text=read(file),cn=file.includes("zh-CN");
  const front=text.split("<details>")[0],body=text.split("</details>").at(-1);
  const issuerTable=front.split(cn?"### 如何核对自报成绩":"### Checking a self-report")[1]?.split("\n## ")[0]||"";
  assert.ok(front.includes(held.length+(cn?" 个配置待核验":" settings on hold")),file+" held settings");
  const publisherCounts=cn?[publishers.length+" 个自报发布方",amount("own")+" 条自报计分实测",amount("comparable")+" 条均有同数据集对照",
    preferred+" 对优先采用第三方",amount("provisional")+" 条自报仅用于暂缓"]:
    [publishers.length+" reporting teams",amount("own")+" scored self-reports",amount("comparable")+" same-dataset matches",
      "priority in "+preferred+" comparisons",amount("provisional")+" self-reports appear in provisional"];
  for(const item of publisherCounts)assert.ok(issuerTable.includes(item),file+" revisit publisher totals "+item);
  const introduction=front.split("\n").find(line=>line.startsWith("**"+firstThree[0].name+"**"));
  assert.ok(introduction,file+" revisit the leader and source note");
  let pos=0;
  for(const g of firstThree){
    const label=introduction.indexOf("**"+g.name+"**",pos);
    assert.ok(label>=0,file+" check the first three representatives");
    pos=introduction.indexOf(g.leader.score.toFixed(1),label+g.name.length);
    assert.ok(pos>=0,file+" stale score for "+g.name);
  }
  const example=body.split("\n").find(line=>line.includes("Freeze-Omni")&&line.includes("Full-Duplex-Bench#overview"));
  assert.ok(example,file+" missing example of independent reruns");
  for(const mode of ["mean","latest"]){
    const row=engine.atlasBoard("mixed",mode).find(r=>r.id==="freeze");
    for(const metric of ["interrupt","bc"]){
      const input=row.inputs.find(i=>i.metricId===metric);
      const value=Number(input.raw.toFixed(2))+"%";
      assert.ok(example.includes(value),file+" stale Freeze-Omni "+mode+" "+metric+", expected "+value);
    }
  }
  for(const id of ["lychee","bayling"]){
    const group=current.configurationSensitivity.find(g=>g.release===id);
    const name=id==="lychee"?"Lychee-FD":"BayLing-Duplex";
    const ranks=[group.mixedRank,group.measuredRank].map(rank=>cn?"第 "+rank:"#"+rank);
    const examples=body.split("\n").filter(line=>line.includes("Lychee-FD") && line.includes("BayLing-Duplex"));
    assert.equal(examples.length,2,file+" check both estimated and measured examples for "+id);
    for(const line of examples){
      const afterName=line.slice(line.indexOf(name)+name.length);
      const matches=afterName.match(cn?/第 \d+/g:/#\d+/g);
      const expectedRanks=[...new Set(ranks)];
      assert.deepEqual(matches?.slice(0,expectedRanks.length),expectedRanks,file+" stale comparison for "+id);
    }
  }
}
for(const file of ["index.html","zh/index.html"]){
  const html=read(file);
  assert.ok(html.includes(review),file+" review link");
  const assets=[...html.matchAll(/<(?:script src|link rel="stylesheet" href)="(\.{1,2}\/[^"]+\.(?:js|css))(?:\?ui=(\d+))?"/g)];
  assert.ok(assets.some(m=>m[1].endsWith("/atlas-data.js")) && assets.some(m=>m[1].endsWith("/atlas-ranking.js")));
  for(const [,name,revision] of assets)assert.equal(revision,d.revision.replaceAll(".",""),file+" stale version on "+name);
  const cn=file.startsWith("zh/");
  const example=html.split('id="repeat-example">')[1].split("</p>")[0].replace(/<[^>]+>/g,"");
  for(const r of [mean,latest]){
    const line=cn?r.score+"，排第 "+r.rank+"。":r.score+" at #"+r.rank+".";
    assert.ok(example.includes(line),file+" stale MiniCPM-o 4.5 example, expected "+line);
    assert.ok(example.includes(Number(r.response.toFixed(2))+"%"),file+" stale interruption example");
  }
  const amphionExample=html.split('id="amphion-audit"')[1].split("</details>")[0];
  for(const number of [amphion.score.toFixed(1),amphion.measuredPerformance.toFixed(3)])
    assert.ok(amphionExample.includes(number),file+" stale AmphionLive 9B example, expected "+number);
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,file+" duplicate id");
}
assert.ok(read("atlas-zh.js").includes('"'+d.revision+'"'),"missing translated news");
console.log("Checked "+docs.length+" documents, "+links+" local references and both page templates.");
