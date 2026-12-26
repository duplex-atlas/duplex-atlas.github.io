"use strict";
// Fixed-policy and fixed-evidence replay of the December 26 release.
// Run from that checkout with the preceding published commit available.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),cp=require("node:child_process");
const assert=require("node:assert/strict");
const {derive,compileChecks}=require("./audit-admission.cjs");
const root=path.resolve(__dirname,".."),d=DUPLEX_ATLAS,rev="2026.12.26.1";
const ref="91d36a244a7653b2feb68e1ee455d07a5499aa8f";
const git=(...args)=>cp.execFileSync("git",args,{cwd:root,encoding:"utf8",maxBuffer:40*1024*1024});
assert.equal(d.revision,rev);
const old=vm.createContext({URL});
for(const name of ["data","conditions","transfer","estimates","extensions","ranking","families","provenance","publishers"]){
  const file="atlas-"+name+".js";
  vm.runInContext(git("show",ref+":"+file),old,{filename:file});
}
const before=old.DUPLEX_ATLAS;
assert.equal(before.revision,"2026.12.25.2");
const base=old.buildAtlasRanking(before,old.buildAtlasEstimates(before));
const raw={...before,rankAdmission:null};
const defaults=old.buildAtlasRanking(raw,old.buildAtlasEstimates(raw)).atlasBoard();
const original=old.buildAtlasProvenance(raw);
const book=old.buildAtlasPublishers(raw,original,defaults);
assert.ok(!original.warnings.length&&!book.warnings.length);
const checks=compileChecks(raw,original,book,defaults);
const rescore=data=>buildAtlasRanking(data,buildAtlasEstimates(data));
const revised=rescore({...before,rankAdmission:{checks}});
const panel=d.settingJoins;
const separate={...d,creditCohorts:structuredClone(d.creditCohorts),boardConfigurations:[...d.boardConfigurations],
  recordRedirects:{},settingJoins:[],rankAdmission:null};
for(const key of new Set([...Object.keys(d.recordRedirects),...panel.map(z=>z.id)])){
  const initial=before.boardConfigurations.find(x=>x.id===key);
  if(!initial)continue;
  const i=separate.boardConfigurations.findIndex(x=>x.id===key);
  if(i<0)separate.boardConfigurations.push(initial);
  else separate.boardConfigurations[i]=initial;
  const id=initial.modelId;
  separate.creditCohorts[id]=[...new Set([...(separate.creditCohorts[id]||[]),...before.creditCohorts[id]])];
}
separate.rankAdmission=derive(separate).admission;
const incoming=rescore(separate),current=rescore(d);
const phases=[["published",base],["admission_only",revised],["with_evidence",incoming],["with_joins",current]];
const rows=[["basis","repeat","series","label",...phases.flatMap(([phase])=>[phase+"_rank",phase+"_score",phase+"_record"]),
  "admission_delta","evidence_delta","join_delta","final_external_inputs","final_external_points"]];
for(const basis of ["mixed","measured"])for(const repeat of ["mean","latest"]){
  const views=phases.map(([,engine],i)=>{
    const records=engine.atlasBoard(basis,repeat);
    const groups=(i?groupAtlasVariants:old.groupAtlasVariants)(records,records);
    return new Map(groups.map(g=>[g.id,g]));
  });
  const count=views[0].size;
  for(const v of views)assert.equal(v.size,count);
  const stats={basis,repeat,count,up:0,down:0,unchangedRank:0,scoreChanges:0,representatives:0,stages:[0,0,0]};
  const directory=buildAtlasPublishers(d,atlasProvenance,current.atlasBoard());
  for(const [id,now] of views[3]){
    const group=views.map(v=>v.get(id));
    assert.ok(group.every(Boolean),id+" missing from a replay");
    const first=group[0];
    if(first.rank>now.rank)stats.up++;
    else if(first.rank<now.rank)stats.down++;
    else stats.unchangedRank++;
    if(first.leader.id!==now.leader.id)stats.representatives++;
    if(Math.abs(first.leader.score-now.leader.score)>1e-9)stats.scoreChanges++;
    const changes=group.slice(1).map((g,i)=>g.leader.score-group[i].leader.score);
    changes.forEach((delta,i)=>{if(Math.abs(delta)>1e-9)stats.stages[i]++;});
    const info=directory.describe(now.leader);
    rows.push([basis,repeat,id,now.name,...group.flatMap(g=>[g.rank,g.leader.score.toFixed(6),g.leader.id]),
      ...changes.map(v=>v.toFixed(6)),info.externalInputs,info.externalPoints.toFixed(6)]);
  }
  console.log(JSON.stringify(stats));
}
const csv=rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
const file="reviews/"+rev+"-attribution.csv",dest=path.join(root,file);
if(process.argv.includes("--write")){
  assert.ok(!git("ls-tree","--name-only","HEAD","--",file).trim());
  fs.writeFileSync(dest,csv);
}else assert.equal(fs.readFileSync(dest,"utf8").replaceAll("\r\n","\n"),csv);
