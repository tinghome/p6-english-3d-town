#!/usr/bin/env python3
"""
Hands-Free Weekly S1 EMI Interview Pack Generator & Validator
Stdlib-only Python script executed every Sunday by GitHub Actions (zero manual intervention).
"""

import argparse
import datetime
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEEKS_DIR = ROOT / "data" / "weeks"
MANIFEST_PATH = WEEKS_DIR / "manifest.json"
SYLLABUS_PATH = ROOT / "tools" / "weekly_curriculum_plan.json"
SW_PATH = ROOT / "sw.js"

# Strict Zero-PII & Strict-Scope Guardrails
PII_PATTERNS = [
    r"\bashley\b",
    r"true\s*light",
    r"真光",
    r"2027-03-06",
    r"6\s+march\s+2027",
    r"@edb\.gov\.hk",
    r"tinghomelct@",
    r"\balexctlo\b",
    r"1GrnpPigyFi1JQLfMtn6gV_1gSW8bYRi5C-Vvde6lOjo",
    r"1TpVwwKFNFEu2Pdc4FxPgxkNhO9At-X2NEtU4wpIs-ko",
]

WRITTEN_GRAMMAR_DRILL_PATTERNS = [
    r"\bproofreading\b",
    r"\bspelling challenge\b",
    r"\bmultiple[- ]choice\b",
    r"________",
]

EXPECTED_SLOTS = [
    ("shop_1", "ENGLISH_INDIVIDUAL"),
    ("shop_2", "CANTONESE_GROUP"),
    ("shop_3", "ENGLISH_INDIVIDUAL"),
    ("shop_4", "CANTONESE_GROUP"),
    ("shop_5", "ENGLISH_INDIVIDUAL"),
    ("shop_6", "CANTONESE_GROUP"),
    ("town_hall", "ETIQUETTE_CHECK"),
]

REQUIRED_GROUP_SKILLS = [
    "SPECIFIC_AFFIRMATION",
    "CALM_INTERRUPTION",
    "INVITE_QUIET_PEER",
    "SUMMARY_CONSENSUS",
]


def scan_forbidden_patterns(obj, label):
    raw = json.dumps(obj, ensure_ascii=False)
    for pat in PII_PATTERNS:
        m = re.search(pat, raw, re.IGNORECASE)
        if m:
            raise ValueError(f"{label}: PII / sensitive term blocked: '{m.group(0)}'")
    for pat in WRITTEN_GRAMMAR_DRILL_PATTERNS:
        m = re.search(pat, raw, re.IGNORECASE)
        if m:
            raise ValueError(f"{label}: Written grammar drill pattern blocked: '{m.group(0)}'")


