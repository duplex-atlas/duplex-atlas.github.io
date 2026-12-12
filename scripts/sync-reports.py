"""Rebuild selected numeric tables from versioned papers and author leaderboards.

Requires Python 3.10+ and beautifulsoup4. Keep all downloaded HTML in a private cache.
The default action compares source observations with the public dataset.
"""
import argparse
import json
import re
import subprocess
import time
from pathlib import Path
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
PAPERS = {
    "duplexomni": "2606.09186v1",
    "ledger": "2610.27581v1", "apex": "2609.34973v1", "sla": "2605.20755v2",
    "dg": "2610.00316v1", "duplexworld": "2608.10716v1", "videofdb": "2605.30256v2",
    "omnidup": "2605.17360v3", "mtr": "2511.10262v3", "lateintent": "2610.00272v1",
    "dyafdb": "2610.08125v1", "semint": "2603.24144v1", "mm": "2509.19817v3",
    "fdbench": "2507.19040v1", "talking": "2503.01174v1", "lhb": "2610.32349v1",
    "hallufdb": "2612.08536v1", "realturn": "2612.10891v1", "ellsa": "2612.11226v1", "x2turn": "2608.10878v3",
}
SITES = {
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


GENERATORS = [duplexomni, memory, agent_work, grounding, audiovisual, worlds, interaction, long_horizon, components,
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
    print(json.dumps({"articles": len(PAPERS), "authorFeeds": len(SITES), "tables": len(panels), "new": len(missing),
                      "rows": sum(len(t["rows"]) for t in panels),
                      "numericCells": sum(isinstance(x, (int, float)) for t in panels for row in t["rows"] for x in row)}))


if __name__ == "__main__":
    main()
