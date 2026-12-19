# Session Handoff — S1 EMI Interview 3D Town (v2.0)

- **Last Updated**: 2026-12-19 13:15 (HKT) — Home Workstation (Windows)

## Current Objective
將 **Band 1 EMI 升中面試實戰教練（v2.0）** 接駁至 **Antigravity Cloud Remote Agents（`https://antigravity.google.com`）＋ Cloud Automations（`/automation`）**，實現全雲端、免 API Key、免長開電腦的每週自動出題與發布流水線。

## Completed This Session
- **對齊遠端 v2.0 並鎖定私隱安全 Git Author**：本機無損對齊 `origin/main`（`32de74b`），並為此 Repo 設定本機專屬 `user.name = tinghome`、`user.email = tinghome@users.noreply.github.com`，防止自動帶入公務電郵。
- **新增雲端 Agent 自動載入規格書 [AGENTS.md](AGENTS.md)**：寫明 v2.0 純口試定位、`js/engine/*` 禁改界線、零私隱佔位符、130–180 字朗讀＋` // ` 斷句、粵語 3 人圓桌 4 回合結構，以及 4 步免 API Key 出題發布指令。
- **升級 [tools/generate_weekly_pack.py](tools/generate_weekly_pack.py) 支援零 API Key 模式**：新增 `--print-brief`（自動輸出下週 `week_XX` 課綱與防重複黑名單）及 `--register <path>`（驗證字數／結構／零私隱並自動更新 `data/weeks/manifest.json` 與 `sw.js`），並加入 UTF-8 stdout 防 Windows CP950 亂碼。
- **簡化 CI 與更新指引**：將 [.github/workflows/weekly-interview-pack.yml](.github/workflows/weekly-interview-pack.yml) 改為免 `GEMINI_API_KEY` 的 Push/PR 自動驗證器（`--validate-all`、`node --check sw.js`、`node --check js/app.js`），移除舊週日排程免發失敗電郵；同步更新 [docs/WEEKLY_AUTOMATION_GUIDE.md](docs/WEEKLY_AUTOMATION_GUIDE.md)。

## Current State / Known Issues
- 專案已具備完整的 Antigravity Cloud Remote Agents 配套，第 1 週（`week_01.json`）可於 GitHub Pages 直接遊玩；尚待於瀏覽器 `https://antigravity.google.com` 建立雲端 Project 與啟用 `/automation` 週日排程。
- `/automation` 建立的排程預設採用 `Flash`，啟用前務必喺 **Automations** 分頁將 **Model** 切換為 **`Pro`**（Google AI Pro 高階推理模型）。

## Exact Next Steps
1. **建立 Antigravity Cloud Remote Project**：以 Google AI Pro 個人帳號登入 `https://antigravity.google.com`（確認為 **Remote Conversations**），按 **Projects ➔ `+`** 建新 Project，再於 **Project Settings ➔ Resources ➔ Add Resource ➔ GitHub** 授權掛載 `tinghome/p6-english-3d-town`。
2. **建立並啟用逢週日 `07:00 HKT` `/automation` 排程**：喺新 Project 對話貼入 `/automation` 週日出題指令（依 `AGENTS.md` 執行 `--print-brief` ➔ 創作 `week_XX.json` ➔ `--register` ➔ Push）；按 **Yes** 完成 **Test Run**（自動錄入權限並實測發布 `week_02.json`）；最後到 **Automations** 分頁編輯排程，將 **Model** 改為 **`Pro`** 後 **Turn On**。
3. **本機履歷與舊 Trigger 清理**：於 iPad Safari 打開 `🏆 證書／家長摘要 ➔ 🎓 本機個人履歷設定` 填入真實本機資料；如舊 Google Sheet Apps Script 曾啟用週日 `pushAllPoolsToGitHub` 觸發器，記得前往刪除。
