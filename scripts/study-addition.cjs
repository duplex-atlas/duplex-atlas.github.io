"use strict";
// Apply the same paired acquisition experiment to any reviewed local-median rule.
// Connected source groups have already been identified by the external audit.
const assert=require("node:assert/strict");
const avg=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
const round=x=>Number.isFinite(x)?Number(x.toFixed(4)):null;
function median(xs){
  const a=xs.slice().sort((x,y)=>x-y);
  return avg([a[(a.length-1)>>1],a[a.length>>1]]);
}
function predict(train,x){
  const rows=train.map(a=>({...a,d:Math.abs(a.source-x)})).sort((a,b)=>a.d-b.d);
  if(rows.length<3||!rows.some(a=>a.source<=x)||!rows.some(a=>a.source>=x))return null;
  const local=rows.filter(a=>a.d<=rows[2].d+1e-9);
  const y=x+median(local.map(a=>a.target-a.source));
  return y>=0 && y<=100?y:null;
}
function studyAdditions(diagnostic){
  const {anchors,external}=diagnostic;
  if(!external?.tests.length || external.studies<2)return [];
  const tests=external.tests;
  const byStudy=Object.groupBy(tests,t=>t.study);
  return Object.entries(byStudy).map(([block,cases])=>{
    const candidates=Object.values(Object.groupBy(cases,r=>r.lineage)).map(group=>{
      const mid=median(group.map(r=>r.source));
      return group.slice().sort((a,b)=>Math.abs(a.source-mid)-Math.abs(b.source-mid)||a.id.localeCompare(b.id,"en"))[0];
    });
    const folds=tests.filter(t=>t.study!==block).map(t=>{
      const train=anchors.filter(a=>a.family!==t.lineage);
      const additions=candidates.filter(a=>a.lineage!==t.lineage && !train.some(b=>a.lineage===b.family));
      const before=predict(train,t.source),after=predict([...train,...additions],t.source);
      assert.ok(before!==null && Math.abs(before-t.prediction)<1e-8,"frozen prediction drifted for "+t.id);
      return {study:t.study,model:t.model,lineage:t.lineage,source:t.source,target:t.target,
        added:additions.map(r=>r.model),before,after,supportedBefore:before!==null,supportedAfter:after!==null,
        copy:t.source,trainingMean:t.trainingMean};
    });
    const common=folds.filter(f=>f.supportedBefore && f.supportedAfter);
    function mae(key){
      const loss=r=>Math.abs(r[key]-r.target);
      const grouped=Object.values(Object.groupBy(common,r=>r.study));
      return round(avg(grouped.map(study=>avg(Object.values(Object.groupBy(study,r=>r.lineage)).map(set=>avg(set.map(loss)))))));
    }
    return {addedStudy:cases[0].id.split("/")[0],block,source:cases[0].urls[0],sources:[...new Set(cases.flatMap(r=>r.urls))],
      addedRepresentatives:candidates.map(a=>a.model),tested:folds.length,common:common.length,
      changed:common.filter(f=>Math.abs(f.before-f.after)>1e-9).length,
      supportedBefore:folds.filter(f=>f.supportedBefore).length,supportedAfter:folds.filter(f=>f.supportedAfter).length,
      beforeMae:mae("before"),afterMae:mae("after"),copyMae:mae("copy"),meanMae:mae("trainingMean"),
      folds:folds.map(f=>({...f,before:round(f.before),after:round(f.after),trainingMean:round(f.trainingMean)}))};
  });
}
module.exports={studyAdditions};
