"use strict";
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const http = require("node:http"), {spawn} = require("node:child_process"), assert = require("node:assert/strict");
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const edge=process.env.ATLAS_CHROME || process.env.ATLAS_EDGE || (process.platform==="win32"?
  path.join(process.env["ProgramFiles(x86)"],"Microsoft","Edge","Application","msedge.exe"):
  process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"google-chrome");
async function poll(check, description, timeout=18000) {
  const end=Date.now()+timeout;
  let last;
  do { try { const value=await check(); if(value) return value; } catch(e){last=e;} await sleep(90); } while(Date.now()<end);
  throw Error("Timed out: "+description+(last?" / "+last.message:""));
}
async function localServer(root) {
  const allowed={"html":"text/html; charset=utf-8","js":"application/javascript; charset=utf-8","css":"text/css","woff2":"font/woff2","webp":"image/webp","json":"application/json; charset=utf-8","csv":"text/csv; charset=utf-8"};
  if (!fs.existsSync(path.join(root,"atlas-data.js"))) throw Error("Pass path to voice-duplex-atlas");
  const server=http.createServer((req,res)=>{
    let urlPath=decodeURIComponent(new URL(req.url,"http://localhost/").pathname).replace(/\/$/,"/index.html");
    const file=path.resolve(root,"."+urlPath), mime=allowed[path.extname(file).slice(1)];
    if(!mime||!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404).end();return;}
    res.writeHead(200,{"Content-Type":mime,"Cache-Control":"no-store"});fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve,reject)=>{server.on("error",reject);server.listen(0,"127.0.0.1",resolve);});
  return {server,base:"http://127.0.0.1:"+server.address().port+"/"};
}
async function main() {
  const arg=process.argv.slice(2).find(value=>value!=="--score-receipt")||path.resolve(__dirname,"..");
  let server, base, child, ws;
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),"atlas-edge-studies-"));
  try {
    if(/^https?:/.test(arg)){base=new URL(arg).href.replace(/\/?$/,"/");}
    else ({server,base}=await localServer(path.resolve(arg)));
    child=spawn(edge,["--headless=new","--disable-gpu","--no-first-run","--disable-extensions","--disable-background-networking","--disable-component-update","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{windowsHide:true,stdio:"ignore"});
    let launchError;
    child.on("error",e=>launchError=e);
    const port=await poll(()=>{if(launchError)throw launchError;if(child.exitCode!==null)throw Error("Chromium exited "+child.exitCode);return fs.readFileSync(path.join(profile,"DevToolsActivePort"),"utf8").split("\n")[0];},"start Chromium",20000);
    const page=await poll(async()=>(await (await fetch("http://127.0.0.1:"+port+"/json/list")).json()).find(p=>p.type==="page"),"find Chromium page");
    ws=new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
    const pending=new Map(), problems=[];
    let serial=0;
    ws.addEventListener("message",e=>{
      const data=JSON.parse(e.data);
      if(data.method==="Runtime.exceptionThrown")problems.push(data.params.exceptionDetails.exception?.description||data.params.exceptionDetails.text);
      if(pending.has(data.id)){const {resolve,reject,timer}=pending.get(data.id);clearTimeout(timer);pending.delete(data.id);if(data.error)reject(Error(data.error.message));else resolve(data.result);}
    });
    const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;const timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout "+method));},20000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
    const ev=async expression=>{const r=await cdp("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
    await cdp("Page.enable");await cdp("Runtime.enable");await cdp("Page.bringToFront");await cdp("Emulation.setFocusEmulationEnabled",{enabled:true});
    const route=async (language,hash,table)=>{
      await poll(()=>ev("document.documentElement.lang==="+JSON.stringify(language)+" && location.hash==="+JSON.stringify(hash)+" && document.readyState==='complete'"+(table?" && document.querySelector('#published-select')?.value==="+JSON.stringify(table):"")),language+" "+hash+" "+(table||""));
    };
    const nav=async (url,lang,hash,table)=>{const r=await cdp("Page.navigate",{url:new URL(url,base).href});assert.ok(!r.errorText,r.errorText);await route(lang,hash,table);};
    const switchLang=async (lang,hash,table)=>{await ev("document.querySelector('#language-switch').click()");await route(lang,hash,table);};
    const root=path.resolve(__dirname,"..");
    for (const file of ["atlas-data","atlas-conditions","atlas-transfer","atlas-estimates","atlas-extensions","atlas-ranking","atlas-families","atlas-radar","atlas-compare","atlas-insights","atlas-source-audit","atlas-provenance","atlas-publishers"]) require(path.join(root,file+".js"));
    const db=globalThis.DUPLEX_ATLAS, engine=globalThis.buildAtlasRanking(db,globalThis.buildAtlasEstimates(db));
    const receipts={revision:db.revision,modes:[],fdb:{}};

    const size=(width,height=900)=>cdp("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:width<500});
    const run=async s=>ev("(()=>{"+s+"})()");
    const click=sel=>ev("document.querySelector("+JSON.stringify(sel)+").click()");
    const input=(sel,value,type="input")=>run("let l=document.querySelector("+JSON.stringify(sel)+");l.value="+JSON.stringify(value)+";l.dispatchEvent(new Event("+JSON.stringify(type)+",{bubbles:true}));");
    const set=(sel,val)=>input(sel,val,"change");
    const read=sel=>ev("document.querySelector("+JSON.stringify(sel)+")?.textContent");
    async function press(key,code){
      for(const type of ["keyDown","keyUp"])await cdp("Input.dispatchKeyEvent",{
        type,key,code:key,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code,
        text:key==="Enter"&&type==="keyDown"?"\r":undefined
      });
    }

    function snapshot() {
      const numeric=element=>{const m=element?.textContent.match(/[\d]+(?:[.,]\d+)?/);return m?Number(m[0].replace(",",".")):null};
      const visible=e=>Boolean(e.getClientRects().length)&&getComputedStyle(e).visibility!=="hidden";
      const all=[...document.querySelectorAll('#ranking-board tr[data-model][data-group-rank]')];
      return all.filter(visible).map(row=>{
        const btn=row.querySelector("[data-variant-toggle]");
        const abilities={};
        for(const cell of row.querySelectorAll("[data-capability]")){
          if(cell.dataset.capability==="latency")continue;
          const btn=cell.querySelector("[data-inspect=atlas-ability]");
          abilities[cell.dataset.capability]=numeric(btn);
        }
        return {id:row.dataset.model,rank:+row.dataset.atlasRank||null,group:row.dataset.variantGroup??null,member:row.dataset.variantMember??null,
          score:numeric(row.querySelector("[data-col=overall] [data-inspect=atlas-score]")), abilities,
          evidence:row.querySelector("[data-col=overall]")?.dataset.evidence,
          approximate:row.querySelector("[data-inspect=atlas-score]")?.textContent.includes("≈"),
          configRank:Number(row.dataset.configRank),globalLeader:Boolean(row.querySelector('[data-global-leader]')),expanded:btn?.getAttribute("aria-expanded")??null,controls:btn?.getAttribute("aria-controls")??null};
      });
    }
    // Exercise the same paths used to choose a deployment, reproduce a total
    // and submit a correction. Never follow or submit a GitHub draft.
    function readEveryExample(batch){
      const releases=document.getElementById("example-release");
      const setups=document.getElementById("example-record");
      const change=(input,id)=>{input.value=id;input.dispatchEvent(new Event("change"));};
      const value=cell=>cell.textContent==="—"?null:Number(cell.textContent.replace("≈ ",""));
      const result=[];
      for(const release of releases.options){
        if(!batch.includes(release.value))continue;
        change(releases,release.value);
        for(const option of setups.options){
          if(option.value!==setups.value)change(setups,option.value);
          const card=document.querySelector("#score-example .score-ledger");
          const sum=Array.from(card.querySelectorAll(".ledger-sum strong"),value);
          const abilities=Object.fromEntries(Array.from(card.querySelectorAll("[data-ability]"),
            tr=>[tr.dataset.ability,Array.from(tr.querySelectorAll("td"),value)]));
          result.push({id:card.dataset.record,expected:option.value,release:release.value,sum,abilities,
            estimate:Boolean(card.querySelector(".ledger-estimate"))});
        }
      }
      return result;
    }
    async function checkReportPlaces(prefix,lang){
      await nav(prefix+"?versus=mini,gptlive-openmoss&vsView=radar#leaderboard",lang,"#leaderboard");
      const radar="#release-comparison[open] .profile-table ";
      const info="#board-evidence[open] .credit-panel";
      await poll(()=>has(radar+".credit-reading"),"open credit evidence from radar");
      let total=0,target;
      for(const [model,key] of [["mini","dialogue"],["mini","tools"],["gptlive","dialogue"],["gptlive","control"],["gptlive","tools"]]){
        const scored=model==="mini" || key==="dialogue";
        const label=(scored?"button[data-inspect=atlas-ability]:not(.credit-reading)":".credit-reading")+"[data-model='"+model+"'][data-key='"+key+"']";
        assert.equal(await count("#board-results [data-group-rank] "+label),1);
        await click(radar+label);
        assert.equal(await count(info+"[data-axis="+key+"]"),1);
        assert.ok((await read(info+" .credit-explainer")).includes("0.71"));
        if(scored){
          const behavior=key==="tools"?"endToEndTask":"spokenQA";
          const pane="#board-evidence[open] [data-scenario="+behavior+"]";
          assert.equal(await count(pane+" .board-condition"),2);
          assert.equal(await count(pane+" .board-condition[data-status=observed]"),model==="mini"&&key==="dialogue"?2:1);
          assert.equal(await count(pane+" [data-origin=estimated]"),0);
          const name=await read(pane+" .board-condition-grid");
          const expected=key==="tools"?["10.1","τ-Voice"]:model==="mini"?["SD-QA","51","36"]:["80.8"];
          for(const text of expected)assert.ok(name.includes(text),name);
          await click(pane+" .board-condition-rules > summary");
          assert.equal(await count(pane+" .board-condition-rules[open]"),1);
          if(model==="mini"&&key==="dialogue")assert.ok((await read(pane+" .board-alternate-reading")).includes("200"));
        }
        const panels=await ev("Array.from(document.querySelectorAll('#board-evidence .credit-panel .report-standing'),p=>p.closest('article').dataset.run)");
        for(const id of panels){
          const run=db.runs.find(r=>r.id===id);
          const panel=info+" article[data-run='"+id+"']";
          const details=panel+" .report-standing";
          await click(details+">summary");
          const choices=await ev("Array.from(document.querySelectorAll("+JSON.stringify(details+" option")+"),o=>o.value)");
          const metrics=run.metrics.filter(m=>atlasConditions.reportStanding(db,run,model,m));
          if(metrics.length>1)assert.deepEqual([...choices].sort(),[...metrics].sort());
          for(const metric of metrics){
            if(choices.length)await set(details+" select",metric);
            const standing=atlasConditions.reportStanding(db,run,model,metric);
            assert.equal(await count(details+" li"),standing.peers.length);
            assert.equal(await read(details+" [aria-current=true] .peer-rank"),"#"+standing.current.rank);
            const link=panel+" .credit-values a[href*='metric="+metric+"&']";
            const url=new URL(await ev("document.querySelector("+JSON.stringify(link)+").href"));
            assert.equal(url.searchParams.get("highlight"),model);
            assert.equal(url.searchParams.get("run"),id);
            if(metric==="mossToolSuccess")target=url.href;
            total++;
          }
          assert.ok(await ev("(()=>{const d=document.querySelector('#board-evidence');return d.scrollWidth<=d.clientWidth+1})()"));
        }
        await click("#board-evidence .board-close");
      }
      assert.equal(total,18);
      await nav(prefix+"?versus=mini,gptlive11-familiar-luna&vsView=radar#leaderboard",lang,"#leaderboard");
      for(const [model,raw,rank] of [["gptlive11","78.9",2]]){
        const selector=radar+"button[data-model='"+model+"'][data-key='dialogue']";
        await poll(()=>has(selector),"paired BBA radar button "+model);
        await click(selector);
        const summary=info+" article[data-run=familiar-qa] .report-standing";
        assert.ok((await read("#board-evidence [data-scenario=spokenQA] .board-condition-grid")).includes(raw));
        await click(summary+">summary");
        assert.equal(await count(summary+" li"),2);
        assert.match(await read(summary),/Familiar/i);
        assert.equal(await read(summary+" [aria-current=true] .peer-rank"),"#"+rank);
        assert.equal(await count(summary+" option"),4);
        await click("#board-evidence .board-close");
      }
      await nav(target,lang,"#explore");
      assert.equal(await ev("document.querySelector('#metric').value"),"mossToolSuccess");
      assert.ok((await read(".finder-target")).includes("GPT-Live-1"));
      console.log(lang+": verified source standings and links for "+total+" measurements.");
    }

    async function checkProfiles(prefix,lang){
      const groups=groupAtlasVariants(local,local),keys=engine.boardScoreAxes;
      const ref=atlasRadarStats(groups,keys);
      await nav(prefix+"?q=GPT-Live-1#leaderboard",lang,"#leaderboard");
      const opening="#board-results [data-group-rank] .open-radar";
      const pop="#board-evidence",profile=pop+" .ability-profile";
      assert.ok(await has(opening));
      await click(opening);
      assert.ok(await has(profile));
      assert.equal(await count(profile+" [data-spoke]"),6);
      assert.equal(await count(profile+" [data-trace=mean]"),1);
      assert.equal(await count(profile+" [data-point=latency]"),0);
      assert.equal(await count(profile+" td[data-state=credit]"),2);
      const main=groups.find(g=>g.id==="gptlive").leader;
      for(const key of keys){
        const tr=profile+" tr[data-axis="+key+"]";
        const samples=await ev("document.querySelector("+JSON.stringify(tr+" td[data-peers]")+").dataset.peers");
        assert.equal(+samples,ref[key].n,"the roster must ignore search filters");
        const a=main.abilities[key];
        assert.equal(await count(profile+" [data-point="+key+"]"),Number(!!a.inputs.length && key!=="extensions"));
      }
      await click(profile+" .profile-axes");
      await set(profile+" .profile-scale","relative");
      await click(profile+" .profile-mean input");
      assert.equal(await count(profile+" [data-spoke]"),7);
      assert.equal(await count(profile+" [data-trace=mean]"),0);
      await click(profile+" tr[data-axis=interrupt] button");
      await click(pop+" .evidence-back");
      assert.equal(await count(profile+" [data-spoke]"),7);
      assert.equal(await count(profile+" [data-trace=mean]"),0);
      assert.equal(await ev("document.querySelector('#board-evidence .profile-scale').value"),"relative");
      const single=new URL(await ev("document.querySelector('#board-evidence .profile-actions a').href"));
      assert.equal(single.searchParams.get("example"),main.id);
      assert.equal(single.searchParams.get("radarAxes"),"7");
      await click(pop+" .board-close");
      await nav(prefix+"?example=gptlive-indic#score-example",lang,"#score-example");
      await click("#score-example .language-evidence summary");
      assert.equal(await count(".language-table tbody tr"),10);
      assert.equal(await count(".language-table tbody a"),30);
      assert.equal(await count("#score-example .profile-plot"),0);
      assert.equal(await count("#score-example .profile-table td[data-state=credit]"),4);
      const urls=await ev("Array.from(document.querySelectorAll('.language-table tbody a'),a=>a.href)");
      const runs=new Set();
      for(const href of urls){
        const url=new URL(href),params=url.searchParams;
        runs.add(params.get("run"));
        assert.equal(url.hash,"#explore");assert.equal(params.get("highlight"),"gptlive");
        assert.ok(db.runs.find(r=>r.id===params.get("run") && r.family==="indic")?.metrics.includes(params.get("metric")));
      }
      assert.equal(runs.size,10);
      await widthOK();
      await nav(prefix+"?versus=gem31,qAudio31Plus&vsView=radar&radarAxes=7&radarScale=relative#leaderboard",lang,"#leaderboard");
      const both="#release-comparison .versus-radar";
      assert.ok(await has(both+" .profile-plot"));
      assert.equal(await count(both+" [data-spoke]"),7);
      for(const [j,id] of ["gem31","qAudio31Plus"].entries()){
        const row=local.find(r=>r.id===id);
        for(const key of keys){
          const a=row.abilities[key];
          const path=both+" [data-trace="+["a","b"][j]+"] [data-point="+key+"]";
          assert.equal(await count(path),Number(ref[key].scalable && a.inputs.length>0));
          if(a.inputs.length){
            const val=await read(both+" tr[data-axis="+key+"] td:nth-of-type("+(j+1)+") button");
            const exact=ref[key].scalable?50+20*(a.score-ref[key].mean)/ref[key].sd:a.score;
            assert.equal(val.replace("≈",""),exact.toFixed(1));
          }
        }
      }
      await widthOK();
      await click(both+" .profile-axes");await click(both+" .profile-mean input");
      const shared=new URL(await ev("document.querySelector('.versus-url').value"));
      assert.equal(shared.searchParams.get("vsView"),"radar");
      assert.equal(shared.searchParams.get("radarMean"),"off");
      assert.equal(shared.searchParams.get("radarScale"),"relative");
      assert.ok(!shared.searchParams.has("radarAxes"));
      await click(both+" .profile-table button");assert.ok(await has("#board-evidence[open]"));
      await click("#board-evidence .board-close");await click(".versus-radar>summary");
      await click("[data-jump=radar]");assert.equal(await count(both+" [data-trace=mean]"),0);
      await click("#release-comparison .board-close");
      console.log(lang+": radar data, relative scales, shared views, evidence and language results checked.");
    }
    async function checkProvenance(prefix,lang){
      await nav(prefix+"#leaderboard",lang,"#leaderboard");
      const origins=globalThis.atlasProvenance;
      const records=await ev("Array.from(document.querySelectorAll('tr[data-group-rank]'),r=>[r.dataset.model,r.querySelector('.origin-button').dataset.role])");
      assert.equal(records.length,releases);
      for(const [id,role] of records)assert.equal(role,origins.describe(local.find(r=>r.id===id)).role);
      const dialog="#board-evidence[open] ";
      for(const id of ["qAudio31Plus","gem31","lychee","nem11","phonic11"]){
        const tag=".board-atlas-table tr[data-model='"+id+"'] .origin-button";
        await click(tag);
        const info=origins.describe(local.find(r=>r.id===id));
        assert.equal(await ev("document.querySelector('#board-evidence .origin-panel').dataset.record"),id);
        assert.equal(await count(dialog+".origin-review[data-status=open]"),info.reviews.filter(x=>x.status==="open").length);
        assert.equal(await count(dialog+".origin-review[data-status=verified]"),info.awards.length);
        if(id==="nem11"){
          const item=dialog+"[data-case=nemotron-turn]";
          assert.equal(await count(item+" a"),2);
          assert.match(await read(item),/81\.5%/);
        }
        if(id==="phonic11"){
          assert.equal(info.role,"mixed");
          assert.ok(info.evidence.some(e=>e.runId==="aa-speech-speed"&&e.role==="external"));
          assert.ok(info.evidence.some(e=>e.runId==="tau-i18n"&&e.role==="provider"));
          assert.match(await read(tag),/Mixed|多来源/);
        }
        if(id==="lychee"){
          assert.equal(await count(dialog+"[data-use=estimate]"),0);
          assert.equal(await count(dialog+".withheld-inputs [data-reason=estimate]"),1);
        }
        const first=dialog+".origin-team";
        await click(first+" summary");
        assert.ok(await has(first+" .origin-links a[rel~='noopener']"));
        assert.ok(await has(first+" .origin-metrics a[href*='metric=']"));
        await widthOK();
        await click(dialog+".board-close");
      }
      await nav(prefix+"?run=moss-fdb1#explore",lang,"#explore");
      for(const role of ["provider","external"])assert.ok(await has("#report-table .origin-byline[data-role="+role+"]"));
      await nav(prefix+"#evidence-policy",lang,"#evidence-policy");
      await widthOK();
      assert.ok(await has("#origin-stats"));
      assert.equal(await count("#origin-decisions [data-case]"),origins.cases.length);
      assert.equal(await count("#origin-decisions [data-status=verified]"),origins.awards.length);
      const pending=[...origins.records.values()].filter(x=>x.role==="unknown");
      if(pending.length){
        await click("#operator-checks summary");
        assert.equal(await count(".origin-pending li"),new Set(pending.map(x=>x.runId)).size);
        assert.ok(await has("#operator-checks a[href*='public-evidence.yml']"));
        await widthOK();
      }
      assert.ok(await has(".origin-next a[href*='ROADMAP.md']"));
      console.log(lang+" evidence roles, policy, disclosures and review links verified.");
    }
    async function checkEntry(prefix,lang){
      const groups=groupAtlasVariants(local,local);
      await nav(prefix+"?candidate=gptlive&snapshot=2026.12.12.3&basis=measured&repeats=latest&rank=1#get-listed",lang,"#get-listed");
      const grant=await ev("new URL(document.querySelector('#suggest-evidence').href).searchParams.get('template')");
      assert.equal(grant,"public-evidence.yml");
      const frozen=await ev("document.querySelector('.entry-notice a').href");
      assert.equal(new URL(frozen).pathname,"/research/releases/2026.12.12.3.json");
      assert.equal(await count("#candidate option"),groups.length);
      assert.ok(await has(".entry-card[data-release=gptlive]"));
      await click(".entry-checklist summary");await widthOK();
      const sample=await ev("Array.from(document.querySelectorAll('.entry-checklist li a'),a=>a.href)");
      assert.ok(sample.length>0);
      for(const href of sample){
        const u=new URL(href);
        if(u.hash==="#atlas-method")continue;
        const run=db.runs.find(r=>r.id===u.searchParams.get("run"));
        assert.ok(run?.metrics.includes(u.searchParams.get("metric")),href);
      }
      const records=await run(`
        const select=document.querySelector("#candidate"),out=[];
        for(const option of select.options){
          select.value=option.value;select.dispatchEvent(new Event("change"));
          const card=document.querySelector(".entry-card");
          const urls=Array.from(document.querySelectorAll(".entry-verify a"),a=>new URL(a.href));
          const pair=new URL(document.querySelector(".entry-versus").href).searchParams;
          out.push([select.value,card.dataset.release,card.dataset.record,card.querySelector(".entry-number strong").textContent,
            card.querySelector(".entry-points strong").textContent,urls[0].searchParams.get("series"),urls[1].searchParams.get("example"),
            urls[2].pathname,pair.get("versus"),pair.get("vsView"),pair.get("basis"),pair.get("repeats"),
            new URL(document.getElementById("language-switch").href).searchParams.get("candidate"),
            Array.from(document.querySelectorAll("#source-check .withdrawal-row"),li=>[li.dataset.study,li.dataset.source,
              li.querySelector(".withdrawal-result strong").textContent,li.querySelector(".withdrawal-paper a").href]),
            document.querySelectorAll(".entry-checklist li").length]);
        }
        return out;
      `);
      const first=records[0][0];
      for(const [id,release,record,rank,score,series,example,file,pair,view,basis,repeats,langId,sourceChecks,gaps] of records){
        const g=groups.find(x=>x.id===id);
        assert.deepEqual([release,record,score,series,example,langId],[g.id,g.leader.id,g.leader.score.toFixed(1),g.id,g.leader.id,g.id]);
        assert.equal(file,"/research/releases/"+db.revision+".json");
        assert.ok(rank.endsWith("#"+g.rank));
        assert.equal(rank.startsWith("#"),!groups.some(x=>x.id!==id && x.rank===g.rank));
        assert.deepEqual(pair.split(","),[record,id===first?records[1][2]:records[0][2]]);
        assert.deepEqual([view,basis,repeats],["radar","mixed","mean"]);
        const total=Object.values(g.leader.abilities).reduce((n,a)=>n+a.scenarios.length,0);
        const direct=new Set(g.leader.inputs.filter(i=>i.kind==="observed").flatMap(i=>i.combinedBehaviors || [i.scenarioId]));
        assert.equal(gaps,total-direct.size,lang+" checklist "+id);
        const check=atlasSourceAudit.output.find(t=>t.id===id);
        assert.deepEqual([check.record,check.rank,check.score,check.checks],[record,g.rank,Number(score),sourceChecks.length]);
        assert.equal(new Set(sourceChecks.map(t=>t[0])).size,sourceChecks.length);
        assert.equal(sourceChecks.filter(t=>t[1]==="performance").length,check.performanceSources);
        for(const [study,kind,value,href] of sourceChecks){
          const after=check.changes.find(s=>s.study===study);
          assert.ok(after && href.startsWith("https://"));
          assert.equal(atlasTransferProtocol(db).studyKey(href),study);
          if(after.rank){
            const ahead=groups.filter(x=>x.id!==id && Number(x.leader.score.toFixed(1))>after.score);
            assert.equal(after.rank,1+ahead.length);
            assert.ok(value.startsWith(after.score.toFixed(1)) && value.endsWith("#"+after.rank));
          }else assert.ok(!value.includes("#"));
          assert.equal(kind==="performance",check.provenance.includes(study));
        }
      }
      await set("#candidate","gptlive");
      const dir=path.join(profile,"cards-"+lang);fs.mkdirSync(dir);
      await cdp("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:dir});
      await click(".entry-save");
      const filename=await poll(()=>fs.readdirSync(dir).find(f=>f.endsWith(".png")),"rank card download");
      const png=fs.readFileSync(path.join(dir,filename));
      assert.ok(filename.includes("gptlive-"+db.revision));
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
      await click(".entry-versus");await route(lang,"#leaderboard");
      assert.ok(await has("#release-comparison .versus-radar[open] .profile-plot"));
      await click("#release-comparison .board-close");
      await nav(prefix+"?candidate=aliceLive#get-listed",lang,"#get-listed");
      assert.equal(await count("#entry-summary .entry-card"),0);
      assert.ok(await has("#entry-summary [href*='review=aliceLive']"));
      await set("#candidate","gptlive");
      assert.ok(await has("#entry-summary .entry-card[data-release=gptlive]"));
      await nav(prefix+"?candidate=qaudio#source-check",lang,"#source-check");
      await widthOK();
      assert.ok(await has("#source-check[open] .withdrawal-row"));
      assert.equal(await ev("document.querySelector('.entry-card').dataset.release"),"qaudio");
      assert.equal(await ev("new URL(document.querySelector('.source-meta a').href).hash"),"#source-check");
      await set("#candidate","gptlive");
      assert.ok(await has("#source-check[open] .withdrawal-row"));
      assert.equal(await ev("new URL(document.getElementById('language-switch').href).searchParams.get('candidate')"),"gptlive");
      console.log(lang+": default rank cards, ties, source withdrawals, dated downloads and challenge links verified for all releases.");
    }
    async function checkPublishers(prefix,lang){
      const groups=groupAtlasVariants(local,local);
      const ranks=new Map(groups.map(g=>[g.representative.id,g.rank]));
      const match=async(pub,check)=>{
        const shown=await actualRows();
        const expected=publishers.screen(groups,pub,check).map(g=>g.representative.id);
        assert.deepEqual(shown.map(r=>r.id).sort(),expected.sort(),pub+"/"+check);
        for(const r of shown)assert.equal(r.rank,ranks.get(r.id),r.id);
        await widthOK();
        return shown;
      };
      await nav(prefix+"?publisher=alicization#leaderboard",lang,"#leaderboard");
      await match("alicization","all");
      assert.ok(await has("#publisher-strip"));
      assert.equal(await count("#board-publisher option"),publishers.keys.length);
      assert.equal((await actualRows()).length,0);
      const held=local.filter(r=>r.tier==="verification");
      const alice=held.filter(r=>r.model.id==="aliceLive");
      assert.ok(alice.length>0);
      assert.equal(await ev("new URL(document.querySelector('#board-verification').href).searchParams.get('review')"),"aliceLive");
      assert.ok(await has(".board-empty a[href*='review=aliceLive']"));
      await click("#board-verification");
      await route(lang,"#verification");
      assert.equal(await count("#verification [data-review]:not([hidden])"),alice.length);
      const cards=await ev("Array.from(document.querySelectorAll('#verification [data-review]'),c=>[c.dataset.review,c.querySelectorAll('.verification-cells li').length])");
      assert.deepEqual(cards.sort(),held.map(r=>[r.id,publishers.describe(r).own.length]).sort());
      assert.equal(await count("#verification [data-group-rank],#verification [data-compare-record]"),0);
      assert.equal(await count("#verification [data-review=aliceLive-fdb] li a[rel~=noopener]"),7);
      await widthOK();
      await input("#verification-search","Qwen Audio 3.0");
      assert.equal(await count("#verification [data-review=qao30]"),0);
      await input("#verification-search","Qwen Audio 3.1");
      assert.ok(await has("#verification [data-review=qaudio]"));
      await nav(prefix+"?review=aliceLive-fdb#verification",lang,"#verification");
      assert.equal(await count("#verification [data-review]:not([hidden])"),1);
      await click("[data-review=aliceLive-fdb] a[href*='issuer=alicization']");
      await route(lang,"#publishers");
      assert.ok(await has("[data-issuer=alicization][open] .publisher-body"));
      assert.ok(await has("[data-issuer=alicization] a[href*='review=alicization']"));
      assert.equal(await count("#publishers [data-issuer]:not([hidden])"),1);
      assert.equal(await count("#publishers [data-issuer]"),publishers.directory.size);
      await nav(prefix+"?publisher=openbmb#leaderboard",lang,"#leaderboard");
      await match("openbmb","all");
      await click("[data-group-rank][data-model=mini] .origin-button[data-publisher~=openbmb]");
      const panel="#board-evidence[open] .publisher-byline";
      assert.equal(await ev("document.querySelector('"+panel+"').dataset.selfReport"),publishers.describe(local.find(r=>r.id==="mini")).status);
      assert.match(await read(panel),/OpenBMB/);
      await click(panel+" a[href*='issuer=openbmb']");
      await route(lang,"#publishers");
      assert.ok(await has("[data-issuer=openbmb][open] .publisher-body"));
      const stats=[...publishers.directory.values()];
      assert.equal(await count("#publishers .publisher-pairs li"),stats.reduce((n,v)=>n+v.pairs.size+v.creditPairs.size,0));
      assert.equal(await count("#publishers .publisher-pairs [data-both=true]"),stats.flatMap(v=>[...v.pairs.values()]).filter(x=>x.both).length);
      await nav(prefix+"?issuer=nvidia#publishers",lang,"#publishers");
      assert.equal(await count("#publishers [data-issuer]:not([hidden])"),1);
      assert.ok(await has("[data-issuer=nvidia][open] .publisher-body"));
      await input("#issuer-search","MiniCPM");
      assert.ok(!new URL(await ev("location.href")).searchParams.has("issuer"));
      assert.ok(await has("[data-issuer=openbmb]"));
      await set("#issuer-type","company");
      assert.ok(!await has("[data-issuer=openbmb]"));
      await set("#issuer-type","all");
      await click("[data-issuer=openbmb]>summary");
      const daily="[data-issuer=openbmb] [data-scope=scored]";
      await click(daily+" summary");
      assert.ok(await has(daily+" li[data-dataset=Daily-Omni]"));
      const links=await ev("Array.from(document.querySelectorAll('"+daily+" li[data-dataset=Daily-Omni] div a:not([target])'),a=>new URL(a.href).searchParams.get('run'))");
      assert.ok(links.includes("openbmb-clip-qa")&&links.includes("visoff"));
      await widthOK();
      await nav(prefix+"?check=matched#leaderboard",lang,"#leaderboard");
      const rows=await match("all","matched");
      const saved=await checkExport(rows,"overall",lang,"-publisher");
      assert.equal(saved.searchParams.get("check"),"matched");
      await set("#board-publisher-check","paired");
      await match("all","paired");
      await set("#board-publisher","nvidia");
      await match("nvidia","paired");
      await click("#board-publisher-more");
      await match("all","all");
      assert.ok(!await has("#publisher-strip"));
      await click("#board-publisher-more");
      for(const key of ["sole","mixed","credit","external","core","confirmed"]){
        await set("#board-publisher-check",key);
        await match("all",key);
      }
      await set("#board-publisher-check","sole");
      await set("#board-publisher","project");
      await match("project","sole");
      await click("#board-count .board-clear");
      assert.ok(!await has("#publisher-strip"));
      await match("all","all");
      await nav(prefix+"?publisher=undeclared&check=unknown#leaderboard",lang,"#leaderboard");
      await match("all","all");
      assert.ok(!await has("#publisher-strip"));
      await nav(prefix+"?board=fdb&publisher=alicization#leaderboard",lang,"#leaderboard");
      assert.ok(!await has("#board-publisher-option")&&!await has("#publisher-strip"));
      console.log(lang+" checked publisher records, dataset matches, representative ranks, filters and CSV.");
    }
    async function checkReviewAndClocks(prefix,lang){
      await nav(prefix+"#protocol-audit",lang,"#protocol-audit");
      const rules=expected.protocolReview;
      assert.equal(await count("#protocol-audit details[data-behavior]"),rules.behaviors);
      assert.equal(await count("#protocol-audit .protocol-condition"),rules.conditions.length);
      assert.equal(await count("#protocol-audit li[data-endpoint]"),rules.endpoints);
      assert.equal(await count("#protocol-audit li[data-endpoint]:not(:has(a))"),0);
      await click("#protocol-audit button");
      assert.equal(await count("#protocol-audit details[open]"),rules.behaviors);
      await widthOK();
      const endpoints=await ev("[...document.querySelectorAll('#protocol-audit li[data-endpoint]')].map(x=>[x.dataset.endpoint,x.querySelector('a').href])");
      for(const [id,href] of endpoints){
        const [family,metric]=id.split("/"),u=new URL(href),q=u.searchParams;
        if(u.hash==="#leaderboard"){
          assert.equal(q.get("measure"),id);
          assert.ok(engine.measuresFor(q.get("axis")).some(m=>m.family===family && m.metricId===metric));
        }else if(u.hash==="#explore"){
          const r=runIndex.get(q.get("run"));
          assert.equal(r.family,family);
          assert.ok(r.metrics.includes(metric));
          assert.equal(q.get("metric"),metric);
        }else{
          assert.equal(u.hash,"#published");
          assert.ok(db.publishedTables.some(t=>t.id===q.get("sourceTable")));
        }
      }
      await click("#protocol-audit button");
      assert.equal(await count("#protocol-audit details[open]"),0);
      await nav(prefix+"?clock=stop#leaderboard",lang,"#leaderboard");
      await poll(()=>count("[data-group-rank] .stability-chip"),"rank review");
      const counters=await ev("[...document.querySelectorAll('[data-group-rank]')].map(r=>[r.dataset.release,r.querySelector('.rank-movement')?.textContent||'',r.querySelector('.stability-chip')?.classList.contains('single-source')])");
      assert.equal(counters.length,releases);
      for(const [id,arrow,risk] of counters){
        const c=atlasInsights.changes.find(c=>c.id===id);
        const src=atlasSourceAudit.output.find(s=>s.id===id);
        assert.equal(risk,src.performanceSources===1,id);
        if(!c||c.from===c.to)assert.equal(arrow,"",id);
        else if(c.from)assert.equal(arrow,(c.from>c.to?"↑":"↓")+Math.abs(c.from-c.to),id);
        else assert.equal(arrow,lang==="en"?"NEW":"新",id);
      }
      const first="[data-group-rank='1']";
      await click(first+" .stability-chip");
      assert.ok(await has("#board-evidence[open] .rank-review"));
      assert.equal(await count(".rank-review .review-views li"),4);
      assert.ok((await read(".rank-review")).includes(db.revision));
      assert.ok((await read(".rank-review")).includes(String(atlasInsights.summary.sourceGroups)));
      await click("#board-evidence .board-close");
      assert.equal(await ev("document.querySelector('#board-clock').value"),"stop");
      const clocks=await ev("Array.from(document.querySelector('#board-clock').options,o=>o.value)");
      assert.equal(new Set(clocks).size,10);
      const original=await actualRows();
      for(const clock of clocks){
        await set("#board-clock",clock);
        const cells=await ev("[...document.querySelectorAll('[data-group-rank] [data-timing-metric]')].map(x=>[x.dataset.timingMetric,x.dataset.timingRun,x.querySelector('.board-timing-value').textContent])");
        assert.ok(cells.length>0 && cells.length<releases,clock);
        for(const [metric,runId,value] of cells){
          assert.equal(metric,clock);
          assert.ok(runIndex.get(runId).metrics.includes(clock));
          assert.match(value,/^[0-9,.]+ s$/);
          if(clock==="firstAudio")assert.ok(runId.startsWith("aa-speech-"));
        }
        assert.equal(await count("[data-group-rank] [data-capability='latency']:not([data-timing-metric]) .board-timing-value"),0);
        await widthOK();
      }
      const toRank=rows=>rows.map(r=>[r.id,r.rank,r.score]);
      assert.deepEqual(toRank(await actualRows()),toRank(original));
      await click("#board-awaiting");
      assert.equal(await count("#awaiting-results [data-awaiting]"),expected.awaiting.length);
      assert.equal(await count("#awaiting-results [data-evidence-setting]"),expected.awaiting.flatMap(r=>r.records).length);
      assert.equal(await count("#awaiting-results [data-group-rank],#awaiting-results [data-inspect='atlas-score']"),0);
      await click("#awaiting-results [data-compare-record]");
      assert.ok(await has("#awaiting-results .comparison-selected"));
      await click("#awaiting-results .comparison-selected [data-compare-record]");
      await click("#board-awaiting");
      assert.equal(await count("#awaiting-results"),0);
      assert.equal(await count("[data-group-rank]"),releases);
      await set("#board-basis","measured");
      assert.equal(await count("[data-group-rank] .stability-chip.single-source"),0);
      assert.equal(await count("[data-group-rank] .rank-movement"),0);
      for(const [ids,key] of [["gem31,mini","reports"],["gem31,rt21","matched"]]){
        const selected=ids.split(",").map(id=>releasesByRecord.get(id));
        const pair=atlasHeadToHead(selected,atlasPairEvidence(selected,runIndex,db.metrics,lang!=="en",atlasTransferProtocol(db)));
        const url=prefix+"?versus="+ids+"&vsView=evidence&vsStatus="+key+"#leaderboard";
        await nav(url,lang,"#leaderboard");
        await poll(()=>has("#release-comparison[open] .duel-evidence[open]"),"comparison evidence");
        for(const [category,total] of Object.entries(pair.counts)){
          assert.equal(await read("[data-pair-category='"+category+"'] strong"),String(total));
          assert.equal(await count("[data-pair-type='"+category+"']:not([hidden])"),category===key?total:0);
        }
        assert.ok(pair.counts[key]>0);
        if(db.revision==="2026.12.25.2"&&key==="reports"){
          assert.equal(pair.counts.matched,0);
          assert.equal(pair.counts.reports,2);
        }
        await click("[data-pair-filter='all']");
        assert.equal(await count("[data-pair-type]:not([hidden])"),pair.rows.length);
        await click("[data-pair-category='"+key+"']");
        const saved=new URL(await ev("document.querySelector('.versus-url').value"));
        assert.equal(saved.searchParams.get("vsStatus"),key);
        assert.equal(saved.searchParams.get("vsView"),"evidence");
        await widthOK();
        await click("#release-comparison .board-close");
      }
      const records=expected.awaiting.flatMap(g=>g.records).slice(0,2);
      if(records.length===2){
        const pairs="?versus="+records.join(",");
        await nav(prefix+pairs+"&vsView=evidence#leaderboard",lang,"#leaderboard");
        await poll(()=>has("#release-comparison[open] .duel-evidence[open]"),"awaiting evidence");
        assert.equal(await count(".duel-evidence [data-inspect=model]"),2);
        assert.equal(await count(".duel-evidence [data-pair-type]"),0);
        await click(".duel-evidence [data-inspect=model]");
        assert.ok(await has("#board-evidence[open]"));
        await click("#board-evidence .board-close");
        await click("#release-comparison .board-dialog-head .board-clear");
        await click("#release-comparison [data-inspect='atlas-score']");
        assert.ok(await has("#board-evidence .board-credit-only"));
        assert.equal(await count("#board-evidence .board-computed"),0);
        assert.ok(await count("#board-evidence [data-endorsement]")>0);
        await click("#board-evidence .board-close");
        await click("#release-comparison .board-close");
      }
      console.log(lang+" checked every protocol link, four-policy rank ranges, ten clocks, waiting records and scored condition comparisons.");
    }
    async function checkExamples(prefix,lang){
      await nav(prefix+"?example=gptlive12-release#score-example",lang,"#score-example");
      const evidence="#score-example .score-ledger ";
      assert.ok(await has("#score-example [data-record=gptlive12-release]"));
      assert.ok(await has("#score-example .example-context a[href*='review=gptlive12-release']"));
      assert.equal(await count("#score-example [href*='candidate=']"),0);
      assert.match(await read(evidence+'[data-mean-status="combined"]'),/94%[\s\S]*7\.144/);
      assert.match(await read(evidence+'[data-mean-status="floor"]'),/95\.5%[\s\S]*16\.821[\s\S]*191/);
      await widthOK();
      await click("#score-example .example-audit");
      assert.equal(await ev("document.querySelectorAll('#board-evidence [data-input-metric=liveDistractors]').length"),1);
      assert.equal(await ev("document.querySelectorAll('#board-evidence [data-input-metric=livePair]').length"),1);
      assert.equal(await ev("document.querySelectorAll('#board-evidence .floor-allocation').length"),2);
      assert.ok(!await has("#board-evidence [data-scenario=newRequest],#board-evidence [data-scenario=acknowledgment]"));
      assert.ok(!await has("#board-evidence [data-scenario=sideTalk], #board-evidence [data-scenario=backgroundSpeech]"));
      await click("#board-evidence .board-close");
      await nav(prefix+"?example=mini#score-example",lang,"#score-example");
  assert.equal(await read(evidence+".balance-mean dd"),"47.902");
  assert.equal(await read(evidence+".balance-scope dd"),"71.58%");
  assert.equal(await read(evidence+".balance-cost dd"),"−1.672");
  await click(evidence+".board-layers summary");await widthOK();
  await click("#score-example .example-audit");
  assert.match(await read("#board-evidence [data-input-metric=stopBA] .board-contrast"),/1\.4%.*100%.*2\.761.*50\.7%/);
  const part="#board-evidence [data-axis=interrupt].board-scored-behaviors ";
  assert.match(await read(part+".board-repeat-spread"),/43/);
  await click(part+".board-layers summary");
  assert.match(await read(part+".board-layers"),/44\.162/);
  await widthOK();
  await click("#board-evidence .board-close");
  await nav(prefix+"?example=mini55-duplex#score-example",lang,"#score-example");
  assert.match(await read(evidence+'[data-mean-status="floor"]'),/88\.3%[\s\S]*20\.591[\s\S]*353\.2/);
  await click("#score-example .example-audit");
  assert.equal(await ev("document.querySelectorAll('#board-evidence [data-input-metric=f15Four]').length"),1);
  assert.equal(await ev("document.querySelectorAll('#board-evidence [data-input-metric=pass]').length"),1);
  assert.ok(!await has("#board-evidence [data-input-metric=daily]"));
  await click("#board-evidence .board-close");
  await nav(prefix+"?versus=mini55-duplex,aliceLive-fdb#leaderboard",lang,"#leaderboard");
  assert.equal(await count("#release-comparison[open],.versus-choice"),0);
  assert.equal(await count("#pick-warning a[href*='#verification']"),2);
  await nav(prefix+"?example=gemDuplex1-google#score-example",lang,"#score-example");
  assert.equal(await ev("document.getElementById('example-record').value"),"gemDuplex1");
  assert.equal(await count("#score-example .withheld-inputs [data-metric=f15Four]"),1);
  assert.equal(await count("#score-example [data-mean-status=combined]"),1);
  await nav(prefix+"?example=qao30#score-example",lang,"#score-example");
  assert.equal(await count("#score-example .withheld-inputs [data-reason=unmatched]"),6);
  await click("#score-example .withheld-inputs summary");
  assert.ok(await has("#score-example .withheld-inputs [data-metric=bc] a"));
  await widthOK();
  await nav(prefix+"?example=qwen30PlusMoss-aa-plus#score-example",lang,"#score-example");
  assert.equal(await ev("document.getElementById('example-record').value"),"qwen30PlusMoss");
  assert.equal(await count("#score-example .setting-sources a"),3);
  assert.equal(await count("#score-example [data-independent='9']"),1);
  await nav(prefix+"?versus=qwen30PlusMoss-aa-plus,qAudio31Plus#leaderboard",lang,"#leaderboard");
  assert.ok(await has("#release-comparison[open]"));
  await nav(prefix+"?example=aliceLive-fdb#score-example",lang,"#score-example");
      assert.match(await read(evidence+'[data-mean-status="combined"]'),/83\.5%[\s\S]*7\.312/);
      await click("#score-example .example-audit");
      const sample=metric=>read("#board-evidence [data-input-metric="+metric+"] .board-input-sample");
      assert.match(await sample("f15PooledResume"),/167\/200/);
      assert.match(await sample("bc"),/96\/98.*99/);
      assert.match(await sample("interrupt"),/181\/200/);
      assert.ok(!await has("#board-evidence [data-scenario=sideTalk], #board-evidence [data-scenario=backgroundSpeech]"));
      await widthOK();
      await click("#board-evidence .board-close");
      for(const [setting,metric,expected] of [["aliceLive-voice-v1","aliceVoicePass",/229\/278/],
        ["aliceLive-alice-bba","aliceBbaAcc",/1,000/]]){
        await nav(prefix+"?example="+setting+"#score-example",lang,"#score-example");
        await click("#score-example .example-audit");
        assert.match(await sample(metric),expected);
        assert.ok(!await has("#board-evidence [data-input-metric=f15PooledResume]"));
        await click("#board-evidence .board-close");
      }
      await nav(prefix+"?example=gptlive12-high#score-example",lang,"#score-example");
      assert.ok(!await has("#score-example [data-mean-status]"));
      assert.ok(!await has("#score-example .ledger-version"));
      await click("#score-example .example-audit");
      for(const metric of ["aaInterruption","aaKeep","aaWait","aaTake","aaSpeechReason","aaVoice2"])
        assert.equal(await ev("document.querySelectorAll('#board-evidence [data-input-metric="+metric+"]').length"),1);
      assert.ok(!await has("#board-evidence [data-input-metric=livePair],#board-evidence [data-input-metric=ckTaskCompletion]"));
      assert.ok(await has("#board-evidence [data-version-proof=extensions] [data-supporting-record=gptlive12-release] a"));
      await click("#board-evidence [data-version-proof=extensions] [data-supporting-record=gptlive12-release] button");
      assert.ok(await has("#board-evidence [data-endorsement=extensions]"));
      await click("#board-evidence .board-close");
      await nav(prefix+"?example=gptlive12-ck-task#score-example",lang,"#score-example");
      await click("#score-example .example-audit");
      assert.match(await read("#board-evidence [data-input-metric=ckTaskCompletion]"),/90\.5%/);
      await widthOK();
      await click("#board-evidence .board-close");
      await nav(prefix+"?versus=gptlive12-release,gptlive11-release#leaderboard",lang,"#leaderboard");
      assert.equal(await count("#release-comparison[open],.versus-choice"),0);
      assert.equal(await count("#pick-warning a[href*='#verification']"),2);
      assert.ok(!await has("[data-compare-record=gptlive12-release]"));
      console.log(lang+": joint floors, direct panels, linked sources and setting-only credit verified.");
      await nav(prefix+"?example=qAudio31Plus#score-example",lang,"#score-example");
      await widthOK();
      assert.equal(await ev("document.getElementById('example-record').value"),"qAudio31Plus");
      const groups=groupAtlasVariants(local,local);
      // Each picker change writes a shareable history entry. Exercise every
      // configuration in bounded batches so Chromium can still follow links.
      const examples=[], batches=[];
      let batch=[], batchSize=0;
      for(const group of groups){
        if(batch.length && batchSize+group.totalMembers>80){
          batches.push(batch);batch=[];batchSize=0;
        }
        batch.push(group.id);
        batchSize+=group.totalMembers;
      }
      if(batch.length)batches.push(batch);
      for(const [index,ids] of batches.entries()){
        if(index)await nav(prefix+"?example=qAudio31Plus&basis=mixed#score-example",lang,"#score-example");
        examples.push(...await ev("("+readEveryExample+")("+JSON.stringify(ids)+")"));
      }
      assert.equal(examples.length,groups.reduce((n,g)=>n+g.totalMembers,0));
      assert.equal(new Set(examples.map(r=>r.id)).size,examples.length);
      const near=(actual,n)=>assert.ok(Number.isFinite(actual) && Math.abs(actual-n)<0.000501,actual+" differs from "+n);
      for(const sample of examples){
        const row=local.find(r=>r.id===sample.id);
        assert.equal(sample.id,sample.expected);
        assert.equal(sample.release,atlasVariantFor(row.model).id);
        assert.equal(sample.estimate,!!row.estimatedCount);
        near(sample.sum[0],row.measuredPerformance+row.estimatedPerformance);
        near(sample.sum[1],row.coverageCredit);
        assert.equal(sample.sum[2],row.inputs.length?Number(row.score.toFixed(1)):null);
        for(const axis of engine.boardScoreAxes){
          const a=row.abilities[axis];
          const [performance,credit,points]=sample.abilities[axis];
          if(a.inputs.length)near(performance,a.performancePoints);else assert.equal(performance,null);
          if(a.measuredEvidence.length||a.versionCredit)near(credit,a.coverageCredit+a.versionCredit);else assert.equal(credit,null);
          near(points,a.performancePoints+a.coverageCredit+a.versionCredit);
        }
      }
      await set("#example-release","qaudio");
      assert.equal(await ev("new URL(document.getElementById('language-switch').href).searchParams.get('example')"),
        await ev("document.getElementById('example-record').value"));
      await click("#score-example .example-audit");
      await click("#board-evidence .ledger-matrix [data-key='turn']");
      assert.ok(await has("#board-evidence[open] .board-scored-behaviors"));
      await click("#board-evidence .evidence-back");
      assert.ok(await has("#board-evidence[open] .score-ledger"));
      await click("#board-evidence .board-close");
      const model="gptlive";
      const assigned=new Set(db.boardConfigurations.filter(c=>c.modelId===model).flatMap(c=>c.runIds));
      const outside=db.runs.filter(run=>{
        const row=run.rows.find(r=>r.model===model);
        return row && !assigned.has(run.id) && (db.boardEvidenceOnlyRuns?.[model]?.includes(run.id) ||
          run.metrics.some((k,i)=>Number.isFinite(row.values[i]) && engine.endorsementAxes.has(run.family+"/"+k)));
      });
      await set("#example-release",model);
      const entries=await ev("Array.from(document.querySelectorAll('#score-example [data-unassigned]'),a=>[a.dataset.unassigned,a.href])");
      assert.deepEqual(entries.map(([id])=>id).sort(),outside.map(r=>r.id).sort());
      for(const [id,href] of entries){
        const url=new URL(href);
        assert.equal(url.searchParams.get("run"),id);
        assert.equal(url.searchParams.get("highlight"),model);
        assert.ok(runIndex.get(id).metrics.includes(url.searchParams.get("metric")));
      }
      if(entries.length){
        await click("#score-example .registration-note summary");await widthOK();
        await click("#score-example [data-unassigned]");
        await route(lang,"#explore");
        assert.ok(await has("tr.finder-target"));
      }
      console.log(lang+": "+examples.length+" examples and "+entries.length+" unassigned and reference experiments verified.");
    }
    async function checkChangeLog(){
      const changes=atlasInsights.changes;
      if(!changes.length)return;
      for(const [type,filter] of [
        ["rank",r=>r.to&&r.from&&!r.group&&r.now===r.then],
        ["new",r=>!r.from&&r.to&&!r.group],
        ["score",r=>r.to&&r.from&&!r.group&&r.now!==r.then],
        ["held",r=>r.held&&!r.to]
      ]){
        const expected=changes.filter(filter).map(c=>type==="held"?c.held:c.id).sort();
        if(!expected.length)continue;
        await click("[data-change='"+type+"']");
        const param=type==="held"?"review":"series";
        const shown=await ev("Array.from(document.querySelectorAll('#release-diff tbody th a'),a=>new URL(a.href).searchParams.get('"+param+"')).filter(Boolean).sort()");
        if(type==="score")assert.equal(await count("#release-diff tbody th a[href*='review=']"),changes.filter(c=>filter(c)&&c.held).length);
        assert.deepEqual(shown,expected);
        assert.equal(await ev("new URL(location.href).searchParams.get('change')"),type);
      }
      await click("[data-change='all']");
      await input("#change-search","zzzz_no_such_release");
      assert.equal(await count("#release-diff tbody tr"),0);
      await input("#change-search","");
      assert.equal(await count("#release-diff tbody tr"),changes.length);
      assert.ok(await ev("document.querySelector('#release-diff .insight-table').scrollWidth<=document.querySelector('#release-diff .insight-table').clientWidth+1"));
      if(!await count("#release-diff tbody th a"))return;
      const target=await ev("new URL(document.querySelector('#release-diff tbody th a').href).searchParams.get('series')");
      await click("#release-diff tbody th a");
      await poll(()=>ev("location.hash==='#leaderboard' && document.querySelectorAll('[data-group-rank]').length===1"),"exact series link");
      const [{id}]=await actualRows();
      const row=local.find(r=>r.id===id);
      assert.equal(atlasVariantFor(row.model).id,target);
    }
    function verifyTableCatalogue(){
      const select=document.querySelector("#published-select"),filter=document.querySelector("#published-filter");
      const issues=[];
      const panels=DUPLEX_ATLAS.publishedTables;
      if(select.options.length!==panels.length)issues.push("catalogue count");
      for(const t of panels){
        select.value=t.id;
        filter.value="";
        filter.dispatchEvent(new Event("input",{bubbles:true}));
        const grid=document.querySelector("#published-grid"),table=grid.querySelector("table");
        if(!table || table.tBodies[0].rows.length!==t.rows.length || table.tHead.rows[0].cells.length!==t.columns.length)issues.push(t.id+" rows or columns");
        if(document.querySelector("#published-link").href!==new URL(t.url).href)issues.push(t.id+" url");
        if(!document.querySelector("#published-use")?.textContent?.trim())issues.push(t.id+" scope");
        const draft=new URL(document.getElementById("draft-table").href),message=draft.searchParams.get("body")||"";
        const share=new URL(document.getElementById("table-url").value);
        if(share.origin!=="https://duplex-atlas.github.io"||share.searchParams.get("sourceTable")!==t.id||
          share.hash!=="#published"||share.searchParams.size!==1)issues.push(t.id+" share");
        if(draft.origin!=="https://github.com"||draft.pathname!=="/duplex-atlas/duplex-atlas.github.io/issues/new"||
          !message.includes(t.url)||!message.includes(DUPLEX_ATLAS.revision)||!message.includes(share.href))issues.push(t.id+" draft");
        if(grid.querySelector("thead th")?.getBoundingClientRect().width<65)issues.push(t.id+" heading");
      }
      return issues;
    }
    const expected=require(path.join(root,"research/releases/"+db.revision+".json"));
    const summary=globalThis.atlasInsights.summary;
    const releases=expected.board.length;
    const actualRows=()=>ev("("+snapshot+")()");
    const count=selector=>ev("document.querySelectorAll("+JSON.stringify(selector)+").length");
    const has=selector=>ev("Boolean(document.querySelector("+JSON.stringify(selector)+")?.getClientRects().length)");
    async function widthOK(){
      const [page,screen]=await ev("[document.documentElement.scrollWidth,innerWidth]");
      assert.ok(page<=screen+2,"page overflows by "+(page-screen)+" pixels");
    }
    const local=engine.atlasBoard();
    const publishers=buildAtlasPublishers(db,atlasProvenance,local);
    async function checkExport(visible,axis,lang,suffix=""){
      const folder=path.join(profile,"exports-"+axis+"-"+lang+suffix);
      fs.mkdirSync(folder);
      await cdp("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:folder});
      await click("#board-share");await widthOK();
      const link=new URL(await ev("document.getElementById('ranking-link').value"));
      assert.equal(link.searchParams.get("snapshot"),db.revision);
      assert.equal(link.searchParams.get("column"),axis);
      await click("#save-rows");
      const filename=await poll(()=>fs.readdirSync(folder).find(f=>f.endsWith(".csv")),"CSV download");
      const content=fs.readFileSync(path.join(folder,filename),"utf8");
      assert.equal(content.charCodeAt(0),0xfeff);
      const [head,...lines]=content.slice(1).trimEnd().split("\r\n").map(line=>
        Array.from(line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g),m=>m[1].replaceAll('""','"')));
      assert.equal(lines.length,visible.length);
      const keyOf=a=>!Number.isFinite(a.score)?"missing":!a.inputs.length?"credit":
        a.inputs.some(i=>i.kind==="estimated")?"estimated":"measured";
      const statuses=await ev("Object.fromEntries(Array.from(document.querySelectorAll('#ability-filter button[data-focus-evidence]'),b=>[b.dataset.focusEvidence,b.firstChild.nodeValue.trim()]))");
      const offset=10+engine.boardScoreAxes.length*4;
      lines.forEach((cells,i)=>{
        const {id,rank,score}=visible[i];
        const row=local.find(r=>r.id===id);
        assert.equal(cells.length,head.length);
        assert.deepEqual([+cells[0],+cells[1],cells[4],+cells[6]],[i+1,rank,id,score]);
        assert.equal(cells.at(-8),db.revision);
        assert.equal(cells.at(-9),link.searchParams.get("clock")||"smoothLatency");
        assert.equal(cells.at(-16),(100*row.measuredWeight).toFixed(1));
        const at=head.findIndex(x=>x==="Publisher filter"||x==="发布机构筛选");
        assert.ok(at>0);
        const attribution=publishers.describe(row);
        assert.equal(cells[at],link.searchParams.get("publisher")||"all");
        assert.equal(cells[at+1],link.searchParams.get("check")||"all");
        assert.equal(cells[at+2],attribution.byline.map(p=>p.id).join(" / "));
        assert.equal(cells[at+5],attribution.status);
        assert.equal(+cells[at+6],attribution.own.length);
        assert.equal(+cells[at+7],attribution.pairs.length);
        assert.equal(+cells[at+8],attribution.pairs.filter(p=>p.preferred).length);
        assert.equal(+cells[at+12],attribution.externalInputs);
        assert.equal(cells[at+13],attribution.externalPoints.toFixed(4));
        assert.equal(cells[at+14],(row.review?.withheld||[]).map(c=>c.runId+"/"+c.metricId+"/"+c.reason).join(" | "));
        assert.equal(cells[at+9],[...new Set(attribution.pairs.map(p=>p.dataset))].sort().join(" / "));
        assert.equal(+cells[at+10],attribution.confirmed.length);
        assert.equal(+cells[at+11],attribution.externalCore.length);
        assert.equal(cells[offset+10],row.means.filter(c=>c.status==="floor")
          .map(c=>c.metricId+" "+c.awarded.toFixed(4)).join(" | "));
        assert.equal(+cells[offset+11],row.creditAxisCount);
    assert.deepEqual(cells.slice(offset+14,offset+21),[(100*(1-row.unknownWeight)).toFixed(4),
      row.rawQuality?.toFixed(4)||"",row.balanceCost.toFixed(4),
      (row.measuredPerformance+row.estimatedPerformance).toFixed(4),row.coverageCredit.toFixed(4),"mixed","mean"]);
        assert.equal(cells[offset+12],row.versionCredit.toFixed(4));
        assert.equal(cells[offset+13],engine.boardScoreAxes.filter(k=>row.abilities[k].otherRecords?.length)
          .map(k=>k+"="+row.abilities[k].otherRecords.join(",")).join(" | "));
        assert.ok(cells[offset+4],"missing evidence type in CSV");
        const origin=atlasProvenance.describe(row);
        assert.equal(cells[offset+5],origin.reviews.filter(r=>r.status==="open").map(x=>x.id).join(" / "));
        assert.equal(cells[offset+6],origin.awards.map(a=>a.metric).join(" / "));
        const grouped=row.inputs.filter(i=>i.combinedBehaviors);
        assert.equal(cells[offset+7],grouped.map(i=>i.runId+"/"+i.metricId+" "+i.raw+"%").join(" | "));
        assert.equal(cells[offset+8],grouped.map(i=>i.performancePoints.toFixed(4)).join(" | "));
        assert.equal(cells[offset+9],row.means.filter(c=>c.status==="bounds").map(c=>c.runId+"/"+c.metricId+
          " "+c.raw+"% · "+c.limits.map(n=>n.toFixed(4)).join("–")).join(" | "));
        assert.match(head.at(-1),/Latency \(s\).*unscored|延迟（秒）.*不计分/);
        const owner=groupAtlasVariants(local,local).find(g=>g.members.some(member=>member.id===id));
        assert.deepEqual(cells.slice(offset,offset+4),[link.searchParams.get("needs")||"",
          link.searchParams.has("needs")?link.searchParams.get("proof")||"measured":"",
          owner.leader.id,owner.leader.score.toFixed(1)]);
        engine.boardScoreAxes.forEach((key,j)=>{
          const a=row.abilities[key],start=10+4*j;
          assert.equal(cells[start],Number.isFinite(a.score)?a.score.toFixed(1):"");
          assert.equal(+cells[start+2],a.coveredScenarios);
          assert.equal(+cells[start+3],a.scenarios.length);
          if(statuses[keyOf(a)])assert.equal(cells[start+1],statuses[keyOf(a)]);
        });
        if(cells.at(-1)!==""){
          const runId=cells.at(-3),metricId=cells.at(-2);
          assert.equal(metricId,cells.at(-9));
          const measured=row.model.evidence.latency.find(m=>m.runId===runId && m.metricId===metricId);
          assert.ok(measured && cells.at(-7) && cells.at(-6),id+" timing scope");
          assert.equal(cells.at(-1),atlasConditions.formatSeconds(measured.value,db.metrics[metricId].unit));
        }
      });
      await click("#board-export .board-close");
      return link;
    }

    function checkRequirementRules(){
      const axes=engine.boardScoreAxes;
      let checks=0;
      for(const basis of ["mixed","measured"])for(const repeats of ["latest","mean"]){
        const board=engine.atlasBoard(basis,repeats),ranked=groupAtlasVariants(board,board);
        for(const {members} of ranked)for(const row of members){
          const masks={measured:0,scored:0,direct:0};
          axes.forEach((key,i)=>{
            const a=row.abilities[key],bit=1<<i;
            if(a.coverageCredit>0)masks.direct|=bit;
            if(a.coveredScenarios>0){
              masks.scored|=bit;
              if(!a.inputs.some(input=>input.kind==="estimated"))masks.measured|=bit;
            }
          });
          for(let mask=1;mask<(1<<axes.length);mask++){
            const needed=axes.filter((_,i)=>mask&(1<<i));
            for(const [proof,bits] of Object.entries(masks)){
              assert.equal(atlasMeetsNeeds(row,needed,proof),(bits&mask)===mask,row.id+" "+proof+" "+mask);
              checks++;
            }
          }
        }
      }
      const zero={abilities:{example:{inputs:[{kind:"observed",value:0}],measuredEvidence:[{}]}}};
      assert.ok(atlasMeetsNeeds(zero,["example"],"measured"));
      console.log(checks+" same-setting requirement checks across all nonempty subsets and four scoring views.");
    }
    checkRequirementRules();
    const runIndex=new Map(db.runs.map(run=>[run.id,run]));
    const releasesByRecord=new Map(groupAtlasVariants(local,local).flatMap(g=>g.members.map(r=>[r.id,r])));
    function verifyProtocolPairs(){
      const catalogue=new Map();
      for(const row of releasesByRecord.values()){
        const seen=new Map();
        for(const item of Object.values(row.model.evidence).flat()){
          const run=runIndex.get(item.runId),index=run.metrics.indexOf(item.metricId);
          const source=run.rows.find(r=>r.model===row.model.id);
          if(!source || source.citedFromRun || index<0 || !Number.isFinite(source.values[index]))continue;
          assert.equal(item.value,source.values[index]);
          seen.set(run.id+"/"+item.metricId,source.values[index]);
        }
        catalogue.set(row.id,seen);
      }
      let checks=0,pairs=0;
      for(const [a,left] of catalogue)for(const [b,right] of catalogue){
        if(a>=b)continue;
        const x=releasesByRecord.get(a),y=releasesByRecord.get(b);
        const common=x.model.id===y.model.id?[]:[...left.keys()].filter(k=>right.has(k));
        if(!common.length)continue;
        const result=atlasPairEvidence([x,y],runIndex,db.metrics,false);
        assert.deepEqual(result.common.map(item=>item.key).sort(),common.sort());
        for(const item of result.common){
          assert.deepEqual(item.values,[left.get(item.key),right.get(item.key)]);
          const verdict=atlasConditions.compare(item.run,item.metricId,x.model.id,y.model.id);
          assert.deepEqual(item.verdict,verdict);
          if(verdict.status==="matched"&&item.timing){
            const cohort=id=>atlasConditions.timingGroup(item.run,id,item.metricId);
            assert.ok(cohort(x.model.id));
            assert.equal(cohort(x.model.id),cohort(y.model.id));
          }
          checks++;
        }
        pairs++;
      }
      console.log(checks+" protocol checks for "+pairs+" pairs of settings with shared original data.");
    }
    verifyProtocolPairs();
    async function checkTrialSharing(prefix,lang){
      const anchor="#weight-simulator";
      const readRanks=()=>ev("Array.from(document.querySelectorAll('.weight-table tbody tr'),r=>[r.dataset.series,+r.cells[1].textContent.slice(1),+r.cells[2].textContent.slice(1),r.cells[4].textContent])");
      const share=async()=>{
        await click("#weight-copy");
        return new URL(await ev("document.getElementById('weight-url').value"));
      };
      const state=async()=>ev("[document.getElementById('weight-ability').value,document.getElementById('weight-level').value,document.getElementById('weight-view').value,document.getElementById('weight-find').value]");
      const before=new Map(groupAtlasVariants(local,local).map(g=>[g.id,g]));
      // A new report may eliminate the last change of leader on any single axis.
      const scenario=engine.boardScoreAxes.map(axis=>({
        axis,switches:atlasWeightScenario(engine,local,{axis,multiplier:2})
          .filter(g=>g.leader.id!==before.get(g.id).leader.id)
      })).find(s=>s.switches.length && !s.switches.some(g=>g.id==="rt2"));
      assert.ok(scenario,"need a double-weight trial with a changed leader and a fixed control");
      const {axis,switches}=scenario;
      await nav(prefix+"?weight="+axis+"&factor=2&wView=switched"+anchor,lang,anchor);
      assert.deepEqual(await state(),[axis,"2","switched",""]);
      await poll(()=>ev("Math.abs(document.querySelector('#weight-simulator').getBoundingClientRect().top)<115"),"trial anchor");
      assert.equal(await count(".weight-table tr[data-series]:not([hidden])"),switches.length);
      for(const series of switches){
        const old=before.get(series.id).leader,fixed=series.members.find(row=>row.id===old.id);
        await click('.weight-table [data-series="'+series.id+'"] button');
        const trace=await ev("Array.from(document.querySelectorAll('.weight-comparison>div'),e=>[e.dataset.record,e.querySelector('strong').textContent])");
        assert.deepEqual(trace,[old,fixed,series.leader].map(r=>[r.id,r.score.toFixed(1)]));
        assert.ok(await has("#weight-detail a[href*='versus']"));
        await widthOK();
        if(switches[0]===series){
          const url=await share();
          assert.equal(url.searchParams.get("wSeries"),series.id);
          assert.equal(url.searchParams.get("snapshot"),db.revision);
          await nav(url.href,lang,anchor);
          await switchLang(lang==="en"?"zh-CN":"en",anchor);
          assert.deepEqual(await ev("Array.from(document.querySelectorAll('.weight-comparison>div'),e=>e.dataset.record)"),[old.id,old.id,series.leader.id]);
          await switchLang(lang,anchor);
        }
        await click(".weight-filter .board-clear");
      }
      await input("#weight-find","GPT-Realtime-2");
      assert.equal(await count("#weight-detail [data-record=rt2]"),2);
      const terms="AmphionLive";
      await input("#weight-find",terms);
      assert.ok(await has("#weight-detail"));
      await click(".weight-filter .board-clear");
      for(const basis of ["mixed","measured"])for(const repeats of ["latest","mean"]){
        const params=new URLSearchParams({basis,repeats,weight:"credit",factor:"0",q:"not-a-trial-filter",pick:"qAudio31Plus,gem31"});
        await nav(prefix+"?"+params+anchor,lang,anchor);
        const board=engine.atlasBoard(basis,repeats);
        const original=new Map(groupAtlasVariants(board,board).map(g=>[g.id,g]));
        const start=await state();
        assert.deepEqual(start,["credit","0","all",""]);
        for(const budget of [0,5,10,15]){
          await set("#weight-level",String(budget));
          const credits=engine.atlasCreditSensitivity(budget,basis,repeats);
          const items=groupAtlasVariants(credits,credits).sort((a,b)=>b.leader.score-a.leader.score||a.id.localeCompare(b.id,"en"));
          assert.deepEqual(await readRanks(),items.map(g=>{
            const base=original.get(g.id);
            return [g.id,base.rank,g.rank,base.leader.score.toFixed(1)+" → "+g.leader.score.toFixed(1)];
          }));
        }
        const link=await share();
        assert.equal(link.searchParams.get("basis"),basis);
        assert.equal(link.searchParams.get("repeats"),repeats);
        assert.equal(link.searchParams.get("factor"),"15");
        assert.ok(!link.searchParams.has("q")&&!link.searchParams.has("pick"));
        await click(".weight-reset");
        assert.ok((await readRanks()).every(([,a,b])=>a===b));
      }
      await nav(prefix+"?weight=__proto__&factor=99&wView=other&wSeries=unknown&snapshot=older"+anchor,lang,anchor);
      assert.deepEqual(await state(),["dialogue","1","all","unknown"]);
      assert.ok(await has("#weight-detail"));
      assert.equal(await count(".weight-comparison>div"),0);
      await click(".weight-filter .board-clear");
      await widthOK();
      console.log(lang+": trial scope, fixed-setting score, changed representatives and bilingual links checked.");
    }
    async function checkPairFilters(prefix,lang){
      const joint=".joint-grid [data-joint]:not([hidden])";
      const keys=()=>ev("Array.from(document.querySelectorAll('"+joint+"'),el=>el.dataset.joint).sort()");
      const copied=async()=>new URL(await ev("document.querySelector('.versus-url').value"));
      const back="#release-comparison .board-dialog-head .board-clear";
      const pair=async(a,b,extra="")=>{
        await nav(prefix+"?versus="+a+","+b+extra+"#leaderboard",lang,"#leaderboard");
        await poll(()=>has("#release-comparison[open]"),"pair dialog");
        return atlasPairEvidence([a,b].map(id=>releasesByRecord.get(id)),runIndex,db.metrics,lang!=="en").common;
      };
      // These settings differ only at the end of a long label. The date has
      // to survive in both the selection and the sticky column headers.
      const dates=["grok3-speko-tasks","grok3-speko-dec04"];
      await pair(...dates);
      const name=releasesByRecord.get(dates[0]).model.name;
      const labels=dates.map(id=>{
        const config=releasesByRecord.get(id).model.boardConfig;
        return lang==="zh-CN"?config.labelZh||config.label:config.label;
      });
      const headers=".versus-body > .versus-table";
      assert.equal(await read(headers+" caption"),name);
      assert.deepEqual(await ev("Array.from(document.querySelectorAll('.versus-body > .versus-table th[scope=col]'),e=>e.textContent)"),labels);
      assert.equal((await copied()).searchParams.get("versus"),dates.join(","));
      await press("Escape",27);
      await poll(()=>ev("document.activeElement.matches('.versus-bar .versus-primary')"),"return to comparison tray");
      assert.equal(await read(".versus-selection strong"),name);
      assert.deepEqual(await ev("Array.from(document.querySelectorAll('.versus-choice span:first-child'),e=>e.textContent)"),labels);
      assert.ok(await ev("Array.from(document.querySelectorAll('.versus-choice span:first-child')).every(e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1)"));
      await ev("document.querySelector('.versus-choice').focus()");
      await press("Enter",13);
      assert.equal(await ev("new URLSearchParams(location.search).get('pick')"),dates[1]);
      assert.ok((await read(".versus-choice")).includes(name));
      assert.ok(await ev("document.activeElement.matches('.versus-bar .versus-primary')"));
      await ev("document.querySelector('.versus-reset').focus()");
      await press("Enter",13);
      assert.equal(await ev("document.activeElement.id"),"board-search");
      await pair("elevenRtMax-aa-max","elevenRtMini-aa-mini");
      assert.equal(await count(headers+" caption"),0);
      const sizes=await ev("Array.from(document.querySelectorAll('"+headers+" thead th[scope=col]'),v=>v.textContent)");
      assert.equal(sizes.length,2);
      assert.ok(sizes[0].includes("Max")&&!sizes[0].includes("Mini"));
      assert.ok(sizes[1].includes("Mini")&&!sizes[1].includes("Max"));
      const shared=await pair("gem31","rt21"),matched=shared.filter(item=>item.verdict.status==="matched");
      assert.ok(matched.length && matched.length<shared.length);
      await click("[data-jump=matched]");
      assert.deepEqual(await keys(),matched.map(item=>item.key).sort());
      assert.equal(await has("#release-comparison .versus-summary"),false);
      assert.equal(await count(joint+" .direction-note"),matched.length);
      const link=await copied();
      assert.equal(link.searchParams.get("vsStatus"),"matched");
      await nav(link.href,lang,"#leaderboard");
      assert.deepEqual(await keys(),matched.map(item=>item.key).sort());
      assert.ok(await has(".joint-filters"));
      await click(joint+" td a");await route(lang,"#explore");
      await ev("history.back()");await route(lang,"#leaderboard");
      await poll(()=>has("#release-comparison[open] .joint-filters"),"restore evidence after visiting source");
      assert.deepEqual(await keys(),matched.map(item=>item.key).sort());
      await click(back);assert.ok(await has(".versus-summary"));
      await click("[data-jump=joint]");
      assert.equal((await keys()).length,shared.length);
      const all=await pair("freeze","pers");
      await click("[data-jump=joint]");
      for(const status of new Set(all.map(item=>item.verdict.status))){
        await click('.joint-choices [data-status="'+status+'"]');
        const visible=all.filter(item=>item.verdict.status===status);
        assert.deepEqual(await keys(),visible.map(item=>item.key).sort());
        assert.ok((await read(joint+" .joint-reason")).includes(visible[0].verdict.reason));
      }
      await click(".joint-row .board-clear");
      await click(".joint-timing");
      const timings=all.filter(item=>item.timing);
      assert.deepEqual(await keys(),timings.map(item=>item.key).sort());
      assert.ok(await ev("Array.from(document.querySelectorAll('"+joint+" td a')).every(a=>a.textContent.endsWith(' s'))"));
      assert.equal(await count(joint+":not([data-verdict=matched]) .direction-note"),timings.filter(item=>item.verdict.status!=="matched"&&item.metric.direction==="descriptive").length);
      const runId=timings[0].run.id;
      await set(".joint-run",runId);
      const filtered=timings.filter(item=>item.run.id===runId).map(item=>item.key).sort();
      assert.deepEqual(await keys(),filtered);
      await nav((await copied()).href,lang,"#leaderboard");
      assert.deepEqual(await keys(),filtered);await widthOK();
      await click("[data-status=matched]");
      if(!(await keys()).length){
        assert.ok(await has(".joint-filters + table + p"));
        await click(".joint-row .board-clear");
        assert.equal((await keys()).length,all.length);
      }
      await pair("gem31","mini");
      assert.equal(await count("[data-jump=matched]"),0);
      await click("[data-jump=behaviors]");
      assert.ok(await count(".versus-details:not([hidden]) .versus-diff")>0);
      assert.equal((await copied()).searchParams.get("vsView"),"behaviors");
      await pair("mini","rt21","&repeats=mean&vsView=behaviors");
      const n=engine.atlasBoard("mixed","mean").filter(r=>["mini","rt21"].includes(r.id))
        .flatMap(r=>r.inputs).filter(input=>input.repeatSelection?.usedRunIds.length>1);
      assert.equal(await count(".mean-count"),n.length);
      assert.equal(await count("td:has(.mean-count) a"),n.reduce((sum,input)=>sum+input.repeatSelection.usedRunIds.length,0));
      await widthOK();
      await pair("gem31","rt21","&vsView=joint&vsStatus=matched&vsRun=missing-run&revision=old");
      assert.ok(await has(".joint-filters + table + p"));
      assert.equal((await keys()).length,0);
      assert.ok(await ev("document.querySelector('#release-comparison .versus-primary').disabled"));
      await click(".joint-row .board-clear");
      assert.equal((await keys()).length,shared.length);
      await nav(prefix+"?versus=gem31,gem31#leaderboard",lang,"#leaderboard");
      assert.ok(await has("#pick-warning"));
      assert.equal(await ev("location.search"),"?pick=gem31");
      await click(".versus-reset");await click("[data-compare-record=qAudio31Plus]");
      assert.equal(await ev("location.search"),"?pick=qAudio31Plus");
      console.log(lang+": matched and unmatched protocols, timing filters, links and mean provenance checked.");
    }
    async function checkShortlists(prefix,lang){
      const ids=async()=>(await actualRows()).map(r=>r.id);
      await nav(prefix+"?q=GPT-Realtime-2#leaderboard",lang,"#leaderboard");
      assert.deepEqual(await ids(),[groupAtlasVariants(local,local).find(g=>g.id==="rt2").leader.id]);
      await click("#toggle-related");
      assert.ok((await ids()).includes(groupAtlasVariants(local,local).find(g=>g.id==="rt21").leader.id));
      await input("#board-search","GPT‑Live‑1");
      assert.deepEqual(await ids(),[groupAtlasVariants(local,local).find(g=>g.id==="gptlive").leader.id]);
      await nav(prefix+"?q=9B&access=hosted#leaderboard",lang,"#leaderboard");
      assert.equal((await ids()).length,0);
      await click('[data-relax="access"]');
      assert.ok((await ids()).includes("amphionLive9b"));
      assert.equal(await ev("document.querySelector('#board-search').value"),"9B");
      await input("#board-search","");
      await click("#board-access-open");
      await ev("document.getElementById('board-require').focus()");
      await press("Enter",13);await press("Tab",9);
      assert.equal(await ev("document.activeElement.id"),"needs-proof");
      const needs=["interrupt","continuation","tools"];
      for(const axis of engine.boardScoreAxes){
        await press("Tab",9);
        assert.equal(await ev("document.activeElement.value"),axis);
        if(needs.includes(axis))await press(" ",32);
      }
      await widthOK();await press("Tab",9);await press("Tab",9);
      assert.equal(await ev("document.activeElement.id"),"apply-needs");
      await press("Enter",13);
      assert.equal(await ev("document.activeElement.id"),"board-require");
      const filtered=local.filter(r=>r.model.access==="open" && needs.every(a=>r.abilities[a].coveredScenarios>0 &&
        !r.abilities[a].inputs.some(v=>v.kind==="estimated")));
      const groups=groupAtlasVariants(local,filtered);
      assert.deepEqual((await ids()).sort(),groups.map(g=>g.representative.id).sort());
      for(const r of await actualRows())assert.equal(r.rank,groups.find(g=>g.representative.id===r.id).rank);
      await click("#board-share");
      const share=new URL(await ev("document.getElementById('ranking-link').value"));
      assert.equal(share.searchParams.get("needs"),needs.join(","));
      await click("#board-export .board-close");
      await click("#board-require");await click("#reset-needs");await press("Escape",27);
      assert.equal(await count(".need-tag"),3);
      await click("#board-require");await set("#needs-proof","direct");await click("#apply-needs");
      const direct=groupAtlasVariants(local,local.filter(r=>r.model.access==="open"&&needs.every(a=>r.abilities[a].coverageCredit>0)));
      assert.deepEqual((await ids()).sort(),direct.map(g=>g.representative.id).sort());
      await switchLang(lang==="en"?"zh-CN":"en","#leaderboard");
      assert.deepEqual((await ids()).sort(),direct.map(g=>g.representative.id).sort());
      assert.equal(await count(".need-tag"),3);
      await nav(share.href,lang,"#leaderboard");
      assert.deepEqual((await ids()).sort(),groups.map(g=>g.representative.id).sort());
      await click("#board-count .board-clear");
      assert.equal((await ids()).length,groupAtlasVariants(local,local).length);
      // The Plus endpoint has both of these scores. Flash still has no tools score.
      await nav(prefix+"?series=q35FlashRealtime&proof=scored&needs=interrupt,tools#leaderboard",lang,"#leaderboard");
      assert.deepEqual(await ids(),["q35PlusRealtime"]);
      // Deliberately choose a release where two desired tests belong to
      // different settings. Derive the expectation from the latest snapshot.
      for(const [id,a,b] of [["q35FlashRealtime","control","tools"],["sophon29v2","turn","tools"]]){
        const group=groupAtlasVariants(local,local).find(g=>g.id===id);
        const scored=(row,key)=>row.abilities[key].coveredScenarios>0;
        if(!group || ![a,b].every(k=>group.members.some(row=>scored(row,k))) ||
          group.members.some(row=>scored(row,a)&&scored(row,b)))continue;
        await nav(prefix+"?series="+id+"&proof=scored&needs="+a+","+b+"#leaderboard",lang,"#leaderboard");
        assert.equal((await ids()).length,0);
        assert.ok(await has(".needs-split"));
        await click('[data-need="'+a+'"]');
        const list=await actualRows();
        assert.equal(list.length,1);assert.equal(list[0].rank,group.rank);
        assert.ok(scored(local.find(r=>r.id===list[0].id),b));
        assert.equal(list[0].globalLeader,list[0].id!==group.leader.id);
      }
      await nav(prefix+"?needs=control&proof=direct#leaderboard",lang,"#leaderboard");
      const control=await actualRows();
      allOrdered(control,"overall",-1);
      const url=await checkExport(control,"overall",lang);
      assert.equal(url.searchParams.get("proof"),"direct");
      await nav(url.href,lang,"#leaderboard");
      assert.deepEqual(await actualRows(),control);
      await set("#phone-sort-field","rank");
      const ordered=(await actualRows()).map(row=>row.rank);
      assert.deepEqual(ordered,[...ordered].sort((a,b)=>a-b));
      console.log(lang+": exact versions, actionable empty results and single-setting shortlists checked.");
    }
    async function checkFocusedViews(prefix,lang){
      const groups=groupAtlasVariants(local,local);
      await nav(prefix+"?ability=control#leaderboard",lang,"#leaderboard");
      assert.equal(await ev("document.getElementById('phone-sort-field').value"),"control");
      allOrdered(await actualRows(),"control",-1);
      for(const key of engine.boardScoreAxes){
        await set("#phone-sort-field",key);
        const counts={all:groups.length,measured:0,estimated:0,credit:0,missing:0};
        for(const {leader} of groups){
          const a=leader.abilities[key];
          counts[!Number.isFinite(a.score)?"missing":!a.inputs.length?"credit":a.inputs.some(i=>i.kind==="estimated")?"estimated":"measured"]++;
        }
        const chips=await ev("Object.fromEntries(Array.from(document.querySelectorAll('[data-focus-evidence]'),b=>[b.dataset.focusEvidence,+b.querySelector('span').textContent]))");
        assert.deepEqual({estimated:0,...chips},counts);
        const alternate=groups.filter(g=>!g.leader.abilities[key].inputs.length&&g.members.some(r=>r.abilities[key].inputs.length));
        assert.equal(await count("[data-group-rank] .other-setting"),alternate.length);
        await widthOK();
      }
      await set("#phone-sort-field","control");
      await click('[data-focus-evidence="measured"]');
      await click("#phone-sort-direction");
      const visible=await actualRows();
      allOrdered(visible,"control",1);
      assert.deepEqual(visible.map(v=>v.id).sort(),groups.filter(g=>{
        const a=g.leader.abilities.control;
        return a.inputs.length && a.inputs.every(i=>i.kind==="observed");
      }).map(g=>g.leader.id).sort());
      await click("[data-group-rank] [data-compare-record]");
      const link=await checkExport(visible,"control",lang);
      assert.equal(link.searchParams.get("pick"),visible[0].id);
      assert.equal(link.searchParams.get("direction"),"asc");
      assert.equal(link.searchParams.get("evidence"),"measured");
      await nav(link.href,lang,"#leaderboard");
      assert.deepEqual(await actualRows(),visible);
      assert.ok(await has(".versus-choice"));
      await click('#site-nav [href="#published"]');await route(lang,"#published");
      await set("#published-select","hallufdb-en-content");
      await input("#published-filter","Gemini");
      const other=lang==="en"?"zh-CN":"en";
      await switchLang(other,"#published","hallufdb-en-content");
      assert.equal(await ev("document.getElementById('published-filter').value"),"Gemini");
      assert.ok(await count("#published-grid tbody tr"));
      assert.ok(!/pick=|Gemini|evidence=/.test(await ev("document.getElementById('table-url').value")));
      await switchLang(lang,"#published","hallufdb-en-content");
      await click('#site-nav [href="#leaderboard"]');await route(lang,"#leaderboard");
      await poll(()=>ev("!location.search.includes('sourceTable')"),"discard inactive table parameters");
      assert.deepEqual(await actualRows(),visible);
      assert.equal(await ev("document.querySelector('[data-group-rank] :checked').dataset.compareRecord"),visible[0].id);
      await click(".versus-reset");
      await set("#phone-sort-field","latency");
      assert.ok(!(await has("#ability-filter")));
      await checkExport(await actualRows(),"latency",lang);
      await nav(prefix+"?q=bayling&axis=control#leaderboard",lang,"#leaderboard");
      if(await has(".measurement-alternatives button")){
        await click(".measurement-alternatives button");
        assert.ok(await has("#board-results [data-model='bayling']"));
      }else assert.ok(await has("#board-results [data-model='bayling']"));
      await click("#rank-this-ability");
      assert.equal(await ev("document.getElementById('phone-sort-field').value"),"control");
      await input("#board-search","9B");
      const sizes=(await actualRows()).map(r=>r.id);
      assert.ok(sizes.includes("amphionLive9b")&&!sizes.includes("sophon29v2"));
      assert.ok(await ev("!atlasSearch.test(['Gemma 4 backend'],'4B') && !atlasSearch.test(['1.7B'],'7B') && atlasSearch.test(['AmphionLive-1.0-1.7B'],'AmphionLive1.7B')"));
      await input("#board-search","GPT-Live-1 HalluFDB");
      const setup=local.find(r=>r.id==="gptlive-hallufdb");
      await set("#board-coverage",setup.inputs.length?"performance":"credit");
      if(setup.inputs.length)assert.ok((await actualRows()).some(row=>row.id===setup.id));
      else{
        assert.ok(!(await actualRows()).some(row=>row.id===setup.id));
        assert.ok(await has('[data-evidence-setting="'+setup.id+'"] .awaiting-fact a'));
        assert.equal(await count('#unranked-settings [data-awaiting]'),0);
      }
      await set("#board-coverage",setup.inputs.length?"credit":"performance");
      assert.ok(!(await actualRows()).some(row=>row.id===setup.id));
      await nav(prefix+"?board=capabilities&ability=control#leaderboard",lang,"#leaderboard");
      assert.equal(await ev("document.getElementById('board-ability').value"),"control");
      console.log(lang+": focused scores, exact sizes, filtered links, return navigation and downloaded CSV checked.");
    }

    async function checkRecordPaths(prefix,lang){
      await nav(prefix+"?recordTrack=all#records",lang,"#records");await widthOK();
      const entries=await ev("Array.from(document.querySelectorAll('#record-list tr'),tr=>[tr.dataset.record,tr.querySelector('[data-rank-ref]')?.dataset.rankRef||'',tr.querySelector('[data-score-ref]')?.dataset.scoreRef||''])");
      const release=new Map(groupAtlasVariants(local,local).flatMap(g=>g.members.map(r=>[r.id,g.id])));
      const sources=await ev("Object.fromEntries(Array.from(document.querySelectorAll('#record-list tr'),tr=>[tr.dataset.record,Array.from(tr.querySelectorAll('td:last-child a'),a=>a.getAttribute('href'))]))");
      for(const model of [...local.map(row=>row.model),...engine.baselines]){
        const refs=[...new Set(model.boardConfig?.sourceIds||model.profile.sources||[])];
        assert.deepEqual(sources[model.boardConfig?.id||model.id],refs.map(id=>db.sources[id].url));
      }
      assert.equal(entries.filter(([,rank])=>rank).length,release.size);
      for(const [id,series,score] of entries){
        assert.equal(series,release.get(id)||"",id+" release link");
        assert.equal(score,release.has(id)?id:"",id+" score link");
      }
      await nav(prefix+"?record=amphion-live-1-0#records",lang,"#records");
      const family=groupAtlasVariants(local,local).find(g=>g.id==="amphion-live-1-0");
      assert.equal(await ev("document.querySelector('#record-list tr').dataset.record"),family.leader.id);
      assert.ok(await has("#record-list [data-record=amphionLive4b] a[href*='review=amphionLive4b']"));
      await nav(prefix+"?record=qaudio#records",lang,"#records");
      const substituted=groupAtlasVariants(local,local).find(g=>g.id==="qaudio");
      assert.equal(await ev("document.querySelector('#record-list tr').dataset.record"),substituted.leader.id);
      const [other]=substituted.members.filter(r=>r.id!==substituted.leader.id);
      await click('#record-list [data-record="'+other.id+'"] [data-compare-ref]');
      await poll(()=>has("#release-comparison[open]"),"compare with ranked setting");
      assert.equal(await ev("new URLSearchParams(location.search).get('versus')"),substituted.leader.id+","+other.id);
      await click("#release-comparison .board-close");
      await nav(prefix+"?profiles=AmphionLive&profile=amphionLive4b#library",lang,"#library");
      assert.ok(!await has('.card[open] [data-score-ref="amphionLive4b"]'));
      await click('.card[open] a[href*="review=amphionLive4b"]');
      await route(lang,"#verification");
      assert.ok(await has("[data-review=amphionLive4b][open] .verification-cells"));
      await click("[data-review=amphionLive4b] a[href*='example=amphionLive4b']");
      await route(lang,"#score-example");
      assert.ok(await has("#score-example [data-record=amphionLive4b]"));
      await nav(prefix+"#explore",lang,"#explore");
      await input("#find-experiment","HalluFDB Gemini Lychee");
      assert.equal(await count(".experiment-hit"),0,"cannot merge terms from different tested systems");
      await input("#find-experiment",lang==="en"?"HalluFDB Gemini stop":"HalluFDB Gemini 停声");
      const hit='[data-run="hallufdb-en"][data-metric="hallStopSeconds"]';
      assert.ok((await read(hit)).includes("0.54 s"));
      await ev("document.getElementById('find-experiment').focus()");
      await press("ArrowDown",40);
      assert.ok(await ev("document.activeElement.matches('.experiment-hit')"));
      await press("Enter",13);
      await poll(()=>has(".finder-target"),"highlight search result");
      assert.ok((await read(".finder-target")).includes("0.54 s"));
      assert.equal(await count("#report-table tbody tr"),db.runs.find(r=>r.id==="hallufdb-en").rows.length);
      await widthOK();
      await input("#chart-search","no-matching-xyz");
      assert.ok(await has("#report-table .empty button"));
      await click("#report-table .empty button");
      assert.equal(await ev("document.getElementById('find-experiment').value"),"no-matching-xyz");
      await press("Escape",27);
      assert.equal(await ev("document.getElementById('find-experiment').value"),"");
      console.log(lang+": all "+release.size+" record destinations and cross-experiment search checked.");
    }

    function checkScores(visible,all=local){
      const groups=groupAtlasVariants(all,all);
      assert.equal(visible.length,groups.length);
      assert.deepEqual(visible.map(row=>row.id).sort(),groups.map(group=>group.leader.id).sort(),"one representative per release");
      for(const record of visible){
        const source=groups.find(x=>x.leader.id===record.id);
        assert.ok(source,record.id);assert.equal(record.rank,source.rank);
        assert.equal(record.group,source.members.length>1?source.id:null,record.id+" expandable group");
        assert.equal(record.score,Number(source.leader.score.toFixed(1)),record.id);
        const estimated=source.leader.estimatedCount>0;
        assert.equal(record.approximate,estimated,record.id+" estimate marker");
        assert.equal(record.evidence,estimated?"estimated":source.leader.inputs.length?"observed":"credit",record.id);
        assert.equal(Object.keys(record.abilities).length,engine.boardScoreAxes.length);
        for(const axis of engine.boardScoreAxes){
          const value=source.leader.abilities[axis].score;
          assert.equal(record.abilities[axis],Number.isFinite(value)?Number(value.toFixed(1)):null,record.id+"/"+axis);
        }
      }
    }
    const allOrdered=(list,key,sign)=>{
      const values=list.map(x=>key==="overall"?x.score:x.abilities[key]);
      for(let i=1;i<values.length;i++){
        if(values[i]===null)continue;
        assert.ok(values[i-1]!==null && (values[i]-values[i-1])*sign>=0,key+" sort order at "+i);
      }
    };
    for(const [lang,prefix,width,height] of [["en","",1440,900],["zh-CN","zh/",390,844],["en","",320,568],["en","",390,844],["zh-CN","zh/",768,1024],["en","",1024,768],["zh-CN","zh/",1280,900]]){
      await size(width,height);
      await nav("./"+prefix,lang,"");
      await poll(()=>ev("document.querySelector('#release-stats strong')?.textContent==='"+releases+"'"),"release summary");
      const visible=await actualRows();
      assert.equal(visible.length,releases);
      assert.deepEqual(visible.map(r=>[r.id,r.rank]),expected.board.map(r=>[r.record,r.rank]).sort((a,b)=>
        a[1]-b[1] || visible.findIndex(x=>x.id===a[0])-visible.findIndex(x=>x.id===b[0])));
      checkScores(visible);
      assert.equal(visible[0].rank,1);
      assert.ok(await count(".board-atlas-table th[data-col=latency]:last-child .timing-reference"));
      assert.equal(await count(".board-atlas-table [data-group-rank] td[data-capability=latency]:last-child"),visible.length);
      assert.deepEqual(await ev("Array.from(document.querySelectorAll('[id]'),v=>v.id).filter((v,i,a)=>a.indexOf(v)!==i)"),[]);
      if(width<=900){
        const first="[data-group-rank='1']";
        assert.equal(await has(first+" [data-capability='turn']"),false);
        assert.ok(await has(first+" .board-card-toggle"));
        if(width>=390)assert.ok(await ev("document.querySelectorAll('[data-group-rank]')[2].querySelector('[data-inspect=atlas-score]').getBoundingClientRect().bottom<innerHeight"),"three visible scores");
        await click(first+" .board-card-toggle");
        assert.ok(await has(first+" [data-capability='turn']"));
        assert.ok(await has(first+" [data-capability='latency']"));
        await click(first+" .board-card-toggle");
      }
      assert.ok(await ev("document.querySelector('[data-group-rank=\"1\"] [data-inspect=\"atlas-score\"]').getBoundingClientRect().top<innerHeight"),"first score above fold");
      assert.equal(await ev("document.querySelector('#board-options-drawer').open"),width>900);
      assert.ok(await has("#phone-sort-field"));
      assert.ok(await ev("[...document.querySelectorAll('.board-tabs button')].every(b=>b.scrollWidth<=b.clientWidth+1)"),"tab label clipped");
      if(width<=900){
        await ev("document.getElementById('nav-toggle').focus()");
        await press("Enter",13);assert.ok(await has("#site-nav"));
        await press("Tab",9);assert.ok(await ev("document.activeElement.matches('#site-nav a')"));
        await press("Escape",27);assert.ok(await ev("document.activeElement.id==='nav-toggle'"));
        await click("#board-options-drawer summary");assert.ok(await has("#board-basis"));
        await click("#board-options-drawer summary");
      }
      await widthOK();
      if(base.startsWith("https:") && width===1440){
        const privacy=await ev("navigator.globalPrivacyControl===true || navigator.doNotTrack==='1'");
        if(!privacy){
          await poll(()=>ev("document.querySelector('#traffic-badge').naturalWidth>0"),"counter badge",14000);
          await click("#traffic-toggle");
          assert.equal(await ev("localStorage.getItem('atlas-traffic')"),"off");
        }
      }
      console.log(lang,width+"px: all "+visible.length+" ranks, composites and "+engine.boardScoreAxes.length+" abilities match.");
      if(width===1024){
        const sticky=await run(`
          const box=document.querySelector('.board-scroll');
          box.scrollLeft=box.scrollWidth;
          const start=box.getBoundingClientRect().left;
          const model=document.querySelector('[data-group-rank] .board-model').getBoundingClientRect();
          return box.scrollLeft>0 && model.left>=start && model.right<start+box.clientWidth;
        `);
        assert.ok(sticky,"release identity lost on horizontal scroll");
        await ev("document.querySelector('.board-scroll').scrollLeft=0");
        await set("#phone-sort-field","extensions");
        assert.ok(await ev("document.querySelector('.board-scroll').scrollLeft>0 && document.querySelector('.board-scroll [aria-sort]').getBoundingClientRect().right<innerWidth"),"lost the sorted column");
      }
      if(width!==1440 && !(width===390&&lang==="zh-CN"))continue;
      await ev("document.querySelector('[data-group-rank] [data-inspect=atlas-score]').focus()");
      await press("Enter",13);
      assert.ok(await ev("document.activeElement.matches('#board-evidence[open] .board-close')"));
      await press("Escape",27);
      await poll(()=>ev("document.activeElement.matches('[data-group-rank] [data-inspect=atlas-score]')"),"restore focus after Escape");
      if(width>900){
        await click("[data-sort-column='overall']");
        allOrdered(await actualRows(),"overall",1);
        await click("[data-sort-column='overall']");
        allOrdered(await actualRows(),"overall",-1);
      }
      await click("[data-variant-toggle]");
      assert.ok(await has("[data-variant-member]:not([hidden])"));
      await click("[data-variant-toggle]");
      assert.equal(await count("[data-variant-member]:not([hidden])"),0);
      for(const axis of ["interrupt","turn","extensions"]){
        if(width<=900)await set("#phone-sort-field",axis);else await click("[data-sort-column='"+axis+"']");
        allOrdered(await actualRows(),axis,-1);
        if(width<=900)assert.ok(await has("[data-group-rank] .board-active-metric[data-capability='"+axis+"']"));
        await click(width<=900?"#phone-sort-direction":"[data-sort-column='"+axis+"']");
        allOrdered(await actualRows(),axis,1);
      }
      if(width<=900)await set("#phone-sort-field","latency");else await click("[data-sort-column='latency']");
      assert.ok(await count("[data-latency-group]")>1);
      assert.ok(await ev("[...document.querySelectorAll('.board-timing-value')].every(x=>x.textContent.endsWith(' s'))"));
      if(width<=900)await set("#phone-sort-field","overall");else await click("[data-sort-column='overall']");
      await click("#board-density");
      assert.equal(await ev("document.querySelector('#board-density').getAttribute('aria-pressed')"),"true");
      await click("#board-density");
      for(const key of ["open","hosted","app"]){
        await click("#board-access-"+key);
        const list=await actualRows();
        const filtered=groupAtlasVariants(local,local.filter(r=>r.model.access===key)).filter(g=>g.representative.inputs.length);
        assert.deepEqual(list.map(r=>r.id).sort(),filtered.map(g=>g.representative.id).sort());
        assert.ok(list.every(r=>local.find(v=>v.id===r.id).model.access===key));
        if(key==="app" && !list.length)assert.ok(await has(".board-empty a[href*='review=gptlive12quip-release']"));
      }
      await click("#board-access-all");
      await input("#board-search","Qwen Audio 3.0");assert.equal((await actualRows()).length,1);
      await input("#board-search","AmphionLive9B");
      assert.ok(await has("[data-group-rank]"));
      await input("#board-search","Qwen‑Audio‑3.1");
      assert.equal((await actualRows()).length,1);
      await click("[data-group-rank] [data-compare-record]");
      await click(".versus-bar .versus-primary");
      assert.ok(await ev("document.activeElement.id==='board-search' && document.activeElement.selectionEnd===document.activeElement.value.length"));
      await input("#board-search","no_such_model_q");
      assert.ok(await has(".board-empty a[href*='recordsQuery']"));
      await click("#board-count .board-clear");
      assert.equal((await actualRows()).length,releases);
      assert.ok(await has("[data-group-rank] [data-compare-record]:checked"));
      await click(".versus-reset");
      await input("#board-search","Qwen3.1");
      await click("#quick-basis");
      assert.equal(await ev("document.querySelector('#board-basis').value"),"measured");
      assert.equal((await actualRows()).length,1);
      await click("#quick-basis");
      await input("#board-search","");
      for(const [kind,n] of [["estimated",summary.affectedByEstimates],["credit",summary.coverageOnly],["performance",releases-summary.coverageOnly]]){
        await set("#board-coverage",kind);assert.equal((await actualRows()).length,n,kind);
        if(kind==="credit"){
          assert.equal(await count("[data-awaiting]"),atlasInsights.awaiting);
          assert.equal(await count("#board-results [data-atlas-rank]"),0);
          assert.ok((await count("[data-awaiting] .awaiting-fact a"))>=atlasInsights.awaiting);
        }
      }
      await set("#board-coverage","all");
      for(const basis of ["mixed","measured"])for(const policy of ["latest","mean"]){
        await set("#board-basis",basis);await set("#board-repeat",policy);
        const actual=await actualRows(),expectedRows=engine.atlasBoard(basis,policy);
        checkScores(actual,expectedRows);
        const marks=actual.map(row=>{
          const selected=expectedRows.find(r=>r.id===row.id);
          return [row.id,selected.observedCount,selected.estimatedCount];
        });
        receipts.modes.push({lang,basis,policy,rows:actual,marks});
      }
      await set("#board-repeat","mean");await set("#board-basis","mixed");
      await click("#board-view-fdb");assert.ok(await count("#board-results tbody tr")>0);
      receipts.fdb[lang]=await ev(`[...document.querySelectorAll("#board-results tr[data-model][data-rank]")]
        .map(row=>[row.dataset.model,Number(row.dataset.rank),Number(row.querySelector('[data-score=overall]').textContent)])`);
      assert.deepEqual(receipts.fdb[lang],engine.ranked().map(r=>[r.id,r.rank,Number(r.score.toFixed(1))]));
      console.log(lang+": checked all four score modes, evidence markers and "+receipts.fdb[lang].length+" matched FDB scores.");
      await click("#board-view-capabilities");assert.ok(await count("#board-results tbody tr")>0);
      await click("#board-view-atlas");
      await click("[data-group-rank='1'] [data-compare-record]");
      await click("[data-group-rank='2'] [data-compare-record]");
      await click(".versus-bar .versus-primary");
      assert.ok(await has("#release-comparison[open]"));await widthOK();
      await click(".versus-common summary");
      const firstTwo=visible.slice(0,2).map(g=>engine.atlasBoard().find(r=>r.id===g.id));
      const original=firstTwo.map(r=>new Set(Object.values(r.model.evidence).flat().filter(x=>
        !db.runs.find(t=>t.id===x.runId)?.rows.find(a=>a.model===r.model.id)?.citedFromRun
      ).map(x=>x.runId+"/"+x.metricId)));
      const joint=[...original[0]].filter(k=>original[1].has(k));
      assert.equal(await count(".versus-common [data-joint]"),joint.length);
      if(!joint.length)assert.ok((await read(".versus-common .versus-note")).length>12);
      await click("#release-comparison .board-dialog-head .board-clear");
      const url=await ev("document.querySelector('.versus-url').value");
      await click("#release-comparison [data-inspect='atlas-score']");assert.ok(await has("#board-evidence[open]"));
      await click("#board-evidence .board-close");await click("#release-comparison .board-close");
      await nav(url,lang,"#leaderboard");
      await poll(()=>has("#release-comparison[open]"),"shared comparison");
      assert.ok((await read("#release-comparison")).includes(db.revision));
      await click("#release-comparison .board-close");await click(".versus-reset");
      // Cover both a genuine co-test and matching protocol labels in
      // different reports, regardless of which releases now lead.
      for(const [a,b,selector] of [["gem31","rt21",".versus-common"],["gem31","qAudio31Plus",".versus-separate"]]){
        await click("[data-compare-record='"+a+"']");
        const partner="[data-compare-record='"+b+"']";
        if(!await count(partner)){
          const release=atlasVariantFor(local.find(r=>r.id===b).model).id;
          await click("[data-variant-toggle='"+release+"']");
        }
        await click(partner);
        await click(".versus-bar .versus-primary");
        assert.ok(await count(selector+" tbody tr")>0);
        assert.ok(await count(selector+" tbody a")>=2);
        await click(".versus-paths button");
        assert.ok(await has(selector+"[open]"));
        assert.ok(await ev("document.activeElement.matches('.versus-details summary')"));
        await widthOK();
        await click("#release-comparison .board-close");await click(".versus-reset");
      }
      for(const row of atlasInsights.performance){
        const record=expected.board.find(r=>r.release===row.id).record;
        await click("[data-model='"+record+"'] [data-inspect='atlas-score']");
        const note=await read("#board-evidence .evidence-notice");
        const replay=atlasInsights.followUps.find(f=>f.bridge==="transferCandorFromSynthetic");
        if(replay?.review)assert.ok(note.includes(replay.fresh.prediction.toFixed(2))&&note.includes(String(row.directRank)));
        await click("#board-evidence .board-close");
      }
      await checkReportPlaces(prefix,lang);
      await checkProfiles(prefix,lang);
      await checkProvenance(prefix,lang);
      await checkEntry(prefix,lang);
      await checkExamples(prefix,lang);
      await checkReviewAndClocks(prefix,lang);
      await checkPublishers(prefix,lang);
      await checkFocusedViews(prefix,lang);
      await checkShortlists(prefix,lang);
      await checkPairFilters(prefix,lang);
      await checkTrialSharing(prefix,lang);
      await checkRecordPaths(prefix,lang);
      await nav(prefix+"#records",lang,"#records");
      await widthOK();assert.equal(await count("#record-list tr"),Object.entries(expected.data.counts)
        .reduce((n,[k,v])=>n+(k==="release"?0:v),0));
      await set("#record-track","sweep");assert.equal(await count("#record-list tr"),expected.data.counts.sweep);
      await nav(prefix+"?record=mini#records",lang,"#records");
      assert.ok(await count("#record-list tr"));
      assert.ok(await ev("Array.from(document.querySelectorAll('#record-list tr th')).every(e=>e.textContent.includes('MiniCPM-o 4.5'))"));
      for(const [id,needle] of [["dsb-ias","F-Actor"],["ledger-memory",""],["rocs-mean","0.493"],["hallufdb-en-content","64.7"],
        ["familiar-qa","89.5"],["roark-overlap","Phonic 1"],["cekura-ck-task-managed","Fish Agent Platform"],
        ["c3-full","Moshi"],["c3-vllm","452/538"],["mini-910c-wer","2.5508"],
        ["sage-audio","Gander"],["alice-overlap","83.5"],["taste-vstyle","TASTE2 (Direct)"],
        ["lws-voicebench","48.23"],["higgs-preview","98.9"],["moss-mu-bench","63.5"],["aicc-fixed","MoshiRAG"],
        ["speko-s2s","openai:gpt-live-1.2"],["turnbench-v2-eot","MaAI-v3 large"],
        ["duplexact-qwen-examples",""],["ears-accuracy","turn_taking_answers"]]){
        await nav(prefix+"?sourceTable="+id+"#published",lang,"#published",id);await widthOK();
        assert.ok((await read("#published-grid")).includes(needle),id);
        assert.equal(await count("#published-grid tbody tr"),db.publishedTables.find(t=>t.id===id).rows.length,id);
      }
      await input("#published-filter","not-for-a-draft-7290");
      assert.ok(!(await ev("decodeURIComponent(document.getElementById('draft-table').href)")).includes("not-for-a-draft-7290"));
      assert.deepEqual(await ev("("+verifyTableCatalogue+")()"),[]);
      await input("#published-search","zzzz_unmatched_table");
      assert.ok(!(await has("#draft-table")));
      await input("#published-search","HalluFDB");
      assert.ok(await count("#published-select option")>=3);
      await nav(prefix+"#reliability",lang,"#reliability");await widthOK();
      assert.equal(await count("#reliability-body section:not(#replication-results) .method-fits tbody tr"),atlasInsights.alternatives.length);
      const follow=atlasInsights.followUps.find(t=>t.bridge==="transferCandorFromSynthetic");
      if(follow?.attempted){
        assert.equal(await count("#replication-results .method-fits tbody tr"),follow.perStudy.length+(follow.overlap?.priorModel.n?3:0));
        if(follow.overlap?.priorModel.n&&follow.overlap.unseenModel.n)
          assert.ok((await read("#replication-results")).includes(follow.overlap.unseenModel.prediction.toFixed(2)));
        const widths=await ev("Array.from(document.querySelectorAll('#replication-results > .insight-table'), t=>[t.scrollWidth,t.clientWidth])");
        assert.ok(widths.length && widths.every(([sw,cw])=>sw<=cw+1),"replication summary should fit the viewport");
        const text=await read("#replication-results");
        if(follow.perStudy.some(s=>s.study==="arxiv:2612.23558")){
          assert.ok(await has('#replication-results .evidence-notice a[href*="reviews/2026.12.18.1.md"]'));
          assert.ok(text.includes(follow.latest.prediction.toFixed(2)));
        }
        if(follow.perBatch.length>1 && follow.latest?.n && !follow.latest.beatsBoth){
          const notice=await read("#replication-results .evidence-notice");
          const latest=follow.latest;
          for(const part of [latest.revision,latest.prediction.toFixed(2),Math.min(latest.copy,latest.trainingMean).toFixed(2)])
            assert.ok(notice.includes(part),"latest replication warning missing "+part);
        }
        for(const cohort of [follow.fresh,follow.previous,follow.combined])
          for(const key of ["prediction","copy","trainingMean"])if(Number.isFinite(cohort[key]))
            assert.ok(text.includes(cohort[key].toFixed(2)));
      }
      assert.ok((await read("#reliability-body")).includes(atlasInsights.external.mae.toFixed(2)));
      assert.ok((await read("#reliability-body")).includes(String(atlasInsights.masking.masks)));
      const policies=require(path.join(root,"research/releases/"+db.revision+"-sensitivity.json")).weights;
      for(const {policy,results} of [...policies.axes,...policies.credit]){
        await set("#weight-ability",policy.axis||"credit");
        await set("#weight-level",String(policy.multiplier??policy.points));
        const whatIf=await ev("Array.from(document.querySelectorAll('.weight-table tbody tr'),r=>[r.dataset.series,Number(r.cells[2].textContent.slice(1))])");
        assert.deepEqual(whatIf,results.map(r=>[r.id,r.rank]));
      }
      await click(".weight-reset");
      assert.equal(await ev("document.querySelector('#weight-level').value"),"5");
      await widthOK();
      if(follow?.attempted){
        const anchor="#replication-results",inView=async()=>poll(()=>ev("(()=>{const t=document.querySelector('#replication-results');return t&&t.offsetWidth>0&&Math.abs(t.getBoundingClientRect().top)<135;})()"),"replication deep link");
        await nav(prefix+anchor,lang,anchor);
        await inView();
        await switchLang(lang==="en"?"zh-CN":"en",anchor);
        await inView();
        await switchLang(lang,anchor);
        await inView();
      }
      await nav(prefix+"#news",lang,"#news");await widthOK();
      assert.ok((await read("#release-news li")).includes(expected.revision));
      await click("#release-diff summary");
      assert.equal(await count("#release-diff tbody tr"),atlasInsights.changes.length);
      await checkChangeLog();
      await nav(prefix+"#support",lang,"#support");await widthOK();
      const donation=await ev("atlasSupport.donationUrl");
      if(donation)assert.equal(await ev("document.querySelector('#funding-state a').href"),new URL(donation).href);
      else assert.equal(await count("#funding-state a"),0);
      assert.ok((await read("#traffic-toggle")).trim());
      assert.ok(await ev("!document.querySelector('#traffic-badge').hasAttribute('src')"),"respect counter opt-out");
      assert.deepEqual(problems,[]);
      console.log(lang+" mobile/desktop checks passed for sorting, filters, settings, shared comparison, reports and release pages.");
    }
    await cdp("Page.addScriptToEvaluateOnNewDocument",{source:"Object.defineProperty(navigator,'globalPrivacyControl',{value:true});"});
    await ev("localStorage.removeItem('atlas-traffic')");
    await nav("./?privacy-check=1#support","en","#support");
    assert.ok(await ev("!document.querySelector('#traffic-badge').hasAttribute('src')&&document.querySelector('#traffic-toggle').hidden"));
    assert.deepEqual(problems,[]);
    assert.equal(receipts.modes.length,8);
    if(process.argv.includes("--score-receipt"))console.log("ATLAS_RECEIPT "+JSON.stringify(receipts));
    console.log("Browser checks passed for "+db.revision);
  } finally {
    ws?.close();if(child?.pid&&child.exitCode===null)child.kill();
    if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
    if(child?.pid)await new Promise(resolve=>child.exitCode===null?Promise.race([new Promise(r=>child.once("exit",r)),sleep(1200)]).then(resolve):resolve());
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:250});}catch{}
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
