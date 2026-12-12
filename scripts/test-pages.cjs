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
  const allowed={"html":"text/html; charset=utf-8","js":"application/javascript; charset=utf-8","css":"text/css","woff2":"font/woff2","webp":"image/webp"};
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
  const arg=process.argv[2]||path.resolve(__dirname,"..");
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
    for (const file of ["atlas-data","atlas-conditions","atlas-transfer","atlas-estimates","atlas-extensions","atlas-ranking","atlas-families","atlas-insights"]) require(path.join(root,file+".js"));
    const db=globalThis.DUPLEX_ATLAS, engine=globalThis.buildAtlasRanking(db,globalThis.buildAtlasEstimates(db));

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
          configRank:Number(row.dataset.configRank),globalLeader:Boolean(row.querySelector('[data-global-leader]')),expanded:btn?.getAttribute("aria-expanded")??null,controls:btn?.getAttribute("aria-controls")??null};
      });
    }
    // Exercise the same paths used to choose a deployment, reproduce a total
    // and submit a correction. Never follow or submit a GitHub draft.
    function readEveryExample(){
      const releases=document.getElementById("example-release");
      const setups=document.getElementById("example-record");
      const change=(input,id)=>{input.value=id;input.dispatchEvent(new Event("change"));};
      const value=cell=>cell.textContent==="—"?null:Number(cell.textContent.replace("≈ ",""));
      const result=[];
      for(const release of releases.options){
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
    async function checkExamples(prefix,lang){
      await nav(prefix+"?example=qaudio#score-example",lang,"#score-example");
      await widthOK();
      assert.equal(await ev("document.getElementById('example-record').value"),"qaudio");
      const examples=await ev("("+readEveryExample+")()");
      const groups=groupAtlasVariants(local,local);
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
        assert.equal(sample.sum[2],Number(row.score.toFixed(1)));
        for(const axis of engine.boardScoreAxes){
          const a=row.abilities[axis];
          const [performance,credit,points]=sample.abilities[axis];
          if(a.inputs.length)near(performance,a.performancePoints);else assert.equal(performance,null);
          if(a.measuredEvidence.length)near(credit,a.coverageCredit);else assert.equal(credit,null);
          near(points,a.performancePoints+a.coverageCredit);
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
      console.log(lang+": "+examples.length+" worked examples verified, including missing and measured-zero inputs.");
    }
    async function checkChangeLog(){
      const changes=atlasInsights.changes;
      if(!changes.length)return;
      for(const [type,filter] of [
        ["rank",r=>r.to&&r.from&&!r.group&&r.now===r.then],
        ["new",r=>!r.from&&r.to&&!r.group],
        ["score",r=>r.to&&r.from&&!r.group&&r.now!==r.then]
      ]){
        const expected=changes.filter(filter).map(c=>c.id).sort();
        if(!expected.length)continue;
        await click("[data-change='"+type+"']");
        const shown=await ev("Array.from(document.querySelectorAll('#release-diff tbody th a'),a=>new URL(a.href).searchParams.get('series')).sort()");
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
    function checkScores(visible,all=local){
      const groups=groupAtlasVariants(all,all);
      assert.equal(visible.length,groups.length);
      for(const record of visible){
        const source=groups.find(x=>x.leader.id===record.id);
        assert.ok(source,record.id);assert.equal(record.rank,source.rank);
        assert.equal(record.score,Number(source.leader.score.toFixed(1)),record.id);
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
        await click("[data-sort-column='extensions']");
        assert.ok(await ev("document.querySelector('.board-scroll').scrollLeft>0"),"lost the sorted column");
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
      for(const key of ["open","hosted"]){
        await click("#board-access-"+key);
        const list=await actualRows();
        assert.ok(list.length>0 && list.length<releases && list.every(r=>local.find(v=>v.id===r.id).model.access===key));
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
      }
      await set("#board-coverage","all");await set("#board-basis","measured");
      checkScores(await actualRows(),engine.atlasBoard("measured","latest"));
      await set("#board-repeat","mean");checkScores(await actualRows(),engine.atlasBoard("measured","mean"));
      await set("#board-repeat","latest");await set("#board-basis","mixed");
      await click("#board-view-fdb");assert.ok(await count("#board-results tbody tr")>0);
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
      assert.equal(await count(".versus-common tbody tr"),joint.length);
      if(!joint.length)assert.ok((await read(".versus-common .versus-note")).length>12);
      const url=await ev("document.querySelector('.versus-url').value");
      await click("#release-comparison [data-inspect='atlas-score']");assert.ok(await has("#board-evidence[open]"));
      await click("#board-evidence .board-close");await click("#release-comparison .board-close");
      await nav(url,lang,"#leaderboard");
      await poll(()=>has("#release-comparison[open]"),"shared comparison");
      assert.ok((await read("#release-comparison")).includes(db.revision));
      await click("#release-comparison .board-close");await click(".versus-reset");
      // Cover both a genuine co-test and matching protocol labels in
      // different reports, regardless of which releases now lead.
      for(const [a,b,selector] of [["gem31","rt21",".versus-common"],["gem31","qaudio",".versus-separate"]]){
        await click("[data-compare-record='"+a+"']");
        await click("[data-compare-record='"+b+"']");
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
      await checkExamples(prefix,lang);
      await nav(prefix+"#records",lang,"#records");
      await widthOK();assert.equal(await count("#record-list tr"),Object.entries(expected.data.counts)
        .reduce((n,[k,v])=>n+(k==="release"?0:v),0));
      await set("#record-track","sweep");assert.equal(await count("#record-list tr"),expected.data.counts.sweep);
      await nav(prefix+"?record=mini#records",lang,"#records");
      assert.ok(await count("#record-list tr"));
      assert.ok(await ev("Array.from(document.querySelectorAll('#record-list tr th')).every(e=>e.textContent.includes('MiniCPM-o 4.5'))"));
      for(const [id,needle] of [["dsb-ias","F-Actor"],["ledger-memory",""],["rocs-mean","0.493"],["hallufdb-en-content","64.7"]]){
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
    console.log("Browser checks passed for "+db.revision);
  } finally {
    ws?.close();if(child?.pid&&child.exitCode===null)child.kill();
    if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
    if(child?.pid)await new Promise(resolve=>child.exitCode===null?Promise.race([new Promise(r=>child.once("exit",r)),sleep(1200)]).then(resolve):resolve());
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:250});}catch{}
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