def validate_week_pack(pack, filename_label="week_pack"):
    if not isinstance(pack, dict):
        raise ValueError(f"{filename_label}: root must be an object")

    scan_forbidden_patterns(pack, filename_label)

    for key in ["id", "weekNumber", "title", "shortLabel", "themeFocus", "weekendParentTips", "bookshelfTips", "oralDialogues", "missions"]:
        if key not in pack or not pack[key]:
            raise ValueError(f"{filename_label}: missing or empty top-level field '{key}'")

    if len(pack["weekendParentTips"]) < 3:
        raise ValueError(f"{filename_label}: weekendParentTips must contain at least 3 items")
    if len(pack["oralDialogues"]) < 2:
        raise ValueError(f"{filename_label}: oralDialogues must contain at least 2 warm-ups (English deer + Cantonese squirrel)")

    missions = pack["missions"]
    if len(missions) != 7:
        raise ValueError(f"{filename_label}: must contain exactly 7 missions, got {len(missions)}")

    seen_ids = set()
    for idx, (m, (expected_slot, expected_type)) in enumerate(zip(missions, EXPECTED_SLOTS), start=1):
        mid = m.get("id", f"index_{idx}")
        if mid in seen_ids:
            raise ValueError(f"{filename_label}: duplicate mission id '{mid}'")
        seen_ids.add(mid)

        if m.get("buildingSlot") != expected_slot:
            raise ValueError(f"{mid}: buildingSlot must be '{expected_slot}', got '{m.get('buildingSlot')}'")
        if m.get("missionType") != expected_type:
            raise ValueError(f"{mid}: missionType must be '{expected_type}', got '{m.get('missionType')}'")

        tip = m.get("preCoachTip", {})
        if not all(tip.get(k) for k in ["title", "whyAsked", "howToStructure", "keyReminder"]):
            raise ValueError(f"{mid}: preCoachTip missing required fields")

        if not isinstance(m.get("selfCheckItems"), list) or len(m["selfCheckItems"]) != 3:
            raise ValueError(f"{mid}: selfCheckItems must contain exactly 3 items")

        if expected_type == "ENGLISH_INDIVIDUAL":
            ra = m.get("readingAloud", {})
            plain = str(ra.get("passagePlain", "")).strip()
            chunked = str(ra.get("passageChunked", "")).strip()
            words = plain.split()
            wc = len(words)
            if not (130 <= wc <= 180):
                raise ValueError(f"{mid}: readingAloud.passagePlain word count must be 130-180, got {wc}")
            if "//" not in chunked:
                raise ValueError(f"{mid}: readingAloud.passageChunked must include '//' phrasing pause marks")
            chunked_clean = " ".join(chunked.replace("//", " ").split())
            if chunked_clean != " ".join(words):
                raise ValueError(f"{mid}: passageChunked text differs from passagePlain")

            tw = ra.get("trickyWords", [])
            if len(tw) != 5:
                raise ValueError(f"{mid}: readingAloud.trickyWords must have 5 items, got {len(tw)}")

            fqs = m.get("followUpQuestions", [])
            if len(fqs) != 3:
                raise ValueError(f"{mid}: followUpQuestions must have 3 questions, got {len(fqs)}")
            for q in fqs:
                hints = q.get("coachHints", {})
                if not all(hints.get(k) for k in ["standpoint", "personalExample", "takeaway"]):
                    raise ValueError(f"{mid} question {q.get('id')}: coachHints missing 3-step structure")
                if not q.get("sampleResponse"):
                    raise ValueError(f"{mid} question {q.get('id')}: missing sampleResponse")

        elif expected_type == "CANTONESE_GROUP":
            if not m.get("discussionPrompt"):
                raise ValueError(f"{mid}: missing discussionPrompt")
            peers = m.get("peers", {})
            for pk in ["supportive", "dominant", "quiet"]:
                if pk not in peers:
                    raise ValueError(f"{mid}: peers missing '{pk}'")
            rounds = m.get("rounds", [])
            if len(rounds) != 4:
                raise ValueError(f"{mid}: rounds must have 4 turns, got {len(rounds)}")
            for r, req_skill in zip(rounds, REQUIRED_GROUP_SKILLS):
                if r.get("skillKey") != req_skill:
                    raise ValueError(f"{mid} round {r.get('roundNum')}: skillKey must be '{req_skill}', got '{r.get('skillKey')}'")
                if req_skill == "CALM_INTERRUPTION" and not r.get("smileCue"):
                    raise ValueError(f"{mid}: CALM_INTERRUPTION round missing smileCue")
                choices = r.get("choices", [])
                if len(choices) != 3 or sum(1 for c in choices if c.get("quality") == "best") != 1:
                    raise ValueError(f"{mid} round {r.get('roundNum')}: must have 3 choices with exactly 1 'best'")
                if not r.get("sampleSpokenReply"):
                    raise ValueError(f"{mid} round {r.get('roundNum')}: missing sampleSpokenReply")

        elif expected_type == "ETIQUETTE_CHECK":
            cps = m.get("checkpoints", [])
            if len(cps) != 5:
                raise ValueError(f"{mid}: checkpoints must have 5 steps, got {len(cps)}")
            for cp in cps:
                if not all(cp.get(k) for k in ["title", "actionCue", "pitfallWarning", "sampleSpoken"]):
                    raise ValueError(f"{mid} checkpoint {cp.get('stepNum')}: missing required fields")


