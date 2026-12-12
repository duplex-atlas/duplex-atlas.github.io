"use strict";
const cp=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),ref=process.argv[2];
if(!ref || !/^[a-f0-9]{7,40}$/.test(ref))throw Error("Pass the previous published commit SHA.");
function board(old){
  const env=vm.createContext({});
  for(const name of ["data","conditions","transfer","estimates","extensions","ranking","families"]){
    const file="atlas-"+name+".js";
    const source=old?cp.execFileSync("git",["show",ref+":"+file],{cwd:root,encoding:"utf8",maxBuffer:8000000}):fs.readFileSync(path.join(root,file),"utf8");
    vm.runInContext(source,env,{filename:file});
  }
  const d=env.DUPLEX_ATLAS,rows=env.buildAtlasRanking(d,env.buildAtlasEstimates(d)).atlasBoard();
  return {revision:d.revision,groups:env.groupAtlasVariants(rows,rows)};
}
const prev=board(true),next=board(false);
const hash=cp.execFileSync("git",["rev-parse",ref],{cwd:root,encoding:"utf8"}).trim();
const ids=[...new Set([...next.groups,...prev.groups].map(g=>g.id))];
const lines=[["previous_commit","previous_revision","revision","release","name","previous_rank","current_rank","previous_score","current_score","previous_representative","current_representative","current_group_for_old_record"]];
for(const id of ids){
  const p=prev.groups.find(g=>g.id===id),n=next.groups.find(g=>g.id===id);
  const match=p&&next.groups.find(g=>g.members.some(r=>r.id===p.leader.id));
  lines.push([hash,prev.revision,next.revision,id,(n||p).name,p?.rank,n?.rank,p?.leader.score.toFixed(4),n?.leader.score.toFixed(4),p?.leader.id,n?.leader.id,match?.id]);
}
const csv=lines.map(line=>line.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
if(process.argv.includes("--write")){
  if(prev.revision===next.revision)throw Error("Choose the published commit of the preceding data revision.");
  const file="reviews/"+next.revision+"-rank-changes.csv";
  const prior=cp.execFileSync("git",["ls-tree","--name-only","HEAD","--",file],{cwd:root,encoding:"utf8"}).trim();
  if(prior && cp.execFileSync("git",["show","HEAD:"+file],{cwd:root,encoding:"utf8"}).replaceAll("\r\n","\n")!==csv)
    throw Error("Published ranking changes are immutable. Use a new data revision.");
  fs.writeFileSync(path.join(root,file),csv);
}
else process.stdout.write(csv);
