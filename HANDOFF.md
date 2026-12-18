# Session Handoff — S1 EMI Interview 3D Town (v2.0)

- **Last Updated**: 2026-12-18 17:42 (HKT) — Office Workstation (Windows)

## Current Objective
將 `P6 English 3D Town` 全面轉型為 **Band 1 EMI 升中面試實戰教練（v2.0）**（徹底抽離筆試文法題），配備每週完成率 HUD、Part i 英語朗讀／追問啟導、Part ii 粵語三人小組模擬、禮儀總部、家長摘要證書及 **GitHub Actions 每週全自動 AI 出題流水線**。

## Completed This Session
- **徹底分流與舊檔案清理**：移除舊 `data/packs/*`、`PackLoader.js`、`QuizModal.js`、`JournalModal.js` 與 `tools/gas/*`，零改動保留 `js/engine/*` 3D 渲染引擎。
- **每週訓練包架構 ＆ Week 1 實裝**：新增 [data/weeks/manifest.json](data/weeks/manifest.json) 與完整 [data/weeks/week_01.json](data/weeks/week_01.json)（7 項任務：Day 1/3/5 Part i 英文 136–146 字朗讀＋難字＋3 題追問；Day 2/4/6 Part ii 粵語 3 人圓桌 4 回合協作教練；Day 7 禮儀五步曲與時事快答）。
- **啟導 UX、語音教練與進度閉環**：實作 [SpeechCoach.js](js/ui/SpeechCoach.js)（Web Speech API STT＋`MediaRecorder` 本地重播＋計時降級）、[AudioManager.js](js/ui/AudioManager.js)（`en-GB` / `zh-HK` 雙語路由）、[WeekPackLoader.js](js/ui/WeekPackLoader.js)、[GameStore.js](js/ui/GameStore.js)（`p6_eng_town_interview_v2` 存檔＋100% 榮耀金盃與證書＋本機專屬履歷提示卡）、[InterviewMissionModal.js](js/ui/InterviewMissionModal.js)、[ParentSummaryModal.js](js/ui/ParentSummaryModal.js)、[HudController.js](js/ui/HudController.js)、[TownModals.js](js/ui/TownModals.js)、[index.html](index.html)、[css/ui.css](css/ui.css) 及 [sw.js](sw.js)（`p6-eng-town-v2.0`）。
- **零人手每週 AI 自動化流程**：新增 10 週進階課綱 [tools/weekly_curriculum_plan.json](tools/weekly_curriculum_plan.json)、Gemini 生成與字數／私隱／評分表驗證腳本 [tools/generate_weekly_pack.py](tools/generate_weekly_pack.py)、逢週日 07:00 HKT 自動執行排程 [.github/workflows/weekly-interview-pack.yml](.github/workflows/weekly-interview-pack.yml)，以及說明文件 [docs/WEEKLY_AUTOMATION_GUIDE.md](docs/WEEKLY_AUTOMATION_GUIDE.md) 與 [README.md](README.md)。
- **全套驗證通過**：`generate_weekly_pack.py --validate-all`、全部 17 個 JS ＋ `sw.js` 語法檢查、30 個 `sw.js` 資源存在性、零外部 CDN、全倉零 PII 及 `1024×768` 瀏覽器實測（`0/7 -> 43%`、`+1🌟` 邀約安靜組員、微笑接話提示、5 步禮儀、家長摘要與本機履歷儲存）全程 `0` console/page errors。

## Current State / Known Issues
- 代碼與 `week_01.json` 已就緒；**GitHub Actions 全自動週日出題需於 Repository Settings 一次性設定 `GEMINI_API_KEY` Secret 及開啟 Actions `Read and write permissions`**，未設定前週日排程無法登入 Gemini 或推上 `main`。
- 建議停用舊 Google Sheet `pushAllPoolsToGitHub` 週日觸發器，避免舊 17/18 欄腳本因 `data/packs/` 已刪除而發出報錯電郵。
- iOS Safari 真機實測須於開放咪高峰權限下驗證實時 STT 與 `MediaRecorder` (`audio/mp4`) 重播表現。

## Exact Next Steps
1. **GitHub 一次性設定（2 分鐘）**：到 GitHub Repo `Settings -> Secrets and variables -> Actions` 新增 `GEMINI_API_KEY`；並到 `Actions -> General` 勾選 `Read and write permissions`，然後可按 `Actions -> Weekly S1 Interview Pack Generator -> Run workflow` 試跑一次驗證自動出 `week_02.json`。
2. **本機設定真實個人履歷提示**：喺 iPad Safari 打開 `https://tinghome.github.io/p6-english-3d-town/` ➔ `🏆 證書／家長摘要` ➔ `🎓 本機個人履歷設定`，填入真實英文名、目標中學、日期、風紀與機械人獲獎細節（僅存本機 LocalStorage，唔入 Git）。
3. **停用舊 Google Sheet 週日 Trigger**：開啟舊題庫 Google Sheet ➔ `擴充功能` ➔ `Apps Script` ➔ 刪除每週日舊觸發器。
