# Session Handoff — S1 EMI Interview 3D Town (v2.2.1)

- **Last Updated**: 2026-12-20 15:43 (HKT) — Home Workstation (Windows)

## Current Objective
持續打磨 **Band 1 EMI 升中面試實戰教練（v2.2.1）** 戶外互動規則、跨平台符號顯示及 3D 碰撞安全，並確保 **Antigravity Cloud Remote Agents（`https://antigravity.google.com`）** 逢週日 `07:00 HKT` 全雲端自動出題發布。

## Completed This Session
- **嚴格工具配對、8 小時冷卻重生 ＋ 每日 3 次上限 ＆ 石橋碰撞修復（v2.2，`31c6978`）**：
  - [js/ui/TownModals.js](js/ui/TownModals.js)、[js/app.js](js/app.js)、[js/engine/InputAndNavigation.js](js/engine/InputAndNavigation.js)：統一經 `ensureEquippedTool()` 核對 5 種工具（`net`/`rod`/`water`/`axe`/`shovel`）；花圃收成重置為 `0/3`。
  - [js/ui/GameStore.js](js/ui/GameStore.js)、[js/engine/OutdoorBuilder.js](js/engine/OutdoorBuilder.js)、[js/engine/TownEngine.js](js/engine/TownEngine.js)：捉蟲、釣魚、摘果成功後 3D 物件即時消失並進入 8 小時冷卻（`RESPAWN_COOLDOWN_MS`），每類每日上限 3 次（`DAILY_HARVEST_LIMIT`，按 HKT 重置並持久化）。
  - 修復中央石橋橫行落河碰撞（分軸限制 `|x| <= 2.15` 及 `|z + 3.0| >= 2.35`）、修正 `planRouteTo()` 離橋路徑與橋面高度 `y = 0.24`。
- **清除 Windows 不支援之 Unicode 12+ 缺字方格符號（v2.2.1）**：
  - 將 `🪓`（`U+1FA93`）全數改為 `🔨`（[index.html](index.html)、[js/ui/GameStore.js](js/ui/GameStore.js)、[js/ui/HudController.js](js/ui/HudController.js)、[js/engine/InputAndNavigation.js](js/engine/InputAndNavigation.js)、[js/ui/TownModals.js](js/ui/TownModals.js)），保留 `data-tool="axe"` 及 `'axe'` ID 不變。
  - 同步將 [js/ui/GameStore.js](js/ui/GameStore.js) 的 `🪻`（`U+1FABB`）改為 `💐`，以及 [data/weeks/week_01.json](data/weeks/week_01.json) ＆ [data/weeks/week_02.json](data/weeks/week_02.json) 的 `🪑`（`U+1FA91`）改為 `🎀`。
  - [sw.js](sw.js) `CACHE_NAME` 升級至 `p6-eng-town-v2.2.1-glyphs-20261220`。
- **雲端自動化設定核實（根據截圖）**：
  - `Weekly S1 EMI Interview Pack` 已開啟（Toggle ON、Sunday `7:00 AM GMT+8`、`Next run: Dec 27`、Model: `Gemini Pro`、完整 4 步 Prompt），Global Permissions 亦已設為 `Turbo`。
  - 左邊欄出現 `Generate Weekly S1 EMI In...  8h`，顯示今朝 7:00 AM 其實有啟動，但未能推上 GitHub。

## Current State / Known Issues
- 需點入雲端左邊欄 `Generate Weekly S1 EMI In...  8h` 確認今朝停喺邊一步，並於 Automations 頁面撳 `Refresh all credentials`。

## Exact Next Steps
1. **排查今朝雲端對話 ＆ 刷新憑證**：開啟 `Generate Weekly S1 EMI In...  8h` 查看底部輸出，並於 `https://antigravity.google.com/remote/sidecars` 按 `Refresh all credentials`；無須按 `Run Now`，保持排程開啟等 `2026-12-27 07:00 AM HKT` 自動發布 `week_03.json`。
2. **iPad Safari 實機複測**：重新整理 `https://tinghome.github.io/p6-english-3d-town/` 驗收 v2.2.1。
