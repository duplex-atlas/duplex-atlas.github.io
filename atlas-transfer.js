"use strict";

// Shared by the browser, intake review and the reproducible study audit.
// A paper revision, repository commit or table anchor does not create a new study.
globalThis.atlasTransferProtocol = function atlasTransferProtocol(data) {
  const runs = new Map(data.runs.map(run => [run.id,run]));
  function studyKey(url) {
    const path = (url || "").split(/[?#]/)[0].replace(/\/$/, "");
    const paper = path.match(/^https:\/\/(?:www\.)?arxiv\.org\/(?:abs|html|pdf)\/(\d+\.\d+)/);
    const project = path.match(/^https:\/\/(?:github\.com|raw\.githubusercontent\.com)\/([^/]+\/[^/]+)/);
    const hub = path.match(/^https:\/\/huggingface\.co\/((?:datasets\/|spaces\/)?[^/]+\/[^/]+)/);
    const key = paper ? "arxiv:"+paper[1] : project ? "github:"+project[1].toLowerCase() :
      hub ? "hf:"+hub[1].toLowerCase() : path;
    // A supplementary results file can share the paper's study without
    // assigning every future experiment from the repository to that paper.
    return data.studyAliases?.[path] || data.studyAliases?.[key] || key;
  }
  const lineage = id => data.transferLineages?.[id] || data.models[id]?.provider || null;
  // Keep historical rows in the public tables. A correction cannot be
  // another calibration point or external replication of the same cell.
  // A changed study must still clear the separate deployment and holdout audits.
  const inactive=new Set();
  const keyOf=(run,model,metric)=>JSON.stringify([run,model,metric]);
  for(const panel of data.repeatPanels || []){
    const grouped=new Map();
    for(const r of panel.reports){
      if(!r.officialSeries && !r.revisionSource)continue;
      if(!grouped.has(r.officialSeries))grouped.set(r.officialSeries,[]);
      grouped.get(r.officialSeries).push(r);
    }
    for(const [series,editions] of grouped) for(const model of panel.models) for(const metric of panel.metrics){
      const revisions=editions.map(e=>({...e,item:rawCell(e.runId,model,metric)}))
        .filter(e=>e.item && !e.item.copy && !panel.excludedRunIds?.includes(e.runId))
        .sort((a,b)=>String(b.date).localeCompare(String(a.date))||a.runId.localeCompare(b.runId));
      const verified=typeof series==="string" && series.trim() &&
        globalThis.atlasConditions?.compatibleSnapshots?.(revisions.map(e=>runs.get(e.runId)),model,metric) &&
        revisions.every((e,j)=>e.reportId && e.reportId===revisions[0].reportId &&
        runs.get(e.runId).family===panel.family && data.sources[e.sourceId || e.item.citation]?.url &&
        /^\d{4}-\d{2}-\d{2}$/.test(e.date||"") && e.date<=data.asOf && Number.isFinite(Date.parse(e.date)) &&
        new Date(e.date).toISOString().slice(0,10)===e.date && data.sources[e.revisionSource]?.url &&
        (!j || e.date!==revisions[j-1].date || e.item.value===revisions[j-1].item.value));
      for(const e of revisions.slice(verified?1:0))inactive.add(keyOf(e.runId,model,metric));
    }
  }
  function cell(runId, model, metric) {
    if(inactive.size && inactive.has(keyOf(runId,model,metric)))return null;
    return rawCell(runId,model,metric);
  }
  function rawCell(runId, model, metric) {
    const run = runs.get(runId);
    if (!run) return null;
    const rows = run.rows.filter(row => row.model === model);
    if (rows.length !== 1) return null;
    const row = rows[0], x = row.values[run.metrics.indexOf(metric)];
    const citation = run.metricSources?.[metric] || run.citation;
    const url = data.sources[citation]?.url;
    if (!Number.isFinite(x) || !url) return null;
    if (run.sourceTableScores?.[metric]) {
      const table = data.publishedTables.find(t=>t.id===run.publishedTable);
      if (!table || table.url !== url) return null;
      const index = name => table.columns.findIndex(pair=>pair[0]===name);
      const found = table.rows.filter(r => r[0] === row.sourceTableName &&
        Object.entries(row.sourceTableConditions || {}).every(([k,v])=>r[index(k)]===v));
      if (found.length !== 1 || found[0][index(run.sourceTableScores[metric])] !== x) return null;
    }
    return {model,runId,metric,value:x,citation,url,study:studyKey(url),copy:row.citedFromRun || null};
  }
  function original(runId, model, metric) {
    let item = cell(runId,model,metric);
    const seen = new Set();
    while (item?.copy) {
      if (seen.has(item.runId)) return null;
      seen.add(item.runId);
      const row = runs.get(item.runId).rows.find(r=>r.model===model);
      // A secondary paper can identify the subset of a more general endpoint.
      // Preserve both citations. The original value must still agree exactly.
      const next = cell(item.copy,model,row.citedMetricMap?.[item.metric] || item.metric);
      if (!next || next.value !== item.value) return null;
      item = next;
    }
    return item;
  }
  function macro(tests, metric) {
    const groupMean = (values, key, fn) => {
      const blocks = new Map();
      for (const value of values) {
        const group = value[key];
        if (!blocks.has(group)) blocks.set(group,[]);
        blocks.get(group).push(value);
      }
      const scores = [...blocks.values()].map(fn);
      return scores.reduce((a,b)=>a+b,0)/scores.length;
    };
    return tests.length ? groupMean(tests,"study",studies => groupMean(studies,"lineage",lines =>
      lines.reduce((s,t)=>s+Math.abs(t[metric]-t.target),0)/lines.length)) : null;
  }
  // Allow audits to verify an inactive reading against its original table.
  // Calibration, screening and forecasts must always use cell()/original().
  const archivedCell=(run,model,metric)=>inactive.has(keyOf(run,model,metric))
    ? rawCell(run,model,metric) : null;
  // A reprint cannot verify itself. Re-read each witness after withdrawals.
  function providerPeers(runId,model,metric){
    return data.rankAdmission?.checks?.[model]?.[runId]?.[metric]?.filter(id=>{
      const other=cell(id,model,metric);
      return other && !other.copy && other.value>=0 && (data.metrics[metric].unit!=="%" || other.value<=100);
    });
  }
  return {studyKey,lineage,cell,original,macro,archivedCell,providerPeers};
};


// Transfer specifications are curated pairs of public behavioral endpoints.
// Only the two original result tables supply observations to the estimator.
globalThis.buildAtlasTransfers = function buildAtlasTransfers(data, specs = data.transferSpecs || []) {
  const runs = new Map(data.runs.map(run => [run.id, run]));
  const protocol = globalThis.atlasTransferProtocol(data);
  const rows = [], diagnostics = [];
  const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
  const fmt = value => String(Number(value.toFixed(3)));
  const inScale = value => Number.isFinite(value) && value >= 0 && value <= 100;

  function observed(run, modelId, metricId) {
    const value = protocol.cell(run.id,modelId,metricId)?.value;
    return inScale(value) ? value : null;
  }

  function fit(anchors, source, estimator) {
    if (!anchors.length) return null;
    let selected = anchors.map(anchor => ({...anchor,distance:Math.abs(anchor.source-source)}));
    if (estimator !== "local-median") {
      return {offset:mean(selected.map(anchor => anchor.offset)),
        anchors:selected.map(anchor => ({...anchor,weight:1/selected.length}))};
    }
    if (selected.length < 3) return null;
    selected.sort((a,b) => a.distance - b.distance || a.modelId.localeCompare(b.modelId));
    const cutoff = selected[2].distance;
    selected = selected.filter(anchor => anchor.distance <= cutoff + 1e-9);
    const offsets = selected.map(anchor => anchor.offset).sort((a,b) => a-b);
    const lower = offsets[Math.floor((offsets.length-1)/2)], upper = offsets[Math.floor(offsets.length/2)];
    const lowerCount = offsets.filter(value => value === lower).length;
    const upperCount = offsets.filter(value => value === upper).length;
    // Only the middle offset(s) enter the median; share tied contributions.
    for (const anchor of selected) {
      anchor.weight = (anchor.offset === lower ? 0.5/lowerCount : 0) +
        (anchor.offset === upper ? 0.5/upperCount : 0);
    }
    return {offset:(lower+upper)/2, anchors:selected};
  }

  function validationFolds(anchors, groupKey, estimator) {
    const folds = [];
    for (const held of anchors) {
      const train = anchors.filter(anchor => anchor[groupKey] !== held[groupKey]);
      const result = fit(train, held.source, estimator);
      if (!result) continue;
      const predicted = held.source + result.offset;
      const baseline = mean(train.map(anchor => anchor.target));
      const inSupport = train.some(a => a.source <= held.source) && train.some(a => a.source >= held.source);
      folds.push({modelId:held.modelId, group:held[groupKey], source:held.source, target:held.target,
        predicted, baseline, identity:held.source, inSupport, neighborIds:result.anchors.map(a => a.modelId),
        absError:Math.abs(predicted - held.target),identityAbsError:Math.abs(held.source - held.target),
        baselineAbsError:Math.abs(baseline - held.target)});
    }
    return folds;
  }

  function validate(anchors, estimator) {
    const folds = validationFolds(anchors, "modelId", estimator);
    const familyFolds = validationFolds(anchors, "family", estimator);
    const error = (sample, key) => sample.length ? mean(sample.map(item => item[key])) : null;
    return {folds, familyFolds, mae:error(folds, "absError"), baselineMae:error(folds, "baselineAbsError"),
      identityMae:error(folds, "identityAbsError"), familyIdentityMae:error(familyFolds, "identityAbsError"),
      familyMae:error(familyFolds, "absError"), familyBaselineMae:error(familyFolds, "baselineAbsError"),
      maxAbsError:folds.length ? Math.max(...folds.map(item => item.absError)) : null};
  }

  function neighborErrors(folds, neighbors) {
    const ids = new Set(neighbors.map(a=>a.modelId));
    const sample = folds.filter(fold=>ids.has(fold.modelId));
    if (sample.length !== ids.size) return null;
    return {count:sample.length,mae:mean(sample.map(f=>f.absError)),
      copy:mean(sample.map(f=>f.identityAbsError)),targetMean:mean(sample.map(f=>f.baselineAbsError))};
  }

  function beatsBoth(error) {
    return error && error.mae < error.copy && error.mae < error.targetMean;
  }

  // An external source can publish both measurements together, or publish
  // two tables for one documented deployment. Never treat copies as new tests.
  function externalAudit(spec, anchors) {
    const checks = spec.externalChecks || {}, tests = [], rejected = [];
    const observedPairs = new Set(), trainingStudies = new Set();
    const reject = (id, reason) => { rejected.push({id,reason}); };
    for (const a of anchors) {
      for (const [id,key] of [[a.sourceRunId,"source"],[a.targetRunId,"target"]]) {
        const origin = protocol.original(id,a.modelId,spec[key].metricId);
        if (origin) trainingStudies.add(origin.study);
        else reject(a.modelId,"training-provenance");
      }
    }
    function test(id, model, lineage, studies, source, target, urls) {
      const study = [...new Set(studies)].sort().join(" + ");
      const record = {id,model,lineage,study,studies:[...new Set(studies)],source,target,urls};
      if (!study || !lineage || !inScale(source) || !inScale(target) ||
          studies.some(key=>!key || trainingStudies.has(key))) return reject(id,"overlap-or-incomplete");
      const key = study + "/" + model;
      if (observedPairs.has(key)) return reject(id,"duplicate");
      observedPairs.add(key);
      const train = anchors.filter(a=>a.family!==lineage);
      if (new Set(train.map(a=>a.family)).size<3) return reject(id,"few-lineages");
      if (source<Math.min(...train.map(a=>a.source)) || source>Math.max(...train.map(a=>a.source)))
        return reject(id,"out-of-support");
      const estimate = fit(train,source,spec.estimator);
      if (!estimate || !inScale(source+estimate.offset)) return reject(id,"out-of-scale");
      tests.push({...record,prediction:source+estimate.offset,trainingMean:mean(train.map(a=>a.target)),
        trainingCount:train.length,neighbors:estimate.anchors.map(a=>a.modelId)});
    }
    const pairs = [...(checks.pairs||[])];
    for (const [run,ids] of Object.entries(checks.runs||{})) {
      for (const model of ids) pairs.push({model,sourceRun:run,targetRun:run});
    }
    for (const pair of pairs) {
      const {model,sourceRun,targetRun} = pair;
      const source = protocol.cell(sourceRun,model,spec.source.metricId);
      const target = protocol.cell(targetRun,model,spec.target.metricId);
      const id = [sourceRun,targetRun,model].join("/");
      const proof = {...spec,deploymentProofs:{[model]:{source:sourceRun,target:targetRun,
        citation:pair.setupSource,deployment:pair.deployment}}};
      if (!isModel(model) || !source || !target || source.copy || target.copy ||
          anchors.some(a=>a.modelId===model) || !sameConfiguration(runs.get(sourceRun),runs.get(targetRun),model,proof))
        reject(id,"identity-or-deployment");
      else test(id,model,protocol.lineage(model),[source.study,target.study],source.value,target.value,[source.url,target.url]);
    }
    const t = checks.table;
    if (t) {
      const table = data.publishedTables.find(item=>item.id===t.id);
      for (const model of t.models) {
        const rows = table?.rows.filter(r=>r[0]===model);
        const id = t.id+"/"+model;
        if (rows?.length!==1 || !Number.isFinite(rows[0][t.sourceColumn]) || !Number.isFinite(rows[0][t.targetColumn]))
          reject(id,"table-row");
        else test(id,model,t.lineage,[protocol.studyKey(table.url)],rows[0][t.sourceColumn]*t.scale,
          rows[0][t.targetColumn]*t.scale,[table.url]);
      }
    }
    // Pairs sharing either paper form a single test block, even when the other
    // endpoint was published separately. Count connected components only once.
    const blocks = [];
    for (const item of tests) {
      const links = blocks.filter(block=>item.studies.some(s=>block.has(s)));
      const union = new Set([...item.studies,...links.flatMap(b=>[...b])]);
      for (const block of links) blocks.splice(blocks.indexOf(block),1);
      blocks.push(union);
    }
    for (const item of tests) item.study = [...blocks.find(b=>b.has(item.studies[0]))].sort().join(" + ");
    const metrics = {mae:protocol.macro(tests,"prediction"),copy:protocol.macro(tests,"source"),
      targetMean:protocol.macro(tests,"trainingMean")};
    const values = tests.map(t=>t.source);
    const range = values.length ? {count:values.length,min:Math.min(...values),max:Math.max(...values)} : null;
    const lineages = new Set(tests.map(t=>t.lineage)).size;
    return {...metrics,range,tests,rejected,studies:blocks.length,lineages,
      passed:!rejected.length && blocks.length>=2 && lineages>=2 && beatsBoth(metrics)};
  }

  function sameConfiguration(sourceRun, targetRun, modelId, spec) {
    const registry = globalThis.atlasConditions;
    if (!registry?.configFor) return false;
    const first = registry.configFor(sourceRun, modelId, spec.source.metricId);
    const second = registry.configFor(targetRun, modelId, spec.target.metricId);
    if (!first || !second) return false;
    const keys = ["revision","backend","endpoint","precision","weightFormat","quantization","quantizationScope","thinking","vad",
      ...(spec.configurationKeys || [])];
    // A missing field cannot establish a cross-report deployment match.
    // The historical one-anchor sensitivity is explicitly unranked.
    if (sourceRun.id !== targetRun.id && !spec.allowSingle) {
      const proof=spec.deploymentProofs?.[modelId];
      if (!proof || proof.source !== sourceRun.id || proof.target !== targetRun.id ||
          !data.sources[proof.citation]?.url || !proof.deployment?.trim()) return false;
      if (![sourceRun,targetRun].some(r=>[r.citation,...(r.links||[]),...Object.values(r.metricSources||{}),
        ...(data.models[modelId]?.sources||[])].includes(proof.citation))) return false;
    }
    return keys.every(key => !first[key] || !second[key] || first[key] === second[key]);
  }

  function isModel(id) {
    const model = data.models[id];
    return model && !["Research baseline","研究基线"].includes(model.access);
  }

  function resolveEndpoint(endpoint) {
    // A published group value is neither an individual label nor an anchor.
    const meta = data.metrics?.[endpoint.metricId];
    if (meta?.aggregate || meta?.directOnly || ["stopBA","startBA"].includes(endpoint.metricId)) return null;
    const ids = endpoint.runIds || [endpoint.runId];
    const tables = ids.map(id => runs.get(id));
    if (!tables.length || new Set(ids).size !== ids.length ||
        tables.some(run => !run || !run.metrics.includes(endpoint.metricId))) return null;
    return tables;
  }

  function measurements(tables, modelId, metricId, chosenRunId) {
    return tables.filter(run => !chosenRunId || run.id === chosenRunId)
      .map(run => ({run,value:observed(run,modelId,metricId)})).filter(entry => entry.value !== null);
  }

  function anchorPair(source, target, modelId, spec) {
    const pairs = source.flatMap(a => target.filter(b => sameConfiguration(a.run,b.run,modelId,spec))
      .map(b => ({a,b})));
    // Favor the single table that tested both datasets on one deployment.
    // Multiple independent repeat measurements never get multiple votes.
    const sameStudy = pairs.filter(({a,b}) => a.run.id === b.run.id);
    if (sameStudy.length === 1) return sameStudy[0];
    return pairs.length === 1 ? pairs[0] : null;
  }

  for (const spec of specs) {
    const diagnostic = {id:spec.id, published:[], withheld:[], excludedAnchors:[]};
    diagnostics.push(diagnostic);
    const sourceTables = resolveEndpoint(spec.source), targetTables = resolveEndpoint(spec.target);
    // Some papers publish the exact complement of the source endpoint. Keep
    // their original cell, use it only for named candidates, and preserve the
    // source link and arithmetic without creating a duplicate measured row.
    const complements = Object.entries(spec.candidateComplements || {}).map(([id,metricId]) =>
      ({run:runs.get(id),metricId}));
    const sourceId = spec.source.metricId, targetId = spec.target.metricId;
    const differentDatasets = spec.source.datasetId && spec.target.datasetId && spec.source.datasetId !== spec.target.datasetId;
    if (!differentDatasets || !sourceTables || !targetTables ||
        (sourceId === targetId && sourceTables.some(a => targetTables.some(b => a.family === b.family)))) {
      diagnostic.reason = "endpoints";
      continue;
    }
    const sourceMetric = data.metrics[sourceId], targetMetric = data.metrics[targetId];
    if (sourceMetric?.unit !== "%" || targetMetric?.unit !== "%" ||
        sourceMetric.direction !== targetMetric.direction || complements.some(({run,metricId}) =>
          !run?.metrics.includes(metricId) || data.metrics[metricId]?.unit !== "%" ||
          !["down", "up"].includes(data.metrics[metricId].direction) ||
          data.metrics[metricId].direction === sourceMetric.direction)) {
      diagnostic.reason = "scale";
      continue;
    }
    const sourceIds = [...new Set([...sourceTables,...targetTables,...complements.map(item => item.run)].map(run => run.citation)
      .concat(spec.sourceIds || []))];
    if (!sourceIds.every(id => data.sources[id]?.url)) {
      diagnostic.reason = "sources";
      continue;
    }
    const anchors = [];
    const models = new Set(sourceTables.flatMap(run => run.rows.map(row => row.model)));
    for (const modelId of models) {
      if (!isModel(modelId)) continue;
      const from = measurements(sourceTables,modelId,sourceId,spec.anchorRuns?.[modelId]?.source);
      const to = measurements(targetTables,modelId,targetId,spec.anchorRuns?.[modelId]?.target);
      if (!from.length || !to.length) continue;
      const pair = anchorPair(from,to,modelId,spec);
      if (!pair || (spec.anchorIds && !spec.anchorIds.includes(modelId))) {
        diagnostic.excludedAnchors.push(modelId);
        continue;
      }
      const family = protocol.lineage(modelId);
      if (spec.anchorFamilies && spec.anchorFamilies[modelId] !== family) continue;
      if (!family) continue;
      const {a,b} = pair;
      anchors.push({modelId, family, source:a.value, target:b.value, offset:b.value-a.value,
        sourceRunId:a.run.id, targetRunId:b.run.id});
    }
    diagnostic.anchors = anchors;
    const estimator = spec.estimator || "mean-offset";
    if (!["local-median","mean-offset"].includes(estimator)) {
      diagnostic.reason = "estimator";
      continue;
    }
    if (estimator==="local-median" && new Set(anchors.map(a=>a.family)).size!==anchors.length) {
      diagnostic.reason="duplicate-lineage";
      continue;
    }
    const validation = validate(anchors, estimator);
    validation.groupLabel = "model-family";
    diagnostic.validation = validation;
    const single = anchors.length === 1;
    if (!anchors.length || (spec.anchorIds && spec.anchorIds.some(id => !anchors.some(a => a.modelId === id)))) {
      diagnostic.reason = "missing-anchors";
      continue;
    }
    if (single ? (!spec.allowSingle || estimator === "local-median") :
        (validation.folds.length !== anchors.length || validation.familyFolds.length !== anchors.length ||
        validation.mae >= validation.baselineMae ||
        validation.familyMae === null || validation.familyMae >= validation.familyBaselineMae ||
        (estimator === "local-median" && (validation.mae >= validation.identityMae ||
          validation.familyMae >= validation.familyIdentityMae)))) {
      diagnostic.reason = single ? "single-anchor" : "validation";
      continue;
    }
    const min = Math.min(...anchors.map(anchor => anchor.source));
    const max = Math.max(...anchors.map(anchor => anchor.source));
    const external = single ? null : externalAudit(spec,anchors);
    diagnostic.external = external;
    const independentRange = external?.range || null;
    const targetFamilies = new Set(targetTables.map(table => table.family));
    const targetRuns = data.runs.filter(run => targetFamilies.has(run.family) && run.metrics.includes(targetId));
    const candidates = new Set([...models, ...complements.flatMap(({run}) => run.rows.map(row => row.model))]);
    for (const modelId of candidates) {
      if (!isModel(modelId) || (spec.eligibleIds && !spec.eligibleIds.includes(modelId))) continue;
      if (targetRuns.some(run => observed(run, modelId, targetId) !== null)) continue;
      const chosenRun = spec.candidateRuns?.[modelId];
      const sourceResults = measurements(sourceTables,modelId,sourceId,chosenRun);
      for (const {run,metricId} of complements) {
        if (run.id !== chosenRun) continue;
        const rawValue = observed(run,modelId,metricId);
        if (rawValue !== null) sourceResults.push({run,value:Number((100-rawValue).toFixed(10)),
          sourceObservation:{runId:run.id,metricId,value:rawValue}});
      }
      if (sourceResults.length !== 1) continue;
      const {run:sourceRun,value,sourceObservation} = sourceResults[0];
      const inputMetric=sourceObservation?.metricId || sourceId;
      if (!protocol.original(sourceRun.id,modelId,inputMetric)) {
        diagnostic.withheld.push(modelId);
        continue;
      }
      const {offset,anchors:neighbors} = fit(anchors, value, estimator);
      const distance = Math.min(...anchors.map(anchor => Math.abs(value-anchor.source)));
      const maxDistance = spec.maxDistance ?? (single ? 0 : Infinity);
      const prediction = value + offset;
      if (distance > maxDistance || (!single && (value < min || value > max)) || !inScale(prediction)) {
        diagnostic.withheld.push(modelId);
        continue;
      }
      const localValidation = estimator === "local-median" ? {
        model:neighborErrors(validation.folds,neighbors),provider:neighborErrors(validation.familyFolds,neighbors)
      } : null;
      // The frozen bridge has one anchor per lineage. A sibling should
      // first be evaluated with that lineage removed and a new receipt.
      const unverifiedProvider=protocol.providerPeers(sourceRun.id,modelId,inputMetric)?.length===0;
      const rankEligible = !unverifiedProvider && !single && external?.passed === true &&
        !anchors.some(a=>a.family===protocol.lineage(modelId)) &&
        value >= independentRange.min && value <= independentRange.max && validation.mae < validation.identityMae &&
        validation.familyMae < validation.familyIdentityMae &&
        (!localValidation || (beatsBoth(localValidation.model) && beatsBoth(localValidation.provider)));
      const transfer = {source:{...spec.source,runId:sourceRun.id}, target:{...spec.target,runId:targetTables[0].id}, sourceValue:value, offset,
        ...(sourceObservation ? {sourceObservation} : {}),unverifiedProvider,rankEligible,localValidation,independentRange,external,
        mode:single ? "single-anchor" : "multi-anchor", estimator, anchors:neighbors,
        calibrationAnchors:anchors, anchorCount:anchors.length, validation};
      const parts = neighbors.map(anchor => "(" + fmt(anchor.target) + " − " + fmt(anchor.source) + ")");
      const shift = estimator === "local-median" ? "median(" + parts.join(", ") + ")" :
        single ? parts[0] : "[" + parts.join(" + ") + "] / " + parts.length;
      const input = sourceObservation ? "(100 − " + fmt(sourceObservation.value) + ")" : fmt(value);
      const formula = input + " + " + shift + " ≈ " + fmt(prediction) + "%";
      rows.push({id:spec.id, metricId:spec.id, modelId, ability:spec.ability,
        label:spec.label, shortLabel:spec.shortLabel, note:spec.note,
        kind:"transfer", status:"cross-dataset", unit:"%", value:prediction, runId:sourceRun.id,
        method:estimator === "local-median" ? [
          "Take the three common versions closest on the source scale, including any tie at the boundary. Add their median target-minus-source difference to this model’s observed percentage.",
          "按来源分数选最接近的三个共同模型，第三位并列的全部计入。取这些模型的目标分减来源分的中位数，加到本模型的来源实测百分比上。"] : [
          "Add the mean target-minus-source difference among common model versions to this model’s observed source percentage.",
          "取共同模型各自在目标与来源数据集上的百分比差，求平均后，加到本模型的来源实测百分比上。"],
        components:[sourceObservation || {metricId:sourceId,runId:sourceRun.id,value}], sourceIds, formula, transfer});
      diagnostic.published.push(modelId);
    }
  }
  return {rows,diagnostics};
};
