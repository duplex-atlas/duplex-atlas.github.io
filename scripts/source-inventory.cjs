"use strict";
const fs=require("node:fs"),path=require("node:path");
require("../atlas-data.js");
const data=DUPLEX_ATLAS;
const registry=fs.readdirSync(path.join(__dirname,"../reviews")).filter(f=>/^sources-.*\.json$/.test(f))
  .flatMap(f=>require("../reviews/"+f));
const normalize=s=>String(s).normalize("NFKC").trim().toLowerCase();
const aliases=new Map();
for(const [id,model] of Object.entries(data.models)){
  for(const label of [id,model.name,...(model.aliases||[])]){
    const key=normalize(label);
    if(!aliases.has(key))aliases.set(key,new Set());
    aliases.get(key).add(id);
  }
}
const catalog=data.publishedTables.map(t=>{
  const runs=data.runs.filter(r=>r.publishedTable===t.id);
  const unresolved=new Set();
  for(const row of t.rows)if(!aliases.has(normalize(row[0])))unresolved.add(row[0]);
  return {id:t.id,source:t.url,columns:t.columns.map(c=>c[0]),rows:t.rows.length,linkedRuns:runs.map(r=>r.id),
    firstColumnLabelsWithoutExactProfile:[...unresolved]};
});
const families=[...new Set(data.runs.map(r=>r.family))].map(family=>{
  const watched=registry.filter(entry=>[].concat(entry.family||[]).includes(family));
  const citations=new Set(data.runs.filter(r=>r.family===family).map(r=>data.sources[r.citation]?.url).filter(Boolean));
  return {family,registeredChannels:[...new Set(watched.flatMap(w=>w.channels||[]))],paperOrResultSources:[...citations]};
});
console.log(JSON.stringify({revision:data.revision,note:"Screening queue only. Column one can describe a condition, component or submission. Verify author identities manually before joining.",families,catalog},null,2));
