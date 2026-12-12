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
const filter=process.argv[3];
const selected=filter && filter!=="--retry"?all.filter(u=>new URL(u).hostname===filter):all;
if(!selected.length)throw Error("No registered channels match.");
const saved=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,"utf8")):{};
const queue=filter==="--retry"?selected.filter(u=>!saved[u]?.hash || saved[u]?.error):selected;
let index=0;
function channelEndpoint(url){
  const u=new URL(url);
  // The documented commits API lists the latest commit for a branch and optional path.
  const m=u.hostname==="github.com" && u.pathname.match(/^\/([^/]+)\/([^/]+)\/commits\/([^/]+)(?:\/(.*))?$/);
  if(!m)return url;
  const api=new URL("https://api.github.com/repos/"+m[1]+"/"+m[2]+"/commits");
  api.searchParams.set("sha",m[3]);api.searchParams.set("per_page","1");
  if(m[4])api.searchParams.set("path",decodeURIComponent(m[4]));
  return api.href;
}
async function pollChannel(url){
  const old=saved[url]||{},headers={"User-Agent":"DuplexAtlas-SourceReview/1.0 (+https://duplex-atlas.github.io/)"};
  if(old.etag)headers["If-None-Match"]=old.etag;
  if(old.modified)headers["If-Modified-Since"]=old.modified;
  const timestamp=new Date().toISOString();
  try{
    const res=await fetch(channelEndpoint(url),{headers,signal:AbortSignal.timeout(25000)});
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
async function worker(){while(index<queue.length){const url=queue[index++];saved[url]=await pollChannel(url);}}
(async()=>{
  await Promise.all(Array.from({length:Math.min(queue.length,4)},worker));
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const temp=file+"."+process.pid+".tmp";fs.writeFileSync(temp,JSON.stringify(saved,null,2)+"\n");fs.renameSync(temp,file);
  const byState=Object.groupBy(queue,u=>saved[u].state);
  console.log(JSON.stringify(Object.fromEntries(Object.entries(byState).map(([state,urls])=>[state,state==="unchanged"?urls.length:urls])),null,2));
})().catch(error=>{console.error(error.message);process.exitCode=1;});
