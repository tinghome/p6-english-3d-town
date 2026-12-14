# Session Handoff — P6 English 3D Town

- **Last Updated**: 2026-12-14 22:50 (HKT) — Home Workstation (Windows)

## Current Objective
持續完善小六呈分試與升中英語面試 3D 學習小鎮（純靜態三層架構、零個人私隱與 100% 離線 PWA），並將每週 Google Sheet + Gemini AI 命題流水線無縫接軌至 GitHub Pages。

## Completed This Session
- **GAS 發布器防呆加固 (`ab9f87e`)**：更新 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs)，新增 `getNextAppendRow_()` 避開 `FALSE` 剔選框空行、強化 `applySheetValidations_()`、`parseStrictAnswerIdx_()`、重複選項文字攔截、`S7`/`INT_S7`/`LISTENING` 必填 `Listening_Script` 檢查、重排 `inferSspaStage_()` 覆蓋 `S1`–`S7`、`+852` 電話過濾、`JSON.parse` 錯誤包裝及 >1 MB Git Blob API 讀取備援。
- **iPad 主畫面全螢幕 PWA ＆ 真離線架構 (`ab9f87e`)**：新增本地 PNG 圖示（`assets/apple-touch-icon.png`、`icon-192.png`、`icon-512.png`、`favicon.png`）、[manifest.webmanifest](manifest.webmanifest) 與 Network-First（4.5s 逾時）[sw.js](sw.js)，全採相對 `./` 路徑兼容 GitHub Pages 子路徑；更新 [index.html](index.html) Apple Meta 與啟動重試卡；[js/ui/PackLoader.js](js/ui/PackLoader.js) 新增 `localStorage` 題庫快取備援（`p6_eng_town_manifest_v1`、`p6_eng_town_pack_v1_*`）；[js/app.js](js/app.js) 註冊 `sw.js` 與捕捉初始化錯誤；更新 [README.md](README.md)。
- **3D 引擎與 iPad TTS 穩定度修補 (`ab9f87e`)**：[js/engine/TownEngine.js](js/engine/TownEngine.js) 修復 `syncGarden(..., true)` 重建時保留 `stageSlotMap` 商店 3D 招牌並清理舊 `animatedBounces`，加入 `webglcontextlost`/`webglcontextrestored` 及 `document.hidden` 背景暫停渲染；[js/ui/AudioManager.js](js/ui/AudioManager.js) 與 [js/ui/HudController.js](js/ui/HudController.js) 加入首次手勢解鎖 `AudioContext`／`en-GB` 語音選取、修正 `speechSynthesis.paused` 卡死及 Standalone 全螢幕提示。
- **私人 Google Sheet 自動初始化**：透過 `gsheets` CLI 建立私人試算表 **`P6 English 3D Town — 題庫管理中心 (SSPA & Interview)`**（`zh_HK`、`Asia/Hong_Kong`、凍結 `#264653` 標題列、A 欄勾選框與 C/D/L 欄下拉選單）；已匯入 `Pool_SSPA`（第 2–37 行 36 題 `TRUE` ＋ 第 38–44 行 7 題 `S1–S7` 新草稿 `SSPA_20261212_01..07` `FALSE`）與 `Pool_Interview`（第 2–29 行 28 題 `TRUE` ＋ 第 30–32 行 3 題 `INT_S2/S6/S7` 新草稿 `INT_20261212_01..03` `FALSE`）。
- **本地驗證 (`ab9f87e`)**：JSON 格式與 16 個 `.js`／`.gs` `node --check` 通過，零外部 CDN／零 PII 掃描通過，`1024×768` 瀏覽器測試 0 Console/Page Errors（主頁、題庫、`sw.js`、`manifest.webmanifest`、`apple-touch-icon.png` 均 HTTP 200）。

