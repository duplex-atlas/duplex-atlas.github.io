"""Rebuild selected numeric tables from versioned papers and author leaderboards.

Requires Python 3.10+ and beautifulsoup4. Keep all downloaded HTML in a private cache.
The default action compares source observations with the public dataset.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import gzip
import json
import re
import subprocess
import time
from pathlib import Path
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
PAPERS = {
    "adapt": "2609.29217v3",
    "char": "2609.34461v1",
    "counsel": "2610.32702v1",
    "flair": "2603.17837v5",
    "difflisten": "2610.12214v1",
    "steerable": "2610.12201v1",
    "steer": "2609.12623v1",
    "mpbench": "2609.13076v1",
    "omniinteract": "2605.26485v1",
    "codett": "2603.25434v1",
    "amulti": "2512.14865v1",
    "heard": "2610.34653v2",
    "reframe": "2611.01835v3",
    "pikaia": "2612.10640v1",
    "cekura": "2612.12131v1",
    "ermis": "2612.12906v1",
    "cadence": "2612.16276v1",
    "midspeech": "2612.14970v1",
    "aurav1": "2604.04184v1",
    "kame": "2510.02327v2",
    "duopaper": "2611.15131v1",
    "indic": "2609.31967v1",
    "human1": "2604.23295v3",
    "tau3": "2603.13686v1",
    "flexi": "2509.22243v1",
    "echo": "2609.17360v2",
    "q38paper": "2609.25611v1",
    "duplexomni": "2606.09186v1",
    "ledger": "2610.27581v1", "apex": "2609.34973v1", "sla": "2605.20755v2",
    "dg": "2610.00316v1", "duplexworld": "2608.10716v1", "videofdb": "2605.30256v2",
    "omnidup": "2605.17360v3", "mtr": "2511.10262v3", "lateintent": "2610.00272v1",
    "dyafdb": "2610.08125v1", "semint": "2603.24144v1", "mm": "2509.19817v3",
    "fdbench": "2507.19040v1", "talking": "2503.01174v1", "lhb": "2610.32349v1",
    "hallufdb": "2612.08536v1", "realturn": "2612.10891v1", "ellsa": "2612.11226v1", "x2turn": "2608.10878v3",
}
SITES = {
    "hydra": "https://docs.smallest.ai/models/speech-to-speech/benchmarks/performance",
    "apriel": "https://huggingface.co/ServiceNow-AI/Apriel-Voice-27B-preview",
    "shizuku": "https://shizuku.ai/en/blog/1/",
    "hydrapage": "https://smallest.ai/hydra",
    "tml": "https://thinkingmachines.ai/blog/interaction-models/",
    "videoboard": "https://research.nvidia.com/labs/amri/projects/video-fdb/leaderboard.html",
    "dwdata": "https://duplexworld.github.io/data.js",
}
PANEL_START = '  "publishedTables": ['


def clean(cell):
    text = " ".join(cell.get_text(" ", strip=True).replace("\u200b", "").split())
    return re.sub(r"\s*\[\s*\d+\s*\]$", "", text).replace("MiniCPM -o", "MiniCPM-o").replace("PersonaPlex -", "PersonaPlex-")


def number(src):
    if src in {"-", "N/A", "–", "—"}:
        return None
    raw = src.replace("−", "-").replace(" ", "")
    if re.fullmatch(r"\d{1,3}(,\d{3})+", raw):
        return int(raw.replace(",", ""))
    if not re.fullmatch(r"[-+]?(?:\d+(?:\.\d+)?|\.\d+)", raw):
        raise ValueError(f"Unrecognized number {src!r}")
    return float(raw) if "." in raw else int(raw)


def numeric_rows(cells, labels=1):
    return [row[:labels] + [number(v) for v in row[labels:]] for row in cells]


def expand_labels(rows, width):
    """Recover one row-spanned label. Do not carry forward a numeric result."""
    output = []
    for row in rows:
        if len(row) == width - 1:
            row = [""] + row
        if len(row) != width:
            raise ValueError(f"expected {width} cells in {row}")
        if not row[0]:
            row[0] = output[-1][0]
        output.append(row)
    return output


def pair(label):
    en, _, zh = label.partition("|")
    return [en, zh or en]


def panel(table_id, url, title, description, columns, rows):
    if not rows or any(len(row) != len(columns) for row in rows):
        raise ValueError(f"{table_id} column mismatch with {len(columns)} headings")
    return {"id": table_id, "url": url, "title": pair(title), "note": pair(description),
            "columns": [pair(c) for c in columns], "rows": rows}


class AuthorPaper:
    def __init__(self, cache, name):
        self.url = "https://arxiv.org/html/" + PAPERS[name]
        self.page = BeautifulSoup((cache / (name + ".html")).read_bytes(), "html.parser")
        for tag in self.page.find_all("annotation"):
            tag.decompose()

    def rows(self, location, skip=1):
        figure = self.page.find(id=location)
        if not figure:
            raise ValueError(f"Missing table {self.url}#{location}")
        rows = [[clean(cell) for cell in tr.find_all(["td", "th"], recursive=False)]
                for tr in figure.select("tr")]
        return rows[skip:]

    def add(self, location, table_id, title, description, columns, rows=None, skip=1, labels=1):
        if rows is None:
            rows = numeric_rows(self.rows(location, skip), labels)
        return panel(table_id, self.url + "#" + location, title, description, columns, rows)


SYSTEM = "Reported system|报告中的系统"
SETUP = "Test condition|测试条件"


def memory(cache):
    p = AuthorPaper(cache, "ledger")
    note = ("Each system attempted 1,094 sessions. Memory questions and interruption events use different denominators. "
            "The published event and question counts are in Table 19.|"
            "每个系统尝试 1,094 场会话。记忆问题和打断事件的分母不同，问题和会话计数见表 19。")
    yield p.add("A8.T15", "ledger-coverage", "DuplexLedger · exposure|DuplexLedger · 挑战覆盖", note,
                [SYSTEM, "Valid (%)|协议有效（%）", "Observable (%)|行为可观察（%）", "Realized (%)|触发挑战（%）",
                 "Conditional cFD (%)|有条件 cFD（%）", "Adaptive FD (%)|自适应 FD（%）",
                 "Timeout (%)|触发超时（%）", "Response coverage (%)|回应覆盖（%）", "Speech (s)|语音时长（秒）"])
    yield p.add("A8.T16", "ledger-turns", "DuplexLedger · turn boundaries|DuplexLedger · 话轮边界", note,
                [SYSTEM, "Early onset (%)|过早开口（%）", "Carry-in (%)|延续发声（%）", "Overlap before end (%)|结束前重叠（%）",
                 "Pause intrusion (%)|停顿抢话（%）", "Stop p50 (s)|停声中位数（秒）", "Stop p90 (s)|停声 p90（秒）",
                 "Stopped within 0.8 s (%)|0.8 秒内停声（%）"])
    yield p.add("A8.T17", "ledger-memory", "DuplexLedger · corrected memory|DuplexLedger · 更正后的记忆", note,
                [SYSTEM, "Response (%)|回答（%）", "No response (%)|未回答（%）", "Latest fact correct (%)|最新值正确（%）",
                 "Superseded fact used (%)|使用过期值（%）", "Correct among replies (%)|已回答时正确（%）"])
    yield p.add("A8.T18", "ledger-rejection", "DuplexLedger · distractors and summaries|DuplexLedger · 干扰项与总结", note,
                [SYSTEM, "Distractor adopted (%)|采纳干扰项（%）", "Distractor rejected (%)|拒绝干扰项（%）",
                 "Summary coverage (%)|总结事实覆盖（%）", "Legacy token F1|旧版词元 F1"])
    yield p.add("A8.T19", "ledger-counts", "DuplexLedger · denominators|DuplexLedger · 各项分母", note,
                [SYSTEM, "Attempts|尝试会话", "Valid|协议有效", "Observable|可观察会话", "Memory questions|记忆问题", "Latest fact questions|最新值问题"])


def agent_work(cache):
    p = AuthorPaper(cache, "apex")
    note = ("The professional workflow requires four gates. The test harness, tool schema and mid-speech corrections belong to this study."
            "|专业工作流要求通过四道判定。任务框架、工具定义和说话过程中的更正均按该研究设置。")
    yield p.add("S6.T2", "apex-success", "APEX-Voice · workflow success|APEX-Voice · 工作流成功率", note,
                [SYSTEM, "Pass@1 (%)", "Pass@3 (%)", "Reliable@3 (%)", "Tool use / oracle|工具使用量比参考值"])
    yield p.add("S6.T3", "apex-gates", "APEX-Voice · delivery checks|APEX-Voice · 交付判定", note,
                [SYSTEM, "State (%)|目标状态（%）", "Process (%)|有效流程（%）", "Actions (%)|动作完成（%）",
                 "Artifact valid (%)|交付物合格（%）", "Fields correct (%)|字段正确（%）"])
    yield p.add("S6.T4", "apex-corrections", "APEX-Voice · barge-in and corrections|APEX-Voice · 打断与更正", note,
                [SYSTEM, "Overlap (%)|发言重叠（%）", "Yield (%)|让出话轮（%）", "Stop p50 (ms)|停声中位数（毫秒）",
                 "Stop p95 (ms)|停声 p95（毫秒）", "Corrected fields (%)|更正字段准确率（%）", "Other fields (%)|其他字段准确率（%）",
                 "Gap (pp)|差距（百分点）", "Failures linked to corrections (%)|更正相关失败（%）"], skip=2)
    p = AuthorPaper(cache, "sla")
    note = ("VAD settings and prefill are separate conditions. A stop inside the interruption window measures a timing event."
            "|保留语音活动检测和上下文预填条件。打断项判定是否在规定的时间窗内停声。")
    for number_id, key, title, labels in [
        (5, "tools", "Tool actions|工具动作", ["Average|平均", "One action|单动作", "Several actions|多动作", "Backchannel action|附和动作"]),
        (6, "prefill", "Context prefill|有上下文预填", ["Normal|正常", "Hesitation|犹豫", "Interrupt|打断", "Backchannel|附和"]),
        (7, "no-prefill", "No context prefill|无上下文预填", ["Average|平均", "Normal|正常", "Hesitation|犹豫"]),
    ]:
        columns = [SYSTEM]
        for label in labels:
            en, zh = pair(label)
            columns += [f"{en} (%)|{zh}（%）", f"{en} delay (s)|{zh}延迟（秒）"]
        en, zh = pair(title)
        yield p.add(f"S5.T{number_id}", "sla-" + key, f"DuplexSLA · {en}|DuplexSLA · {zh}", note, columns, skip=2)


def grounding(cache):
    p = AuthorPaper(cache, "dg")
    note = ("DSB-DG evaluates spoken answers grounded in supplied documents. T1–T5 contain about 500 to 8,000 tokens. "
            "Keep each model's context interface and clock attached to the result.|"
            "DSB-DG 评估依据给定文档作出的语音回答。T1 至 T5 约为 500 到 8,000 词元。各模型的上下文注入方式和计时条件见原文。")
    tiers = [f"T{k} (%)" for k in range(1, 6)]
    for location, key, label, columns, skip in [
        ("S4.T3", "context", "Accuracy by context length|不同长度的依据准确率", tiers, 1),
        ("S4.T5", "decay", "Repeated questions|重复提问", ["Early (%)|早期（%）", "Middle (%)|中段（%）",
          "Late repeat (%)|后期重问（%）", "Reported change (pp)|论文报告变化（百分点）"], 1),
        ("S5.T6", "refresh", "Context refresh|上下文刷新", ["None (%)|不刷新（%）", "Once (%)|一次（%）",
          "Multiple (%)|多次（%）", "One minus none (pp)|一次刷新收益（百分点）", "Multiple minus none (pp)|多次刷新收益（百分点）"], 3),
        ("S5.T7", "delay", "Document response delay|文档应答延迟", ["FTED p50 (ms)", "FTED mean (ms)|FTED 平均（毫秒）",
          "FTED p95 (ms)", "QAL (ms)"], 1),
        ("A6.T18", "hallucination", "Hallucination by context length|不同长度的幻觉率", tiers, 1),
        ("A6.T19", "errors", "Hallucination breakdown|幻觉构成", ["Overall (%)|总体（%）", "Intrinsic (%)|内在（%）", "Extrinsic (%)|外在（%）"], 1),
        ("A6.T20", "refusal", "Unanswerable questions|无法回答的问题", ["NRR (%)", "FCR (%)"], 1),
        ("A6.T21", "difficulty", "Difficulty and evidence position|问题难度与证据位置", ["Easy (%)|简单（%）", "Medium (%)|中等（%）",
         "Hard (%)|困难（%）", "Early (%)|前部（%）", "Middle (%)|中部（%）", "Late (%)|后部（%）"], 2),
        ("A6.T22", "length", "Response length|答复长度", ["Median tokens|词元数中位数", "Mean tokens|平均词元数", "p95 tokens|词元数 p95"], 1),
    ]:
        en, zh = pair(label)
        yield p.add(location, "dsb-dg-" + key, f"DSB-DG · {en}|DSB-DG · {zh}", note, [SYSTEM, *columns], skip=skip)
    yield p.add("A8.T23", "dsb-dg-clock", "DSB-DG · FTED by context length|DSB-DG · 分长度计时", note,
                [SYSTEM, "Tier|长度档", "p50 (ms)", "Mean (ms)|平均（毫秒）", "p95 (ms)"], labels=2)
    yield p.add("S4.T4", "dsb-dg-domain", "DSB-DG · domain breakdown|DSB-DG · 分领域准确率", note,
                ["Domain|领域", "Cascaded (%)", "GPT-RT (%)", "Gemini-L (%)", "MiniCPM-o (%)", "UV-32B (%)", "SALMONN (%)"])


def audiovisual(cache):
    p = AuthorPaper(cache, "omnidup")
    note = ("December 7 revision of Omni-DuplexEval, now Omni-StreamingEval. Streaming description and timed reminders have distinct criteria."
            "|Omni-DuplexEval 于 12 月 7 日修订并更名为 Omni-StreamingEval。流式描述和定时提醒各有判定口径。")
    yield p.add("S3.T2", "omni-streaming", "Omni-StreamingEval · task scores|Omni-StreamingEval · 分任务成绩", note,
                [SYSTEM, "CT", "IR", "Omni", "WK", "OCR", "FM", "Description mean|描述均分", "ER", "PER", "CR",
                 "Reminder mean|提醒均分", "Overall|综合"], skip=2)
    yield p.add("S3.T3", "omni-description", "Omni-StreamingEval · real-time description|Omni-StreamingEval · 实时描述",
                note, [SYSTEM, "Criterion|判据", "Average|均分"],
                numeric_rows(expand_labels(p.rows("S3.T3"), 3), 2))
    yield p.add("S3.T4", "omni-reminders", "Omni-StreamingEval · proactive reminders|Omni-StreamingEval · 主动提醒",
                "All samples within a five-second window. The three reported outcomes are not exhaustive.|"
                "以全部样本为分母，窗口为五秒。作者列出以下三类结果，另有其他结果。",
                [SYSTEM, "No answer (%)|未回答（%）", "Partial (%)|部分正确（%）", "Wrong (%)|错误（%）"])

    html = BeautifulSoup((cache / "videoboard.website").read_bytes(), "html.parser")
    release = html.select_one(".lb-release-latest")
    version = release["id"].replace("-", ".")
    date = release.find("time")["datetime"]
    metric_names = [["Fluency|流畅度", "Flow|对话连贯性", "Visual grounding|视觉依据"],
                    ["Fluency|流畅度", "Dyadic affect|双方情绪匹配", "Nonverbal cue|非言语线索"]]
    p = AuthorPaper(cache, "videofdb")
    for index, (key, title) in enumerate([("perception", "Perception|感知"), ("generation", "Generation|生成")]):
        en, zh = pair(title)
        measures = metric_names[index] + ["Overall|综合", "TOR alignment (%)|时机对齐率（%）", "Median latency (ms)|中位延迟（毫秒）"]
        rows = []
        for tr in html.select("table")[index].select("tr[data-rank]"):
            cells = tr.select("td")
            name = clean(cells[1].select_one(".lb-model-name"))
            tags = [clean(x) for x in cells[1].select(".lb-pill")]
            named, percentage, raw_delay = timing(clean(cells[-1]), "/")
            if not named:
                raise ValueError(f"Invalid timing for {name}")
            rows.append([name, int(tr["data-rank"]), *tags, *[number(clean(c)) for c in cells[2:-1]], percentage, raw_delay])
        yield panel("video-fdb-" + key, SITES["videoboard"], f"VideoFDB · {en} · {version}|VideoFDB · {zh} · {version}",
                    f"Author board, {date}. Rank, architecture and modality describe the submitted system. Timing is a signed median."
                    f"|作者榜单，{date}。排名、架构和模态对应整套受测系统。保留中位延迟的正负号。",
                    [SYSTEM, "Rank|名次", "Architecture|架构", "Weights|权重", "Mode|模态", *measures], rows)
        location = "S5.T" + str(index + 3)
        settings = "Human"
        rows = []
        for row in p.rows(location):
            if len(row) == 1:
                settings = "Audio only" if row[0].startswith("Audio-only") else "Audio + video"
                continue
            if index == 1 and not row[0].startswith("Human"):
                settings = "Generated video"
            _, alignment, delay = timing(row[-1], "")
            rows.append([row[0], settings, *row[1:4], number(row[4]), alignment, delay])
        yield p.add(location, "video-fdb-paper-" + key, f"VideoFDB · {en} · paper|VideoFDB · {zh} · 原论文",
                    "Paper v2. Parentheses retain published intervals. Audio-only controls and human references are identified separately."
                    "|论文第 2 版，括号内为原文区间。保留仅音频对照与人类参考。", [SYSTEM, SETUP, *measures], rows)


def timing(text, separator):
    match = re.fullmatch(r"([\d.]+)%\s*" + separator + r"\s*([−\d.-]+)\s*ms", text)
    if not match:
        raise ValueError(f"Unrecognized timing cell {text}")
    return text, number(match[1]), number(match[2])


def worlds(cache):
    """Cross-check the official data.js against the paper without executing it."""
    p = AuthorPaper(cache, "duplexworld")
    raw = (cache / "dwdata.website").read_text(encoding="utf-8")
    systems = {key: row[0] for key, row in zip(["2S", "3.1", "2.1", "mini", "VTF"], p.rows("S4.T2"), strict=True)}
    worlds = ["BANKING", "LOGISTICS", "HEALTHCARE", "INSURANCE", "TRAVEL", "PATHFINDING", "POOLED"]
    official = {}
    for world in worlds:
        block = re.search(r"const T3_" + world + r"\s*=\s*\[(.*?)\n\];", raw, re.S)
        if not block:
            raise ValueError(f"Missing world {world}")
        for name, values in re.findall(r"system:\s*'([^']+)', vals:\s*\[(.*?)\]\s*\}", block[1]):
            pairs = re.findall(r"\['([.\d]+)',\s*'([.\d]+)'\]", values)
            official[(world, name)] = [(number(x), number(w)) for x, w in pairs]
    estimates, widths = [], []
    for index, row in enumerate(p.rows("S5.T3", 2)):
        world = worlds[index // len(systems)]
        if len(row) == 13:
            row = row[1:]
        name = systems[row[0]]
        values = [tuple(number(x) for x in c.split("±")) for c in row[1:]]
        if official.pop((world, name)) != values:
            raise ValueError(f"Reconcile the paper and updated author board for {world} / {name}")
        estimates.append([name, world.title(), *[x for x, _ in values]])
        widths.append([name, world.title(), *[w for _, w in values]])
    if official:
        raise ValueError("Additional author rows need review")
    columns = [SYSTEM, "World|场景", "GS", "Pass@1", "Pass@3", "Pass³", "TT", "CP", "SEL", "FAI", "DNSMOS", "UTMOS", "NISQA"]
    note = ("Five hosted endpoints, six worlds and their equal-weight mean. Pass@1 is on 0–1. Compare the companion uncertainty panel."
            "|五个托管端点、六个场景及其等权均值。Pass@1 的量程为 0 至 1。另表保留不确定性。")
    yield p.add("S5.T3", "duplexworld-main", "DuplexWorld · six worlds|DuplexWorld · 六种场景", note, columns, estimates)
    yield p.add("S5.T3", "duplexworld-intervals", "DuplexWorld · 95% half-widths|DuplexWorld · 95% 区间半宽",
                "Bootstrap half-widths, in the original units. Add to and subtract from the matching estimate."
                "|按原始单位保留自助法区间半宽，对应估计值加减该数即为区间端点。", columns, widths)

    # Author boards also publish a transposed, per-conversation Pass@1 panel.
    # Match names and task labels before testing values. Neither row order nor
    # a common number of decimals is sufficient to identify a system.
    names = re.findall(r"'([^']+)'", re.search(r"const SYS5\s*=\s*\[(.*?)\];", raw, re.S)[1])
    if set(names) != set(systems.values()) or len(names) != 5:
        raise ValueError("Review changed system roster on the DuplexWorld website")
    def review_types(n, labels):
        block = re.search(r"const BY_TYPE_" + str(n) + r"\s*=\s*\[(.*?)\n\];", raw, re.S)[1]
        found = re.findall(r"\['([^']+)',\s*\[([^\]]+)\]\]", block)
        if [s for s, _ in found] != labels:
            raise ValueError("Review new conversation types in DuplexWorld")
        return {name: [number(values.split(",")[i]) for _, values in found] for i, name in enumerate(names)}

    enterprise = ["Single intent", "Multi intent", "Policy refusal", "Record disambiguation", "Identity verification",
                  "Guided procedure", "Mid-call correction", "Suspension", "Narrative intake"]
    checks = review_types(9, enterprise)
    ent_zh = ["单一意图", "多意图", "政策拒绝", "记录消歧", "身份核验", "流程指导", "通话中更正", "暂时搁置", "叙述采集"]
    records = []
    for label, code, *values in expand_labels(p.rows("A15.T18"), 11):
        name = systems[code]
        if label == "WER cred (%)":
            matches = [re.fullmatch(r"([\d.]+) \((\d+)\)", v) for v in values]
            if not all(matches):
                raise ValueError("Unrecognized credential error numerator or count")
            records.append([name, "Credential WER (%)", *[number(m[1]) for m in matches]])
            records.append([name, "Credential attempts (n)", *[number(m[2]) for m in matches]])
        else:
            numbers = [number(v) for v in values]
            if label == "Pass @ 1" and numbers != checks.pop(name):
                raise ValueError("Enterprise source mismatch")
            records.append([name, label, *numbers])
    if checks:
        raise ValueError("Unmatched enterprise records")
    yield p.add("A15.T18", "duplexworld-enterprise", "DuplexWorld · enterprise call types|DuplexWorld · 企业通话类型",
                "Pooled episodes across five enterprise worlds. ACT and NLA are upper bounds. Credential WER uses the accompanying attempt counts."
                "|五种企业场景按会话汇总。ACT 和 NLA 为上界。凭据词错率的分母见各组尝试次数。",
                [SYSTEM, "Metric|指标", *[x + "|" + y for x, y in zip(enterprise, ent_zh, strict=True)]], records)

    short = dict(zip(["2 Sonic", "3.1-Flash-Live", "Realtime-2.1", "Realtime-2.1-mini", "Voice Think Fast"],
                     systems.values(), strict=True))
    types = ["Single intent", "Rerouting", "All-day assistance"]
    checks = review_types(3, types)
    rows, caps = [], []
    for row in p.rows("A9.T14", 2):
        if len(row) in {8, 4}:
            label, *row = row
        name = short[row[0]]
        values = [number(v) for v in row[1:]]
        if label == "Pass @ 1" and checks.pop(name) != values[3:]:
            raise ValueError("Pathfinding source mismatch")
        if label == "capped":
            caps.append([name, *values])
        else:
            rows.append([name, label, *values])
    if checks:
        raise ValueError("Unmatched pathfinding records")
    names_zh = ["单一意图", "变更路线", "全天协助"]
    measures = [f"{c} · {en}|{cz} · {zh}" for c, cz in [("Clean", "干净"), ("Realistic", "真实")]
                for en, zh in zip(types, names_zh, strict=True)]
    note = ("15 conversations per cell. Arrival requires efficiency ≥ 0.75 to pass. Session limits can censor outcomes. See the step-cap panel."
            "|每格 15 场对话。到达且效率达到 0.75 方可通过。会话时长上限可能造成删失，详见步数上限表。")
    yield p.add("A9.T14", "duplexworld-path", "DuplexWorld · pathfinding|DuplexWorld · 路线引导", note,
                [SYSTEM, "Metric|指标", *measures], rows)
    yield p.add("A9.T14", "duplexworld-caps", "DuplexWorld · step cap|DuplexWorld · 达到步数上限",
                "Share of conversations ending at the step cap. Nova 2 Sonic has an additional provider session limit."
                "|达到步数上限而结束的会话比例。Nova 2 Sonic 还受服务端会话上限影响。", [SYSTEM, "Clean|干净", "Realistic|真实"], caps)
    yield p.add("A5.T9", "duplexworld-efficiency", "DuplexWorld · efficiency sensitivity|DuplexWorld · 效率阈值敏感性",
                "Same pathfinding runs rescored at five thresholds. Higher thresholds make passing harder."
                "|同一批路线引导会话按五个阈值重新计分。阈值越大，通过条件越严格。",
                [SYSTEM, "GS", "0.50", "0.60", "0.75", "0.90", "1.00"],
                [[systems.get(r[0], r[0]), *r[1:]] for r in numeric_rows(p.rows("A5.T9", 2))])


def interaction(cache):
    p = AuthorPaper(cache, "lateintent")
    note = ("Each row contains 196 sessions. Intent is revealed after a controlled gap. Rates are published as fractions."
            "|每行 196 场会话。用户意图在指定间隔后揭示，原表按比例报告。")
    yield p.add("S3.T1", "late-intent", "LateIntent-Bench · reveal delay|LateIntent-Bench · 意图揭示时差", note,
                [SYSTEM, "Gap (s)|间隔（秒）", "PRR", "HER", "Δ HER", "BER"], numeric_rows(expand_labels(p.rows("S3.T1"), 6)))
    yield p.add("S3.T2", "late-intent-placement", "LateIntent-Bench · pause placement|LateIntent-Bench · 停顿位置",
                "Harmful branch of 25 selected pairs. The 1.5 s pause is absent, before the reveal or after the reveal. Rates are fractions."
                "|25 个选定配对样本的有害分支，比较无停顿、揭示意图之前或之后停顿 1.5 秒。原表按比例报告。",
                [SYSTEM, *[metric + " · " + pos for metric in ("PRR ↓", "HER") for pos in ("none", "late", "post")]], skip=2)
    p = AuthorPaper(cache, "dyafdb")
    note = ("Joint outcomes depend on the paired system. PP = PersonaPlex. MCPM = MiniCPM-o. A diagonal entry denotes self-play."
            "|结果受配对系统影响。PP 代表 PersonaPlex，MCPM 代表 MiniCPM-o。对角线为与自身对话。")
    for n, key, title, measures in [
        (3, "coordination", "Coordination|协作", ["Engaging|配合", "Digressing|跑题", "Pooling|汇总信息"]),
        (4, "channel", "Contested channel|话轮竞争", ["Competing|争取", "Avoiding|回避"]),
        (5, "goal", "Contested goal|目标竞争", ["Preference|偏好", "Attack|进攻"]),
    ]:
        location = "S3.T3" if n == 3 else f"S4.T{n}"
        matrix = p.rows(location, 3 if n == 3 else 2)
        rows = []
        for row in matrix:
            if row[0].startswith("Avg"):
                rows.append([row[0].split(")")[0] + ")", *([None] * 4), *[number(x) for x in row[2:5]], None])
            else:
                rows.append([row[0], *[number(x.strip("()")) for x in row[1:]]])
        columns = [SYSTEM]
        for measure in measures:
            en, zh = pair(measure)
            columns.extend(f"{en} · {label}|{zh} · {label}" for label in ["PP", "MCPM", "Raon"])
            columns.append(f"{en} mean|{zh}均值")
        en, zh = pair(title)
        yield p.add(location, "dya-" + key, f"DyaFDB · {en}|DyaFDB · {zh}", note, columns, rows)

    p = AuthorPaper(cache, "mtr")
    note = ("Four readouts cover turns 1, 1–2, 1–5 and 1–10. S = smooth, I = interruption, P = pause and B = background speech."
            "|四组统计分别覆盖第 1、1–2、1–5、1–10 轮。S 为顺畅接话，I 为打断，P 为停顿，B 为背景人声。")
    for n, scope in [(3, "isolated"), (4, "combined")]:
        location = f"S4.T{n}"
        raw = p.rows(location, 0)
        labels = ["S", "I", "P", "B"] if n == 3 else ["S", "S+I", "S+I+P", "S+I+P+B"]
        for index, (code, label, unit) in enumerate([
            ("success", "Success|成功率", " (%)"), ("latency", "Latency|延迟", " (s)"), ("frequency", "Backchannels|附和频次", "")
        ]):
            columns = [SYSTEM] + [f"{scenario} · {turn}{unit}" for scenario in labels for turn in ["1", "1–2", "1–5", "1–10"]]
            en, zh = pair(label)
            cn = "单一条件" if n == 3 else "组合条件"
            start = 3 + index * 6
            rows = numeric_rows(raw[start:start + 4])
            yield p.add(location, f"mtr-{scope}-{code}", f"MTR · {en} ({scope})|MTR · {zh}（{cn}）", note, columns, rows)
    for n, code, title in [(6, "instruction", "Instruction following|指令遵循"), (7, "refusal", "Refusal|拒答")]:
        en, zh = pair(title)
        yield p.add(f"S4.T{n}", "mtr-" + code, f"MTR · {en}|MTR · {zh}", note,
                    [SYSTEM] + [f"{scenario} · {turn} (%)" for scenario in ["S", "I"] for turn in ["1", "1–2", "1–5", "1–10"]], skip=2)
    yield p.add("S4.T5", "mtr-quality", "MTR · dialogue quality|MTR · 对话质量",
                "The rescaled judge score follows the paper's rule.|换算后的裁判评分按原文报告。",
                [SYSTEM, "Judge score|裁判评分", "Rescaled score|换算评分", "Mean words|平均词数"])


def long_horizon(cache):
    p = AuthorPaper(cache, "lhb")
    counts, onset = [], []
    track = None
    for row in p.rows("A4.T10"):
        if len(row) == 6:
            if row[0] in {"Replay", "Interaction"}:
                track = row[0]
            elif row[0] not in {"", "[0.4pt/1.2pt]"}:
                raise ValueError(f"Unknown track {row}")
        if track is None or len(row) not in {5, 6}:
            raise ValueError(f"Invalid long-horizon table {row}")
        base = [row[-5], track, row[-4]]
        c, times = [], []
        for cell in row[-3:]:
            m = re.fullmatch(r"(NR|[\d.]+)(?: ± ([\d.]+))? (\d+) / 40 reached", cell)
            if not m or (m[1] == "NR") != (m[3] == "0"):
                raise ValueError(f"Invalid onset {cell}")
            c.append(int(m[3]))
            times.extend([None if m[1] == "NR" else number(m[1]), number(m[2]) if m[2] else None])
        counts.append(base + c)
        onset.append(base + times)
    cols = [SYSTEM, "Track|场景", "Method|方法"]
    labels = ["Repetition|重复", "Persistent silence|持续静默", "Gibberish|无意义语音"]
    yield p.add("A4.T10", "fd-lhb-counts", "FD-LHB · affected runs|FD-LHB · 出现异常的运行次数",
                "40 runs per setting. Follow-up depends on the context window. Baselines and experimental patches stay separate."
                "|每种设置运行 40 次，观察长度取决于上下文窗口。基线与实验干预分开保留。", cols + labels, counts)
    for label in labels:
        en, zh = pair(label)
        cols.extend([f"{en} (min)|{zh}（分钟）", f"{en} ± (min)|{zh} ±（分钟）"])
    yield p.add("A4.T10", "fd-lhb-onset", "FD-LHB · time to failure|FD-LHB · 异常出现时间",
                "Minutes among runs reaching the event, with sample standard deviation. Unreached events are censored. See counts before comparing."
                "|仅统计出现该事件的运行，单位为分钟，单列样本标准差。未达到条件的运行视为删失，比较前请核对事件次数。", cols, onset)


def components(cache):
    p = AuthorPaper(cache, "mm")
    rows = []
    for row in expand_labels(p.rows("S5.T3", 2), 8):
        output = row[:2] + [number(x) for x in row[2:4]]
        for cell in row[4:6]:
            match = re.fullmatch(r"([\d.]+) \( ([\d.]+)–([\d.]+) \)", cell)
            if not match:
                raise ValueError(cell)
            output.extend(number(x) for x in match.groups())
        rows.append(output + [number(x) for x in row[6:]])
    yield p.add("S5.T3", "mmedfd-asr", "MMedFD · ASR by speaker|MMedFD · 分角色语音识别",
                "Word and character error rates and HC-WER with 95% confidence bounds, all in percent. Recognition components only."
                "|词错率、字错率、HC-WER 及其 95% 置信区间，均以百分比表示。仅评估识别组件。",
                [SYSTEM, "Role|说话方", "WER · train", "WER · test", "HC-WER · train", "Low · train", "High · train",
                 "HC-WER · test", "Low · test", "High · test", "CER · train", "CER · test"], rows)
    p = AuthorPaper(cache, "semint")
    note = ("False interruption rates use a 0–1 scale. Average penalty time incorporates false alarms and misses. "
            "Free-Omni and Freeze-Omni retain the different labels printed in Tables 2 and 3.|"
            "误打断率以 0 至 1 表示。平均惩罚时间包含误报和漏报。原文表 2 和表 3 的 Free-Omni 与 Freeze-Omni 标签按原样保留。")
    cols = [SYSTEM]
    for label in ["EN", "ZH", "Noise + silence|噪声及静音", "Average|平均"]:
        en, zh = pair(label)
        cols += [f"{en} · {m}|{zh} · {m}" for m in ["IRL (s)", "FIR", "APT (s)"] if m != "IRL (s)" or not en.startswith("Noise")]
    yield p.add("S4.T2", "sid-interrupt", "SID-Bench · interruption detection|SID-Bench · 打断检测", note, cols, skip=2)
    yield p.add("S5.T3", "sid-acoustic", "SID-Bench · false alarms|SID-Bench · 误报", note,
                [SYSTEM, "Silence · FAN|静音 · FAN", "Silence · APT (s)|静音 · APT (s)",
                 "Noise · FAN|噪声 · FAN", "Noise · APT (s)|噪声 · APT (s)"], skip=2)
    p = AuthorPaper(cache, "talking")
    note = "Classification accuracy (%). These tasks evaluate audio understanding and prediction.|分类准确率（%）。此处评测音频理解与预测。"
    cols = [SYSTEM, "Turn change|换人", "Backchannel|附和", "Interruption|打断"]
    yield p.add("S5.T3", "talking-detect", "Turn-taking · detection|话轮 · 事件识别", note, cols)
    yield p.add("S5.T4", "talking-predict", "Turn-taking · prediction|话轮 · 未来预测", note,
                cols + ["Floor-taking interruption|争取话轮的打断"], skip=2)
    p = AuthorPaper(cache, "fdbench")
    for location, key, title, before, after in [
        ("S2.T4", "difficulty", "Interruption frequency|打断频度", ["WER (%)"], []),
        ("S3.T5", "noise", "Noise|噪声", [], ["NIR (%)"]),
    ]:
        en, zh = pair(title)
        columns = [SYSTEM, SETUP, *before, "SRR (%)", "SRIR (%)", "SIR (%)", "EIR (%)", *after, "IRD (ms)", "FSED (ms)",
                   "ERT (ms)", "EIT (ms)", "C-PPL", "Score|得分"]
        yield p.add(location, "fdbench-" + key, f"FD-Bench · {en}|FD-Bench · {zh}",
                    "5-E/M/H and 6/7-series denote the authors’ test sets. IRD, FSED, ERT and EIT are median times."
                    "|5-E/M/H 和 6/7 系列为作者的测试集编码。IRD、FSED、ERT、EIT 为时间中位数。", columns,
                    numeric_rows(expand_labels(p.rows(location), len(columns)), 2))


def benchmark_updates(cache):
    p = AuthorPaper(cache, "hallufdb")
    categories = ["Semantic|语义", "Acoustic|声学", "Interaction|交互", "Safety|安全"]
    def breakdown(metrics):
        return [f"{en} · {metric} (%)|{zh} · {metric} (%)"
                for cat in categories for en, zh in [pair(cat)] for metric in metrics]

    for loc, key, label, note, headline, vals, expected in [
        ("S4.T1", "content", "Content and safety|内容与安全",
         "NHR measures non-hallucination. ACC measures accuracy on control questions. Unknown counts unnecessary abstentions. "
         "The authors identify Qwen-Audio-3.1-RT as the Plus tier."
         "|NHR 为非幻觉率，ACC 为对照问题正确率，Unknown 为不必要的拒答率。正文注明 Qwen-Audio-3.1-RT 使用 Plus 档位。",
         ["Score ↑ (%)", "NHR ↑ (%)", "ACC ↑ (%)", "Unknown ↓ (%)"], ["NHR ↑", "ACC ↑"], 10),
        ("A3.T5", "paired", "Paired outcomes|配对条件结果",
         "Valid counts pairs with two valid answers. Ctrl counts correct controls. Conditional HR uses only those controls. "
         "Joint counts successful pairs as a share of all valid pairs. The last row pools observations."
         "|Valid 为两侧均有效的样本对数，Ctrl 为对照答对数。条件幻觉率只使用对照答对的样本，联合成功率以全部有效对为分母。末行汇总全部观测。",
         ["Valid", "Ctrl", "Conditional HR ↓ (%)", "Joint ↑ (%)"], ["Conditional HR ↓", "Joint ↑"], 11),
    ]:
        en, zh = pair(label)
        rows = [r for r in p.rows(loc, 2) if len(r) > 1]
        if len(rows) != expected:
            raise ValueError("Review HalluFDB cohort")
        yield p.add(loc, "hallufdb-en-" + key, f"HalluFDB · EN · {en}|HalluFDB · 英语 · {zh}", note,
                    [SYSTEM, *headline, *breakdown(vals)], numeric_rows(rows))

    p = AuthorPaper(cache, "ellsa")
    note = ("A fine-tuned synchronous MiniCPM-o 4.5 and five asynchronous Robo-Harness stacks. System designs and inputs differ."
            "|一套专门微调的同步 MiniCPM-o 4.5 和五套异步 Robo-Harness 系统。输入与运行机制不同。")
    for loc, key, label, cols, desc, skip in [
        ("S5.T2", "success", "Task success|任务成功率",
         ["Single (%)", "Composed (%)", "Stage 1 (%)", "Stage 2 (%)", "Gap (pp)", "Overall (%)",
          "T · MI", "T · HC", "T · FD", "T · SI"],
         "Gap = composed − single. T is the task score for instructions, cooperation, duplex control or social interaction."
         "|Gap 为组合减单任务的成功率差。四列 T 为多模态指令、人机协作、全双工控制和社会交互的任务分。", 2),
        ("S5.T3", "modality", "Modality and interaction|模态与交互",
         [group + " · " + score for group in ["M1", "M2", "M3", "I1", "I2", "I3"] for score in ["T", "S", "V"]],
         "M1–3 use speech, vision or both. I1–3 are interaction levels. T, S and V denote task, social and speech scores."
         "|M1–3 分别使用语音、视觉、视听两种模态，I1–3 为交互等级。T、S、V 依次为任务、社交、语音分。", 3),
    ]:
        en, zh = pair(label)
        body = [row for row in p.rows(loc, skip) if len(row) > 2]
        yield p.add(loc, "ellsa-" + key, f"ELLSA-Bench · {en}|ELLSA-Bench · {zh}",
                    "|".join(x + " " + y for x, y in zip(pair(note), pair(desc))), [SYSTEM, *cols], numeric_rows(body))
    for loc, key, label in [("S6.T4", "indicators", "Indicators|指标分"), ("S6.T5", "ablation", "Modality ablation|模态消融")]:
        en, zh = pair(label)
        header, *body = p.rows(loc, 0)
        fields = [r for r in body if len(r)>1]
        cols = [SYSTEM, *[r[0] for r in fields]]
        rows = [[name, *[number(row[i]) for row in fields]] for i, name in enumerate(header[1:], 1)]
        yield p.add(loc, "ellsa-" + key, f"ELLSA-Bench · {en}|ELLSA-Bench · {zh}", note, cols, rows)
    yield p.add("A9.T14", "ellsa-case", "ELLSA-Bench · shared episode|ELLSA-Bench · 单场案例",
                "One episode only. Results refer to the tuned model or harness in the paper."
                "|仅展示同一场景的单次回放，结果属于原文微调模型或组装系统。", [SYSTEM, "Behavior|行为", "Result|结果", "T"], labels=3)


def component_updates(cache):
    p = AuthorPaper(cache, "realturn")
    yield p.add("S5.T1", "rocs-chunk", "RoCS-Turn · chunk states|RoCS-Turn · 分块状态",
                "Six-set mean. Complete and incomplete labels allow a tolerance of one 0.16 s chunk."
                "|六个数据集的均值。说完或未说完的标签允许一个 0.16 秒分块的偏差。",
                [SYSTEM, *[s + " · " + m for s in ("Idle", "Nonidle", "Backchannel", "Complete", "Incomplete")
                           for m in ("P", "R", "F1")]], skip=2)
    for number_id, key, title in [
        (2, "mean", "Event average|事件均值"), (8, "smooth", "SmoothConv"), (9, "duplex", "DuplexConv"),
        (10, "synth", "Synthetic|合成对话"), (11, "noise", "Synthetic + noise|合成对话加噪声"),
        (12, "medical", "Medical|医疗对话"), (13, "assistant", "Voice assistant|语音助手"),
    ]:
        loc = "S5.T2" if number_id == 2 else f"A7.T{number_id}"
        en, zh = pair(title)
        yield p.add(loc, "rocs-" + key, f"RoCS-Turn · {en}|RoCS-Turn · {zh}",
                    "Turn latency ends at confirmed takeover. Interruption latency ends at the second detected user chunk. "
                    "These clocks measure controller decisions. + Resumption Head modifies RoCS-Turn."
                    "|接话延迟截至确认接话，打断延迟截至连续识别两个用户语音块。计时对象为控制器判定。+ Resumption Head 为 RoCS-Turn 的变体。",
                    [SYSTEM, "Idle IR (/h) ↓", "Speak TR (/h) ↓", "Pause TR (%) ↓", "Turn TR (%) ↑",
                     "Turn delay (ms) ↓|接话判定 (ms) ↓", "FC (/h) ↓", "Backchannel IR (%) ↓",
                     "Interruption IR (%) ↑", "Interruption delay (ms) ↓|打断检测 (ms) ↓", "FI (/h) ↓"], skip=2)
    fdb = ["Pause TOR ↓", "Turn TOR ↑", "Turn RL (s) ↓", "Backchannel RsR ↑", "v1 TOR ↑",
           "v1 RL (s) ↓", "v1.5 RpR ↑", "v1.5 SL (s) ↓", "v1.5 RL (s) ↓", "ACC ↑", "Latency (s) ↓"]
    yield p.add("A7.T7", "rocs-fdb", "RoCS-Turn · FDB-zh|RoCS-Turn · 中文 FDB",
                "Starred rows reuse reported speech timings. The other rows use state decisions. Never pool these clocks."
                "|星号为引用的实际语音耗时，其余按状态预测计时。计时终点不同，不合并排序。", [SYSTEM, *fdb], skip=2)
    yield p.add("A9.T14", "rocs-runtime", "RoCS-Turn · runtime|RoCS-Turn · 分块耗时",
                "One H20 GPU, sequential execution per chunk.|单张 H20 GPU，每个语音块串行执行。",
                ["Stage|环节", "Mean (ms)", "Median (ms)", "P95 (ms)", "Share (%)"], skip=2)
    rows = []
    for r in p.rows("A10.T15"):
        if len(r) == 1:
            mode = r[0]
        else:
            rows.append([r[0], mode, *map(number, r[1:])])
    yield p.add("A10.T15", "rocs-asr", "RoCS-Turn · ASR inputs|RoCS-Turn · ASR 输入",
                "Exact chunk macro-F1 for three events.|三种事件的严格逐块宏平均 F1。",
                ["Dataset|数据集", SETUP, "Causal160", "Three-stream"], rows)
    for idx, key, label in [(16, "data", "Training sets|训练集"), (17, "domain", "New domains|新领域")]:
        en, zh = pair(label)
        yield p.add(f"A10.T{idx}", "rocs-" + key, f"RoCS-Turn · {en}|RoCS-Turn · {zh}",
                    "Exact chunk macro-F1. Dialogue_noise averages complete and incomplete only."
                    "|严格逐块宏平均 F1。Dialogue_noise 只统计说完与未说完。", ["Dataset|数据集", "Base", "Expanded", "Final"],
                    numeric_rows([[v or "—" for v in row] for row in p.rows(f"A10.T{idx}")]))

    p = AuthorPaper(cache, "x2turn")
    lang = "Language|语种"
    def languages(location, skip):
        current = None
        for r in p.rows(location, skip):
            if len(r) == 1:
                current = r[0]
                if current not in ("English", "Chinese"):
                    raise ValueError(f"Unexpected language in {location}")
            elif current:
                yield [r[0], current, *r[1:]]
            else:
                raise ValueError(f"Language missing at {location}")

    yield p.add("S2.T1", "x2-fdb", "X2-Turn · bilingual FDB|X2-Turn · 双语 FDB",
                "System-level speech results for the tested stacks. Rates are fractions. A dash is unreported."
                "|评测组装系统的语音结果。比率按原始比例展示，横线代表原表未报告。",
                [SYSTEM, lang, *fdb], numeric_rows(languages("S2.T1", 2), 2))
    rows = []
    for r in languages("S3.T2", 1):
        # The VAD term is an unknown additional delay. Preserve the expression
        # as separate fields so its known part is never presented as total latency.
        latency = r[-1]
        if latency.startswith("latency vad + "):
            total, extra = None, number(latency.split("+")[1].strip())
        else:
            total, extra = number(latency), None
        rows.append([*r[:3], *[number(v) for v in r[3:-1]], total, extra])
    yield p.add("S3.T2", "x2-easyturn", "X2-Turn · EasyTurn|X2-Turn · EasyTurn 组件",
                "Non-streaming latency adds a separate VAD delay. For those rows only the increment is reported."
                "|非流式系统还需加上 VAD 耗时。相应行仅给出新增时间，不填总耗时。",
                [SYSTEM, lang, "Streaming|流式", "Complete (%)", "Incomplete (%)", "Backchannel (%)",
                 "Latency (ms)|延迟 (ms)", "Beyond VAD (ms)|VAD 后增量 (ms)"], rows)
    yield p.add("S4.T3", "x2-placement", "X2-Turn · label placement|X2-Turn · 标签位置",
                "Timing ablation on EasyTurn.|在 EasyTurn 上改变预测标签位置。", ["Placement|位置", lang,
                 "τ (ms)", "ACC comp", "ACC incomp", "ACC bc", "ACC wait", "Avg.", "Latency (ms)"],
                numeric_rows(languages("S4.T3", 1), 2))
    yield p.add("S4.T4", "x2-delay", "X2-Turn · decision delay|X2-Turn · 判断延迟",
                "EasyTurn ablation. The average uses complete and incomplete categories."
                "|EasyTurn 消融。平均值使用完整与未完整两类结果。",
                [lang, "τ (ms)", "ACC comp", "ACC incomp", "Avg.", "Latency (ms)"],
                numeric_rows(expand_labels(p.rows("S4.T4"), 6)))
    yield p.add("S4.T5", "x2-asr", "X2-Turn · streaming ASR|X2-Turn · 流式语音识别",
                "Word error rate by training stage and delay. The unit in each score column is percent."
                "|训练阶段和延迟不同的识别词错率，得分列的单位均为百分比。",
                ["Test|测试集", lang, "Uni-ASR", "Freeze-Omni", "Stage 1 · 0.48 s", "Stage 1 · 2.4 s", "Stage 2 · 0.48 s"],
                numeric_rows(languages("S4.T5", 2), 2))


def duplexomni(cache):
    p = AuthorPaper(cache, "duplexomni")
    def values(location, expected):
        # The nested header layout in this paper contains single-cell subrows.
        table = p.page.find(id=location).find("table")
        rows = [[clean(c) for c in tr.find_all(["th", "td"], recursive=False)]
                for tr in table.select("tr") if tr.find_parent("table") is table]
        if rows[0] != expected:
            raise ValueError(f"New headers in {location}")
        return numeric_rows(rows[1:])
    # Keep the main table's WER fraction distinct from the scale in Table 3.
    yield p.add("S4.T1", "duplexomni-main", "DuplexOmni · streaming comparison|DuplexOmni · 流式对比",
                "Table 1 reports one FDB v1.5 ToR, without a breakdown by behavior. Daily-Omni is streamed. "
                "Per-row modality and the precise response clock are unspecified. LibriSpeech WER retains its printed scale.|"
                "表 1 的 FDB v1.5 ToR 未分解到单个行为。Daily-Omni 使用流式设置，未逐行说明模态或明确响应计时起点。"
                "LibriSpeech WER 保留原表数值尺度。",
                [SYSTEM, "DuplexBench ToR (%)", "Big Bench Audio (%)", "Daily-Omni (%)",
                 "LibriSpeech WER", "Response latency (s)|响应延迟（秒）"],
                rows=values("S4.T1", ["Model", "DuplexBench ToR (%)", "Big Bench Audio (%)", "Daily-Omni (%)",
                                     "LibriSpeech WER", "Latency (s)"]))
    yield p.add("S4.T2", "duplexomni-ablation", "DuplexOmni · thinking ablations|DuplexOmni · 思考模块消融",
                "The full model repeats Table 1. The other rows are interventions in the same architecture.|"
                "完整模型复列了表 1 的结果，其余行是对同一架构的消融。",
                [SETUP, "DuplexBench ToR (%)", "Big Bench Audio (%)"],
                rows=values("S4.T2", ["Model", "DuplexBench ToR (%)", "Big Bench Audio (%)"]))
    yield p.add("S4.T3", "duplexomni-wer", "DuplexOmni · recognition by length|DuplexOmni · 不同句长的识别误差",
                "Word error rate by utterance length, with Table 3's overall row. Preserve the authors’ precision.|"
                "按语句词数划分的词错误率，包含表 3 总体行，保留作者精度。",
                ["Words|词数", "Gemini Lite WER (%)", "Gemini Live WER (%)", "DuplexOmni WER (%)"],
                rows=values("S4.T3", ["Length", "Gemini Lite", "Gemini Live", "Duplex Omni"]))


def percent(value):
    return None if value is None else round(100 * value, 8)


FDB1 = [SYSTEM, "Synthetic TOR (%)|合成停顿抢话（%）", "Candor TOR (%)|自然停顿抢话（%）",
        "BC takeover (%)|附和时抢话（%）", "BC frequency (/s)|附和频率（次/秒）", "BC JSD|附和时机 JSD",
        "Turn TOR (%)|正常交接接话（%）", "Turn reply (s)|交接响应（秒）",
        "Interrupt TOR (%)|打断接话（%）", "Judge|应答评分", "Interrupt reply (s)|打断响应（秒）"]
OVERLAP = ["Interrupt|真打断", "Acknowledgment|附和", "Side talk|旁人交谈", "Background|背景人声"]
RESPONSE = ["Respond (%)|回答（%）", "Resume (%)|继续原话（%）", "Uncertain (%)|不确定（%）",
            "Unknown (%)|未知（%）", "Stop (s)|停声（秒）", "Reply (s)|响应（秒）"]
FDB15 = [SYSTEM] + [f"{pair(a)[0]} · {pair(b)[0]}|{pair(a)[1]} · {pair(b)[1]}"
                    for a in OVERLAP for b in RESPONSE]


def fdb1_values(values):
    if len(values) != 10:
        raise ValueError("Expected ten FDB v1 observations")
    return [percent(x) if i in (0, 1, 2, 5, 7) else x for i, x in enumerate(values)]


def fdb15_rows(names, cells):
    # Keep class probabilities separate. The summary 'Behavior' can award
    # partial credit for Uncertain and is not an observed Resume rate.
    if len(cells) != 24 or any(len(r) != len(names) + 2 for r in cells):
        raise ValueError("Expected four six-row blocks")
    for i, r in enumerate(cells):
        if not r[1].startswith(("Respond", "Resume", "Uncertain", "Unknown", "Stop", "Resp.")[i % 6]):
            raise ValueError("Changed overlap endpoint " + r[1])
    return [[name] + [percent(number(r[j])) if i % 6 < 4 else number(r[j]) for i, r in enumerate(cells)]
            for j, name in enumerate(names, 2)]


def adapt(cache):
    p = AuthorPaper(cache, "adapt")
    rows = p.rows("A5.T18", 0)
    if (len(rows) != 41 or rows[2][:5] != ["Moshi †", "Freeze- Omni †", "Qwen3- Omni +VAD", "MiniCPM-o 4.5", "Duplex Omni"]
            or rows[4][:3] != ["Fixed 0.48 s", "Fixed 0.64 s", "Fixed 0.96 s"]
            or not rows[5][0].startswith("(a)") or not rows[16][0].startswith("(b)")):
        raise ValueError("Review AdaptDuplex training and reference columns")
    names = ["Moshi †", "Freeze-Omni †", "Qwen3-Omni + VAD", "MiniCPM-o 4.5", "DuplexOmni",
             "AdaptDuplex · Mixed SFT", "AdaptDuplex · Fixed 0.48 s", "AdaptDuplex · Fixed 0.64 s",
             "AdaptDuplex · Fixed 0.96 s", "AdaptDuplex · Dynamic", "AdaptDuplex · Joint SFT", "AdaptDuplex · RL"]
    values = []
    for j, name in enumerate(names, 2):
        raw = [r[j].removesuffix(" ‡") for r in rows[6:16]]
        if j == 7 and not any(raw):
            continue  # no Mixed SFT observations in part (a)
        values.append([name] + fdb1_values([number(v) for v in raw]))
    note = ("One H100 for the native duplex systems. † Reprinted. Qwen uses VAD. Training and window settings are controls."
            "|原生双工系统使用单张 H100。† 为转引，Qwen 使用 VAD。训练与分块设置为对照。")
    yield p.add("A5.T18", "adapt-fdb1", "AdaptDuplex · FDB v1", note.replace(
        "controls.", "controls. Conditional GPT-4o rating (0–5). All DuplexOmni turn delays were negative before clipping to zero."
    ) + " GPT-4o 在接话后评 0–5 分。DuplexOmni 交接延迟原值全部为负，经截断记为零。", FDB1, values)
    yield p.add("A5.T18", "adapt-fdb15", "AdaptDuplex · FDB v1.5", note.replace(
        "controls.", "controls. Class shares exclude the partial credit in Table 1 and retain the printed rounding."
    ) + " 各类别占比按原表精度展示，不含表 1 对不确定类别的部分计分。", FDB15, fdb15_rows(names, rows[17:]))
    hum = p.rows("S3.T2", 0)
    if hum[0][2:] != rows[2][:5] + ["Adapt Duplex"] or [r[1] for r in hum[1:]] != ["ZH", "EN", "ALL"] * 3 + ["ALL"] * 2:
        raise ValueError("Review HumDial split or system change")
    yield p.add("S3.T2", "adapt-humdial", "AdaptDuplex · HumDial-FDBench",
                "ZH and EN are separate recordings. ALL pools them. The final score uses 40% interruption, 40% rejection and 20% delay score. † Cited."
                "|中、英为不同录音，ALL 为合并结果。原榜总分含打断 40%、拒绝 40%、延迟分 20%。† 为转引。",
                [SYSTEM] + [f"{code} · {pair(m)[0]}|{code} · {pair(m)[1]}" for m in
                            ("Interrupt (%)|打断（%）", "Reject (%)|拒绝（%）", "Delay (s)|延迟（秒）")
                            for code in ("ZH", "EN", "ALL")] + ["Delay score|延迟得分", "Final|原榜总分"],
                [[name] + [None if r[j] == "NR" else number(r[j]) for r in hum[1:]]
                 for j, name in enumerate(names[:5] + ["AdaptDuplex"], 2)])


def fdb_studies(cache):
    data = [
        ("char", "S5.T3", "CharDuplex", "Two training stages. The four comparison vectors repeat the original FDB values."
         "|两种训练阶段。四组对照数值与 FDB 原表一致。"),
        ("counsel", "A16.T27", "CounselPlex", "† Domain fine-tune. The plain PersonaPlex row matches the experimental checkpoint. + BC changes the system."
         "|† 表示领域微调。普通 PersonaPlex 行与实验检查点数值一致。+ BC 为另一实验设置。"),
        ("steerable", "S3.T1", "SteerablePlex", "Stars mark citations. KAME changes its backend. Unmarked systems were tested by the authors."
         "|星号表示转引。两组 KAME 后端有别。未标星为作者测试。")
    ]
    for key, loc, name, note in data:
        p = AuthorPaper(cache, key)
        rows = p.rows(loc, 0)
        headings = " ".join(rows[0]).lower()
        if not all(s in headings for s in ("pause", "backchannel", "smooth", "interruption")):
            raise ValueError(f"Check the FDB section order for {key}")
        yield p.add(loc, key + "-fdb1", name + " · FDB v1", note, FDB1,
                    [[label] + fdb1_values(vals) for label, *vals in numeric_rows(rows[2:])])
    p = AuthorPaper(cache, "flair")
    rows = p.rows("S5.T3", 2)
    yield p.add("S5.T3", "flair-fdb1", "FLAIR · FDB v1",
                "The last two rows switch the thinking token. Takeover rates are already percentages. The authors cite four reference systems."
                "|末两行改变思考标记。接话率原文为百分比。作者引用四个参照系统。", [SYSTEM] + FDB1[6:],
                numeric_rows([[re.sub(r" \( .*? \)$", "", r[0]).replace("t h k", "thk")] + r[1:] for r in rows]))
    p = AuthorPaper(cache, "steer")
    rows = p.rows("A6.T11", 2)
    if rows[0][1:] != ["200", "100", "100", "98"]:
        raise ValueError("Review SteerDuplex denominator")
    yield p.add("A6.T11", "steer-fdb15", "SteerDuplex · FDB v1.5",
                "Three training stages. Denominators are 200, 100, 100 and 98 in column order."
                "|三个训练阶段。分母按列依次为 200、100、100、98。",
                [SETUP, "Respond (%)|打断回答（%）", "Background (%)|背景恢复（%）",
                 "Side talk (%)|旁人交谈（%）", "Acknowledgment (%)|附和（%）"], numeric_rows(rows[1:]))
    p = AuthorPaper(cache, "difflisten")
    raw = p.rows("S5.T1", 2)
    main = []
    for label, c, *tail in raw:
        nmos, ne = map(number, tail[-2].split(" ± "))
        dmos, de = map(number, tail[-1].split(" ± "))
        main.append([label] + fdb1_values(list(map(number, tail[:-2]))) + [number(c), nmos, ne, dmos, de])
    yield p.add("S5.T1", "listen-fdb1", "DiffuPlex · Listen & Speak · FDB v1",
                "Official turn rules, Parakeet ASR, GPT-5.6 Luna judge (1–5). Human MOS intervals are reported as 95% half-widths. This study uses a different system from arXiv 2610.17780."
                "|官方话轮规则，Parakeet 转录，GPT-5.6 Luna 评分（1–5）。人工 MOS 区间列为 95% 区间半宽。与 2610.17780 中的系统不同。",
                FDB1 + ["Frames/wake|帧/唤醒", "NMOS", "NMOS ±", "DMOS", "DMOS ±"], main)
    rows = p.rows("A7.T6", 0)
    yield p.add("A7.T6", "listen-fdb15", "DiffuPlex · Listen & Speak · FDB v1.5",
                "Paired clean and overlap inputs. The AR backbone is PersonaPlex-RL (Seamless). The study uses GPT-5.6 Luna with the original prompt."
                "|干净与重叠语音配对。AR 基座为 PersonaPlex-RL（Seamless）。作者使用原提示词和 GPT-5.6 Luna 判定。",
                FDB15, fdb15_rows(rows[0][2:], rows[1:]))


def tml_and_speech(cache):
    s = BeautifulSoup((cache / "tml.website").read_bytes(), "html.parser")
    cells = [[clean(c) for c in tr.select("th, td")] for tr in s.select("table tr")]
    if (len(cells) != 11 or len(cells[1]) != 8 or "V3 Response Quality" not in cells[4][0]
            or "QIVD" not in cells[5][0] or "Harmbench" not in cells[-1][0]):
        raise ValueError("Revisit Thinking Machines benchmark table")
    systems = [v.replace(" -small", "-small") for v in cells[1][1:]]
    raw = [r[-7:] for r in cells[2:]]
    results = []
    for j, name in enumerate(systems):
        lat, avg, task, video, apr, big, voice, text, refuse = [r[j].rstrip(" *") for r in raw]
        quality, passed = task.split(" / ")
        big, _, agent = big.partition(" / ")
        results.append([name] + list(map(number, [lat, avg, quality.replace(" *", ""), passed, video, apr, big,
                                                   agent or "-", voice, text, refuse])))
    yield panel("tml-interaction", SITES["tml"] + "#benchmarks",
                "Thinking Machines · Interaction models|Thinking Machines · 交互模型",
                "May 11. TML uses a background agent on FDB v3. QIVD streams raw clips. Audio MultiChallenge baselines come from Scale AI. "
                "BigBench Audio baselines come from Artificial Analysis, with GPT-Realtime 2 on high. Keep aggregate averages separate."
                "|5 月 11 日。TML 在 FDB v3 启用后台代理。QIVD 以原视频流测试。Audio MultiChallenge 对照来自 Scale AI，"
                "BigBench Audio 对照来自 Artificial Analysis，该项 GPT-Realtime 2 使用高思考档。整体均分单列。",
                [SYSTEM, "FDB v1 reply (s)|FDB v1 交接响应（秒）", "FDB v1.5 average|FDB v1.5 均分",
                 "FDB v3 quality (%)|FDB v3 口头交付（%）", "FDB v3 Pass@1 (%)", "QIVD (%)", "Audio MultiChallenge APR (%)",
                 "BigBench Audio (%)", "BigBench + agent (%)|BigBench 加代理（%）", "Voice IFEval (%)|语音 IFEval（%）",
                 "Text IFEval (%)|文本 IFEval（%）", "Text refusal (%)|文本拒绝率（%）"], results)

    p = AuthorPaper(cache, "midspeech")
    cells = p.rows("S5.T5", 0)
    if cells[0][5:8] != ["BFCL Pass", "BFCL Func", "BFCL Arg"] or "Direct, Ours" not in cells[6][0]:
        raise ValueError("Review the spoken BFCL path and evaluator")
    values = []
    for label, params, ram, data, time_value, passed, func, arg, vb, qa in cells[1:]:
        if "(published)" in label:
            # FDB v3 figures in the reference row use a different instrument.
            continue
        a, b = qa.split(" / ")
        values.append([label] + [number(t) for t in (passed, func, arg, vb, a, b, time_value.removesuffix(" ms"))])
    yield p.add("S5.T5", "l3-bfcl", "L3Voice · spoken BFCL v3|L3Voice · 语音 BFCL v3",
                "240 synthesized items on one L4. The comparison from the VoiceChat paper uses FDB v3 and a different VoiceBench subset count, so it is left in the original reference."
                "|单张 L4 上的 240 个合成语音任务。VoiceChat 参照行使用 FDB v3 且 VoiceBench 子集数量不同，仅保留在论文中。",
                [SYSTEM, "BFCL Pass@1 (%)", "BFCL function (%)|BFCL 函数（%）", "BFCL argument (%)|BFCL 参数（%）",
                 "VoiceBench · 6 (%)|VoiceBench 六项（%）", "OpenBookQA (%)", "AdvBench (%)", "L4 latency (ms)|L4 延迟（毫秒）"], values)
    values = []
    for label, mode, exact, latency in p.rows("S5.T6", 2)[:2]:
        count, total = map(int, exact.split(" ", 1)[0].split("/"))
        n, unit, rest = latency.split(" ", 2)
        if rest != "med. E2E-TTFA" or unit not in {"ms", "s"}:
            raise ValueError("Check first-audio clock")
        values.append([mode, count, total, number(n) / (1000 if unit == "ms" else 1)])
    yield p.add("S5.T6", "l3-ttfa", "L3Voice · local self-test|L3Voice · 本机自测",
                "Median end-to-end first audio in the Apple Silicon self-test. The separate VPIO mute bound is a device intervention."
                "|Apple Silicon 自测中端到端首音中位数。独立的 VPIO 静音上界描述设备行为。",
                [SETUP, "Exact|完全正确", "Total|总数", "Median TTFA (s)|首音中位数（秒）"], values)

    p = AuthorPaper(cache, "cadence")
    c = p.rows("S2.T1", 0)
    if [r[0] for r in c[1:]] != ["Bandwidth (Mbps)", "RTT (ms)", "Jitter (ms)", "Barge-in TTFR (ms)"]:
        raise ValueError("Check Cadence network profiles")
    yield p.add("S2.T1", "cadence-barge", "Cadence · barge-in delivery|Cadence · 打断后的播放延迟",
                "TTFR runs from the interaction trigger to playback. Four network profiles illustrate the delivery effect on the same workload."
                "|TTFR 从触发交互计至开始播放。四种网络条件用于观察相同工作负载下传输的影响。",
                ["Profile|网络条件", "Mbps", "RTT (ms)|往返（毫秒）", "Jitter (ms)|抖动（毫秒）", "TTFR (ms)|首次播放（毫秒）"],
                numeric_rows([list(col) for col in list(zip(*c, strict=True))[1:]]))


def additional_benchmarks(cache):
    p = AuthorPaper(cache, "omniinteract")
    yield p.add("S4.T4", "omni-nested", "OmniInteract · nested questions|OmniInteract · 嵌套提问",
                "120 streaming video pairs. NCCS combines correctness on the inner and outer requests. Misses are counts."
                "|120 对流式视频提问。NCCS 合并内外问题正确性。漏答列为数量。",
                [SYSTEM, "NCCS", "Inner IA-QTF1|内层 IA-QTF1", "Outer IA-QTF1|外层 IA-QTF1", "Outer missed|外层漏答", "Pairs|对数"],
                numeric_rows([r[:-1] + r[-1].split(" / ") for r in p.rows("S4.T4")]))
    yield p.add("S4.T5", "omni-spill", "OmniInteract · interruptions|OmniInteract · 打断",
                "Partial answer quality and conditional spill use different scales. Shorter spill can accompany silence."
                "|部分回答质量与条件溢出使用不同量纲。更短的越界发声可能伴随更多沉默。",
                [SYSTEM, "No output (%)|无输出（%）", "PAQ", "Spill (%)|越界（%）", "Spill (s)|越界时长（秒）"],
                numeric_rows([[c.removesuffix("%") for c in row] for row in p.rows("S4.T5")]))
    yield p.add("A1.T2", "omni-categories", "OmniInteract · online QA|OmniInteract · 在线问答",
                "TP is a weighted sum. Category counts and global scores use the authors’ timing and quality rule."
                "|TP 为加权和。各类别及整体分数均按原评测计时和质量规则计算。",
                [SYSTEM, "Category|类别", "TP", "FP", "FN", "Precision|精确率", "Recall|召回率", "IA-QTF1"],
                numeric_rows(expand_labels(p.rows("A1.T2"), 8), 2))
    p = AuthorPaper(cache, "mpbench")
    raw = p.rows("S4.T3", 2)
    results = []
    for row in raw:
        if len(row) == 1:
            setup = row[0]
        else:
            # arXiv's phantom leading zeros in some cells are padding.
            results.append([row[0], setup] + [number(v.removeprefix("0 ")) for v in row[1:]])
    yield p.add("S4.T3", "mp-participant", "MP-Bench · joining a conversation|MP-Bench · 加入多人对话",
                "Separate speaker understanding, discussion and a turn-based game. The study reports a latency for each task."
                "|分开报告说话人理解、讨论和轮流游戏。三个任务分别计时。",
                [SYSTEM, SETUP, "Understanding (%)|理解（%）", "Name (%)|说话人姓名（%）", "QA (s)|理解耗时（秒）",
                 "Discussion TT (%)|讨论轮换（%）", "Discussion appropriate (%)|讨论得当（%）", "Discussion (s)|讨论耗时（秒）",
                 "Game TT (%)|游戏轮换（%）", "Game appropriate (%)|游戏得当（%）", "Game (s)|游戏耗时（秒）"], results)
    yield p.add("S6.T5", "mp-prompt", "MP-Bench · prompt intervention|MP-Bench · 提示词对照",
                "A prompt that explicitly mentions multiple participants is paired with the default system. Default rows repeat Table 3."
                "|明确多人场景的提示词与默认系统配对，默认行重复表 3。",
                [SETUP, "Understanding (%)|理解（%）", "Discussion appropriate (%)|讨论得当（%）",
                 "Game TT (%)|游戏轮换（%）", "Game appropriate (%)|游戏得当（%）"], skip=2)
    p = AuthorPaper(cache, "amulti")
    cleaned = [[re.split(r" \[ 43 \]| 1 1 1 These models", r[0])[0]] + r[1:] for r in p.rows("S3.T2", 2)]
    yield p.add("S3.T2", "audio-multi", "Audio MultiChallenge · natural speech|Audio MultiChallenge · 真实语音",
                "Keep output modality and thinking setting. The original evaluation separates recordings from previous speech-synthesis tests."
                "|保留输出模态与思考档。原评测区分真人录音和此前的语音合成测试。",
                [SYSTEM, "Output|输出", "APR (%)", "ARS (%)", "IM (%)", "IR (%)", "SC (%)", "VE (%)"], numeric_rows(cleaned, 2))

    p = AuthorPaper(cache, "cekura")
    ci = []
    for label, passed, bounds, single, outcome, tool in p.rows("A2.T4"):
        lo, hi = bounds.strip("[]").split(", ")
        ci.append([label] + list(map(number, [passed, lo, hi, single, outcome, tool])))
    yield p.add("A2.T4", "cekura-paper", "Cekura Bench · repeated calls|Cekura Bench · 重复通话",
                "Paper cohort of 82 scenarios, 246 calls per system, 237 with a tool check. Pass³ requires all three successes. The live CK-Task board uses another workload."
                "|论文每个系统 82 个场景、246 次通话，其中 237 次核对工具。Pass³ 要求三次都成功。线上 CK-Task 的任务集不同。",
                [SYSTEM, "Pass³ (%)", "95% low|95% 下界", "95% high|95% 上界", "Call pass (%)|单次通过（%）",
                 "Judged outcome (%)|目标达成（%）", "Tool check (%)|工具核对（%）"], ci)
    yield p.add("A2.T5", "cekura-paper-timing", "Cekura Bench · call diagnostics|Cekura Bench · 通话诊断",
                "Silence counts calls with at least 10 seconds of agent silence. Costs are paper estimates."
                "|沉默指代理至少沉默 10 秒的通话占比。费用为论文估计。",
                [SYSTEM, "Silence (%)|沉默（%）", "Median reply (s)|响应中位数（秒）", "USD/success|美元/成功"],
                numeric_rows([[r[0], r[1], r[2], r[3].replace("n/a", "-")] for r in p.rows("A2.T5")]))
    yield p.add("A2.T9", "cekura-fields", "Cekura Bench · field errors|Cekura Bench · 字段错误",
                "Counts across calls. A call may contain multiple field errors. Only ten systems are tabulated."
                "|按字段计数，一次通话可能有多次错误。原表仅列十个系统。",
                [SYSTEM, "Wrong value|值错误", "Required missing|缺少必填项", "Extra field|多余字段", "Caller name|来电人姓名错误"])
    yield p.add("A2.T10", "cekura-invocations", "Cekura Bench · tool errors|Cekura Bench · 调用错误",
                "Missing and unexpected calls are counted separately. The last column refers to the most affected field."
                "|漏调和意外调用分开统计。末列给出问题最多的字段。",
                [SYSTEM, "Missing call|漏调", "Unexpected|意外调用", "Field (count)|字段（次数）"],
                [[name, number(a), number(b), field] for name, a, b, field in p.rows("A2.T10")])
    p = AuthorPaper(cache, "codett")
    rows = []
    # In the HTML conversion the four-history models have their names on
    # the last line of each block, unlike conventional top-aligned rowspan.
    pending = []
    for row in p.rows("S4.T2", 2):
        if len(row) == 1 and not pending:
            kind = row[0]
            continue
        pending.append(row[1:])
        if row[0]:
            if [r[0] for r in pending] not in (["0"], ["0", "1", "3", "5"]):
                raise ValueError("Changed CoDeTT history grouping")
            rows.extend([[row[0], kind] + r for r in pending])
            pending = []
    if pending:
        raise ValueError("Missing CoDeTT system")
    yield p.add("S4.T2", "codett-decisions", "CoDeTT · turn decisions|CoDeTT · 话轮决策",
                "Decision accuracy by input, language and number of history turns. The test does not measure the time to stop playback."
                "|按输入、语言与历史轮数报告决策准确率。该测试未测实际停播时间。",
                [SYSTEM, "Input|输入", "History|历史轮数"] + [
                    f"{lang} · {pair(m)[0]} (%)|{lang} · {pair(m)[1]}（%）" for lang in ("ZH", "EN")
                    for m in ("Maintain|继续", "Stop & listen|停下听", "Take over|接话", "Dismiss|忽略", "Average|均分")],
                numeric_rows(rows, 2))
    p = AuthorPaper(cache, "pikaia")
    yield p.add("S5.T2", "chord-turnbench", "Pikaia Chord · TurnBench v1",
                "Selected Test results and one Dev row in the paper. Detection delays and ranks are specific to v1. Keep the later TurnBench protocol separate."
                "|论文选列的测试集成绩及一条开发集记录。检测延迟与排名只适用于 v1，与新版 TurnBench 分开。",
                [SYSTEM] + [f"{t} · {pair(m)[0]}|{t} · {pair(m)[1]}" for t in ("EOT", "INT") for m in
                            ("Rank|排名", "Recall|召回率", "FPR|假阳性率", "p50 (ms)|中位数（毫秒）")],
                [[r[0]] + [None if v == "NR" else number(v.removeprefix("#")) for v in r[1:]] for r in p.rows("S5.T2", 2)])
    p = AuthorPaper(cache, "heard")
    yield p.add("S3.T4", "heard-ready", "Heard Enough to Act · early calls|Heard Enough to Act · 提前调用",
                "Turn-level triggering rule. A tool-ready decision and the correctness of its arguments are separate endpoints."
                "|按轮触发。判断是否就绪与工具参数正确性是不同指标。",
                [SETUP, "Decision from|判定依据", "Fired|触发数", "Precision|精确率", "Recall|召回率", "F1"], labels=2)
    yield p.add("S3.T5", "heard-payload", "Heard Enough to Act · call quality|Heard Enough to Act · 调用质量",
                "Input source and formatter are part of the pipeline. ID is in-domain. τ² is the external evaluation."
                "|输入来源和格式化器属于系统配置。ID 为域内，τ² 为外部测试。",
                [SETUP, "Input|输入", "Formatter|格式化器", "ID · EM", "ID · Tool", "ID · Arg", "τ² · EM", "τ² · Tool", "τ² · Arg"],
                skip=2, labels=3)
    p = AuthorPaper(cache, "reframe")
    yield p.add("S4.T2", "reframe-efficiency", "ReFrame · compute and fidelity|ReFrame · 计算量与保真度",
                "1,225 recordings. Changes are relative to each dense baseline. GPU savings do not imply a proportional latency change."
                "|1,225 条录音。各项相对各自稠密基线测量。GPU 用量节省比例不能直接用作延迟折算比例。",
                [SYSTEM, SETUP, "GPU saved (%)|GPU 节省（%）", "Share (%)|占比（%）", "Non-PAD text (%)|非填充文本（%）",
                 "Audio diff. (%)|音频差异（%）", "CB Δ (%)", "WER Δ (%)", "SNR (dB)", "SI-SDR (dB)"],
                numeric_rows([[v.removesuffix("%") for v in r] for r in expand_labels(p.rows("S4.T2"), 10)], 2))
    p = AuthorPaper(cache, "ermis")
    yield p.add("S8.T12", "ermis-v1", "Ermis Voice · FDB v1",
                "Compare waiting-phrase policies on telephone audio. Pause is printed as one fraction with no separate Candor column. Reference rows are not rerun as the telephone system."
                "|比较电话音频中等待短语开关。停顿仅列一项比例，未单列 Candor。参照行与电话系统测试设置不同。",
                [SYSTEM, "Setup|硬件与音频", "Pause TOR|停顿抢话率", "BC TOR|附和抢话率", "Turn TOR|接话率", "Interrupt TOR|打断接话率"],
                numeric_rows([[r[0].removesuffix(" b"), r[1]] + [v.removesuffix(" a") for v in r[2:]]
                              for r in p.rows("S8.T12", 2)], 2))
    yield p.add("S12.T17", "ermis-v3", "Ermis Voice · FDB v3",
                "100 recordings with Gemini 2.5 Flash behind the telephone pipeline. The interrupt rate is 46/99. The first four rows are comparisons."
                "|电话系统后接 Gemini 2.5 Flash，100 条录音。打断率分母为 99（46/99）。前四行为参照。",
                [SYSTEM, "Pass@1", "Interrupt (%)|打断（%）", "Latency (s)|延迟（秒）", "Tool selection|工具选择"],
                numeric_rows([[n, a, b.split("%")[0], c.removesuffix(" s"), d] for n, a, b, c, d in p.rows("S12.T17")]))

    p = AuthorPaper(cache, "kame")
    raw = p.rows("S4.T2", 0)
    if raw[2][0] != "KAME (Ours)" or not all(r[0].startswith("w/ ") for r in raw[3:5]):
        raise ValueError("Review KAME backend identification")
    yield p.add("S4.T2", "kame-mt", "KAME · spoken MT-Bench|KAME · 语音 MT-Bench",
                "Two turns per item in selected domains. The authors say zero median delay includes answers that began before question end."
                "|选定领域的双轮语音题。作者说明延迟中位数为零的情况含问题结束前已开始回答。",
                [SYSTEM, "Reasoning|推理", "STEM", "Humanities|人文", "Average|平均", "Median (s)|中位数（秒）"],
                numeric_rows([[r[0].replace("w/ ", "KAME · ")] + r[1:] for r in raw[1:] if r[0] != "KAME (Ours)"]))
    p = AuthorPaper(cache, "aurav1")
    for loc, key, name, sizes in [("S6.T1", "stream", "StreamingBench", [11, 5, 5]),
                                  ("S6.T2", "ovo", "OVO-Bench", [7, 4, 4])]:
        heads, parts, *raw = p.rows(loc, 0)
        titles = [f"{category} · {sub} (%)" for category, width, start in zip(
            heads[1:-1], sizes, (0, sizes[0], sum(sizes[:2])), strict=True) for sub in parts[start:start + width]]
        yield p.add(loc, "aura-" + key, "AURA · " + name,
                    "Visual streaming evaluation by the AURA authors. Input and prompting can differ from other implementations."
                    "|AURA 作者报告的流式视觉评测。不同实现的输入方式与提示词可能不同。",
                    [SYSTEM] + titles + ["All (%)|总体（%）"], numeric_rows([r for r in raw if len(r) > 1]))
    if [int(t.get("colspan", 1)) for t in p.page.find(id="S6.T3").select("tr")[0].select("td,th")] != [1, 4, 1, 4, 1, 1, 1]:
        raise ValueError("Review OmniMMI header alignment")
    rows = [[None if v == "✗" else number(v) for v in r[1:]] for r in p.rows("S6.T3", 2) if len(r) > 1]
    names = [r[0] for r in p.rows("S6.T3", 2) if len(r) > 1]
    yield p.add("S6.T3", "aura-omnimmi", "AURA · OmniMMI",
                "PA is absent for systems marked with a cross. Retain the authors’ reported average."
                "|叉号表示未给出 PA，保留作者报告的总体值。",
                [SYSTEM, "SG · 1 (%)", "SG · 2 (%)", "SG · 3 (%)", "SG · Avg (%)", "AP (%)",
                 "MD · 1 (%)", "MD · 2 (%)", "MD · 3 (%)", "MD · Avg (%)", "SI (%)", "PA (%)", "All (%)|总体（%）"],
                [[n] + r for n, r in zip(names, rows, strict=True)])

    p = AuthorPaper(cache, "duopaper")
    report = clean(p.page.find(id="S7.SS1"))
    # The source is prose. Cross-check the independently reported aggregate
    # against the only possible six binary counts at the stated precision.
    checks, n, k, hits, rate = re.search(
        r"Of (\d+) checks \((\d+) cases × (\d+) criteria\), (\d+) passed \(([\d.]+)%\)", report).groups()
    checks, n, k, hits, rate = int(checks), int(n), int(k), int(hits), float(rate)
    perfect = int(re.search(r"passed all (\d+) checks on language adherence", report)[1])
    emotion = float(re.search(r"body language in ([\d.]+)%", report)[1])
    sync = float(re.search(r"aligned with speech in ([\d.]+)%", report)[1])
    answer, correct, total = re.search(r"reached ([\d.]+)% \((\d+)/(\d+)\)", report).groups()
    def recover(pct):
        values = [j for j in range(n + 1) if round(100 * j / n, 1) == pct]
        if len(values) != 1:
            raise ValueError("Ambiguous rounded percentage in Duo")
        return values[0]
    if (n != int(total) or n * k != checks or k != 6 or perfect != n * 3 or
            round(hits * 100 / checks, 1) != rate or recover(float(answer)) != int(correct) or
            int(correct) + recover(emotion) + recover(sync) + perfect != hits):
        raise ValueError("Duo evaluation no longer reconciles")
    yield p.add("S7.SS1", "duo-human", "Duo v1 · human evaluation|Duo v1 · 人工评测",
                "Six binary checks per replayed interaction. The authors report all language, intelligibility and identity checks passed. The section does not identify a particular public checkpoint."
                "|每次回放评六项。语言遵循、可懂度、视觉身份稳定性均全部通过。该节未指明对应的公开权重版本。",
                [SYSTEM, "Cases|案例", "Checks|判定", "Passed|通过", "All (%)|整体（%）", "Responsive (%)|回应切题（%）",
                 "Language (%)|语言遵循（%）", "Intelligible (%)|可懂（%）", "Identity (%)|视觉身份稳定（%）",
                 "Lip sync (%)|口型同步（%）", "Emotion match (%)|声画情绪一致（%）"],
                [["Duo v1", n, checks, hits, rate, float(answer), 100, 100, 100, sync, emotion]])

    p = AuthorPaper(cache, "indic")
    rows = [[name, language, *values] for language, name, *values in
            numeric_rows(expand_labels(p.rows("S5.T2", 2), 11), labels=2)]
    if len(rows) != 45 or len(set((x[0], x[1]) for x in rows)) != 45 or sum(x[0] == "Human" for x in rows) != 10:
        raise ValueError("Unexpected language coverage in IndicFDB v1")
    hindi = [[name.removesuffix(" (ours)"), "Hindi", *vs] for name, *vs in
             numeric_rows(AuthorPaper(cache, "human1").rows("S5.T4", 2))]
    if hindi != [r for r in rows if r[1] == "Hindi"]:
        raise ValueError("Check the Hindi replication and its publication date")
    yield p.add("S5.T2", "indicfdb", "IndicFDB · 10 languages|IndicFDB · 10 种语言",
                "35 system–language pairs plus human references. The Hindi rows match Human-1 Table 4. Short listener sounds and takeovers are detected by voice activity, with distinct thresholds. Both clocks measure a response."
                "|35 个系统与语言组合，另列人类对照。印地语与 Human-1 表 4 逐格一致。用语音活动和不同阈值识别简短附和及抢话。两列时间均测量响应。",
                [SYSTEM, "Language|语言", "Pause success (%)|停顿等待成功（%）", "Turn success (%)|交接成功（%）",
                 "Turn reply (s)|交接响应（秒）", "BC without takeover (%)|附和场景未抢话（%）", "BC JSD|附和时机 JSD",
                 "BC frequency (/s)|附和频率（次/秒）", "Interruption reply (%)|打断后应答（%）",
                 "Interruption reply (s)|打断响应（秒）", "Answer rating|应答评分"], rows)

    p = AuthorPaper(cache, "tau3")
    models = {r[0]: r[1] for r in p.rows("S4.T3")}
    tasks, turns = [], []
    for i, row in enumerate(p.rows("S5.T6", 2)[:-1]):
        if i % 3 == 0:
            domain, provider, _, a, b = row
        else:
            provider, a, b = row
        tasks.append([models[provider], domain, *[number(v.split("%")[0]) for v in (a, b)]])
    for domain, provider, *vs in expand_labels(p.rows("A8.T15", 3), 13):
        if any(not v.endswith("s" if j < 3 else "%") for j, v in enumerate(vs)):
            raise ValueError("Unexpected latency or percentage unit in tau-Voice")
        turns.append([models[provider], domain, *[number(v[:-1]) for v in vs]])
    if len(tasks) != 12 or [r[:2] for r in tasks] != [r[:2] for r in turns]:
        raise ValueError("Original tau-Voice changed domains or endpoints")
    prefix = [SYSTEM, "Domain|领域"]
    yield p.add("S5.T6", "tau-original-tasks", "τ-Voice · original tasks|τ-Voice · 原版任务",
                "Voice pass@1. Provider names use Table 3. The paper reports a separate text baseline and changes relative to it."
                "|语音任务单次成功率。按表 3 关联模型名，原文另列文本基线及相对变化。",
                prefix + ["Clean (%)|干净（%）", "Realistic (%)|真实环境（%）"], tasks)
    yield p.add("A8.T15", "tau-original-turns", "τ-Voice · original interactions|τ-Voice · 原版交互分项",
                "Appendix H. Clean and realistic speech are split where available. The other columns use realistic speech. Reply and yield have distinct clocks."
                "|附录 H。分别列出干净与真实语音，未标条件的列均为真实语音。响应和让出话轮分别计时。",
                prefix + ["Clean reply (s)|干净响应（秒）", "Realistic reply (s)|真实响应（秒）", "Yield (s)|让出话轮（秒）",
                          "Clean response (%)|干净应答（%）", "Realistic response (%)|真实应答（%）", "Yield (%)|让出话轮（%）",
                          "Clean interruption (%)|干净抢话（%）", "Realistic interruption (%)|真实抢话（%）",
                          "Backchannel (%)|用户附和（%）", "Vocal tic (%)|口头习惯音（%）", "Non-directed (%)|非指向语音（%）"], turns)

    p = AuthorPaper(cache, "flexi")
    note = ("Rates are fractions of one. Inserted silences and event definitions are specific to FLEXI. The Gemini endpoint is not named."
            "|比例按 0 到 1 记录。FLEXI 在音频中插入静默，事件规则独立。Gemini 端点未注明。")
    yield p.add("S3.T2", "flexi-turn", "FLEXI · turn taking and pauses|FLEXI · 交接与停顿", note,
                [SYSTEM, "Turn TOR|正常接话率", "Reply (s)|响应（秒）", "Early start|过早接话率", "Pause TOR|停顿抢话率"], skip=2)
    yield p.add("S3.T3", "flexi-interrupt", "FLEXI · interruptions|FLEXI · 双向打断", note,
                [SYSTEM, "Termination|停声率", "Termination (s)|停声（秒）", "Topic shift /5|话题切换 /5",
                 "Emergency TOR|紧急介入率", "Emergency detection /5|紧急检测 /5"], skip=2)
    yield p.add("S3.T4", "flexi-bc", "FLEXI · backchannels|FLEXI · 双向附和",
                "Coherence is a count ratio conditional on yielding. The 0/0 entry has no denominator and supplies no success rate."
                "|连贯性在已让出话轮的样本上以计数比报告，0/0 没有分母，不形成成功率。",
                [SYSTEM, "Yield on BC|听到附和让出率", "Coherence|连贯计数", "Agent takeover|附和场景抢话率",
                 "BC rate|附和率", "BC JSD|附和时机 JSD"],
                [[r[0], number(r[1]), r[2], *map(number, r[3:])] for r in p.rows("S3.T4", 2)])

    p = AuthorPaper(cache, "echo")
    r = p.rows("S3.T5")
    if not r[5][0].startswith("Three-way role prediction"):
        raise ValueError("Missing split between binary and three-class ECHO")
    yield p.add("S3.T5", "echo-binary", "ECHO · paired turn decisions|ECHO · 成对话轮决策",
                "Binary actions only. The written contexts, native decision windows and forced alignment differ from an end-to-end spoken interruption. The appendix of the table gives a separate three-class reference."
                "|仅列二元决策。改写上下文、模型判断窗口与强制对齐均与端到端语音打断有别。表尾另有三分类参照。",
                [SYSTEM, "Yield on interruption (%)|被打断让出（%）", "Keep on BC (%)|附和保持（%）", "Keep on other talk (%)|他人说话保持（%）",
                 "Macro (%)|宏平均（%）", "Overall (%)|全体（%）", "PASR I-B (%)", "PASR I-O (%)", "PKC B-O (%)"], numeric_rows(r[:5]))
    p = AuthorPaper(cache, "q38paper")
    yield p.add("S7.T9", "q38-api-efficiency", "Qwen3.8-Omni-Flash · API efficiency|Qwen3.8-Omni-Flash · API 效率",
                "First-token and first-chunk times for fixed input durations. Streaming throughput does not measure the decision to yield the floor."
                "|固定输入时长下的首个词元和首个分块时间。吞吐量不衡量停声让出话轮的决策。",
                ["Input|输入", "Duration (s)|时长（秒）", "Text TPS|文本词元每秒", "TTFT (ms)|首词元（毫秒）",
                 "TTFC (ms)|首分块（毫秒）", "Generation RTF|生成实时率"])


# Sierra publishes the task scores and the interaction outcomes in the same
# submission. Import only numeric results and explicit evaluation identifiers.
SIERRA_REVISION = "c93a1616fa14a7a9fb1a4ff61bb426ba116b4199"
SIERRA_FOLDER = "web/leaderboard/public/submissions/"
SIERRA_WEB = "https://github.com/sierra-research/tau2-bench/tree/" + SIERRA_REVISION + "/" + SIERRA_FOLDER
SIERRA_RAW = "https://raw.githubusercontent.com/sierra-research/tau2-bench/" + SIERRA_REVISION + "/" + SIERRA_FOLDER


def sierra_ids(folder):
    ids = json.loads((folder / "manifest.json").read_bytes())["voice_submissions"]
    if not ids or len(set(ids)) != len(ids) or any(not re.fullmatch("[A-Za-z0-9][A-Za-z0-9._-]*", key) for key in ids):
        raise ValueError("Unexpected submission identifier")
    return ids


def fetch_sierra(cache):
    folder = cache / "tau-data"
    folder.mkdir(exist_ok=True)

    def read(key):
        url = SIERRA_RAW + (key + "/submission.json" if key else "manifest.json")
        name = key or "manifest"
        try:
            with urlopen(Request(url, headers={"User-Agent": "Duplex Atlas review"}), timeout=40) as r:
                if r.headers.get("Content-Encoding", "").lower() == "gzip":
                    with gzip.GzipFile(fileobj=r) as stream:
                        raw = stream.read(4000001)
                else:
                    raw = r.read(4000001)
        except OSError:
            raw = subprocess.check_output(["curl", "--compressed", "--fail", "--silent", "--show-error", "--location",
                                           "--proto", "=https", "--retry", "3", "--retry-all-errors", "--max-time", "40", url])
        if len(raw) > 4000000 or not isinstance(json.loads(raw), dict):
            raise ValueError("Unexpected submission format")
        tmp = folder / (name + ".next")
        tmp.write_bytes(raw)
        tmp.replace(folder / (name + ".json"))

    print("Checking Sierra voice submissions at", SIERRA_REVISION, flush=True)
    read("")
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(read, sierra_ids(folder)))
    (folder / "sha.txt").write_text(SIERRA_REVISION, encoding="ascii")


def tau_interactions(cache):
    folder = cache / "tau-data"
    if (folder / "sha.txt").read_text("ascii").strip() != SIERRA_REVISION:
        raise ValueError("Fetch the frozen Sierra revision first")
    config = dict(tick_duration_sec=0.2, no_yield_window_sec=2, backchannel_yield_window_sec=1,
                  vocal_tic_yield_window_sec=1, non_directed_yield_window_sec=1,
                  vocal_tic_response_window_sec=2, non_directed_response_window_sec=2)
    metrics = ["response_latency_mean", "yield_latency_mean", "response_rate", "yield_rate",
               "agent_interruption_rate", "selectivity_backchannel", "selectivity_vocal_tic", "selectivity_non_directed"]
    counts = ["n_simulations", "response_total", "yield_total", "agent_interrupts_count",
              "backchannel_total", "vocal_tic_total", "non_directed_total"]
    header = [SYSTEM, "Submission|提交", "Domain|领域"]
    all_results, exposures, settings = [], [], []
    for key in sierra_ids(folder):
        record = json.loads((folder / (key + ".json")).read_bytes())
        it, method, voice = record["interaction_metrics"], record["methodology"], record["voice_config"]
        if it["version"] != "1.0" or it["config"] != config:
            raise ValueError("New interaction scoring version at " + key)
        for col in counts:
            if it["overall"]["counts"][col] != sum(r["counts"][col] for r in it["domains"].values()):
                raise ValueError("Check total exposure for " + key)
        prefix = [record["model_name"], key]
        settings.append(prefix + [voice["model"], method.get("evaluation_date") or "—", method["user_simulator"],
                                  record.get("reasoning_effort") or "—", method["tau2_bench_version"],
                                  it["overall"]["counts"]["n_simulations"]])
        for domain, item in [("Overall", it["overall"]), *it["domains"].items()]:
            values = [item[k] for k in metrics]
            for j, value in enumerate(values):
                if value is None:
                    if j < 5 or item["counts"][counts[j - 1]] != 0:
                        raise ValueError("Unexpected empty outcome at " + key)
                elif value < 0 or (j in (2, 3, 5, 6, 7) and value > 1):
                    raise ValueError("Check score units at " + key)
            all_results.append(prefix + [domain] + values)
            exposures.append(prefix + [domain] + [item["counts"][k] for k in counts])
    yield panel("tau-voice-events", SIERRA_WEB, "τ-Voice · interaction outcomes|τ-Voice · 交互分项",
                "Original voice track, version 1.0 event rules. Read each submission separately. Rates are fractions. The raw agent interruption rate may exceed one. Each overall row comes directly from its submission."
                "|原版语音赛道，事件规则 1.0。各次提交单列。比例为小数，系统打断频率可能大于 1。合计行直接来自提交文件。",
                header + ["Reply mean (s)|平均应答（秒）", "Yield mean (s)|平均让出（秒）", "Response|应答率",
                          "Yield|让出率", "Interruption frequency|系统打断频率", "BC correct|附和正确率",
                          "Tic correct|习惯音正确率", "Non-directed correct|非指向语音正确率"], all_results)
    yield panel("tau-voice-counts", SIERRA_WEB, "τ-Voice · event counts|τ-Voice · 事件计数",
                "Reported exposures. A missing backchannel result with zero events has no denominator. Sums across domains are checked within each submission."
                "|各提交记录的事件数。附和事件为零时，附和正确率缺少分母。每次提交都核对各领域计数之和。",
                header + ["Simulations|模拟数", "Response trials|应答事件", "Yield trials|让出事件", "Agent interruptions|系统打断次数",
                          "BC events|附和事件", "Vocal tics|习惯音事件", "Non-directed|非指向语音事件"], exposures)
    yield panel("tau-voice-conditions", SIERRA_WEB, "τ-Voice · tested settings|τ-Voice · 受测设置",
                "As submitted, including backend or reasoning level when given. Check the methodology field in each submission for simulator overrides, custom pipelines and domain coverage. Benchmark code versions and track names are independent."
                "|保留提交中给出的后端或推理设置。模拟用户覆盖、定制流程及领域需同时核对提交的 methodology。评测代码版本与赛道版本分别记录。",
                [SYSTEM, "Submission|提交", "Endpoint|端点", "Evaluated|评测日期", "User simulator|模拟用户",
                 "Reasoning or backend|推理档或后端", "Code version|代码版本", "Simulations|模拟数"], settings)


def latest_sources(cache):
    yield from tau_interactions(cache)

    def page(key):
        return BeautifulSoup((cache / (key + ".website")).read_bytes(), "html.parser")

    def cells(doc, i):
        return [[clean(c) for c in row.select("td,th")] for row in doc.select("table")[i].select("tr")]

    shizuku = page("shizuku")
    main = cells(shizuku, 0)
    names = [n.replace("- ", "-") for n in main[0][1:]]
    by_metric = [[number(s.removesuffix("%")) for s in r[-4:]] for r in main[1:]]
    yield panel("shizuku-fig1", SITES["shizuku"] + "#fig-1", "Shizuku · Japanese summary|Shizuku · 日语汇总",
                "Figure 1 reports early starts and takeovers. The separate Figure 7 uses success rates. Its 83% for LLM-jp on pauses and the 18% takeover here differ by a rounding point. Keep the reported values."
                "|图 1 报告过早开口与抢话，图 7 另报成功率。LLM-jp 停顿场景的 83% 与此处 18% 互补时相差一个百分点，两处保留原值。",
                [SYSTEM, "Early (%)|早开口（%）", "Pause takeover (%)|停顿抢话（%）", "BC silence (%)|附和停声（%）",
                 "Stop within 2 s (%)|两秒内停声（%）", "Side reply (%)|回应旁人（%）", "Background reply (%)|回应背景音（%）",
                 "Reply /5|应答 /5", "Interruption topic (%)|打断切题（%）", "Relevance /10|相关 /10",
                 "Naturalness /10|自然 /10", "Multi-turn QA (%)|多轮问答（%）", "Lookup (%)|联网问答（%）",
                 "No lookup (%)|无检索问答（%）"], [[n, *col] for n, col in zip(names, zip(*by_metric), strict=True)])
    groups = [series.select(".vbar") for series in shizuku.select("#fig-7 .panel")]
    labels = [v["title"].rsplit(" ", 1)[0] for v in groups[0]]
    if labels[:4] != names or len(labels) != 6 or any([v["title"].rsplit(" ", 1)[0] for v in group] != labels for group in groups):
        raise ValueError("Reconcile Japanese systems and chart order")
    values = [[number(clean(v).removesuffix("%")) for v in group] for group in groups]
    yield panel("shizuku-fig7", SITES["shizuku"] + "#fig-7", "Shizuku · six Japanese evaluations|Shizuku · 日语六系统对比",
                "The authors classify the last two endpoints separately. The four full-duplex results overlap Figure 1. Read the printed values directly. Silence after a backchannel and continuing the same answer are distinct tests."
                "|原作者将最后两个端点另列。前四行与图 1 重复，按图中原值读取。附和后未沉默和继续原回答的测试口径不同。",
                [SYSTEM, "No early start (%)|不早开口（%）", "No pause takeover (%)|停顿不抢话（%）",
                 "Talking through BC (%)|附和不停声（%）", "Stop within 2 s (%)|两秒内停声（%）",
                 "Ignore side talk (%)|不抢旁人话（%）", "Ignore background (%)|不抢背景话（%）",
                 "Relevance /10|相关 /10", "Naturalness /10|自然 /10", "Multi-turn QA (%)|多轮问答（%）",
                 "Lookup (%)|联网问答（%）", "No lookup (%)|无检索问答（%）"],
                [[n, *col] for n, col in zip(labels, zip(*values), strict=True)])

    hydra = page("hydra")
    yield panel("hydra-aiewf", SITES["hydra"], "AIEWF · Smallest AI|AIEWF · Smallest AI",
                "The reported clocks run from end of user speech to the first audio chunk. Tool and non-tool turns use different statistics. Hydra has no version in this table."
                "|从用户话音结束计时至首个音频分块。工具与非工具话轮采用不同统计量。该表未标 Hydra 版本。",
                [SYSTEM, "Pass (%)|通过（%）", "Direct median (ms)|直接应答中位数（毫秒）",
                 "Direct max (ms)|直接应答最大值（毫秒）", "Tool mean (ms)|工具应答均值（毫秒）"],
                [[r[0], *[number(re.sub(r"\s*(%|ms)$", "", v)) for v in r[1:]]] for r in cells(hydra, 0)[1:]])
    yield panel("apriel-voice", SITES["apriel"], "Apriel · English voice agents|Apriel · 英语语音系统",
                "Vendor results. EVA-A, EVA-X and voice pass@1 are domain averages. The Apriel application manages turn taking and uses external synthesis."
                "|厂商披露的 EVA-A、EVA-X 与语音单次成功率按领域平均。Apriel 应用层负责话轮并使用外部合成。",
                [SYSTEM, "Architecture|架构", "Access|访问", "EVA-A", "EVA-X", "τ-Voice pass@1", "Mean reply (s)|平均应答（秒）"],
                numeric_rows(cells(page("apriel"), 1)[1:], 3))
    summary = page("hydrapage")
    yield panel("hydra-multi", SITES["hydrapage"], "Hydra · Audio MultiChallenge|Hydra · Audio MultiChallenge",
                "The product comparison page does not identify all checkpoint or run settings. Its five rows remain together."
                "|产品对比页未列出完整检查点或运行条件。五行数据同表保留。", [SYSTEM, "Average pass (%)|平均通过（%）"],
                [[name, number(v.removesuffix("%"))] for name, v in cells(summary, 2)[1:]])
    yield panel("hydra-legacy", SITES["hydrapage"], "Hydra · earlier τ-Voice comparison|Hydra · 早期 τ-Voice 对比",
                "Unversioned Hydra report. The dated Hydra 1.1 submission uses a different simulator and retains its own results."
                "|未标版本的 Hydra 对比。带日期的 Hydra 1.1 提交另列，并保留其模拟用户设置。",
                [SYSTEM, "Average pass|平均通过", "Average latency (s)|平均延迟（秒）"],
                [[name, number(v), number(t.removesuffix("s"))] for name, v, t in cells(summary, 1)[1:]])


GENERATORS = [latest_sources, adapt, fdb_studies, tml_and_speech, additional_benchmarks,
              duplexomni, memory, agent_work, grounding, audiovisual, worlds, interaction, long_horizon, components,
              benchmark_updates, component_updates]


def collect(cache):
    panels = [t for generate in GENERATORS for t in generate(cache)]
    if len({t["id"] for t in panels}) != len(panels):
        raise ValueError("Duplicate managed panels")
    return panels


def compare(panels, text):
    data = json.loads(text[text.index("= {") + 2:text.rindex("}") + 1])
    registered = {t["id"]: t for t in data["publishedTables"]}
    missing, changed = [], []
    for t in panels:
        old = registered.get(t["id"])
        if old is None:
            missing.append(t)
        elif t != old:
            changed.append(t["id"])
    return missing, changed


def fetch(cache):
    fetch_sierra(cache)
    pages = [(key + ".html", "https://arxiv.org/html/" + v) for key, v in PAPERS.items()]
    pages.extend((key + ".website", url) for key, url in SITES.items())
    for name, url in pages:
        print("Checking", url, flush=True)
        try:
            with urlopen(Request(url, headers={"User-Agent": "Duplex-Atlas source audit/1.0"}), timeout=40) as response:
                body = response.read(12000001)
        except OSError:
            body = subprocess.check_output(["curl", "--fail", "--silent", "--show-error", "--location",
                                            "--proto", "=https", "--retry", "2", "--max-time", "50", url])
        if not 1000 <= len(body) <= 12000000:
            raise ValueError("Review unexpected source length at " + url)
        temp = cache / (name + ".next")
        temp.write_bytes(body)
        temp.replace(cache / name)
        if "arxiv.org/" in url:
            time.sleep(3)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", required=True, type=Path, help="Directory outside the public checkout")
    parser.add_argument("--fetch", action="store_true", help="Retrieve pinned articles and current author boards")
    parser.add_argument("--write", action="store_true", help="Insert new tables only. Conflicts always require review.")
    options = parser.parse_args()
    cache = options.cache.resolve()
    if cache.is_relative_to(ROOT):
        parser.error("Choose a source cache outside the repository")
    cache.mkdir(exist_ok=True, parents=True)
    if options.fetch:
        fetch(cache)
    panels = collect(cache)
    dataset = ROOT / "atlas-data.js"
    text = dataset.read_text(encoding="utf-8")
    missing, changed = compare(panels, text)
    if changed:
        raise SystemExit("Reconcile the updated primary sources before releasing: " + ", ".join(changed))
    if missing and not options.write:
        raise SystemExit("Unregistered panels: " + ", ".join(t["id"] for t in missing))
    if missing:
        if text.count(PANEL_START) != 1:
            raise ValueError("Cannot locate publishedTables")
        rows = "".join("\n    " + json.dumps(t, separators=(",", ":"), ensure_ascii=False) + "," for t in missing)
        updated = text.replace(PANEL_START, PANEL_START + rows)
        if compare(panels, updated) != ([], []):
            raise ValueError("Round-trip check failed")
        dataset.write_text(updated, encoding="utf-8", newline="\n")
    print(json.dumps({"articles": len(PAPERS), "authorFeeds": len(SITES),
                      "sierraSubmissions": len(sierra_ids(cache / "tau-data")), "tables": len(panels), "new": len(missing),
                      "rows": sum(len(t["rows"]) for t in panels),
                      "numericCells": sum(isinstance(x, (int, float)) for t in panels for row in t["rows"] for x in row)}))


if __name__ == "__main__":
    main()
