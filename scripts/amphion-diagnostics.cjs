"use strict";

// Reproduce the public December 10 arithmetic without changing the current
// deployment requirements or creating an estimate for the leaderboard.
const assert = require("node:assert/strict");
const mean = xs => xs.length ? xs.reduce((s,x)=>s+x,0)/xs.length : null;
function offset(train, x, estimator) {
  if (estimator==="mean-offset") return mean(train.map(a=>a.offset));
  assert.equal(estimator,"local-median");
  if (train.length<3) return null;
  const distance = a => Math.abs(a.source-x);
  const limit = train.map(distance).sort((a,b)=>a-b)[2];
  const v = train.filter(a=>distance(a)<=limit+1e-9).map(a=>a.offset).sort((a,b)=>a-b);
  return (v[Math.floor((v.length-1)/2)] + v[Math.floor(v.length/2)])/2;
}

function holdout(anchors, estimator, key) {
  const folds=[];
  for (const held of anchors) {
    const train=anchors.filter(a=>a[key]!==held[key]);
    const shift=offset(train,held.source,estimator);
    if (shift===null) continue;
    const prediction=held.source+shift;
    folds.push({model:held.modelId,error:Math.abs(prediction-held.target),
      copy:Math.abs(held.offset),reference:Math.abs(mean(train.map(a=>a.target))-held.target)});
  }
  return {n:folds.length,mae:mean(folds.map(f=>f.error)),copy:mean(folds.map(f=>f.copy)),
    targetMean:mean(folds.map(f=>f.reference)),worst:folds.length?Math.max(...folds.map(f=>f.error)):null};
}

module.exports = function historicalPanel(data,spec) {
  const protocol=atlasTransferProtocol(data);
  const read=(run,id,metric)=>{
    const p=protocol.cell(run,id,metric);
    assert.ok(p && p.value>=0 && p.value<=100,"missing public value "+[run,id,metric].join("/"));
    return p;
  };
  assert.equal(new Set(spec.anchorIds).size,spec.anchorIds.length);
  assert.ok(!spec.anchorIds.includes(spec.eligibleIds[0]));
  const anchors=spec.anchorIds.map(modelId=>{
    const source=read(spec.source.runId,modelId,spec.source.metricId);
    const target=read(spec.anchorRuns?.[modelId]?.target||spec.target.runId,modelId,spec.target.metricId);
    return {modelId,provider:data.models[modelId].provider,lineage:protocol.lineage(modelId),
      source:source.value,target:target.value,offset:target.value-source.value,
      targetRunId:target.runId,study:target.study};
  });
  const x=read(spec.source.runId,spec.eligibleIds[0],spec.source.metricId).value;
  const range=[Math.min(...anchors.map(a=>a.source)),Math.max(...anchors.map(a=>a.source))];
  const [model,provider,lineage,study]=["modelId","provider","lineage","study"].map(k=>holdout(anchors,spec.estimator,k));
  const passes=f=>f.n===anchors.length && f.mae<f.targetMean &&
    (spec.estimator==="mean-offset" || f.mae<f.copy);
  const shift=offset(anchors,x,spec.estimator);
  const validation=anchors.length>=2 && shift!==null && passes(model) && passes(provider);
  const supported=x>=range[0] && x<=range[1] && x+shift>=0 && x+shift<=100;
  const projected=validation&&supported ? x+shift : null;
  const {diagnostics:[current],rows}=buildAtlasTransfers(data,[spec]);
  assert.ok(!rows.some(r=>r.transfer.rankEligible),"reassess this previously diagnostic-only bridge");
  return {anchors,range,model,provider,lineage,study,projected,validation,
    decision:!validation?"historical holdout failed":!supported?"outside historical range":"historical sensitivity only",
    current:{rankEligible:false,paired:current.anchors?.length||0,reason:current.reason||"insufficient independent validation"}};
};
