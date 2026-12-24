"use strict";
// Release artifacts are the dated record of evidence available at publication.
const cp=require("node:child_process"),path=require("node:path"),fs=require("node:fs"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),folder="research/releases";
const git=(args,options={})=>cp.execFileSync("git",args,{cwd:root,encoding:"utf8",maxBuffer:64*1024*1024,stdio:["ignore","pipe","ignore"],...options});
function publishOrVerify(revision,suffix,result,write=process.argv.includes("--write")){
  assert.ok(/^\d{4}\.\d\d\.\d\d\.\d+$/.test(revision) && ["","-screen","-sensitivity"].includes(suffix));
  assert.equal(result.revision,revision);
  const file=folder+"/"+revision+suffix+".json",dest=path.join(root,file);
  if(!write){
    assert.deepEqual(JSON.parse(fs.readFileSync(dest,"utf8")),result,file+" is stale. Inspect the diff and version the input change.");
    return;
  }
  const existing=git(["ls-tree","--name-only","HEAD","--",file]).trim();
  if(existing){
    assert.deepEqual(JSON.parse(git(["show","HEAD:"+file])),result,
      "A committed release is frozen. Increment the data revision and document the change before writing.");
  }
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,JSON.stringify(result,null,2)+"\n");
}
if(require.main===module){
  const parent=process.argv[2] || "HEAD";
  assert.ok(parent==="HEAD" || parent==="HEAD^" || /^[a-f0-9]{7,40}$/.test(parent));
  const prior=git(["ls-tree","--name-only","-r",parent,"--",folder+"/","reviews/"]).trim().split("\n")
    .filter(file=>file.startsWith(folder+"/") || /^reviews\/\d{4}\.\d\d\.\d\d\.\d+-(?:rank-changes|rule-replay|views|scoring)\.csv$/.test(file));
  for(const file of prior){
    assert.ok(fs.existsSync(path.join(root,file)),file+" was removed");
    const csvOrJson=fs.readFileSync(path.join(root,file),"utf8").replaceAll("\r\n","\n");
    assert.equal(csvOrJson===git(["show",parent+":"+file]).replaceAll("\r\n","\n"),true,"published artifact changed: "+file);
  }
  console.log("Verified "+prior.length+" previously committed release artifacts.");
}
module.exports={publishOrVerify};
