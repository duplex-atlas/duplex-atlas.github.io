"use strict";
// Offline release gate. Network reads and publishing require separate, explicit commands.
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
process.chdir(root);
require("../atlas-data.js");
const d=DUPLEX_ATLAS,rev=d.revision,folder="research/releases/",args=process.argv.slice(2);
let prepare=null,browser=false,parent="HEAD";
while(args.length){
  const flag=args.shift();
  if(flag==="--browser")browser=true;
  else if(flag==="--prepare") {
    prepare=args.shift();
    assert.match(prepare||"",/^[a-f0-9]{7,40}$/,"--prepare requires the previous published Git commit");
  }else if(flag==="--parent"){
    parent=args.shift();
    assert.match(parent||"",/^(HEAD\^?|[a-f0-9]{7,40})$/);
  }else throw Error("Use node scripts/check-release.cjs [--prepare PREVIOUS_SHA] [--browser] [--parent HEAD^]");
}
const invoke=(command,argv,quiet=false)=>cp.execFileSync(command,argv,{cwd:root,encoding:"utf8",
  maxBuffer:64*1024*1024,stdio:quiet?["ignore","pipe","inherit"]:"inherit"});
const run=(script,...argv)=>invoke(process.execPath,["scripts/"+script+".cjs",...argv]);
const read=file=>JSON.parse(fs.readFileSync(file,"utf8"));
assert.equal(rev,d.changes[0].id,"put the current revision first");
assert.equal(d.changes[0].date,d.asOf,"set the cutoff explicitly");
const prior=d.changes.find(c=>c.id!==rev && fs.existsSync(folder+c.id+".json"))?.id;
assert.ok(prior,"preserve prior releases in the change list");
run("release-files",parent);
if(prepare){
  const old=invoke("git",["show",prepare+":atlas-data.js"],true);
  const oldId=old.match(/"revision"\s*:\s*"([^"]+)"/)?.[1];
  assert.equal(oldId,prior,"choose the published commit matching the previous snapshot");
  assert.ok(!invoke("git",["ls-tree","--name-only","HEAD","--",folder+rev+".json"],true).trim(),
    "preparation is for unpublished revisions only");
}
for(const name of ["duplex-atlas-scoring/scripts/audit-scores","duplex-atlas-estimates/scripts/audit-transfers"])
  invoke(process.execPath,[".agents/skills/"+name+".cjs"]);
run("audit-native-behaviors");
run("audit-reported-means");
run("audit-evidence-policy",...(prepare?["--write"]:[]));
for (const historical of ["audit-amphion-av","audit-amphion-calibration"])
  invoke(process.execPath,["scripts/"+historical+".cjs","--json"],true);
run("review-intake","--check");
run("test-intake");
run("test-radar");
run("test-replication");
run("audit-provenance");
run("test-provenance");
run("audit-source-dependence",prepare?"--write":"--check");
run("scan-overlaps",prepare?"--write":"--check");
for(const script of ["audit-release","audit-robustness","build-insights"])run(script,...(prepare?["--write"]:[]));
if(prepare)run("compare-releases",prepare,"--write");
run("test-forecasts");
const forecasts=JSON.parse(invoke(process.execPath,["scripts/score-forecasts.cjs","--all"],true));
for(const {frozen,registered,matched,awaitingReview} of forecasts)
  console.log(JSON.stringify({frozen,registered,matched,awaitingReview}));
// Compare every rank, unrounded source score (to four decimals) and representative.
// The previous Git object may be outside a shallow Actions checkout.
const index=id=>new Map(read(folder+id+".json").board.map(r=>[r.release,r]));
const a=index(prior),b=index(rev),ids=new Set([...a.keys(),...b.keys()]);
const csv=fs.readFileSync("reviews/"+rev+"-rank-changes.csv","utf8").trim().split(/\r?\n/);
const hashes=new Set();
for(const line of csv.slice(1)){
  const fields=Array.from(line.matchAll(/"((?:""|[^"])*)"(?:,|$)/g),m=>m[1].replaceAll('""','"'));
  assert.equal(fields.length,12,"invalid release CSV");
  const [hash,prev,current,id,name,rank0,rank1,score0,score1,model0,model1,group]=fields;
  hashes.add(hash);
  assert.ok(ids.delete(id) && prev===prior && current===rev && name.trim() && (!group||b.has(group)),"invalid release row "+id);
  assert.deepEqual([rank0,rank1,score0,score1,model0,model1],
    [a.get(id)?.rank,b.get(id)?.rank,a.get(id)?.score.toFixed(4),b.get(id)?.score.toFixed(4),a.get(id)?.record,b.get(id)?.record]
      .map(x=>String(x??"")),id+" rank change disagrees with the frozen board");
}
assert.equal(ids.size,0,"incomplete release comparison");
assert.equal(hashes.size,1);
assert.match([...hashes][0],/^[a-f0-9]{40}$/);
run("check-docs");
if(browser)run("test-pages");
console.log("Verified Duplex Atlas "+rev+" against "+prior+" · "+b.size+" series.");
