# AGENTS.md — S1 EMI Interview 3D Town (v2.0)

Instructions automatically loaded by **Antigravity Cloud Remote Agents** and local agents working in this repository.

## 1. Project Overview & Architecture Invariants
- **Product**: Band 1 EMI Secondary School Admission 3D Town Trainer (v2.0) — pure static HTML5 + Vanilla ES Modules + local Three.js (`vendor/three.min.js`) + offline-first PWA (`sw.js`, `manifest.webmanifest`) hosted on GitHub Pages.
- **Zero External CDNs**: Never introduce remote script/font/image CDN URLs.
- **3D Engine Boundary**: Do **not** modify `js/engine/*` files during weekly interview pack generation.
- **Relative Paths Only**: Always use relative `./...` asset paths so GitHub Pages subpath (`/p6-english-3d-town/`) and local HTTP servers both work cleanly.

## 2. Hard Security, Privacy & Scope Rules
- **Zero PII / Zero Secrets**: NEVER include any real student names, real school names, real interview dates, email addresses, phone numbers, OAuth tokens, API keys, or Google Sheet IDs anywhere in `data/weeks/*.json`, code, docs, or commit messages.
- **Supported Runtime Placeholders Only**: `{{playerName}}`, `{{targetSchoolLabel}}`, `{{leadershipTag}}`, `{{stemAchievementTag}}`.
- **Strict Oral Interview Scope**: 100% oral admission interview & etiquette training. NEVER generate written grammar drills, tense fill-in-the-blanks (`________`), proofreading, spelling challenges, or written MCQs.

## 3. Weekly Pack (`data/weeks/week_XX.json`) Exact Quality & Schema Rules
Every weekly pack MUST pass `python3 tools/generate_weekly_pack.py --register` and contain:
- Top-level fields: `id` (`week_XX`), `weekNumber`, `title`, `shortLabel` (`🗓️ Week N`), `themeFocus`, `weekendParentTips` (≥ 3), `bookshelfTips`, `oralDialogues` (≥ 2 warm-ups), `missions` (exactly **7**).
- Exactly **7 missions** mapped strictly in order to the 7 buildings:
  1. `shop_1` — `ENGLISH_INDIVIDUAL`
  2. `shop_2` — `CANTONESE_GROUP`
  3. `shop_3` — `ENGLISH_INDIVIDUAL`
  4. `shop_4` — `CANTONESE_GROUP`
  5. `shop_5` — `ENGLISH_INDIVIDUAL`
  6. `shop_6` — `CANTONESE_GROUP`
  7. `town_hall` — `ETIQUETTE_CHECK`
- **`ENGLISH_INDIVIDUAL` (×3)**:
  - `readingAloud.passagePlain`: strictly **130–180 space-separated English words** (aim for **140–165 words** for a safe margin).
  - `readingAloud.passageChunked`: **100% identical words** to `passagePlain`, inserting ` // ` natural phrasing pause marks only.
  - `readingAloud.trickyWords`: exactly **5 items** taken from `passagePlain`, targeting `-ed` endings, `-s` endings, `th` articulation, and multi-syllable word stress.
  - `followUpQuestions`: exactly **3 questions**, each with 3-step `coachHints` (`standpoint`, `personalExample`, `takeaway`) and a natural P.6 Band 1 `sampleResponse`.
- **`CANTONESE_GROUP` (×3)**:
  - Natural Hong Kong spoken Cantonese (`粵語口語`) for a 3-person roundtable (`peers`: `supportive`, `dominant`, `quiet`).
  - Exactly **4 rounds** in strict `skillKey` order:
    1. `SPECIFIC_AFFIRMATION`
    2. `CALM_INTERRUPTION` (must include non-empty `smileCue`)
    3. `INVITE_QUIET_PEER` (the `"best"` choice must include `"bonusStar": 1`)
    4. `SUMMARY_CONSENSUS`
  - Each round has exactly 3 `choices` with exactly 1 `"quality": "best"` and a non-empty `sampleSpokenReply`.
- **`ETIQUETTE_CHECK` (×1)**:
  - Exactly **5 checkpoints** (`title`, `actionCue`, `pitfallWarning`, `sampleSpoken`), incorporating the week's `currentAffairsTopic` in Step 4.

## 4. Weekly Autonomous Workflow (Zero API Key — Cloud Remote Agents)
Run these 4 exact steps to generate and publish the next weekly pack without needing `GEMINI_API_KEY`:

1. **Sync & print next week's brief + non-repetition blacklist**:
   ```bash
   git pull --rebase origin main
   python3 tools/generate_weekly_pack.py --print-brief
   ```
2. **Author `data/weeks/week_XX.json`**:
   Write the new JSON file directly using your reasoning model, strictly obeying the printed `TARGET_WEEK_ID`, `TARGET_FILE`, syllabus themes, forbidden past reading titles/Cantonese prompts, and reference schema.
3. **Validate & register** (`--register` validates all schema/word-count/PII rules and automatically updates `data/weeks/manifest.json` and `sw.js` cache stamp & asset list):
   ```bash
   python3 tools/generate_weekly_pack.py --register data/weeks/week_XX.json
   node --check sw.js
   node --check js/app.js
   ```
   *(If `--register` fails, fix only the reported issue in `data/weeks/week_XX.json` and re-run until all commands exit 0.)*
4. **Commit with privacy-safe noreply author & push**:
   ```bash
   git config user.name "tinghome"
   git config user.email "tinghome@users.noreply.github.com"
   git add data/weeks/ sw.js
   git commit -m "chore(weeks): generate week_XX S1 interview pack"
   git push origin HEAD:main
   ```
