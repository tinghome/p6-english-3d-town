# 每週全自動 AI 出題 ＆ 更新運作說明（Antigravity Cloud Remote Agents 方案）

本系統採用 **Antigravity Cloud Remote Agents（`https://antigravity.google.com`）＋ Cloud Automations（`/automation`）** 全雲端零 API Key 流水線，配合 GitHub Actions Push 自動驗證器：每個星期日早上 **07:00（香港時間 HKT）**，雲端 Agent 會自動讀取 [AGENTS.md](../AGENTS.md) 與 10 週課綱，生成全新一週（`week_02.json` ➔ `week_03.json` ...）並直接推送至 GitHub Pages，**免 Google AI Studio API Key、免長開個人電腦、免人手複製貼上**。

---

## 一、每週全雲端流程（Zero API Key / Zero Local PC）

1. **排程自動喚醒（Antigravity Web `/automation`）**：
   - 逢星期日 **`07:00 Asia/Hong_Kong`** 於 Google 雲端 VM 自動開啟全新對話並掛載 `tinghome/p6-english-3d-town`。
   - 雲端環境會自動載入倉庫根目錄嘅 [AGENTS.md](../AGENTS.md) 規格書。
2. **讀取下週課綱與防重複黑名單（免 Key）**：
   ```bash
   git pull --rebase origin main
   python3 tools/generate_weekly_pack.py --print-brief
   ```
   - 自動由 `data/weeks/manifest.json` 推算下週編號（如 `week_02`），讀取 [weekly_curriculum_plan.json](../tools/weekly_curriculum_plan.json) 主題，並列出所有已用過嘅英文朗讀標題同粵語小組題目避免重複。
3. **雲端模型直接創作 `data/weeks/week_XX.json`**：
   - 嚴格遵守 7 個任務（Part i 英語朗讀 130–180 字＋` // ` 斷句＋3 步追問 ×3；Part ii 粵語 3 人圓桌 4 回合教練 ×3；Day 7 禮儀五步曲 ×1）、零私隱與零筆試文法填空規則。
4. **自動驗收閘門、註冊總表與 PWA 快取更新（免 Key）**：
   ```bash
   python3 tools/generate_weekly_pack.py --register data/weeks/week_XX.json
   node --check sw.js
   node --check js/app.js
   ```
   - `--register` 會驗證字數、斷句文字一致性、4 回合 `skillKey`、零私隱掃描，通過後自動更新 `data/weeks/manifest.json`（切換 `currentWeek`）及 `sw.js`（新增 JSON 路徑與刷新 `CACHE_NAME`）。
5. **自動推送與免費 CI 守護**：
   - 雲端 Agent 以 `tinghome <tinghome@users.noreply.github.com>` Commit 並 Push 至 `main`。
   - [.github/workflows/weekly-interview-pack.yml](../.github/workflows/weekly-interview-pack.yml) 於每次 Push 自動免費執行 `--validate-all`、`node --check sw.js` 及 `node --check js/app.js`，隨後觸發 GitHub Pages 自動發布。

---

## 二、一次性設定步驟（約 2 分鐘）

1. **建立雲端 Remote Project**：
   - 用 **Google AI Pro 個人帳號** 登入 `https://antigravity.google.com`（確認處於 **Remote Conversations** 模式）。
   - 點擊左側 **Projects ➔ `+`（New Project）**，於 **Project Settings ➔ Resources ➔ Add Resource ➔ GitHub** 授權並掛載 `tinghome/p6-english-3d-town`。
2. **設定 `/automation` 週日排程並跑一次 Test Run**：
   - 喺新 Project 對話框先貼入 `/automation` 週日 `07:00 Asia/Hong_Kong` 指令（詳見 `HANDOFF.md` 或下方範本）。
   - 當 Agent 詢問是否執行 **Test Run** 設定權限時選擇 **Yes**，一次性驗證出題＋Push 並錄入最小範圍 `agent_permissions`。
3. **切換排程模型為 `Pro` 並啟用**：
   - 打開 **Automations** 分頁，喺 **Paused** 找到新建排程，按 **Edit** 將 **Model** 由預設 `Flash` 轉為 **`Pro`**（AI Pro 高階推理模型），核對權限後開啟 **Turn On**。
4. **停用舊版 Google Sheet 週日 Trigger（如曾啟用）**：
   - 打開舊 Google Sheet ➔ `擴充功能` ➔ `Apps Script` ➔ 左側 `觸發條件`，刪除舊 `pushAllPoolsToGitHub` 排程，避免重複推送或報錯通知。

---

## 三、日後微調教學

- **調整未來某週題目方向**：直接修改 [weekly_curriculum_plan.json](../tools/weekly_curriculum_plan.json) 對應週次嘅 `englishThemes` / `cantoneseTopics` / `currentAffairsTopic` 即可。
- **加長或縮短朗讀篇幅**：同步調整 [generate_weekly_pack.py](../tools/generate_weekly_pack.py) 的 `130 <= wc <= 180` 檢查與 [AGENTS.md](../AGENTS.md) 規格。
- **即時手動預先出下週**：喺 **Automations** 分頁按 **`Run Now`**，或喺雲端 Project 對話直接叫 Agent 依 `AGENTS.md` 執行即可。
