"use strict";
const fs=require("node:fs"),path=require("node:path");
require("../atlas-data.js");
const data=DUPLEX_ATLAS;
const registry=fs.readdirSync(path.join(__dirname,"../reviews")).filter(f=>/^sources-.*\.json$/.test(f)).sort()
  .flatMap(f=>require("../reviews/"+f));
const normalize=s=>String(s).normalize("NFKC").trim().toLowerCase();
const assert=require("node:assert/strict"),crypto=require("node:crypto");
const digest=item=>crypto.createHash("sha256").update(JSON.stringify(item)).digest("hex");
const policy=new Map(),descriptions={};
for(const {code,description,tables} of require("../research/table-policies.json")){
  assert.ok(!Object.hasOwn(descriptions,code) && description.length===2 && description.every(s=>s.trim()),code);
  descriptions[code]=description;
  for(const id of tables){
    assert.ok(!policy.has(id),"duplicate policy for "+id);
    policy.set(id,code);
  }
}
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
  if(runs.length && policy.has(t.id))throw Error("Review the new link and retire the manual policy for "+t.id);
  const scope=runs.length?"linked":policy.get(t.id)||"pending";
  policy.delete(t.id);
  return {id:t.id,scope,hash:digest(t),source:t.url,columns:t.columns.map(c=>c[0]),rows:t.rows.length,linkedRuns:runs.map(r=>r.id),
    firstColumnLabelsWithoutExactProfile:[...unresolved]};
});
const families=[...new Set(data.runs.map(r=>r.family))].map(family=>{
  const watched=registry.filter(entry=>[].concat(entry.family||[]).includes(family));
  const citations=new Set(data.runs.filter(r=>r.family===family).map(r=>data.sources[r.citation]?.url).filter(Boolean));
  return {family,registeredChannels:[...new Set(watched.flatMap(w=>w.channels||[]))],paperOrResultSources:[...citations]};
});
const pending=catalog.filter(t=>t.scope==="pending").map(t=>t.id);
const channels=[...new Set(registry.flatMap(r=>r.channels))].sort();
assert.ok(channels.every(url=>url.startsWith("https://")));
if(process.argv.includes("--check")){
  assert.deepEqual([...policy.keys()],[],"unknown table policy");
  assert.deepEqual(pending,[],"assign a reviewed use to new tables");
  assert.ok(families.every(f=>f.registeredChannels.length),"new family needs an author channel");
}
const manifest={channels:channels.length,channelsHash:digest(channels),registryHash:digest(registry),
  dataHash:digest(data),tables:catalog.map(t=>({id:t.id,scope:t.scope,hash:t.hash})),
  runs:data.runs.map(r=>({id:r.id,hash:digest(r)}))};
console.log(JSON.stringify({revision:data.revision,manifest,pending,descriptions,note:"Screening queue only. Column one can describe a condition, component or submission. Verify author identities manually before joining.",families,catalog},null,2));
