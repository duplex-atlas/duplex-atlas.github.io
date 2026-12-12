"use strict";
// Store this working cache outside the public repository. Content changes trigger review.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"..");
const requested=process.argv[2];
if(!requested)throw Error("Pass a local cache path outside the public checkout.");
const file=path.resolve(requested),relative=path.relative(root,file);
if(!relative.startsWith(".."+path.sep) && !path.isAbsolute(relative))throw Error("Use a cache outside the public repository.");
const entries=fs.readdirSync(path.join(root,"reviews")).filter(n=>/^sources-.*\.json$/.test(n)).flatMap(n=>require("../reviews/"+n));
const all=[...new Set(entries.flatMap(e=>e.channels||[]))].filter(u=>u.startsWith("https://"));
const selected=process.argv[3]?all.filter(u=>new URL(u).hostname===process.argv[3]):all;
if(!selected.length)throw Error("No registered channels match.");
const saved=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,"utf8")):{};
let index=0;
async function pollChannel(url){
  const old=saved[url]||{},headers={"User-Agent":"DuplexAtlas-SourceReview/1.0 (+https://duplex-atlas.github.io/)"};
  if(old.etag)headers["If-None-Match"]=old.etag;
  if(old.modified)headers["If-Modified-Since"]=old.modified;
  const timestamp=new Date().toISOString();
  try{
    const res=await fetch(url,{headers,signal:AbortSignal.timeout(25000)});
    if(res.status===304 && old.hash)return {...old,checked:timestamp,state:"unchanged",error:null};
    if(!res.ok)throw Error("HTTP "+res.status);
    const hash=crypto.createHash("sha256");let bytes=0;
    const reader=res.body.getReader();
    for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;
      if(bytes>12_000_000){await reader.cancel();throw Error("large artifact; inspect the official release manually");}hash.update(value);}
    const digest=hash.digest("hex");
    return {hash:digest,bytes,etag:res.headers.get("etag"),modified:res.headers.get("last-modified"),checked:timestamp,
      state:!old.hash?"first observation":old.hash===digest?"unchanged":"content changed",error:null};
  }catch(error){return {...old,state:"review unavailable channel",checked:timestamp,error:error.message};}
}
async function worker(){while(index<selected.length){const url=selected[index++];saved[url]=await pollChannel(url);}}
(async()=>{
  await Promise.all(Array.from({length:Math.min(selected.length,4)},worker));
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const temp=file+"."+process.pid+".tmp";fs.writeFileSync(temp,JSON.stringify(saved,null,2)+"\n");fs.renameSync(temp,file);
  const byState=Object.groupBy(selected,u=>saved[u].state);
  console.log(JSON.stringify(Object.fromEntries(Object.entries(byState).map(([state,urls])=>[state,state==="unchanged"?urls.length:urls])),null,2));
})().catch(error=>{console.error(error.message);process.exitCode=1;});
