"use strict";
// Derive admission from complete release evidence before selecting a size,
// effort level or setup. Never read the preceding list as evidence.
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
for(const id of ["data","conditions","transfer","estimates","extensions","ranking","families","provenance","publishers"])
  require("../atlas-"+id+".js");

const policies=["mixed/mean","measured/mean","mixed/latest","measured/latest"];
function derive(data){
  const raw={...data,rankAdmission:null};
  const ranking=buildAtlasRanking(raw,buildAtlasEstimates(raw)),audit=buildAtlasProvenance(raw);
  const defaults=ranking.atlasBoard("mixed","mean");
  const ledger=buildAtlasPublishers(raw,audit,defaults);
  assert.deepEqual(audit.warnings,[]);
  const selfReportHolds=defaults.filter(ledger.requiresVerification).map(r=>r.id).sort();
  const additionalByView={};
  for(const key of policies.slice(1)){
    const other=ranking.atlasBoard(...key.split("/")).filter(ledger.requiresVerification)
      .map(r=>r.id).filter(id=>!selfReportHolds.includes(id)).sort();
    if(other.length)additionalByView[key]=other;
  }
  assert.deepEqual(ledger.warnings,[],"Resolve publishers and register named datasets for new matches. "+ledger.warnings.join(" | "));
  return {admission:{selfReportHolds,additionalByView},ledger,ranking};
}
function check(data,write=false){
  const {admission,ledger,ranking}=derive(data);
  if(write){
    const frozen=cp.execFileSync("git",["ls-tree","--name-only","HEAD","--","research/releases/"+data.revision+".json"],{cwd:root,encoding:"utf8"});
    assert.equal(frozen.trim(),"","Increment the revision before updating the admission list");
  }
  if(write && JSON.stringify(admission)!==JSON.stringify(data.rankAdmission)){
    const file=path.join(root,"atlas-data.js"),source=fs.readFileSync(file,"utf8");
    const next=source.replace(/^  "rankAdmission": .+,$/m,'  "rankAdmission": '+JSON.stringify(admission)+',');
    assert.notEqual(source,next,"Add the rankAdmission field before preparing the release");
    fs.writeFileSync(file,next);
    data.rankAdmission=admission;
  }
  assert.deepEqual(data.rankAdmission,admission,"Refresh admissions on the new revision with node scripts/audit-admission.cjs --write");
  const current=buildAtlasRanking(data,buildAtlasEstimates(data));
  const report=[];
  const replay=[["release","view","series","configuration","decision","source_role","provider_scored_cells","external_scored_cells",
    "scored_cells_with_external_match","credit_only_pairs","unchanged_setting_score","unfiltered_representative","unfiltered_rank",
    "eligible_representative","eligible_rank","provider_ids","scored_provider_run_metric","scored_comparison_run_metric"]];
  const unique=xs=>[...new Set(xs)].sort().join(" | ");
  for(const policy of policies){
    const rows=current.atlasBoard(...policy.split("/"));
    const before=ranking.atlasBoard(...policy.split("/")),byId=new Map(before.map(r=>[r.id,r]));
    const original=groupAtlasVariants(before,before),after=groupAtlasVariants(rows,rows);
    const hold=groupAtlasVariants(rows,rows,"verification"),waiting=groupAtlasVariants(rows,rows,"awaiting");
    const expected=new Set([...admission.selfReportHolds,...(admission.additionalByView[policy]||[])]);
    const eligible=new Set(after.flatMap(g=>g.members.map(r=>r.id)));
    const full=rows.filter(r=>atlasRecordTrack(r.model)==="release"&&Number.isFinite(r.score));
    assert.deepEqual([...hold,...waiting,...after].flatMap(g=>g.members.map(r=>r.id)).sort(),full.map(r=>r.id).sort());
    assert.equal(rows.length,before.length);
    const unfiltered=new Map(original.map(g=>[g.id,g])),qualified=new Map(after.map(g=>[g.id,g]));
    for(const row of [...full].sort((a,b)=>a.id.localeCompare(b.id,"en"))){
      const old=byId.get(row.id),info=ledger.describe(old);
      const series=atlasVariantFor(row.model).id,from=unfiltered.get(series),to=qualified.get(series);
      const scored=info.pairs.filter(p=>p.a.uses.has("score"));
      const matches=new Set(scored.map(p=>p.a.runId+"/"+p.a.metric)).size;
      const action=row.tier==="verification"?"held":row.tier==="evidence"?"credit-only":
        to?.leader.id===row.id?"representative":"eligible";
      replay.push([data.revision,policy,series,row.id,action,info.status,info.own.length,info.others.length,matches,
        info.pairs.length-scored.length,row.inputs.length?row.score.toFixed(6):"",from?.leader.id,from?.rank,to?.leader.id,to?.rank,
        unique(info.byline.map(p=>p.id)),unique(info.own.map(c=>c.runId+"/"+c.metric)),
        unique(scored.map(p=>p.a.runId+"/"+p.a.metric+" -> "+p.b.runId+"/"+p.b.metric))]);
    }
    for(const row of rows){
      const old=byId.get(row.id);
      assert.deepEqual([row.score,row.measuredPerformance,row.estimatedPerformance,row.coverageCredit],
        [old.score,old.measuredPerformance,old.estimatedPerformance,old.coverageCredit],row.id);
      assert.equal(row.tier==="verification",expected.has(row.id)&&old.tier==="composite",row.id);
      if(row.tier==="verification"){
        assert.equal(row.rank,null);
        assert.ok(!eligible.has(row.id));
        assert.equal(groupAtlasVariants(rows,[row]).length,0,"filtered re-entry "+row.id);
      }
    }
    assert.ok(hold.every(g=>g.rank===null && g.members.some(r=>r.tier==="verification")));
    const diffs=original.flatMap(g=>{
      const next=after.find(x=>x.id===g.id);
      const sorted=g.members.filter(r=>!expected.has(r.id)&&r.tier==="composite")
        .sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id,"en"));
      assert.equal(next?.leader.id,sorted[0]?.id,g.id+" representative");
      return g.leader.id===next?.leader.id?[]:[{series:g.id,from:g.leader.id,to:next?.leader.id||null}];
    });
    const held=rows.filter(r=>r.tier==="verification").map(r=>{
      const x=ledger.describe(byId.get(r.id));
      const scores=x.own.map(o=>[o.runId,o.metric]);
      return {id:r.id,series:atlasVariantFor(r.model).id,publishers:x.byline.map(p=>p.id),scores};
    });
    report.push({policy,ranked:after.length,awaiting:waiting.length,held,changes:diffs});
  }
  const target=path.join(root,"reviews",data.revision+"-rule-replay.csv");
  const text=replay.map(row=>row.map(value=>'"'+String(value??"").replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
  if(write)fs.writeFileSync(target,text);
  assert.ok(fs.existsSync(target)&&fs.readFileSync(target,"utf8").replaceAll("\r\n","\n")===text,
    "Missing or stale configuration admission replay. Refresh the new revision before publishing.");
  return report;
}
// A withdrawal can remove the only external comparison or the last
// independent performance input. Recheck the surviving observations before
// choosing a replacement. A diagnostic never lifts an existing public hold.
function afterWithdrawal(data,rows){
  const ledger=buildAtlasPublishers(data,buildAtlasProvenance(data),rows);
  return rows.map(r=>r.tier==="composite"&&ledger.requiresVerification(r)
    ?{...r,tier:"verification",rank:null}:r);
}
module.exports={derive,check,afterWithdrawal};
if(require.main===module){
  const result=check(DUPLEX_ATLAS,process.argv.includes("--write"));
  console.log(JSON.stringify(process.argv.includes("--json")?result:result.map(v=>({
    policy:v.policy,ranked:v.ranked,awaiting:v.awaiting,held:v.held.length,exits:v.changes.filter(c=>!c.to).length,
    replacements:v.changes.filter(c=>c.to).length}))));
}
