"use strict";
const cp=require("node:child_process"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),digest=b=>crypto.createHash("sha256").update(b).digest("hex");
const sha=cp.execFileSync("git",["rev-parse","HEAD"],{cwd:root,encoding:"utf8"}).trim();
require("../atlas-data.js");
const files=["index.html","zh/index.html","atlas-data.js","atlas-zh.js","atlas-ranking.js","atlas-families.js","atlas-transfer.js",
  "atlas-conditions.js","atlas-estimates.js","atlas-extensions.js","atlas-calibration.js","atlas-community.js","atlas-entry.js","atlas-source-audit.js","atlas-provenance.js","atlas-evidence-view.js","atlas.js",
  "leaderboard.js","atlas-radar.js","atlas-compare.js","atlas-review.js","atlas-publishers.js","atlas-publisher-view.js","atlas-insights.js","release.css","styles.css","leaderboard.css",
  ...["","-sensitivity","-screen"].map(s=>"research/releases/"+DUPLEX_ATLAS.revision+s+".json"),
  "reviews/"+DUPLEX_ATLAS.revision+"-rank-changes.csv","reviews/"+DUPLEX_ATLAS.revision+"-views.csv",
  "reviews/"+DUPLEX_ATLAS.revision+".md",
  ...["-rule-replay.csv","-scoring.csv","-attribution.csv"].map(s=>"reviews/"+DUPLEX_ATLAS.revision+s)
    .filter(f=>fs.existsSync(path.join(root,f))),
  "research/validation-study.md","research/replication-study.md","research/replications.json",
  ...cp.execFileSync("git",["ls-tree","-r","--name-only","HEAD","--","reviews/"],{cwd:root,encoding:"utf8"})
    .split(/\r?\n/).filter(f=>/^reviews\/sources-[\w-]+\.json$/.test(f)),
  "research/protocol.md","research/behavior-contracts.json","research/candidate-decisions.json","research/overlap-adjudications.json",
  "research/table-policies.json","research/setting-separations.json","README.md","README.zh-CN.md","ROADMAP.md","duplex-signal.webp",
  "fonts/source-sans-3-latin.woff2","fonts/source-serif-4-latin.woff2"];
async function verify(file){
  const url=new URL(file,"https://duplex-atlas.github.io/");url.searchParams.set("revision",sha);
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error(file+" HTTP "+response.status);
  const actual=Buffer.from(await response.arrayBuffer());
  const expected=cp.execFileSync("git",["show","HEAD:"+file],{cwd:root,maxBuffer:10000000});
  if(!expected.equals(actual))throw Error("deployment differs for "+file);
  if(file==="atlas-data.js" && !actual.equals(fs.readFileSync(path.join(root,file))))throw Error("working atlas-data.js differs from its published bytes");
  return {file,bytes:actual.length,sha256:digest(actual)};
}
(async()=>{
  for(const html of ["index.html","zh/index.html"]){
    const page=fs.readFileSync(path.join(root,html),"utf8");
    for(const match of page.matchAll(/(?:src|href)="\.{1,2}\/([\w.-]+\.(?:css|js))(?:\?ui=\d+)?"/g))
      if(!files.includes(match[1]))throw Error("missing deployed asset check: "+match[1]);
  }
  const receipts=[];
  for(const file of files){
    for(let attempt=1;attempt<=3;attempt++){
      try{receipts.push(await verify(file));break;}
      catch(error){if(attempt===3)throw Error(file+": "+error.message,{cause:error});
        await new Promise(resolve=>setTimeout(resolve,1000*attempt));}
    }
  }
  console.log(JSON.stringify({commit:sha,revision:DUPLEX_ATLAS.revision,files:receipts},null,2));
})().catch(err=>{console.error(err.message);process.exitCode=1;});
