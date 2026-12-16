# Session Handoff — P6 English 3D Town

- **Last Updated**: 2026-12-16 10:50 (HKT) — Office Workstation (Windows)

## Current Objective
持續完善小六呈分試與升中英語面試 3D 學習小鎮（純靜態三層架構、零個人私隱與 100% 離線 PWA），並維持 Google Sheet + Gemini AI 每週題庫 GitOps 自動同步至 GitHub Pages。

## Completed This Session
- **GAS GitOps 正式跑通並上線 74 題**：於私人 Google Sheet 試算表 `P6 English 3D Town — 題庫管理中心 (SSPA & Interview)` 完成 GitHub Fine-grained PAT 與 `PII_BLOCKLIST` 設定，成功從 Sheet 推送 `Pool_SSPA`（43 題，`5d8f49a`）及 `Pool_Interview`（31 題，`3f14477`）至 GitHub `main`，並已啟用每週日 07:00 HKT 自動同步排程。
- **修復 15 格英文解析單引號 ＆ 防呆加固**：透過 `gsheets` 修正 Google Sheet `Pool_SSPA`（14 格）與 `Pool_Interview`（1 格）開頭單引號，並同步修復 [data/packs/p6-sspa-sprint-2026.json](data/packs/p6-sspa-sprint-2026.json) 與 [data/packs/s1-interview-mastery.json](data/packs/s1-interview-mastery.json)（經比對全數 74 題零差異）；在 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs) 加入 `escapeSheetText_()` 防止日後匯入再食單引號。
- **PWA 快取升級 ＆ 全端驗證**：[sw.js](sw.js) `CACHE_NAME` 升至 `p6-eng-town-v1.3`；所有 `.json`/`.js`/`sw.js`/`.gs` 語法、DOM 綁定、零 PII 及零外部 CDN 掃描通過；本機 `1024×768` 瀏覽器驗證 `0/43` 切換至 `0/31`、第 7 關聆聽與示範句跟讀掣正常且 0 錯誤。
- **確認雲端資料夾歸檔位置**：已核對題庫管理試算表位於指定 Google Drive 資料夾 `P6_English_3D_Town`，日後本 App 相關雲端檔案統一於該資料夾內建立。

## Current State / Known Issues
- Git 分支 `main` 已包含完整 74 題（43 SSPA + 31 Interview）、離線 PWA v1.3 及 GAS GitOps 腳本；`legacy/` 僅存於辦公電腦本機（`.gitignore` 排除）。
- iPad Safari 實機「加入主畫面」全螢幕、`en-GB` TTS 朗讀及飛航模式離線冷啟動，待於 iPad 實機執行系統測試驗收。
- `migrateLegacyQuestionsTab()` 尚未於真實舊版 9 欄 `Questions` 分頁實跑，若日後匯入舊題後須人工檢查 `Stage` 分配；每次 GAS 自動推送題庫後，本地修改前須先執行 `git pull --ff-only origin main`。

## Exact Next Steps
1. **iPad Safari 與桌面系統測試驗收**：Wait 1–2 分鐘讓 GitHub Pages 部署 `p6-eng-town-v1.3` 後，喺 iPad Safari 打開 `https://tinghome.github.io/p6-english-3d-town/` 實測：74 題載入（43+31）、Combo／扭蛋 3D 跟班、加入主畫面全螢幕、開啟聲音朗讀，以及**飛航模式（斷 Wi-Fi）**離線重開作答。
2. **將新版 `escapeSheetText_()` 同步回貼 Apps Script（可選）**：下次打開試算表 Apps Script 時，順手貼入最新 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs)，確保日後匯入亦保留開頭單引號。
3. **每週 AI 命題節奏**：每週參考 [tools/gas/WEEKLY_GEMINI_PROMPT.md](tools/gas/WEEKLY_GEMINI_PROMPT.md) 貼入 17 欄 TSV 至 Google Sheet、審題並勾選 `Active=TRUE`，由週日 07:00 HKT 排程（或手動選單）自動發布。