## Current State / Known Issues
- 私人 Google Sheet 分頁與 64 題現有＋10 題草稿已就緒（`1️⃣ 初始化題庫分頁` 與 `📥 從 GitHub 匯入現有題庫到 Sheet` **已完成，無需重跑**）；尚欠於瀏覽器手動貼入 `Apps Script`、設定 Fine-grained PAT、首次實測同步及啟用週日排程。
- 本地瀏覽器沙盒禁用 `page.evaluate()`，故 `navigator.serviceWorker.getRegistration()`、`localStorage` 離線冷啟動及 iPad `en-GB` TTS 須於 iPad Safari 實機覆核。
- `migrateLegacyQuestionsTab()` 尚未於真實舊版 9 欄 `Questions` 分頁實跑，若於辦公電腦匯入舊題後須人工檢查 `Stage` 分配。
- `legacy/` 僅存於辦公電腦本機（`.gitignore` 排除）；每次 GAS 自動推送題庫後，本地開工前必須先執行 `git pull` 避免分支衝突。

## Exact Next Steps
1. **辦公電腦同步代碼 ＆ 建立單一 Repo Fine-grained PAT**：於辦公電腦執行 `git pull`；到 GitHub `Settings ➔ Developer settings ➔ Personal access tokens ➔ Fine-grained tokens ➔ Generate new token`，`Repository access` 揀 `Only select repositories` (`p6-english-3d-town`)，`Repository permissions` 只開 **`Contents: Read and write`**（其餘 No access；切勿貼入對話或檔案）。
2. **於私人 Google Sheet 部署 GAS、設定 PAT／私隱詞並實測同步（74 題）**：喺 Google Drive 開啟 **`P6 English 3D Town — 題庫管理中心 (SSPA & Interview)`**（或用 `gsheets readonly list "P6 English 3D Town — 題庫管理中心"` 尋找）➔ `擴充功能 ➔ Apps Script` ➔ `專案設定` 確認時區 **`(GMT+08:00) Hong Kong`** ➔ 貼上 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs) 儲存並重新整理試算表（首次執行按「進階」完成授權）➔ 選單 `🚀 3D英語小鎮題庫 ➔ 2️⃣ 設定 GitHub Token 與私隱過濾詞`（Owner/Repo/Branch 留空沿用 `tinghome`/`p6-english-3d-town`/`main`，貼上 PAT，於 `PII_BLOCKLIST` 填入逗號分隔嘅學生中英文真名及學校名）➔ 審閱 `Pool_SSPA` 第 38–44 行及 `Pool_Interview` 第 30–32 行共 10 題草稿並將 `Active` 剔選為 `TRUE` ➔ 按 **`🚀 立即同步題庫上 GitHub Pages`**（應推送 43 + 31 = 74 題）及 **`⏰ 啟用每週日早上自動同步排程`**（每週日 07:00 HKT；如有舊版 9 欄 `Questions` 分頁亦可貼入執行 `🔄 轉換舊版 Questions 分頁至 Pool_SSPA` 並核對 `Stage`；同步後本地執行 `git pull`）。
3. **iPad Safari 實機全螢幕、TTS 與飛航離線驗收 ＆ 每週命題**：GitHub Pages 部署後（約 1–2 分鐘）於 iPad Safari 打開 `https://tinghome.github.io/p6-english-3d-town/` ➔ 分享 ➔ **「加入主畫面」** 並從主畫面啟動實測：(a) 獨立全螢幕無網址列；(b) 關閉靜音掣下 `🔊 朗讀`、聆聽廣播與示範句發聲正常；(c) 3D 跟班流暢且已載入 74 題；(d) 開啟**飛航模式（斷 Wi-Fi）**重開仍 100% 離線冷啟動及作答。日後每週依 [tools/gas/WEEKLY_GEMINI_PROMPT.md](tools/gas/WEEKLY_GEMINI_PROMPT.md) 產出 17 欄 TSV 貼入分頁底並剔選 `Active` 即可。
