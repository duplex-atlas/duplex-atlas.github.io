# Duplex Atlas roadmap

[English](#english) · [中文](#中文)

## English

### V1 · Public evidence · Live

[Duplex Atlas](https://duplex-atlas.github.io/) compares public results for named releases and settings. [Source labels and review decisions](https://duplex-atlas.github.io/#evidence-policy) document who reports each measurement. The same formula applies across reporting teams. Each provider measurement needs an independent test of the same model, dataset and metric. Matched independent measurements in the same setting take precedence. [Held settings](https://duplex-atlas.github.io/#verification) retain their public evidence and provisional calculations. An independent reproduction badge applies to a specific measured outcome and has zero score weight. The [release protocol](research/protocol.md) governs updates.

### V2 · Private held-out evaluation · Planned

The goal is to run the models on a common test set that developers cannot tune against in advance. This is a design proposal. No V2 scores, access arrangements or launch date have been announced.

1. **Define the test before seeing results.** Publish the behaviors, scoring code, language and scenario mix, failure policy, uncertainty calculation, comparison rules and sample-size rationale. Include separate tests for stopping speech, responding to a changed request and remembering what the user actually heard. Release practice examples that never enter the hidden set.
2. **Protect the test set.** Use material cleared for evaluation. Keep prompts, audio, answer keys, raw transcripts, per-item traces and access credentials outside the public repository, Pages assets, issues and CI logs. Limit access and record each test-set version. Document what hosted providers receive and how retention is handled before sending any audio. Retire exposed items and use fresh holdouts.
3. **Run comparable configurations.** Pin public API snapshots or weight revisions, tools, decoding, reasoning mode and audio paths. Match hardware and precision for open-weight comparisons. Measure quality and timing on the same serving configuration. Report latency separately in seconds with its clock boundaries. Document endpoint drift and separate incomparable runs.
4. **Make test selection auditable.** Freeze a version commitment and trial plan before testing. Randomize scenario order and log every attempt, timeout, retry and exclusion. Keep a held-out audit split for disputed results. Use blinded review for subjective judgments. Publish aggregate denominators, failure counts, uncertainty, limitations and corrected results by version.
5. **Pilot and compare.** Start with a small set of public models that have V1 measurements. Check repeatability, rater agreement, rank stability and how well frozen V1 estimates predict V2 measurements. Publish V2 as a separate track. Any eventual change to V1 needs a public method revision, a sensitivity analysis and a rank comparison.

The public [evidence form](https://github.com/duplex-atlas/duplex-atlas.github.io/issues/new?template=public-evidence.yml) accepts links to public results only. Keep proposed private cases out of that form.

## 中文

### V1 · 公开评测汇总 · 已上线

[Duplex Atlas](https://duplex-atlas.github.io/zh/) 按模型版本和受测配置汇总公开结果。[来源与复核页](https://duplex-atlas.github.io/zh/#evidence-policy) 说明各项数据由谁报告。厂商自测、第三方实测使用相同的准入和计分规则。独立复现认证只覆盖具体实测项，不加分。后续更新按[发布流程](research/protocol.md)执行。

### V2 · 私有留出测试集 · 规划中

计划使用统一测试集直接测试模型，降低开发阶段针对测试题优化的可能。以下是设计草案，尚未发布 V2 成绩、接入安排或上线日期。

1. **先定规则。** 测试前公开行为定义、评分代码、语种与场景构成、失败处理、不确定性、可比条件和样本量依据。将是否停声、能否接对新请求、是否记得用户实际听到的内容分开测。公开练习样例与隐藏测试集完全分离。
2. **保护测试集。** 使用具备评测授权的材料。私有题目、音频、答案、原始转写、逐题轨迹和密钥均留在公开仓库、网页、议题及持续集成日志之外。限制访问并记录版本。调用托管服务前明确发送内容和留存条件。发现泄漏就停用相关样本并轮换。
3. **统一配置。** 固定公开接口快照或权重版本，记录工具、解码、思考档和音频链路。开放权重模型对齐硬件与精度。同一服务配置下同时测质量和时延。时延用秒单列并公开计时边界。记录服务更新，不可比的配置分开展示。
4. **可复核。** 开测前锁定测试集版本摘要与试验计划，随机安排场景，记录每次尝试、超时、重试和剔除。另留争议复核样本。主观判断采用盲评。按版本公开汇总分母、失败数、不确定性、局限及更正记录。
5. **小规模试点。** 先挑选有 V1 实测的公开模型，检查重复性、评审一致性、排名稳定性，以及事先冻结的 V1 估计能否预测 V2 实测。V2 先单列。未来若调整 V1，先公开方法版本、敏感性分析及排名变化。

[公开评测提交表](https://github.com/duplex-atlas/duplex-atlas.github.io/issues/new?template=public-evidence.yml)仅接收公开结果链接，请勿向表单提交私有测试样本。
