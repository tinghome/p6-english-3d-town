# Session Handoff — P6 English 3D Town

- **Last Updated**: 2026-12-12 13:15 (HKT) — Home Workstation (Windows)

## Current Objective
持續完善小六呈分試與升中英語面試 3D 學習小鎮（純靜態三層架構、零個人私隱與 100% 離線可用），並將每週 Google Sheet + Gemini AI 命題流水線無縫接軌至 GitHub Pages。

## Completed This Session
- **GAS 發布器防呆加固**：更新 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs)，加入 `getNextAppendRow_()` 避開 `FALSE` 剔選框空行、強化 `applySheetValidations_()`、`parseStrictAnswerIdx_()`、重複選項文字攔截、`S7`/`INT_S7`/`LISTENING` 必填 `Listening_Script` 檢查、修正 `inferSspaStage_()` 優先序與 `S6`/`S7` 覆蓋、`+852` 電話過濾及 >1 MB Git Blob API 讀取備援。
- **iPad 主畫面全螢幕 PWA ＆ 真離線支援**：
  - 新增本地 PNG 圖示（`assets/apple-touch-icon.png`、`icon-192.png`、`icon-512.png`、`favicon.png`）、[manifest.webmanifest](manifest.webmanifest) 與 Network-First（4.5 秒逾時）[sw.js](sw.js)，全部採用相對路徑以兼容 GitHub Pages 子路徑。
  - 更新 [index.html](index.html) Apple Web App Meta 與載入失敗友善重試卡片；[js/ui/PackLoader.js](js/ui/PackLoader.js) 加入 `localStorage` 題庫快取備援；[js/app.js](js/app.js) 註冊 `sw.js` 與捕捉初始化錯誤。
- **3D 引擎與 iPad TTS 穩定度修補**：
  - [js/engine/TownEngine.js](js/engine/TownEngine.js)：修復 `syncGarden(..., true)` 重建時保留 `stageSlotMap` 商店 3D 招牌並清理舊 `animatedBounces`；加入 `webglcontextlost`/`webglcontextrestored` 保護與 `document.hidden` 背景暫停渲染。
  - [js/ui/AudioManager.js](js/ui/AudioManager.js) 與 [js/ui/HudController.js](js/ui/HudController.js)：加入首次手勢解鎖 `AudioContext`／`en-GB` 語音選取、修正 iPad Safari `speechSynthesis.paused` 卡死，以及 Standalone 模式全螢幕按掣提示。
- **私人 Google Sheet 初始化**：已透過 `gsheets` CLI 喺私人 Google Drive 建立專用試算表（`Asia/Hong_Kong` 時區），建立並格式化 `Pool_SSPA`（36 題現有 `TRUE` ＋ 7 題新草稿 `FALSE`）與 `Pool_Interview`（28 題現有 `TRUE` ＋ 3 題新草稿 `FALSE`）。

## Current State / Known Issues
- 私人 Google Sheet 結構與題庫資料已就緒，但 `Apps Script` 貼碼、GitHub Fine-grained PAT 設定與每週日 Trigger 需於瀏覽器手動完成。
- `migrateLegacyQuestionsTab()` 仍屬靜態驗證與標準 GAS API 實作，如日後匯入舊版 `Questions` 分頁後建議先檢查 `Stage` 分配。

## Exact Next Steps
1. 喺新建嘅私人 Google Sheet 打開 `擴充功能` ➔ `Apps Script`，確認時區為 `(GMT+08:00) Hong Kong`，貼上 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs) 儲存並重新整理試算表。
2. 於頂部選單 `🚀 3D英語小鎮題庫` 執行 `2️⃣ 設定 GitHub Token 與私隱過濾詞`（填入單一 Repo Fine-grained PAT 及敏感詞），審閱底部的 10 題 `FALSE` 新草稿並剔選為 `TRUE`，然後執行 `🚀 立即同步題庫上 GitHub Pages`（合計 43 + 31 = 74 題）及 `⏰ 啟用每週日早上自動同步排程`。
3. 喺 iPad Safari 打開 GitHub Pages 網址並使用「加入主畫面」，實機測試獨立全螢幕、關閉靜音鍵下嘅 `en-GB` 語音朗讀、3D 小寵物跟班，以及飛航模式離線啟動。
