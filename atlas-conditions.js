"use strict";

// Comparisons describe the systems as tested. A model's access or licence in
// the library does not establish how a particular paper ran that model.
globalThis.atlasConditions = (() => {
  const timeMetrics = new Set(["stop", "reply", "smoothLatency", "jint", "toolS", "toolM",
    "annS", "annM", "ibOnsetMs", "f3CompletionLatency", "f3FirstWord", "f3FirstCall", "firstAudio",
    "mptStopP50", "mptStopP10", "mptStopP90", "mptOnsetP50", "mptOnsetP10", "mptOnsetP90"]);
  const isTimeMetric = id => timeMetrics.has(id);
  const isIB = run => run.family === "interaction";
  const isJoi = run => run.family === "joi";
  const findRow = (run, model) => run?.rows?.find(row => row.model === model);
  const pick = (pair, zh) => pair[zh ? 1 : 0];
  const groundingCounts = {gptlive:52, rt21:52, gem31:52, moska:50, pers:50, freeze:51, cascadei:52};
  const ibPrompts = {gptlive:"hosted", rt21:"hosted", gem31:"hosted"};

  const paths = {
    "f15-orig": {freeze:"local", mos:"demo", gem20:"api", sonic:"api", gpt4o:"api"},
    f3: {rt15:"api", gem25:"api", gem31:"api", grok:"api", cascadef:"cascade"},
    interaction: {gptlive:"rebuilt", rt21:"api", gem31:"api", moska:"local", pers:"local", freeze:"local", cascadei:"simulated"},
    joi: {gptlive:"wall", rt15:"ticks", rt2:"ticks", gem38:"ticks", grok3:"ticks"},
    act: {freeze:"local", mini:"local", mos:"local", pers:"local", q35:"api", grok:"api", rt21:"api", gem25:"api"},
    multi: {gptlive:"api", gem38:"api", step:"api", mini:"h100", vuns:"h100"},
    mtalk: {human:"human"},
    ttfa: {gem4:"api"}
  };
  function pathFor(run, id) {
    if (run.family === "f3" && !["f3-orig","f3-latencies"].includes(run.id)) return "unspecified";
    return (paths[run.id] || paths[run.family])?.[id] || "unspecified";
  }
  const pathNames = {
    local:["Locally served model", "本地推理服务"],
    demo:["Official demo server, host unspecified", "官方演示服务，部署位置未披露"],
    api:["Hosted API", "托管 API"],
    rebuilt:["Hosted API, reconstructed client arrival times", "托管 API，以分块抵达时间重建客户端时间线"],
    wall:["Hosted API, continuous real-time audio", "托管 API，连续实时音频"],
    ticks:["Hosted API, pausable simulated clock (0.2 s ticks)", "托管 API，可暂停的模拟时钟（步长 0.2 秒）"],
    h100:["Local duplex inference on one NVIDIA H100", "本地全双工推理，单张 NVIDIA H100"],
    simulated:["Offline cascade, simulated reply clock", "离线级联系统，使用模拟回复时钟"],
    cascade:["Cascaded speech recognition, reasoning and synthesis", "语音识别、推理、合成级联系统"],
    human:["Recorded human reference", "录制的人类参照"],
    unspecified:["Deployment path not established for this row", "本条结果的部署路径尚未核实"]
  };
  const protocolNotes = {
    "f15-orig":["English controlled overlaps: 200 interruption prompts, 99 listener acknowledgments, 100 side-talk and 100 background utterances. GPT-4o classifies the ASR transcript. Silero VAD supplies stop and response boundaries.", "英语受控重叠语音。设计含 200 条打断、99 条附和、100 条旁人交谈和 100 条背景人声。GPT-4o 按转写内容分类，Silero VAD 确定停声和回复边界。"],
    "f15-qwen":["Public FDB v1.5 panel in Qwen Table 10. Respond and Resume are separate outcomes. Stop and response time have different boundaries. Per-model effective trial counts and the client path are unconfirmed.", "Qwen 表 10 的公开 FDB v1.5 部分。回应新请求与继续原话题是两种结果。停声与回复使用不同计时边界。逐模型有效样本数和客户端路径尚未核实。"],
    "f15-venus":["Table 6 separates newly evaluated systems from attributed results. Atlas indexes the three newly reported rows. Exact replay settings and effective counts for each model are unconfirmed.", "表 6 区分本报告评测与转引结果。本站收录其中三条本报告的结果。各模型的回放设置及实际分母尚未核实。"],
    "f10-qwen":["Table 10 separates synthetic and Candor pauses from completed Candor turns. Reply latency is conditional on the system taking the turn.", "表 10 区分合成语音停顿、Candor 停顿和 Candor 完整话轮结束。仅对接话的样本计算回复延迟。"],
    f3:["Original FDB v3: 100 recordings, 12 speakers, common input through LiveKit and deterministic local mock tools. Strict Pass@1 requires exactly the expected calls and correct arguments. Argument correctness uses a semantic judge.", "FDB v3 原论文用 12 名说话者的 100 条录音，通过 LiveKit 输入各系统，本地模拟工具给出确定性响应。严格 Pass@1 要求调用集合完全正确、参数全对，参数正确性由语义裁判判定。"],
    "f3-qwen":["Upper panel of Table 11 uses public FDB v3. The lower panel uses Qwen's own dataset. Exact grader version, prompts and effective counts for a cross-report match are unconfirmed.", "表 11 上半部分为公开 FDB v3，下半部分为 Qwen 自建数据。做跨报告比较所需的裁判版本、提示词及实际分母尚未核实。"],
    "f3-venus":["Table 7 evaluates two Venus front ends on FDB v3. Exact grader version, prompts and effective counts for a cross-report match are unconfirmed.", "表 7 在 FDB v3 上评估两个 Venus 前端。做跨报告比较所需的裁判版本、提示词及实际分母尚未核实。"],
    interaction:["Client-side grading with VAD and word timestamps. The reply window runs from 50 ms before the last word ends to 2.5 s after. Groundedness uses a Gemini 2.5 Flash majority vote across three judgments. Excluded probes and graded timing items vary by system.", "客户端按 VAD 和词时间戳评分。接话窗口为末词结束前 50 毫秒至结束后 2.5 秒。对话事实通过率采用 Gemini 2.5 Flash 三次多数判定。不同系统剔除的核查题与获评的时机试题可能不同。"],
    joi:["140 English cases per service, 80 tools and common reporting instructions. Single- and multi-tool loads, answer scheduling and simulated tool durations affect the event being timed.", "每个服务 140 个英语用例、80 种工具，使用共同的播报要求。单工具或多工具负载、回答调度与模拟工具执行时间都会影响所计时的事件。"],
    act:["English and Chinese, with behavioral success graded by scenario and instruction condition. Interruption uses only trials in which the agent is speaking. Active silence uses its silence criterion alone.", "覆盖中英文，按场景和指令条件判定行为成功。真实打断只计模型正在说话的有效试验。主动沉默仅按沉默要求判定。"],
    multi:["120 agent scenarios, three repeats. Eligibility depends on the agent creating an observable opportunity. START and STOP use different positive and negative events. Output is measured on a virtual playout timeline.", "120 个代理场景，每种探测重复三次。仅在模型形成可观察机会时计入。START 与 STOP 各有自己的正负事件，以虚拟播放时间线测量输出。"],
    mtalk:["104 recorded bilingual group conversations. The reported rubric covers general quality, group interaction and designated roles. Human speech provides a reference.", "104 段录制的中英多人对话。原量表涵盖一般质量、多人互动和指定角色。真人发言提供参照。"],
    vislive:["Streaming video evaluation: read each dataset, access mode and metric separately, including accuracy, PAUC and probe-mode accuracy.", "流式视频评测按数据集、访问方式和指标分别比较，包含准确率、PAUC 和探测模式准确率。"],
    visoff:["Offline video evaluation provides the complete sample. Each score uses the original dataset's criteria.", "离线视频评测提供完整样本，每个分数使用该数据集自己的标准。"],
    ttfa:["Google's launch result gives time to first audio. The methods describe the Artificial Analysis speech-speed evaluation. Only one numerical result is indexed for this endpoint.", "Google 发布结果提供首段音频延迟。方法说明引用 Artificial Analysis 语音速度测试。本站仅收录一个该端点的确切数值。"],
    tau:["Vendor-reported Tau Voice v2 completion. High thinking is specified for Gemini 4 Live. An equivalent setting for the comparator is unconfirmed.", "厂商报告的 Tau Voice v2 任务完成成绩。Gemini 4 Live 明确采用高思考档。对照版本的对应设置尚未核实。"]
  };
  // Stable English keys refer to primary sources in the shared dataset.
  const sourceIds = {
    "f15-qwen":["f15"], "f15-venus":["f15"], "f10-qwen":["f10method"],
    "f3-qwen":["f3"], "f3-venus":["f3"], "f3-latencies":["f3"],
    interaction:["ibsetup","ibcriteria","ibtiming"], joi:["joisetup","joidefs"],
    multi:["mptsetup","mptconditions"], mtalk:["mtrubric"], ttfa:["gemreport"], tau:["gemreport"]
  };
  function conditionSources(run, modelId, zh = false) {
    if (!run) return [];
    const dataSources = globalThis.DUPLEX_ATLAS?.sources || {};
    const ids = [run.citation, ...(sourceIds[run.id] || sourceIds[run.family] || [])];
    if (modelId === "mini") ids.push("cpmrtf");
    const sources = [...new Set(ids)].map(id => dataSources[id]).filter(Boolean);
    function add(name, url) {
      if (!sources.some(item => item.url === url)) sources.push({name:pick(name,zh),url});
    }
    if (isIB(run)) add(["InteractionBench · protocol limitations","InteractionBench · 实验条件与局限"],"https://arxiv.org/html/2611.02430v1#S7");
    if (run.family === "multi" && !dataSources.mptconditions) add(["MultiPartyTurnBench · agent configuration and clocks","MultiPartyTurnBench · 代理配置与时钟"],"https://arxiv.org/html/2610.20172v1#A7");
    if (modelId === "mos" && run.id === "f15-orig") add(["Moshi · authors' deployment measurements","Moshi · 作者的部署实测"],"https://github.com/kyutai-labs/moshi");
    return sources;
  }
  function describe(run, modelId, zh = false) {
    const row = findRow(run, modelId);
    if (!row) return [];
    const path = pathFor(run,modelId);
    const fields = [];
    const field = (en, cn, val) => fields.push([zh ? cn : en, val]);
    const note = protocolNotes[run.id] || protocolNotes[run.family];
    if (note) field("Task and scoring", "任务与评分", pick(note,zh));
    field("Deployment", "部署路径", pick(pathNames[path],zh));
    if (row.setup) field("System as tested", "受测配置", row.setup);
    if (row.cohort) field("Reported condition", "原文标注的条件", row.cohort);
    if (isIB(run)) {
      if (Number.isInteger(groundingCounts[modelId])) field("Groundedness denominator","对话事实题分母",zh ? "表 8 中该系统有 "+groundingCounts[modelId]+" 道可评分题，原设计共 52 道。" : "Table 8 scores "+groundingCounts[modelId]+" of 52 planned probes for this system.");
      if (ibPrompts[modelId]) field("Service path","服务路径",zh ? "三种托管服务使用同一代理与文本指令。客户端用时包含网络和缓冲。" : "The three hosted services used one proxy and the same text instruction. Client times include network and buffering.");
      if (modelId === "gptlive") field("Clock calibration","时钟校验",zh ? "作者仅在此服务测得代理与缓冲导致的时差中位数 1.47 秒，适用于该组时机试验。" : "For this service the authors measured a median 1.47 s offset from network and proxy buffering in the timing items.");
    }
    if (path === "h100") field("Streaming setup", "流式推理",zh ? "单张 H100、16 kHz 输入、1 秒因果分块、按音频流计时。此实验的推理精度、负载及软件栈版本尚未核实。" : "One H100, 16 kHz input, 1 s causal chunks and a stream-time clock. Precision, load and inference-stack version for this experiment are unconfirmed.");
    else if (run.metrics.some(isTimeMetric)) {
      let detail;
      if (path === "rebuilt" || path === "api" || path === "wall" || path === "ticks") {
        detail = ["Provider hardware, load and a route-matched network trace are unconfirmed for this measurement.", "该项测量的服务端硬件、负载与同网络路径的对照记录尚未核实。"];
      } else if (path === "simulated") {
        detail = ["The cascade's clock adds 0.5 s endpointing and 0.7 s processing by construction.", "级联时间线按设定加入 0.5 秒端点检测与 0.7 秒处理时间。"];
      } else {
        detail = ["Accelerator model and count, actual inference precision, runtime and load are unconfirmed for the reported timing.", "原表计时使用的加速卡型号与数量、实际推理精度、运行时与负载尚未核实。"];
      }
      field("Timing controls","计时条件",pick(detail,zh));
    }
    if (modelId === "mini") field("Hardware evidence","硬件证据",zh ? "MiniCPM-o 4.5 原论文表 12 按硬件、框架与精度实测实时因子 RTF。此证据仅适用于所报告的流式工作负载。" : "MiniCPM-o 4.5 Table 12 measures streaming real-time factor by hardware, framework and precision. It applies to the reported workload.");
    if (modelId === "mos" && run.id === "f15-orig") field("Hardware evidence","硬件证据",zh ? "Moshi 作者另报 L4 上系统延迟最低 200 毫秒。FDB 使用演示服务，缺少把该数值换算为此处打断停声时间的标定。" : "Moshi's authors separately report overall latency as low as 200 ms on L4. The FDB demo-server result lacks a calibration connecting that measure to interruption stop time.");
    return fields;
  }

  // A cohort must be explicitly documented for this experiment and timing
  // endpoint. Empty legacy cohort labels carry no comparability information.
  function timingGroup(run, modelId, metricId = "stop") {
    if (!isTimeMetric(metricId) || !hasMeasurement(run,metricId,modelId)) return null;
    const groups = run.verifiedTimingGroups || [];
    const group = groups.find(g => g.id && g.metric === metricId && g.models?.includes(modelId) && g.source &&
      g.clock && g.boundary && g.workload && g.load &&
      ((g.path === "local" && g.hardware && g.precision && g.runtime) ||
       (g.path === "service" && g.client && g.route && g.window)));
    return group ? run.id + "/" + metricId + "/" + group.id : null;
  }
  const labels = {matched:["Matched protocol","协议条件可比"], conditional:["Conditional comparison","附条件比较"],
    different:["Different conditions","条件不同"], insufficient:["Insufficient evidence","条件证据不足"]};
  function verdict(status,en,cn,zh) {
    return {status,label:pick(labels[status],zh),reason:zh ? cn : en};
  }
  function hasMeasurement(run,metric,model) {
    const row = findRow(run,model);
    return !!row && Number.isFinite(row.values[run.metrics.indexOf(metric)]);
  }
  function compare(run, metric, a, b, zh = false) {
    const say = (s,en,cn) => verdict(s,en,cn,zh);
    if (!hasMeasurement(run,metric,a) || !hasMeasurement(run,metric,b)) return say("insufficient","Both rows need a reported value for this measure.","两行均需有该指标的原始数值。");
    if (a === b) return say("matched","Both selections identify the same reported measurement.","两侧选中的是同一条实测记录。");
    const pa = pathFor(run,a), pb = pathFor(run,b);
    if (isTimeMetric(metric)) {
      const ga = timingGroup(run,a,metric), gb = timingGroup(run,b,metric);
      if (ga && ga === gb) return say("matched","Both timings share a verified workload, boundary, clock and deployment cohort.","两条用时有相同工作负载、起止点、时钟及经核实的部署条件。");
      if (ga && gb) return say("different","These verified timing cohorts have different benchmark conditions.","两条用时属于不同的已核实计时条件组。");
      if (pa !== pb && ![pa,pb].some(p => p === "unspecified" || p === "demo")) return say("different","The reported deployment paths or clocks differ. The two times describe their respective systems.","两条记录的部署路径或时钟不同，用时分别描述各自系统。");
      if (pa === pb && pa === "ticks") return say("conditional","Both services use the same 0.2 s simulation steps. Tool scheduling and reasoning settings differ. These durations describe simulated interactions.","两个服务使用同一 0.2 秒模拟步长。工具调度和推理设置存在差异。用时描述模拟交互过程。");
      if (pa === pb && pa === "api" && isIB(run)) return say("conditional","Both use the study proxy and client-arrival clock. Provider paths, detection settings and eligible responses vary.","两者使用同一代理和客户端抵达时钟。提供商网络路径、检测设置与纳入回复可能不同。");
      if (pa === pb && pa === "h100") return say("conditional","Both use one H100, the same audio and stream-time clock. Precision, runtime and response selection still affect interpretation.","同为单张 H100、相同音频与流时钟，推理精度、软件栈和纳入的回复仍影响解读。");
      return say("insufficient","The source does not establish a matched inference environment or a controlled service path for this endpoint.","原文资料不足以核实该指标在相同推理环境或受控服务路径下测得。");
    }
    if (run.id === "f15-orig") return say("matched","Same study, overlap scenario, audio protocol and response classifier. Scores compare the tested systems on this behavior.","同一实验、重叠场景、音频协议与应答分类器，可比较两个受测系统在此行为上的结果。");
    if (run.id === "f3-orig") return say("matched","Same recordings, tools, grading rule and LiveKit harness. Compare task outcomes for the evaluated service configurations.","共用录音、工具、判定规则与 LiveKit 框架，可比较所列服务配置的任务结果。");
    if (isIB(run)) {
      if (metric === "ground" && a !== "gptlive" && b !== "gptlive" && ibPrompts[a] && ibPrompts[b] && groundingCounts[a] === 52 && groundingCounts[b] === 52)
        return say("matched","Both received the same hosted instruction and all 52 probes, with one majority-vote grading rule.","两者使用相同托管服务指令，均覆盖全部 52 道事实核查题，采用同一多数判定规则。");
      if (metric === "ground") return say("conditional","The rubric uses the same judge, but eligible probes, prompts or reasoning back ends can differ. Check each system's denominator.","采用同一裁判与量表，可评分题、指令或推理后端可能不同。请对照两行的分母。");
      if (["ibInterruptPass","ibYield","ibUserBcPass","ibDerail"].includes(metric)) return say("conditional","The driver used different interruption injection points or backchannel rotations across systems.","各系统的打断注入时点或附和语轮换存在差异。");
      if (metric === "ibTurnPass" || metric === "timing") {
        if ([pa,pb].includes("simulated") && pa !== pb) return say("different","One timeline uses an imposed offline delay. The other measures live audio.","一方时间线使用预设的离线延迟，另一方测量实时音频。");
        return say("conditional","The same reply window is graded, but clocks, VAD, network paths and included trials vary by system.","按相同回复窗口评分。时钟、VAD、网络路径和纳入的试验可能因系统而异。");
      }
      return say("conditional","A common scenario and grading rubric are reported. System instructions, backend and scorable runs can differ.","使用共同场景及评分规则。模型指令、后端与实际可评样本可能不同。");
    }
    if (run.family === "multi" || (run.family === "act" && metric === "userN"))
      return say("conditional","Only trials with an observable opportunity enter this measure, so systems can have different denominators.","只有形成可观察机会的试验才计入该指标，各系统的分母可能不同。");
    if (isJoi(run)) return say("conditional","Case definitions and tools match. Reasoning, parallel calls, delivery scheduling and clocks are service specific.","用例与工具相同。推理、并发调用、交付调度和时钟取决于具体服务。");
    if (run.family === "tau") return say("insufficient","An equivalent thinking setting for the two services is unconfirmed.","目前无法核实这两个服务采用等效的思考档位。");
    if (run.family === "mtalk" && pa !== "human" && pb !== "human")
      return say("matched","Same recorded group-conversation benchmark, language slice and role rubric for this reported measure.","此指标使用相同的录制多人对话评测、语言分组与角色评分规则。");
    if (run.family === "act") return say("matched","Compare the same graded behavior and instruction condition in the bilingual panel.","此列比较双语结果中同一行为、同一指令条件下的成绩。");
    return say("conditional","Both figures appear in one source under the same metric. Identical effective samples and all evaluator settings are unconfirmed.","同一来源报告了此指标。逐模型有效样本及全部评测设置的一致性尚未核实。");
  }
  function compareAcross(ra,ma,a,rb,mb,b,zh=false) {
    const say = (s,en,cn) => verdict(s,en,cn,zh);
    if (!hasMeasurement(ra,ma,a) || !hasMeasurement(rb,mb,b)) return say("insufficient","One selection has no indexed measurement.","至少一项选择没有已收录的实测值。");
    if (ra.id === rb.id && ma === mb) return compare(ra,ma,a,b,zh);
    if (ma !== mb || ra.family !== rb.family) return say("different","These selections use different measures or protocols. Check the event, statistic and denominator in each source.","所选结果的指标或协议不同，请分别查看原文的事件定义、统计量和分母。");
    if (isTimeMetric(ma)) return say("insufficient","The reports share a metric name. A common clock, deployment path, workload and hardware or validated endpoint-specific calibration have not been established.","两份报告使用同名指标。共同的时钟、部署路径、工作负载、硬件或针对该端点验证过的标定关系尚未核实。");
    return say("conditional","The protocol and measure agree across reports. Verify the tested samples, effective denominators, judge and system setup before comparing values.","两份报告的协议与指标相同。比较时还需核实测试样本、实际分母、裁判与受测系统设置。");
  }
  return {describe,compare,compareAcross,conditionSources,timingGroup,isTimeMetric};
})();
