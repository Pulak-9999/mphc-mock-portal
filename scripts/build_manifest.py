#!/usr/bin/env python3
"""
MPHC Steno / AG-3 Prelims Mock Library Builder
Zero-dependency script (Python 3.8+).

What it does:
1. Reads any standalone .html or .json mock files placed inside mocks/incoming/
   - Supports both RAW_QS (en_q/hi_q/en_opts/hi_opts/...) and RAW_QUESTIONS (qEn/qHi/optsEn/optsHi/...)
   - Normalizes into a single unified bilingual schema
   - Deduplicates against existing sets using a normalized question-text fingerprint
   - Validates answer indices, option counts, and section assignments
   - Saves each unique mock as a lazy-loaded mocks/sets/<id>.js file
2. Scans all mocks/sets/*.js files and regenerates:
   - mocks/manifest.js   (works on file://, localhost, and GitHub Pages)
   - mocks/manifest.json (machine-readable index)

Usage:
  python3 scripts/build_manifest.py
  python3 scripts/build_manifest.py --ingest-dir path/to/folder
  python3 scripts/build_manifest.py --validate-only
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import pathlib
import re
import sys
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parent.parent
MOCKS_DIR = ROOT / "mocks"
INCOMING_DIR = MOCKS_DIR / "incoming"
SETS_DIR = MOCKS_DIR / "sets"
MANIFEST_JS = MOCKS_DIR / "manifest.js"
MANIFEST_JSON = MOCKS_DIR / "manifest.json"

DEFAULT_SECTIONS = [
    {"id": 0, "en": "G.K. & G.S. (inc. M.P. G.K.)", "hi": "सामान्य ज्ञान एवं म.प्र. जीके", "shortEn": "GK / MP GK", "shortHi": "जीके / म.प्र."},
    {"id": 1, "en": "Maths & Logical Reasoning", "hi": "गणित एवं तार्किक तर्कशक्ति", "shortEn": "Maths / Reas", "shortHi": "गणित / तर्क"},
    {"id": 2, "en": "General Hindi", "hi": "सामान्य हिंदी", "shortEn": "Hindi", "shortHi": "हिंदी"},
    {"id": 3, "en": "General English", "hi": "सामान्य अंग्रेजी", "shortEn": "English", "shortHi": "अंग्रेजी"},
    {"id": 4, "en": "Computer Knowledge", "hi": "कंप्यूटर ज्ञान", "shortEn": "Computer", "shortHi": "कंप्यूटर"},
]

_SECTION_KEYWORDS = {
    "G.K.": 0,
    "G.S.": 0,
    "GENERAL KNOWLEDGE": 0,
    "MP GK": 0,
    "MATH": 1,
    "QUANT": 1,
    "REASON": 1,
    "HINDI": 2,
    "हिंद": 2,
    "ENGLISH": 3,
    "COMP": 4,
}

LEVEL_LABELS = {
    1: ("Level 1: Foundation", "लेवल 1: फाउंडेशन"),
    1.5: ("Level 1.5: PYQ Bridge", "लेवल 1.5: PYQ ब्रिज"),
    2: ("Level 2: Exam Standard", "लेवल 2: परीक्षा मानक"),
    2.5: ("Level 2.5: PYQ Rigor", "लेवल 2.5: PYQ कठिन"),
    3: ("Level 3: Challenger", "लेवल 3: चैलेंजर"),
    4: ("Level 4: Grandmaster", "लेवल 4: ग्रैंडमास्टर"),
}

DEFAULT_MOTIV = {
    1: "Solid speed and accuracy on fundamentals build unbeatable confidence for tougher papers — keep going!",
    1.5: "Bridging fundamentals to exact district-court PYQs sharpens exam instincts — review every trick!",
    2: "Every full-length mock brings you one step closer to the High Court hall — stay steady and review every trap!",
    2.5: "PYQ-rigor sets expose the exact traps examiners love — calm precision turns hard questions into sure marks!",
    3: "Mastering Level 3 prepares you for the toughest surprises on exam day — calm focus wins the seat!",
    4: "Grandmaster rigor builds unshakeable composure — after this, the real exam hall feels familiar and calm!",
}


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return s[:64] or "mock-set"


def format_level(lvl: float | int) -> str:
    v = float(lvl)
    return str(int(v)) if v.is_integer() else f"{v:g}"


def normalize_level_num(lvl: float | int) -> int | float:
    v = float(lvl)
    return int(v) if v.is_integer() else round(v, 1)


def question_fingerprint(questions: list[dict[str, Any]]) -> str:
    joined = "\n".join(re.sub(r"\s+", " ", (q.get("en_q") or "").strip().lower()) for q in questions)
    return hashlib.sha1(joined.encode("utf-8")).hexdigest()[:12]


def infer_level(text: str) -> int | float:
    m = re.search(r"level[\s_-]*([1-4])(?:[\._]([5]))?", text, re.I)
    if m:
        if m.group(2):
            return float(f"{m.group(1)}.{m.group(2)}")
        return int(m.group(1))
    m2 = re.search(r"level([12])5(?:[\s_-]|$)", text, re.I)
    if m2:
        return float(f"{m2.group(1)}.5")
    if re.search(r"grandmaster|supreme[\s_-]*rigor", text, re.I):
        return 4
    if re.search(r"challenger|high[\s_-]*rigor|hard|advanced|mains", text, re.I):
        return 3
    if re.search(r"pyq\s*mix\s*\(\+1|moderate", text, re.I):
        return 2
    if re.search(r"foundation|basic|beginner|speed", text, re.I):
        return 1
    return 2


def parse_section_index(sec: Any, idx: int, total: int) -> int:
    if isinstance(sec, (int, float)) and not isinstance(sec, bool):
        return max(0, min(4, int(sec)))
    if isinstance(sec, str):
        s = sec.strip()
        if s.isdigit():
            return max(0, min(4, int(s)))
        su = s.upper()
        for key, sid in _SECTION_KEYWORDS.items():
            if key in su:
                return sid
    return min(4, idx // max(1, (total // 5))) if total >= 5 else 0


def parse_js_literal(src: str) -> Any:
    """Zero-dependency parser for JS array/object literals (comments, unquoted keys, single quotes, trailing commas)."""
    n = len(src)
    i = 0

    def skip_ws_and_comments() -> None:
        nonlocal i
        while i < n:
            c = src[i]
            if c in " \t\r\n\ufeff":
                i += 1
            elif c == "/" and i + 1 < n and src[i + 1] == "/":
                i += 2
                while i < n and src[i] != "\n":
                    i += 1
            elif c == "/" and i + 1 < n and src[i + 1] == "*":
                i += 2
                end = src.find("*/", i)
                i = n if end == -1 else end + 2
            else:
                break

    def parse_string(quote: str) -> str:
        nonlocal i
        i += 1  # opening quote
        out: list[str] = []
        escapes = {"n": "\n", "r": "\r", "t": "\t", "b": "\b", "f": "\f", "\\": "\\", '"': '"', "'": "'", "/": "/"}
        while i < n:
            ch = src[i]
            if ch == "\\":
                i += 1
                if i >= n:
                    break
                nx = src[i]
                if nx == "u" and i + 4 < n:
                    out.append(chr(int(src[i + 1 : i + 5], 16)))
                    i += 5
                elif nx == "x" and i + 2 < n:
                    out.append(chr(int(src[i + 1 : i + 3], 16)))
                    i += 3
                else:
                    out.append(escapes.get(nx, nx))
                    i += 1
            elif ch == quote:
                i += 1
                return "".join(out)
            else:
                out.append(ch)
                i += 1
        raise ValueError("Unterminated string literal in JS array")

    def parse_ident() -> str:
        nonlocal i
        start = i
        while i < n and (src[i].isalnum() or src[i] in "_$"):
            i += 1
        return src[start:i]

    def parse_number() -> int | float:
        nonlocal i
        start = i
        if src[i] == "-":
            i += 1
        while i < n and src[i].isdigit():
            i += 1
        is_float = False
        if i < n and src[i] == ".":
            is_float = True
            i += 1
            while i < n and src[i].isdigit():
                i += 1
        if i < n and src[i] in "eE":
            is_float = True
            i += 1
            if i < n and src[i] in "+-":
                i += 1
            while i < n and src[i].isdigit():
                i += 1
        token = src[start:i]
        return float(token) if is_float else int(token)

    def parse_value() -> Any:
        nonlocal i
        skip_ws_and_comments()
        if i >= n:
            raise ValueError("Unexpected end of JS literal")
        ch = src[i]
        if ch in ('"', "'"):
            return parse_string(ch)
        if ch == "[":
            i += 1
            arr: list[Any] = []
            while True:
                skip_ws_and_comments()
                if i < n and src[i] == "]":
                    i += 1
                    return arr
                arr.append(parse_value())
                skip_ws_and_comments()
                if i < n and src[i] == ",":
                    i += 1
                elif i < n and src[i] == "]":
                    i += 1
                    return arr
                else:
                    raise ValueError(f"Expected ',' or ']' at offset {i}: {src[max(0,i-25):i+25]!r}")
        if ch == "{":
            i += 1
            obj: dict[str, Any] = {}
            while True:
                skip_ws_and_comments()
                if i < n and src[i] == "}":
                    i += 1
                    return obj
                if src[i] in ('"', "'"):
                    key = parse_string(src[i])
                else:
                    key = parse_ident()
                if not key:
                    raise ValueError(f"Expected object key at offset {i}: {src[max(0,i-25):i+25]!r}")
                skip_ws_and_comments()
                if i >= n or src[i] != ":":
                    raise ValueError(f"Expected ':' after key {key!r} at offset {i}")
                i += 1
                obj[key] = parse_value()
                skip_ws_and_comments()
                if i < n and src[i] == ",":
                    i += 1
                elif i < n and src[i] == "}":
                    i += 1
                    return obj
                else:
                    raise ValueError(f"Expected ',' or '}}' at offset {i}: {src[max(0,i-25):i+25]!r}")
        if ch == "-" or ch.isdigit():
            return parse_number()
        ident = parse_ident()
        if ident == "true":
            return True
        if ident == "false":
            return False
        if ident in ("null", "undefined"):
            return None
        raise ValueError(f"Unexpected token {ident!r} at offset {i}: {src[max(0,i-25):i+25]!r}")

    return parse_value()


def extract_js_array(txt: str, var_pattern: str) -> list[dict[str, Any]] | None:
    m = re.search(var_pattern, txt, re.S)
    if not m:
        return None
    bracket_start = txt.find("[", m.start())
    if bracket_start == -1:
        return None
    # Try strict JSON slice first for speed, else fall back to JS literal parser
    m_end = re.search(r"\];\s*(?:\n|/\*|//|<|const |let |var )", txt[bracket_start:])
    if m_end:
        candidate = txt[bracket_start : bracket_start + m_end.start() + 1]
        try:
            data = json.loads(candidate)
            if isinstance(data, list):
                return data
        except json.JSONDecodeError:
            pass
    parsed = parse_js_literal(txt[bracket_start:])
    return parsed if isinstance(parsed, list) else None


def infer_set_number(text: str) -> int | None:
    m = re.search(r"set[\s_-]*(\d+)", text, re.I)
    return int(m.group(1)) if m else None


def normalize_question(raw: dict[str, Any], idx: int, total: int) -> dict[str, Any]:
    def pick(*keys: str, default: Any = "") -> Any:
        for k in keys:
            if k in raw and raw[k] is not None:
                return raw[k]
        return default

    en_q = str(pick("en_q", "qEn", "q_en")).strip()
    hi_q = str(pick("hi_q", "qHi", "q_hi")).strip() or en_q
    en_opts = list(pick("en_opts", "optsEn", "opts_en", default=[]))
    hi_opts = list(pick("hi_opts", "optsHi", "opts_hi", default=[]))
    if not hi_opts:
        hi_opts = list(en_opts)
    en_exp = str(pick("en_exp", "expEn", "exp_en")).strip()
    hi_exp = str(pick("hi_exp", "expHi", "exp_hi")).strip() or en_exp
    en_trick = str(pick("en_trick", "trickEn", "trick_en", "trick")).strip()
    hi_trick = str(pick("hi_trick", "trickHi", "trick_hi")).strip() or en_trick
    en_trap = str(pick("en_trap", "trapEn", "trap_en", "trap")).strip()
    hi_trap = str(pick("hi_trap", "trapHi", "trap_hi")).strip() or en_trap

    raw_sec = raw.get("sec")
    sec = parse_section_index(raw_sec, idx, total)

    topic = str(raw.get("topic") or "").strip()
    if not topic:
        if isinstance(raw_sec, str) and not raw_sec.strip().isdigit() and len(raw_sec.strip()) <= 28:
            topic = raw_sec.strip()
        else:
            topic = DEFAULT_SECTIONS[sec]["shortEn"] if 0 <= sec < len(DEFAULT_SECTIONS) else "General"

    ans = int(raw.get("ans", 0))
    return {
        "id": int(raw.get("id", idx + 1)),
        "sec": sec,
        "topic": topic,
        "en_q": en_q,
        "hi_q": hi_q,
        "en_opts": [str(o) for o in en_opts],
        "hi_opts": [str(o) for o in hi_opts],
        "ans": ans,
        "en_exp": en_exp,
        "hi_exp": hi_exp,
        "en_trick": en_trick,
        "hi_trick": hi_trick,
        "en_trap": en_trap,
        "hi_trap": hi_trap,
    }


def validate_questions(questions: list[dict[str, Any]], label: str) -> list[str]:
    warnings: list[str] = []
    if not questions:
        warnings.append(f"[{label}] No questions found.")
        return warnings
    ans_counts = [0, 0, 0, 0]
    for i, q in enumerate(questions):
        if len(q["en_opts"]) != 4 or len(q["hi_opts"]) != 4:
            warnings.append(f"[{label}] Q{i+1}: expected 4 options (got EN={len(q['en_opts'])}, HI={len(q['hi_opts'])})")
        if not (0 <= q["ans"] <= 3):
            warnings.append(f"[{label}] Q{i+1}: answer index out of range ({q['ans']})")
        else:
            ans_counts[q["ans"]] += 1
        if len({o.strip() for o in q["en_opts"]}) < len(q["en_opts"]):
            warnings.append(f"[{label}] Q{i+1}: duplicate EN options {q['en_opts']}")
        if len({o.strip() for o in q["hi_opts"]}) < len(q["hi_opts"]):
            warnings.append(f"[{label}] Q{i+1}: duplicate HI options {q['hi_opts']}")
        if not q["en_q"]:
            warnings.append(f"[{label}] Q{i+1}: empty en_q")
        if not q["hi_q"]:
            warnings.append(f"[{label}] Q{i+1}: empty hi_q")
    return warnings


def parse_html_mock(path: pathlib.Path) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    txt = path.read_text(encoding="utf-8")
    m_title = re.search(r"<title>(.*?)</title>", txt, re.S)
    m_h1 = re.search(r"<h1[^>]*>(.*?)</h1>", txt, re.S)
    m_brand = re.search(r'class="brand(?:-title)?">(.*?)</div>', txt, re.S)
    m_key = re.search(r'const (?:SET_KEY|SET_ID|SESSION_KEY)\s*=\s*"([^"]+)"', txt)
    m_motiv = re.search(r'class="motiv-box">(.*?)</div>', txt, re.S)

    raw_qs = extract_js_array(txt, r"(?:const|let|var)\s+(?:RAW_QS|RAW_QUESTIONS|BANK)\s*=\s*\[")
    if not raw_qs:
        raise ValueError(f"Could not find RAW_QS, RAW_QUESTIONS, or BANK array in {path.name}")

    raw_brand = m_h1.group(1) if m_h1 else (m_brand.group(1) if m_brand else (m_title.group(1) if m_title else path.stem))
    title = re.sub(r"<[^>]+>", " ", raw_brand)
    title = re.sub(r"\s+", " ", title).strip()
    raw_key = m_key.group(1) if m_key else path.stem
    search_blob = f"{path.name} {title} {raw_key}"
    level = normalize_level_num(infer_level(search_blob))
    set_num = infer_set_number(search_blob)
    motiv = re.sub(r"<[^>]+>", "", m_motiv.group(1)).strip() if m_motiv else DEFAULT_MOTIV.get(level, DEFAULT_MOTIV[2])

    questions = [normalize_question(q, i, len(raw_qs)) for i, q in enumerate(raw_qs)]
    tl = title.lower()
    edition = ""
    if "grandmaster" in tl or "supreme-rigor" in tl:
        edition = "Grandmaster"
    elif "hard english" in tl:
        edition = "Hard English"
    elif "pyq rigor" in tl:
        edition = "PYQ Rigor"
    elif "pyq edition" in tl:
        edition = "PYQ Edition"
    elif "pyq mix" in tl:
        edition = "PYQ Mix (+1)"
    elif "high-rigor challenger" in tl:
        edition = "High-Rigor Challenger"
    elif "exam-hall moderate" in tl:
        edition = "Exam-Hall Moderate"
    elif "fixed" in tl:
        edition = "Fixed Edition"
    elif "fresh edition" in tl:
        edition = "Fresh Edition"
    elif "exam-near" in tl:
        edition = "Exam-Near"
    elif "today's mock" in tl:
        edition = "Today's Mock"
    elif "foundation speed" in tl:
        edition = "Foundation Speed"
    elif "foundation standard" in tl:
        edition = "Foundation Standard"
    elif "challenger" in tl:
        edition = "Challenger"
    elif "foundation" in tl:
        edition = "Foundation"
    elif m_title and "perfect bilingual" in m_title.group(1).lower():
        edition = "Perfect Bilingual"

    lvl_str = format_level(level)
    display_title = f"Level {lvl_str} — Set {set_num}" if set_num is not None else title
    if edition:
        display_title += f" ({edition})"

    meta = {
        "sourceFile": path.name,
        "rawKey": raw_key,
        "title": display_title,
        "titleHi": f"लेवल {lvl_str} — सेट {set_num}" + (f" ({edition})" if edition else "") if set_num is not None else display_title,
        "subtitle": title,
        "level": level,
        "setNumber": set_num,
        "edition": edition,
        "series": "Uploaded Archive" if set_num and set_num <= 46 else "PYQ Series",
        "tags": sorted({t for t in [f"Level {lvl_str}", "Bilingual", "100 Qs" if len(questions) == 100 else f"{len(questions)} Qs", edition] if t}),
        "durationMin": 120 if len(questions) >= 90 else max(15, len(questions)),
        "isNew": False,
        "isPyqCalibrated": True,
        "motiv": motiv,
        "addedAt": dt.date.today().isoformat(),
    }
    return meta, questions


def parse_json_mock(path: pathlib.Path) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, list):
        raw_qs = data
        raw_meta: dict[str, Any] = {}
    elif isinstance(data, dict):
        raw_qs = data.get("questions") or data.get("RAW_QS") or data.get("RAW_QUESTIONS") or []
        raw_meta = data.get("meta") or {k: v for k, v in data.items() if k not in ("questions", "RAW_QS", "RAW_QUESTIONS")}
    else:
        raise ValueError(f"Unsupported JSON structure in {path.name}")

    questions = [normalize_question(q, i, len(raw_qs)) for i, q in enumerate(raw_qs)]
    blob = f"{path.name} {raw_meta.get('title', '')} {raw_meta.get('id', '')}"
    level = normalize_level_num(raw_meta.get("level") or infer_level(blob))
    lvl_str = format_level(level)
    set_num = raw_meta.get("setNumber") if raw_meta.get("setNumber") is not None else infer_set_number(blob)
    title = str(raw_meta.get("title") or (f"Level {lvl_str} — Set {set_num}" if set_num is not None else path.stem))

    meta = {
        "id": raw_meta.get("id") or slugify(path.stem),
        "sourceFile": path.name,
        "title": title,
        "titleHi": str(raw_meta.get("titleHi") or title),
        "subtitle": str(raw_meta.get("subtitle") or "MPHC AG-3 / Steno Prelims CBT"),
        "level": level,
        "setNumber": set_num,
        "edition": str(raw_meta.get("edition") or ""),
        "series": str(raw_meta.get("series") or "New Series"),
        "tags": list(raw_meta.get("tags") or [f"Level {lvl_str}", "Bilingual", "New"]),
        "durationMin": int(raw_meta.get("durationMin") or (120 if len(questions) >= 90 else max(15, len(questions)))),
        "isNew": bool(raw_meta.get("isNew", True)),
        "isPyqCalibrated": bool(raw_meta.get("isPyqCalibrated", True)),
        "motiv": str(raw_meta.get("motiv") or DEFAULT_MOTIV.get(level, DEFAULT_MOTIV[2])),
        "addedAt": str(raw_meta.get("addedAt") or dt.date.today().isoformat()),
    }
    return meta, questions


def load_existing_set_js(path: pathlib.Path) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    txt = path.read_text(encoding="utf-8")
    m = re.search(r"window\.__MPHC_REGISTER_MOCK__\((\{.*\})\);\s*$", txt, re.S)
    if not m:
        raise ValueError(f"Unrecognized set JS wrapper in {path.name}")
    payload = json.loads(m.group(1))
    return payload["meta"], payload["questions"]


def write_set_js(path: pathlib.Path, meta: dict[str, Any], questions: list[dict[str, Any]]) -> None:
    payload = {"meta": meta, "questions": questions}
    content = (
        "// Auto-generated by scripts/build_manifest.py — safe for file:// and GitHub Pages\n"
        "window.__MPHC_REGISTER_MOCK__("
        + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        + ");\n"
    )
    path.write_text(content, encoding="utf-8")


def summarize_topics(questions: list[dict[str, Any]]) -> list[str]:
    counts: dict[str, int] = {}
    for q in questions:
        t = (q.get("topic") or "").strip()
        if t and len(t) <= 32:
            counts[t] = counts.get(t, 0) + 1
    top = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[:6]
    return [k for k, _ in top]


def section_counts(questions: list[dict[str, Any]]) -> list[int]:
    c = [0, 0, 0, 0, 0]
    for q in questions:
        s = int(q.get("sec", 0))
        if 0 <= s < 5:
            c[s] += 1
    return c


def build_manifest(ingest_dir: pathlib.Path | None = None, validate_only: bool = False) -> int:
    SETS_DIR.mkdir(parents=True, exist_ok=True)
    INCOMING_DIR.mkdir(parents=True, exist_ok=True)

    existing_hashes: dict[str, str] = {}
    existing_ids: set[str] = set()
    all_warnings: list[str] = []

    for js_file in sorted(SETS_DIR.glob("*.js")):
        meta, qs = load_existing_set_js(js_file)
        fp = meta.get("fingerprint") or question_fingerprint(qs)
        existing_hashes[fp] = js_file.name
        existing_ids.add(meta["id"])
        all_warnings.extend(validate_questions(qs, js_file.name))

    ingested = 0
    skipped_dups = 0
    sources = []
    if ingest_dir and ingest_dir.exists():
        sources.extend(sorted(p for p in ingest_dir.iterdir() if p.suffix.lower() in (".html", ".json")))
    if INCOMING_DIR.exists() and (not ingest_dir or ingest_dir.resolve() != INCOMING_DIR.resolve()):
        sources.extend(sorted(p for p in INCOMING_DIR.iterdir() if p.suffix.lower() in (".html", ".json")))

    for src in sources:
        if validate_only:
            continue
        try:
            if src.suffix.lower() == ".html":
                meta, qs = parse_html_mock(src)
            else:
                meta, qs = parse_json_mock(src)
        except ValueError as exc:
            print(f"SKIP non-mock: {src.name} ({exc})")
            continue

        fp = question_fingerprint(qs)
        if fp in existing_hashes:
            print(f"SKIP duplicate: {src.name} matches {existing_hashes[fp]} (fp={fp})")
            skipped_dups += 1
            continue

        base_id = meta.get("id")
        if not base_id:
            sn = meta.get("setNumber")
            ed_slug = slugify(meta.get("edition", "")) if meta.get("edition") else ""
            lvl_slug = format_level(meta["level"]).replace(".", "p")
            base_id = f"l{lvl_slug}-set{sn}" + (f"-{ed_slug}" if ed_slug else "") if sn is not None else slugify(src.stem)

        uid = base_id
        suffix = 2
        while uid in existing_ids:
            uid = f"{base_id}-{suffix}"
            suffix += 1

        meta["id"] = uid
        meta["fingerprint"] = fp
        meta["questionCount"] = len(qs)
        meta["sectionCounts"] = section_counts(qs)
        meta["topics"] = summarize_topics(qs)
        meta["path"] = f"mocks/sets/{uid}.js"

        all_warnings.extend(validate_questions(qs, f"{uid}.js"))
        write_set_js(SETS_DIR / f"{uid}.js", meta, qs)
        existing_hashes[fp] = f"{uid}.js"
        existing_ids.add(uid)
        ingested += 1
        print(f"ADDED: {uid}.js ({meta['title']} • {len(qs)} Qs)")

    manifest_entries: list[dict[str, Any]] = []
    for js_file in sorted(SETS_DIR.glob("*.js")):
        meta, qs = load_existing_set_js(js_file)
        entry = {
            "id": meta["id"],
            "title": meta["title"],
            "titleHi": meta.get("titleHi", meta["title"]),
            "subtitle": meta.get("subtitle", ""),
            "level": normalize_level_num(meta["level"]),
            "setNumber": meta.get("setNumber"),
            "edition": meta.get("edition", ""),
            "series": meta.get("series", "Archive"),
            "tags": meta.get("tags", []),
            "questionCount": len(qs),
            "durationMin": int(meta.get("durationMin", 120)),
            "sectionCounts": section_counts(qs),
            "topics": summarize_topics(qs),
            "isNew": bool(meta.get("isNew", False)),
            "isPyqCalibrated": bool(meta.get("isPyqCalibrated", True)),
            "motiv": meta.get("motiv", DEFAULT_MOTIV.get(normalize_level_num(meta["level"]), DEFAULT_MOTIV[2])),
            "addedAt": meta.get("addedAt", dt.date.today().isoformat()),
            "fingerprint": meta.get("fingerprint") or question_fingerprint(qs),
            "path": f"mocks/sets/{js_file.name}",
        }
        manifest_entries.append(entry)

    # Sort: newest/new flag first in UI is handled dynamically; manifest sorted deterministically by level, setNumber, id
    manifest_entries.sort(key=lambda e: (float(e["level"]), e["setNumber"] if e["setNumber"] is not None else 9999, e["id"]))

    manifest = {
        "schemaVersion": 1,
        "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "totalMocks": len(manifest_entries),
        "totalQuestions": sum(e["questionCount"] for e in manifest_entries),
        "sections": DEFAULT_SECTIONS,
        "mocks": manifest_entries,
    }

    if not validate_only:
        MANIFEST_JSON.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        MANIFEST_JS.write_text(
            "// Auto-generated by scripts/build_manifest.py — do not edit manually.\n"
            "window.__MPHC_MANIFEST__ = "
            + json.dumps(manifest, ensure_ascii=False, separators=(",", ":"))
            + ";\n",
            encoding="utf-8",
        )

    print(f"\nSummary: {len(manifest_entries)} mocks, {manifest['totalQuestions']} total questions "
          f"(ingested={ingested}, skipped_dups={skipped_dups}).")
    if all_warnings:
        print(f"Warnings ({len(all_warnings)}):")
        for w in all_warnings:
            print("  !", w)
    else:
        print("Validation: ZERO warnings!")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Build MPHC multi-mock manifest")
    ap.add_argument("--ingest-dir", type=pathlib.Path, default=None, help="Optional folder of .html/.json mocks to ingest")
    ap.add_argument("--validate-only", action="store_true", help="Validate existing mocks/sets without writing")
    args = ap.parse_args()
    return build_manifest(args.ingest_dir, args.validate_only)


if __name__ == "__main__":
    raise SystemExit(main())