def call_gemini(prompt_text, api_key, model_name="gemini-2.5-flash"):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
    payload = {
        "contents": [{"role": "user", "parts": [{"text": prompt_text}]}],
        "generationConfig": {
            "temperature": 0.7,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    try:
        raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError) as exc:
        raise RuntimeError(f"Unexpected Gemini response structure: {data}") from exc
    return json.loads(raw_text)


def load_past_history():
    used_passage_titles = []
    used_cantonese_prompts = []
    for p in sorted(WEEKS_DIR.glob("week_*.json")):
        try:
            d = json.loads(p.read_text(encoding="utf-8"))
            for m in d.get("missions", []):
                if m.get("missionType") == "ENGLISH_INDIVIDUAL":
                    t = m.get("readingAloud", {}).get("passageTitle")
                    if t:
                        used_passage_titles.append(t)
                elif m.get("missionType") == "CANTONESE_GROUP":
                    dp = m.get("discussionPrompt")
                    if dp:
                        used_cantonese_prompts.append(dp)
        except Exception:
            pass
    return used_passage_titles, used_cantonese_prompts


def build_generation_prompt(next_week_id, week_num, syllabus_entry, reference_week, past_titles, past_cantonese):
    m_prefix = f"W{week_num:02d}"
    return f"""
You are designing a complete, ready-to-play Weekly Interview Training Pack JSON (`{next_week_id}`) for an anonymous Band 1 EMI Secondary School Admission 3D Town trainer (Primary 6 students).

STRICT RULES:
1. ZERO PII: Never include any real student names, real school names, real interview dates, phone numbers, emails, or sheet IDs. Use interpolation tokens ONLY: `{{{{playerName}}}}`, `{{{{targetSchoolLabel}}}}`, `{{{{leadershipTag}}}}`, `{{{{stemAchievementTag}}}}`.
2. STRICT SCOPE: NO written grammar/tense/proofreading/multiple-choice fill-in drills anywhere. Every mission strictly builds speaking fluency, reading aloud, structured 3-step answering, Cantonese teamwork, or etiquette.
3. NON-REPETITION: Do NOT reuse any previously generated English reading passage title or Cantonese prompt:
   - Forbidden past reading titles: {json.dumps(past_titles, ensure_ascii=False)}
   - Forbidden past Cantonese prompts: {json.dumps(past_cantonese, ensure_ascii=False)}
4. EXACT STRUCTURE: Follow the EXACT JSON schema of the reference template below, updated to Week {week_num}:
   - `id`: "{next_week_id}", `weekNumber`: {week_num}, `title`: "{syllabus_entry['title']}", `shortLabel`: "🗓️ Week {week_num}", `themeFocus`: "{syllabus_entry['themeFocus']}"
   - 7 `missions` (`{m_prefix}_M1`..`{m_prefix}_M7`):
     - `{m_prefix}_M1` (`shop_1`, `ENGLISH_INDIVIDUAL`): Theme "{syllabus_entry['englishThemes'][0]}"
     - `{m_prefix}_M2` (`shop_2`, `CANTONESE_GROUP`): Topic "{syllabus_entry['cantoneseTopics'][0]}"
     - `{m_prefix}_M3` (`shop_3`, `ENGLISH_INDIVIDUAL`): Theme "{syllabus_entry['englishThemes'][1]}"
     - `{m_prefix}_M4` (`shop_4`, `CANTONESE_GROUP`): Topic "{syllabus_entry['cantoneseTopics'][1]}"
     - `{m_prefix}_M5` (`shop_5`, `ENGLISH_INDIVIDUAL`): Theme "{syllabus_entry['englishThemes'][2]}"
     - `{m_prefix}_M6` (`shop_6`, `CANTONESE_GROUP`): Topic "{syllabus_entry['cantoneseTopics'][2]}"
     - `{m_prefix}_M7` (`town_hall`, `ETIQUETTE_CHECK`): Current affairs Step 4 topic "{syllabus_entry['currentAffairsTopic']}"
5. WORD COUNT HARD REQUIREMENT:
   - For all 3 `ENGLISH_INDIVIDUAL` missions, `readingAloud.passagePlain` MUST contain STRICTLY between **135 and 170 English words** (space-separated).
   - `readingAloud.passageChunked` MUST have the EXACT same words as `passagePlain`, only inserting ` // ` pause cues cleanly.
   - `readingAloud.trickyWords` MUST have 5 words actually appearing in `passagePlain`, covering `-ed`, `-s`, `th`, and multi-syllable word stress.
6. CANTONESE GROUP RUBRIC:
   - Each `CANTONESE_GROUP` mission MUST use natural Hong Kong Cantonese phrasing and follow the exact 4 `skillKey` rounds in order: `SPECIFIC_AFFIRMATION`, `CALM_INTERRUPTION` (with `smileCue`), `INVITE_QUIET_PEER` (best choice has `"bonusStar": 1`), `SUMMARY_CONSENSUS`.

REFERENCE JSON SCHEMA (match every key and data type strictly):
{json.dumps(reference_week, ensure_ascii=False, indent=2)}
""".strip()


def update_manifest_and_sw(next_pack):
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    manifest["currentWeek"] = next_pack["id"]
    rel_file = f"./data/weeks/{next_pack['id']}.json"
    entry = {
        "id": next_pack["id"],
        "weekNumber": next_pack["weekNumber"],
        "file": rel_file,
        "title": next_pack["title"],
        "shortLabel": next_pack["shortLabel"],
        "themeFocus": next_pack["themeFocus"],
    }
    weeks = [w for w in manifest.get("weeks", []) if w.get("id") != next_pack["id"]]
    weeks.append(entry)
    weeks.sort(key=lambda w: w.get("weekNumber", 0))
    manifest["weeks"] = weeks
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Update sw.js CORE_ASSETS & CACHE_NAME stamp so iPad PWA updates seamlessly
    if SW_PATH.exists():
        sw_txt = SW_PATH.read_text(encoding="utf-8")
        stamp = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime("%Y%m%d")
        sw_txt = re.sub(
            r"const CACHE_NAME = '[^']+';",
            f"const CACHE_NAME = 'p6-eng-town-v2-{next_pack['weekNumber']}-{stamp}';",
            sw_txt,
        )
        if rel_file not in sw_txt:
            sw_txt = sw_txt.replace(
                "  './assets/apple-touch-icon.png',",
                f"  '{rel_file}',\n  './assets/apple-touch-icon.png',",
            )
        SW_PATH.write_text(sw_txt, encoding="utf-8")


def determine_next_week(requested_week=None):
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    if requested_week:
        m = re.match(r"^week_(\d{2})$", requested_week)
        if not m:
            raise ValueError(f"Invalid week ID format '{requested_week}', expected week_02..week_99")
        return requested_week, int(m.group(1))
    existing_nums = [w.get("weekNumber", 1) for w in manifest.get("weeks", [])]
    next_num = (max(existing_nums) if existing_nums else 1) + 1
    return f"week_{next_num:02d}", next_num


def resolve_syllabus_entry(next_week_id, next_num):
    syllabus_data = json.loads(SYLLABUS_PATH.read_text(encoding="utf-8"))["syllabus"]
    syllabus_entry = next(
        (s for s in syllabus_data if s["weekNumber"] == next_num),
        syllabus_data[(next_num - 1) % len(syllabus_data)],
    )
    if syllabus_entry["weekNumber"] != next_num:
        syllabus_entry = {
            **syllabus_entry,
            "weekId": next_week_id,
            "weekNumber": next_num,
            "title": re.sub(r"^Week \d+：", f"Week {next_num}：", syllabus_entry["title"]),
        }
    return syllabus_entry


def validate_all_packs():
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    if not manifest.get("currentWeek") or not manifest.get("weeks"):
        raise ValueError("manifest.json missing currentWeek or weeks")
    for w in manifest["weeks"]:
        fp = ROOT / w["file"].lstrip("./")
        pack = json.loads(fp.read_text(encoding="utf-8"))
        validate_week_pack(pack, w["id"])
        print(f"VALIDATED OK: {fp.relative_to(ROOT)}")


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser(description="Validate or auto-generate Weekly S1 Interview Pack")
    parser.add_argument("--validate", help="Validate a single week JSON file path")
    parser.add_argument("--validate-all", action="store_true", help="Validate manifest and all week_*.json packs")
    parser.add_argument("--print-brief", action="store_true", help="Print next week ID, target file path, syllabus brief, anti-repetition history, and JSON schema prompt (no API key needed)")
    parser.add_argument("--register", metavar="WEEK_JSON_PATH", help="Validate an authored week_XX.json file, update data/weeks/manifest.json and sw.js, and validate all packs (no API key needed)")
    parser.add_argument("--week", help="Optional target week ID, e.g. week_02")
    args = parser.parse_args()

    if args.validate:
        target = Path(args.validate)
        pack = json.loads(target.read_text(encoding="utf-8"))
        validate_week_pack(pack, str(target))
        print(f"VALIDATED OK: {target} ({len(pack['missions'])} missions)")
        return

    if args.validate_all:
        validate_all_packs()
        return

    if args.print_brief:
        next_week_id, next_num = determine_next_week(args.week)
        syllabus_entry = resolve_syllabus_entry(next_week_id, next_num)
        ref_week = json.loads((WEEKS_DIR / "week_01.json").read_text(encoding="utf-8"))
        past_titles, past_cantonese = load_past_history()
        print(f"TARGET_WEEK_ID: {next_week_id}")
        print(f"TARGET_FILE: data/weeks/{next_week_id}.json")
        print()
        print(build_generation_prompt(next_week_id, next_num, syllabus_entry, ref_week, past_titles, past_cantonese))
        return

    if args.register:
        target = Path(args.register)
        pack = json.loads(target.read_text(encoding="utf-8"))
        validate_week_pack(pack, str(target))
        pack_id = str(pack["id"]).strip()
        if not re.match(r"^week_\d{2}$", pack_id):
            raise ValueError(f"Invalid pack id '{pack_id}', expected week_01..week_99")
        if target.stem != pack_id:
            raise ValueError(f"Filename stem '{target.stem}' does not match pack id '{pack_id}'")
        dest_path = WEEKS_DIR / f"{pack_id}.json"
        dest_path.write_text(json.dumps(pack, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        update_manifest_and_sw(pack)
        validate_all_packs()
        print(f"REGISTERED & VALIDATED OK: data/weeks/{pack_id}.json (currentWeek={pack_id})")
        return

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("Missing GEMINI_API_KEY environment variable")

    next_week_id, next_num = determine_next_week(args.week)
    out_path = WEEKS_DIR / f"{next_week_id}.json"
    syllabus_entry = resolve_syllabus_entry(next_week_id, next_num)

    ref_week = json.loads((WEEKS_DIR / "week_01.json").read_text(encoding="utf-8"))
    past_titles, past_cantonese = load_past_history()
    prompt = build_generation_prompt(next_week_id, next_num, syllabus_entry, ref_week, past_titles, past_cantonese)

    preferred_model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
    models_to_try = [preferred_model, "gemini-2.0-flash"] if preferred_model != "gemini-2.0-flash" else ["gemini-2.0-flash"]

    last_error = None
    generated = None
    for attempt in range(1, 4):
        model = models_to_try[min(attempt - 1, len(models_to_try) - 1)]
        try:
            cur_prompt = prompt if not last_error else f"{prompt}\n\nPREVIOUS ATTEMPT FAILED VALIDATION WITH:\n{last_error}\nFix ONLY that issue strictly while preserving all JSON rules."
            generated = call_gemini(cur_prompt, api_key, model_name=model)
            validate_week_pack(generated, next_week_id)
            break
        except (urllib.error.URLError, RuntimeError, ValueError, json.JSONDecodeError) as exc:
            last_error = str(exc)
            print(f"[Attempt {attempt}/3 | {model}] Validation/API issue: {last_error}", file=sys.stderr)
            generated = None

    if generated is None:
        raise SystemExit(f"Failed to generate valid {next_week_id} after 3 attempts: {last_error}")

    out_path.write_text(json.dumps(generated, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    update_manifest_and_sw(generated)
    print(f"GENERATED & VALIDATED: {out_path} + updated manifest.json & sw.js")


if __name__ == "__main__":
    main()
