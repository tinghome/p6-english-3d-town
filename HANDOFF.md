# Session Handoff — P6 English 3D Town

- **Last Updated**: 2026-12-08 13:25 (HKT) — Office Workstation (Windows)

## Current Objective
持續完善小六呈分試與升中英語面試 3D 學習小鎮（純靜態三層架構、零個人私隱與 100% 離線可用），並將每週 Google Sheet + Gemini AI 命題流水線無縫接軌至 GitHub Pages。

## Completed This Session
- **三層架構重構與資料片上線 (`651f4f4`)**：完成 `js/engine/`、`js/ui/`、`data/packs/` 解耦及本地化 `vendor/three.min.js`，加入「📓 學習日記／錯題時間軸」、雙語切換、及兩套資料片 `p6-sspa-sprint-2026.json`（36 題）＋ `s1-interview-mastery.json`（28 題）。
- **v1.1 遊戲性與極簡 HUD 升級 (`2f99d34`)**：
  - [index.html](index.html)、[css/ui.css](css/ui.css)、[js/ui/HudController.js](js/ui/HudController.js)：重製極簡四角 HUD、可摺合關卡／工具抽屜、半透明迷你方向鍵及 `📱 小鎮手機` Modal，釋放約 90% 3D 視野。
  - [js/ui/GameStore.js](js/ui/GameStore.js)、[js/ui/QuizModal.js](js/ui/QuizModal.js)、[js/ui/AudioManager.js](js/ui/AudioManager.js)、[js/ui/TownModals.js](js/ui/TownModals.js)、[js/app.js](js/app.js)：移除免費鈴錢／家具全解鎖／免費催熟作弊掣；釣魚／捉蟲／淋花／掘寶改為答題補充；加入 1.5x／2.0x FEVER Combo 連擊與智能加權題池抽題（錯題優先 ➔ 未掌握 ➔ 舊題洗牌）。
  - [js/engine/AvatarAndNPCs.js](js/engine/AvatarAndNPCs.js)、[js/engine/OutdoorBuilder.js](js/engine/OutdoorBuilder.js)、[js/engine/InputAndNavigation.js](js/engine/InputAndNavigation.js)、[js/engine/TownEngine.js](js/engine/TownEngine.js)：實裝廣場 3D 扭蛋機（3 🌟 抽 6 款 R/SR/SSR 小寵物）及戶外／室內平滑跟隨與 360° 跳躍互動。
- **方案 A GitOps 每週題庫發布器 (`08c0753`)**：新增 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs)、[tools/gas/WEEKLY_GEMINI_PROMPT.md](tools/gas/WEEKLY_GEMINI_PROMPT.md) 及更新 [README.md](README.md)。
- **驗證紀錄**：靜態 ID／DOM 綁定／零 PII／零 CDN 檢查及 `1024×690` iPad 橫向瀏覽器端到端測試均於最後編輯後重測通過（0 Console/Page Errors）。

## Current State / Known Issues
- Git 分支 `main` 已與 `origin/main` 同步至 `08c0753`，無任何未提交修改；`legacy/` 由 `.gitignore` 排除只留存於辦公電腦本機。
- 尚未實際於 Google Sheet 貼入 `GitHubPoolPublisher.gs` 與設定 Fine-grained PAT（須手動執行一次性初始化）。
- 舊版試算表題庫轉換功能 `migrateLegacyQuestionsTab()` 屬靜態檢查與標準 GAS API 實作，尚未於線上 Google Sheet 環境實跑，初次執行後建議檢查 `Stage` 欄位分配。

## Exact Next Steps
1. 喺私人 Google Sheet 完成 `GitHubPoolPublisher.gs` 一次性設定：貼上腳本、設定 `(GMT+08:00) Hong Kong` 時區、執行 `1️⃣ 初始化題庫分頁` ➔ `2️⃣ 設定 GitHub Token 與私隱過濾詞`（填入學生／學校敏感詞）➔ `📥 從 GitHub 匯入現有題庫到 Sheet`。
2. 試用 [tools/gas/WEEKLY_GEMINI_PROMPT.md](tools/gas/WEEKLY_GEMINI_PROMPT.md) 的 Prompt 產出本週新題貼入 `Pool_SSPA`／`Pool_Interview`，執行一次 `🚀 立即同步題庫上 GitHub Pages` 並啟用 `⏰ 每週日早上自動同步排程`。
3. 於 iPad Safari 實機打開 GitHub Pages 網址測試「加入主畫面」全螢幕體驗、語音朗讀（TTS）及 3D 跟班流暢度。
