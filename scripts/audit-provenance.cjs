"use strict";

const assert = require("node:assert/strict");
for (const id of ["data","conditions","transfer","estimates","extensions","ranking","families","provenance"])
  require("../atlas-"+id+".js");

const countBy = values => [...new Set(values)].sort().reduce((o,k)=>{
  o[k]=values.filter(v=>v===k).length;
  return o;
},{});

function inspect(d, p) {
  assert.deepEqual(p.warnings,[],"Resolve provenance warnings before publishing. " + p.warnings.join(", "));
  const protocol=atlasTransferProtocol(d);
  const checked=[], differences=[], unmatched=[];
  for (const run of d.runs) for (const row of run.rows) {
    const {model}=row, pairing=run.id+"/"+model;
    const r=p.forRow(run.id,model);
    assert.ok(r,pairing);
    checked.push(r);
    for (const [i,metric] of run.metrics.entries()) {
      if (!Number.isFinite(row.values[i])) continue;
      const cell=p.reading(run.id,model,metric);
      const key=pairing+"/"+metric;
      const prior=protocol.archivedCell(run.id,model,metric);
      if (prior) {
        assert.equal(prior.value,row.values[i],"Archived source mismatch "+key);
        assert.equal(cell,null,"Archived measurement used as active evidence "+key);
        continue;
      }
      assert.ok(cell,"Untraceable value "+key);
      if (row.citedFromRun) {
        const parent=protocol.cell(row.citedFromRun,model,row.citedMetricMap?.[metric]||metric);
        if (!parent) {
          // A later publication may introduce a new column. No proof of an independent run.
          assert.equal(cell.role,"secondary",key);
          unmatched.push(key);
        } else if (parent.value!==cell.value) {
          const issue=p.issuesFor(cell).find(x=>x.status==="open" && x.a.runId===parent.runId &&
            x.a.metric===parent.metric && x.b.runId===run.id);
          assert.ok(issue,"Review original and copy "+key+" ("+parent.value+" vs "+cell.value+")");
          differences.push(key);
        } else {
          assert.ok(cell.origin && cell.role!=="secondary","Circular or missing origin "+key);
        }
      } else if (r.role==="secondary") {
        assert.ok(p.cases.some(x=>x.b.runId===run.id && x.model===model),"Review secondary table "+key);
      }
    }
  }
  assert.equal(p.records.size,checked.length,"Input row inventory changed");
  return {rows:checked.length,roles:countBy(checked.map(r=>r.role)),differences,unmatched};
}

function audit(d,p) {
  const summary=inspect(d,p);
  const ranking=buildAtlasRanking(d,buildAtlasEstimates(d));
  const rows=ranking.atlasBoard(), groups=groupAtlasVariants(rows,rows);
  const sources=new Set();
  for (const basis of ["mixed","measured"]) for (const repeats of ["latest","mean"]) {
    for (const r of ranking.atlasBoard(basis,repeats)) {
      for (const i of r.inputs) {
        const cells=p.inputsFor(i,r.model.id);
        assert.ok(cells.length && cells.every(c=>c && !["secondary","reference"].includes(c.role)),"Review scored input "+r.id+"/"+i.metricId);
        for (const c of cells) {
          assert.ok(!p.issuesFor(c).some(x=>x.b.runId===c.runId),"Secondary value cannot score "+c.runId);
          if (i.kind==="estimated") assert.ok(!p.issuesFor(c).length,"Review estimate based on a disputed cell "+c.runId);
        }
      }
      for (const a of Object.values(r.abilities)) {
        const cells=a.measuredEvidence.map(e=>p.reading(e.runId,r.model.id,e.metricId));
        assert.ok(cells.every(Boolean),"Missing measurement attribution "+r.id);
        if (cells.length) assert.ok(cells.some(c=>!["secondary","reference"].includes(c.role)),"Secondary source alone cannot establish coverage "+r.id);
      }
      for (const e of p.describe(r).evidence) sources.add(e.runId);
    }
  }
  const decisions=p.cases.map(x=>({id:x.id,status:x.status,model:x.model,
    values:[x.a,x.b].map(v=>({run:v.runId,metric:v.metric,value:v.value,url:v.url}))}));
  return {revision:d.revision, ...summary, runs:d.runs.length, boardEvidenceRuns:sources.size,
    representatives:countBy(groups.map(g=>p.describe(g.leader).role)),
    open:decisions.filter(x=>x.status==="open").length,awards:p.awards.length,decisions};
}
if (require.main===module) console.log(JSON.stringify(audit(DUPLEX_ATLAS,atlasProvenance),null,process.argv.includes("--json")?2:0));
module.exports={inspect,audit};
