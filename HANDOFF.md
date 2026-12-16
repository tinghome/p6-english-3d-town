# Session Handoff — P6 English 3D Town

- **Last Updated**: 2026-12-16 15:45 (HKT) — Office Workstation (Windows)

## Current Objective
以「升中面試為先、呈分試作補底」完成 v1.2 實戰升級（83 題無長度偏差題庫、45 秒口試錄音教練、拼寫輸入挑戰、`2/2` 錯題康復及 18 欄 Google Sheet GitOps 同步）。

## Completed This Session
- **題庫重編至 83 題並消除偏差**：
  - [data/packs/manifest.json](data/packs/manifest.json) 與 [js/ui/GameStore.js](js/ui/GameStore.js) 預設切換為 `s1-interview-mastery`。
  - [data/packs/s1-interview-mastery.json](data/packs/s1-interview-mastery.json)（37 題）：移除搭塔題（`INT_S6_04` 及相關筆記），新增 `INT_20261216_01..07`（STEAM+動物護理實證、`//` 停頓＋`-s/-ed` 朗讀 `ORAL_READ`、兩段式 AI 追問、港鐵雙重視角、純口語 PE vs 靜觀折衷、Coding 除錯調解）；重寫干擾項使最長正解僅 18.9% 且 `A/B/C/D` 均勻分布（9/10/9/9）。
  - [data/packs/p6-sspa-sprint-2026.json](data/packs/p6-sspa-sprint-2026.json)（46 題）：補充 `each/both/several`、`until/not...until` 與《A Christmas Carol》P.36–68 筆記及 `SSPA_20261216_01..03`，標註 6 題單空 `SPELL` 題（`SSPA_S1_01/03`、`SSPA_S2_01/04`、`SSPA_S3_01`、`SSPA_20261216_01`），最長正解 19.6%，`A/B/C/D` 分布 12/11/11/12。
- **前端 v1.2 實作與快取更新**：
  - [index.html](index.html)、[css/ui.css](css/ui.css)、[js/ui/QuizModal.js](js/ui/QuizModal.js)、[js/ui/JournalModal.js](js/ui/JournalModal.js)、[js/ui/PackLoader.js](js/ui/PackLoader.js)、[js/app.js](js/app.js)、[sw.js](sw.js)：實作 14 日 `🆕 新題` 優先抽樣、`⌨️ 拼寫挑戰`（含打字時鎖定快捷鍵防誤觸及 `+1🌟` 獎勵）、`🎙️ 45 秒口試錄音教練`（`MediaRecorder` 本地重播＋無咪高峰計時後備方案＋每日首次 `+2🌟/+80💰`）、錯題須連對 `2/2` 次先清零、`📤 匯出本週錯題報告` 匿名週報；`CACHE_NAME` 升至 `p6-eng-town-v1.4`。
- **18 欄 GAS 腳本與私人試算表 0 誤差同步**：更新 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs)（第 18 欄 `Question_Mode` ＋ `analyzePoolBalance_()`）及 [tools/gas/WEEKLY_GEMINI_PROMPT.md](tools/gas/WEEKLY_GEMINI_PROMPT.md)（7:3 面試優先 Prompt），並透過 `gsheets` 將 83 題（46+37）寫入試算表及加上 `R` 欄下拉驗證，讀回比對 0 誤差。
- **全面測試通過**：`node --check`（16 個 JS + `sw.js` + `.gs`）、零 PII/搭塔詞/外連掃描通過；本機 `1024×768` 瀏覽器實機測試（`0/37`、`45s` 錄音教練領賞、`0/46`、`abcd` 拼寫輸入隔離、`1/2` -> `2/2` 錯題清零、匿名週報）全程 `0` console/page 錯誤。

## Current State / Known Issues
- Git 倉庫與私人 Google Sheet 已同步最新 83 題（18 欄 `A:R`），但私人試算表內 `Apps Script` 編輯器仍為舊版 17 欄腳本，須於下次週日同步前手動將 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs) 貼入更新，否則會忽略第 18 欄 `Question_Mode`。
- `45s Oral Coach` 真實咪高峰錄音與重播（`audio/mp4`）待於 iPad Safari 實機授權測試（無頭瀏覽器已驗證計時後備降級路徑無報錯）。

## Exact Next Steps
1. **將新版 18 欄 GAS 貼入私人試算表（必做）**：打開 Google Sheet ➔ `擴充功能` ➔ `Apps Script`，將 [tools/gas/GitHubPoolPublisher.gs](tools/gas/GitHubPoolPublisher.gs) 全部覆蓋儲存。
2. **iPad Safari 實機驗收**：待 GitHub Pages 部署 `p6-eng-town-v1.4` 後（若舊 PWA 仍顯示舊版，於分頁下拉重新整理或重啟「主畫面 App」），實測預設 `0/37`、允許咪高峰測試 `45s Oral Coach` 錄音重播、拼寫鍵盤不遮擋輸入欄及飛航模式離線操作。
