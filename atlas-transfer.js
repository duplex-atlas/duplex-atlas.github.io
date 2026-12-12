"use strict";

// Transfer specifications are curated pairs of public behavioral endpoints.
// Only the two original result tables supply observations to the estimator.
globalThis.buildAtlasTransfers = function buildAtlasTransfers(data, specs = data.transferSpecs || []) {
  const runs = new Map(data.runs.map(run => [run.id, run]));
  const rows = [], diagnostics = [];
  const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
  const fmt = value => String(Number(value.toFixed(3)));
  const inScale = value => Number.isFinite(value) && value >= 0 && value <= 100;

  function observed(run, modelId, metricId) {
    const row = run.rows.find(item => item.model === modelId);
    const value = row?.values[run.metrics.indexOf(metricId)];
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

  function externalRange(spec) {
    if (!spec.externalChecks) return null;
    const sourceValues = [];
    for (const [id,models] of Object.entries(spec.externalChecks.runs)) {
      const run = runs.get(id);
      if (!run) continue;
      for (const model of models) {
        const source = observed(run,model,spec.source.metricId), target = observed(run,model,spec.target.metricId);
        if (source !== null && target !== null) sourceValues.push(source);
      }
    }
    const t = spec.externalChecks.table;
    const table = data.publishedTables.find(item=>item.id===t.id);
    for (const row of table?.rows || []) {
      if (t.models.includes(row[0]) && Number.isFinite(row[t.sourceColumn]) && Number.isFinite(row[t.targetColumn]))
        sourceValues.push(row[t.sourceColumn]*t.scale);
    }
    return sourceValues.length ? {count:sourceValues.length,min:Math.min(...sourceValues),max:Math.max(...sourceValues)} : null;
  }

  function sameConfiguration(sourceRun, targetRun, modelId, spec) {
    const registry = globalThis.atlasConditions;
    if (!registry?.configFor) return false;
    const first = registry.configFor(sourceRun, modelId, spec.source.metricId);
    const second = registry.configFor(targetRun, modelId, spec.target.metricId);
    if (!first || !second) return false;
    const keys = ["revision","backend","endpoint","precision","weightFormat","quantization","quantizationScope",
      ...(spec.configurationKeys || [])];
    // A missing field cannot establish a cross-report deployment match.
    // The historical one-anchor sensitivity is explicitly unranked.
    if (sourceRun.id !== targetRun.id && !spec.allowSingle) {
      const proof=spec.deploymentProofs?.[modelId];
      if (!proof || proof.source !== sourceRun.id || proof.target !== targetRun.id ||
          !data.sources[proof.citation]?.url || !proof.deployment?.trim()) return false;
    }
    return keys.every(key => !first[key] || !second[key] || first[key] === second[key]);
  }

  function isModel(id) {
    const model = data.models[id];
    return model && !["Research baseline","研究基线"].includes(model.access);
  }

  function resolveEndpoint(endpoint) {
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
      const family = spec.anchorFamilies?.[modelId] || data.models[modelId].provider;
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
    const validation = validate(anchors, estimator);
    validation.groupLabel = spec.anchorFamilies ? "model-family" : "provider";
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
    const independentRange = externalRange(spec);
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
      const rankEligible = !single && validation.mae < validation.identityMae &&
        validation.familyMae < validation.familyIdentityMae &&
        (!localValidation || (beatsBoth(localValidation.model) && beatsBoth(localValidation.provider)));
      const transfer = {source:{...spec.source,runId:sourceRun.id}, target:{...spec.target,runId:targetTables[0].id}, sourceValue:value, offset,
        ...(sourceObservation ? {sourceObservation} : {}),rankEligible,localValidation,independentRange,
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
