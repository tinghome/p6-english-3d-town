# 每週全自動 AI 出題 ＆ 更新運作說明（零人手介入 Workflow）

本系統已由舊版「Google Sheet 人手審題貼上」全面升級為 **GitHub Actions 全自動週報流水線**：每個星期日早上 **07:00（香港時間 HKT）**，系統會自動按 10 週進階課綱生成全新一週（`week_02.json` ➔ `week_03.json` ...）並直接發布至 GitHub Pages，家長與學生打開 iPad 即可遊玩新內容，**無須人手改任何程式碼或複製貼上**。

---

## 一、全自動化每週流程圖（Zero Human Intervention）

1. **排程自動觸發（`.github/workflows/weekly-interview-pack.yml`）**：
   - 每逢星期六 UTC `23:00`（即 **星期日 07:00 HKT**）自動啟動；你亦可隨時喺 GitHub ➔ `Actions` ➔ `Weekly S1 Interview Pack Generator` ➔ `Run workflow` 即時手動試跑。
2. **讀取進階課綱 ＆ 防重複歷史記憶（`tools/generate_weekly_pack.py`）**：
   - 讀取 `data/weeks/manifest.json` 確認目前週次並自動計算下一週（如 `week_01` ➔ `week_02`）。
   - 從 `tools/weekly_curriculum_plan.json` 讀取該週指定主題（涵蓋 3 篇全新領域英語朗讀題材 ＋ 3 條全新粵語小組困局 ＋ 1 個時事熱點）。
   - 自動掃描所有過往 `data/weeks/week_*.json` 已用過嘅文章標題同小組題目，寫入「**禁止重複黑名單**」傳給 Gemini。
3. **AI 結構化生成 ＆ 自我修復重試機制（Gemini REST API）**：
   - 呼叫 `gemini-2.5-flash`（若暫不可用則自動後備至 `gemini-2.0-flash`），強制輸出嚴格 JSON 格式。
   - **自動品質閘門（`validate_week_pack()`）**：生成後即時檢查：
     1. 必須剛好 **7 個任務**（Part i 英文個人 ×3、Part ii 粵語小組 ×3、禮儀與時事 ×1）。
     2. 3 篇英文朗讀 `passagePlain` 字數必須嚴格介乎 **130–180 字**，`passageChunked` 必須包含 `//` 斷句標記且文字 100% 吻合，並附 5 個針對 `-ed / -s / th / 重音` 的難字拆解。
     3. 每條英文追問必須附帶 3 步啟導提示（立場 ➔ 真實實例 ➔ 方案得著）。
     4. 每場粵語小組必須嚴格包含 4 個指定教練回合：`SPECIFIC_AFFIRMATION`（具體肯定）、`CALM_INTERRUPTION`（附微笑零嘆氣提示）、`INVITE_QUIET_PEER`（主動邀請安靜組員並附 `+1🌟` 獎勵）及 `SUMMARY_CONSENSUS`。
     5. **零私隱與嚴格分流掃描**：攔截任何真實姓名、學校名、日期、電郵或筆試文法填空／改錯字眼。
   - 若首次生成字數超出 130–180 或漏欄，腳本會將錯誤訊息直接交回 AI **自動修正重跑（最多 3 次）**，驗證全過先至落盤。
4. **自動更新總表與 PWA 離線快取**：
   - 寫入 `data/weeks/week_XX.json`，自動將 `manifest.json` 嘅 `currentWeek` 切換至最新一週，並把新 JSON 路徑加入 `sw.js` `CORE_ASSETS` 兼刷新 `CACHE_NAME`（確保 iPad Safari PWA 下次開啟自動拉取新週次且可繼續飛航離線使用）。
5. **自動 Commit & Deploy**：
   - GitHub Actions 自動推上 `main` 觸發 GitHub Pages 重建，學生打開 App 頂部進度條即時切換至新週 `0/7 (0%)`。

---

## 二、一次性 GitHub 設定（只需 2 分鐘，之後永久自動跑）

1. **加入 Gemini API Key（必需）**：
   - 進入 GitHub Repository ➔ **Settings** ➔ **Secrets and variables** ➔ **Actions** ➔ **New repository secret**。
   - Name 填 **`GEMINI_API_KEY`**，Value 貼上你的 Google AI Studio API Key（免費或付費層均可）。
2. **確認 Actions 寫入權限（必需）**：
   - 進入 Repository **Settings** ➔ **Actions** ➔ **General** ➔ 拉到底下 `Workflow permissions`。
   - 選取 **`Read and write permissions`** 並按 Save。
3. **停用舊版 Google Sheet 週日排程（避免報錯通知）**：
   - 打開舊 Google Sheet ➔ **擴充功能** ➔ **Apps Script** ➔ 左側 **觸發條件 (Triggers)** ➔ 刪除原本逢星期日跑 `pushAllPoolsToGitHub` 嘅舊 Trigger。

---

## 三、日後微調教學（隨時按孩子表現調整重點）

- **調整未來某週題目方向**：直接修改 [weekly_curriculum_plan.json](../tools/weekly_curriculum_plan.json) 對應週次嘅 `englishThemes` / `cantoneseTopics` / `currentAffairsTopic` 即可。
- **加長或縮短朗讀篇幅**：於 [generate_weekly_pack.py](../tools/generate_weekly_pack.py) 修改 `130 <= wc <= 180` 區間與 Prompt 描述。
- **即時手動測試產生下一週**：喺 GitHub `Actions` 頁面按 **`Run workflow`**，30 秒內即可預先生成並驗收下週訓練包。
