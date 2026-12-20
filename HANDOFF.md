# Session Handoff — S1 EMI Interview 3D Town (v2.3)

- **Last Updated**: 2026-12-20 17:40 (HKT) — Home Workstation (Windows)

## Current Objective
維護 **Band 1 EMI 升中面試實戰教練（v2.3）**（GitHub Pages 線上載有 `week_01` 與 `week_02`），優化 iPadOS Safari 語音自然度與隨機驚喜獎勵體驗，並於 `2026-12-27 07:00 AM HKT` 驗證雲端排程自動生成 `week_03.json`。

## Completed This Session
- **v2.3 iPad Safari 自然女聲／童聲分角朗讀升級（Commit `c76ec8f`）**：
  - [js/ui/AudioManager.js](js/ui/AudioManager.js)：全面過濾舊式男聲（`Daniel` 等）與 `Eloquence` 機械音，依 `Premium / Enhanced / Siri / non-compact` 優先權自動挑選年輕女聲（英文：`Ava`、`Serena`、`Stephanie`、`Samantha`、`Karen` 等；粵語：`HiuMaan`、`HiuGaai`、`Sinji`）；按句子自動分段換氣播放並清除 Emoji，英文語速提升至自然流暢區間（`0.93–1.06`）；支援 `role: 'teacher'`（年輕女老師聲線）與 `role: 'student'`（粵語調高音高 `1.23–1.34` 與輕快節奏模擬小朋友聲線），並同步啟動首句以符合 iPadOS 手勢限制。
  - [js/ui/InterviewMissionModal.js](js/ui/InterviewMissionModal.js) ＆ [js/ui/TownModals.js](js/ui/TownModals.js)：英文範讀／難字／追問與村民導師統一用年輕女聲；粵語小組新增 `🔊 聽女老師讀題`（女老師聲），同學發言（3 位同學不同音高）、小組滿分示範與粵語跟讀示範改用小朋友聲線。
- **v2.3 `1/20`（5%）隨機罕見品種／豐收特別獎勵 ＆ 靜默冷卻**：
  - [js/ui/TownModals.js](js/ui/TownModals.js) ＆ [js/app.js](js/app.js)：捉蟲、釣魚、掘寶加入 `5%` 傳說罕見品種／秘寶大獎；摘果、花園淋水／一鍵淋水／收成加入 `5%` 大豐收獎勵（附 SSR/SR 音效與慶祝跳躍動畫）。
  - [js/ui/TownModals.js](js/ui/TownModals.js)、[js/engine/InputAndNavigation.js](js/engine/InputAndNavigation.js)、[js/app.js](js/app.js)：移除所有面向玩家嘅「冷卻 8 小時／尚餘時間」氣泡與提示文字；8 小時重生與每日 3 次上限繼續於背景靜默運作。
- **快取升級**：[sw.js](sw.js) `CACHE_NAME` 升級至 `p6-eng-town-v2.3-voice-rewards-20261220`。
- **前序進度（同日）**：已完成嚴格工具配對、石橋橫行碰撞修復（`31c6978`）、Windows 原生符號替換（`66474b6`）及雲端排程權限白名單加固（`Allow: git push`、`Allow: github.com`、`Refresh all credentials`）。

## Current State / Known Issues
- **iPadOS 系統語音包提醒**：純靜態網頁受 iPadOS 限制，若裝置尚未下載高質素語音包，Safari 只能調用出廠 `Compact` 語音；建議於 iPad **設定 ➔ 輔助使用 ➔ 朗讀內容（或朗讀與說話）➔ 聲音** 下載 `English`（`Ava`/`Serena` Enhanced/Premium）及 `中文（香港）`（`Sinji` Enhanced/Premium）以獲得最自然人聲效果。
- **下週日待驗證項目（`2026-12-27 07:00 AM HKT`）**：確認雲端無人值守 `git push` 在加入白名單後是否自動通過。

## Exact Next Steps
1. **iPad Safari 下載 Enhanced/Premium 語音包並開練**：重新整理 `https://tinghome.github.io/p6-english-3d-town/` 驗收 v2.3 語音分角、1/20 驚喜獎勵與無冷卻提示體驗。
2. **觀察 `2026-12-27 07:00 AM HKT` 自動出題（`week_03.json`）**：若背景 `git push` 仍因 `Agent Access Policy` 停喺最後一步，開當朝雲端對話發送 `git pull --rebase origin main && git push origin HEAD:main` 即可完成發布。
3. **返回公司電腦接續**：執行 `git pull --rebase origin main`，再輸入 `請用 handoff 讀取 HANDOFF.md 接續進度`。
