# Session Handoff — S1 EMI Interview 3D Town (v2.0)

- **Last Updated**: 2026-12-18 18:30 (HKT) — Office Workstation (Windows)

## Current Objective
將 `P6 English 3D Town` 轉型為 **Band 1 EMI 升中面試實戰教練（v2.0）**（已推上 GitHub `53fcaf9`），並轉由 **Antigravity Cloud Remote Agents（Google AI Pro `Gemini 4 Neon`）** 全雲端零人手接管每週自動出題（免 Google AI Studio API Key、免長開實體電腦）。

## Completed This Session
- **核心重構與全端驗證上線（Commit `53fcaf9`）**：
  - 徹底抽離筆試文法題及舊 `data/packs/*` / `PackLoader.js` / `QuizModal.js` / `JournalModal.js` / `tools/gas/*`；`js/engine/` 3D 城鎮零修改。
  - 建立 [data/weeks/manifest.json](data/weeks/manifest.json)、第 1 週即玩包 [data/weeks/week_01.json](data/weeks/week_01.json)（Part i 英語朗讀 136–146 字＋`//` 斷句＋3 步追問；Part ii 粵語 3 人圓桌 4 回合教練；Day 7 禮儀五步曲）、[SpeechCoach.js](js/ui/SpeechCoach.js)、[AudioManager.js](js/ui/AudioManager.js)（`en-GB`／`zh-HK` 雙語路由）、[InterviewMissionModal.js](js/ui/InterviewMissionModal.js)、[ParentSummaryModal.js](js/ui/ParentSummaryModal.js)、[HudController.js](js/ui/HudController.js)、[GameStore.js](js/ui/GameStore.js)（`p6_eng_town_interview_v2`＋100% 榮耀金盃與證書）及 [sw.js](sw.js)（`p6-eng-town-v2.0`）。
  - 新增 10 週課綱 [tools/weekly_curriculum_plan.json](tools/weekly_curriculum_plan.json) 與嚴格驗證腳本 [tools/generate_weekly_pack.py](tools/generate_weekly_pack.py)（全端驗證及 `1024×768` E2E 實測均 0 錯誤）。
- **確認每週全雲端 Neon 自動化架構方向**：已釐清消費者 Gemini App 排程無法免手動背景寫入 `.json` 且會受瀏覽器 CORS 阻擋；確認 **Antigravity Web (`https://antigravity.google`) Remote Agents ＋ Cloud Automations** 可直接連結 GitHub Repo，於 Google 雲端免 API Key 呼叫 AI Pro Plan 之 **`Gemini 4 Neon`**，完成 `week_XX.json` 生成、`--validate-all` 驗收及 `git push origin main`。

## Current State / Known Issues
- 倉庫乾淨並與 `origin/main` 同步，第 1 週已可於 GitHub Pages 直接遊玩。
- [.github/workflows/weekly-interview-pack.yml](.github/workflows/weekly-interview-pack.yml) 目前仍設定為週日以 `GEMINI_API_KEY` 自動生成，若轉行 Antigravity Cloud Neon，需改為「僅於 Push 時免費自動跑 `--validate-all` 與 `node --check sw.js`」，免除未設 API Key 的排程失敗電郵。

## Exact Next Steps
1. **建立 Antigravity Cloud Neon 配套並清理 GH Action**：於專案補上 `AGENTS.md`（寫明每週命題、130–180 字數、`--validate-all` 與零私隱硬規則），同時簡化 [.github/workflows/weekly-interview-pack.yml](.github/workflows/weekly-interview-pack.yml) 為無需 API Key 的 Push 自動驗證器，並推上 `main`。
2. **啟用 Antigravity Web 雲端排程（2 分鐘）**：以個人 Google AI Pro 帳號登入 `https://antigravity.google` ➔ 切至 `Remote Agents` ➔ 建立雲端 Project 並 `+ Add Resource` 掛載 `tinghome/p6-english-3d-town` ➔ 選用 `Gemini 4 Neon` 用 `/automation` 設定逢週日 `07:00 HKT` 自動生成新週並 `git push origin main`。
3. **完成本機設定與停用舊 Trigger**：於 iPad Safari 打開 `🏆 證書／家長摘要 ➔ 🎓 本機個人履歷設定` 填入真實本機資料；並打開舊 Google Sheet Apps Script 刪除已廢除的週日 `pushAllPoolsToGitHub` 觸發器。
