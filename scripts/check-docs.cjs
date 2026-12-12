"use strict";
const path=require("node:path"),fs=require("node:fs"),assert=require("node:assert/strict");
require("../atlas-data.js");
const d=globalThis.DUPLEX_ATLAS,root=path.resolve(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const current=require("../research/releases/"+d.revision+".json");
const tableCount=d.publishedTables.length;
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
  }
  for(const match of text.matchAll(/\]\(([^)\s]+)\)/g)){
    const [location,fragment]=match[1].split("#");
    if(location.startsWith("https://")){
      if(!location.startsWith("https://duplex-atlas.github.io/"))continue;
      const target=new URL(location);
      const page=target.pathname==="/zh/"?"zh/index.html":"index.html";
      if(fragment)assert.ok(read(page).includes('id="'+fragment+'"'),file+" invalid site fragment "+fragment);
      if(target.searchParams.has("run"))assert.ok(d.runs.some(r=>r.id===target.searchParams.get("run")),file+" missing run "+location);
    }else if(location){
      assert.ok(!location.includes(":")&&!path.isAbsolute(location));
      const dest=path.resolve(root,path.dirname(file),decodeURIComponent(location));
      assert.ok((dest===root||dest.startsWith(root+path.sep)) && fs.existsSync(dest),file+" missing "+location);
    }
    links++;
  }
}
for(const file of ["index.html","zh/index.html"]){
  const html=read(file);
  assert.ok(html.includes(review),file+" review link");
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,file+" duplicate id");
}
assert.ok(read("atlas-zh.js").includes('"'+d.revision+'"'),"missing translated news");
console.log("Checked "+docs.length+" documents, "+links+" local references and both page templates.");
