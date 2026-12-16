# 方案 A（GitOps 靜態推送）設定指南 ＆ 每週 Gemini AI 命題 Prompt 範本

本目錄提供與本遊戲完全配套的 **Google Sheet ＋ Apps Script ➔ GitHub Pages** 自動化題庫流水線，保留你熟悉的 Google Sheet 審題體驗，同時確保公開 GitHub Pages 維持 **0 秒冷啟動、100% 離線／學校 Wi-Fi 可用、零 API Key 與零個人私隱外洩**。

---

## 一、一次性設定步驟（約 5 分鐘）

1. **建立最小權限 GitHub Fine-grained PAT**：
   - 登入 GitHub ➔ `Settings` ➔ `Developer settings` ➔ `Personal access tokens` ➔ `Fine-grained tokens` ➔ `Generate new token`。
   - **Repository access**：選擇 `Only select repositories` ➔ 選取 `p6-english-3d-town`。
   - **Repository permissions**：只開啟 **`Contents: Read and write`**（其餘保持 No access）。
2. **將腳本貼入私人 Google Sheet**：
   - 打開你的私人題庫試算表 ➔ `擴充功能` ➔ `Apps Script`。
   - 於左側 `專案設定` 將時區確認為 **`(GMT+08:00) Hong Kong`**。
   - 貼上 [GitHubPoolPublisher.gs](./GitHubPoolPublisher.gs) 全部內容並儲存。
3. **初始化分頁與安全設定**：
   - 重新整理 Google Sheet，頂部會出現選單 **`🚀 3D英語小鎮題庫`**。
   - 依序點擊：
     1. **`1️⃣ 初始化題庫分頁 (Pool_SSPA & Pool_Interview)`**
     2. **`2️⃣ 設定 GitHub Token 與私隱過濾詞`**（貼上 PAT；於 `PII_BLOCKLIST` 填入學生真實中英文姓名及學校名，作為公開推送前的最後防線）
     3. **`📥 從 GitHub 匯入現有題庫到 Sheet`**（匯入現有全部 64 題作為底稿）
     4. *（選用）* 若同一試算表已有舊版 9 欄 `Questions` 分頁，可按 **`🔄 轉換舊版 Questions 分頁至 Pool_SSPA`** 舊題新用。
4. **啟用每週自動發布**：
   - 每週用 Gemini 生成新題貼入分頁（先檢查一遍確保答案無誤，並確認 `Active` 剔選框為 `TRUE`）。
   - 可手動按 **`🚀 立即同步題庫上 GitHub Pages`**，或執行一次 **`⏰ 啟用每週日早上自動同步排程`**，讓 GAS 每週日早上 7:00（香港時間）自動把有改動的題庫 Commit 上 GitHub。

---

## 二、Google Sheet 18 欄結構對照表（`Pool_SSPA` ＆ `Pool_Interview`）

| 欄 | 欄位名稱 | 填寫規則 |
| :---: | :--- | :--- |
| `A` | `Active` | 勾選框 `TRUE` / `FALSE`（`FALSE` 代表暫存草稿，不會推上 GitHub） |
| `B` | `Question_ID` | 唯一題號，如 `INT_20261220_01` / `SSPA_20261220_01`（留空時同步腳本會自動產生） |
| `C` | `Stage` | `Pool_SSPA` 用 `S1`–`S7`；`Pool_Interview` 用 `INT_S1`–`INT_S7` |
| `D` | `Part_Group` | `GRAMMAR`、`LISTENING`、`WRITING`、`READING` |
| `E` | `Part_Badge` | 題目右上角標籤，如 `Reading Aloud • Pause` 或 `Part H • Until` |
| `F` | `Category` | 考點分類名稱 |
| `G` | `Prompt` | 英文題幹（單空拼寫或填充題用 `________` 代表空格） |
| `H`–`K` | `Opt_A`–`Opt_D` | 4 個選項內容，**長度與句式必須相近**（雙空題用 ` ... ` 分隔，單空題可配 `SPELL`） |
| `L` | `Answer` | 正確選項字母：`A`、`B`、`C` 或 `D`（每批須均勻輪流分布，切忌全部填 `A`） |
| `M` | `Explanation_Zh` | 繁體中文（香港教學用語）詳細解析與避坑重點 |
| `N` | `Explanation_En` | 簡明英文文法／口試解析（供切換 English 模式使用） |
| `O` | `Context_Passage` | *(選填，`ORAL_READ` 必填)* Reading Aloud 含 `//` 停頓短文、Word Box 或閱讀文本 |
| `P` | `Listening_Script` | *(選填，`S7` / `INT_S7` / `LISTENING` 必填)* 瀏覽器英語朗讀稿原文 |
| `Q` | `Oral_Model_Answer` | *(選填，`Pool_Interview` 建議填寫)* 供學生按「🎙️ 45秒錄音教練」及「🗣️ 跟讀示範句」使用 |
| `R` | `Question_Mode` | 題型模式：`MC`（四選一）、`SPELL`（單空打字拼寫＋可轉選項提示）、`ORAL_READ`（朗讀停頓＋即時開啟 45 秒錄音教練） |

---

## 三、每週 Gemini AI 命題 Prompt 範本（直接貼入 Gemini 排程／對話）

> [!TIP]
> 每次執行前，只需將 `[本週校內進度／最近錯題重點]` 替換成當週重點（或直接貼上「📤 匯出本週錯題報告」匿名文本），Gemini 就會輸出可貼入 Google Sheet 的 **18 欄 TSV 表格**（70% 升中面試＋30% 呈分試）。

```text
你是香港小學六年級英文呈分試（P.6 SSPA）及名校直資／津貼英中升中面試首席導師。
請根據我提供的【本週學習進度與錯題盲點】，設計 10 題高質素英語訓練題（現階段以升中面試為先：7 題「升中英語面試實戰 Pool_Interview」＋ 3 題「小六呈分試衝刺 Pool_SSPA」）。

【私隱、均衡與格式硬性規定】
1. 絕對禁止出現任何真實學生姓名、學校名稱、區域或私人資料；故事角色請統一使用 Maya、Leo、Chef Barnaby、Dr. Mochi、Prof. Hoot 或 DJ K.K.。
2. 反長度偏差與防盲猜鐵律（極重要！）：
   - 每個選項字元數與句構複雜度必須相近！嚴禁出現「正解 140 字元、干擾項只有 50 字元」嘅情況；錯項必須有實質細節、語氣正經但踩中常見誤區。
   - 整批題目的 `Answer`（`A`/`B`/`C`/`D`）必須均勻分散，每批至少包含不同答案字母，嚴禁全填 `A`。
3. 題型配合：單空字形／詞彙／時間連詞可標註 `SPELL`；附有 `//` 停頓符號的朗讀題標註 `ORAL_READ`；其餘標註 `MC`。
4. 請嚴格以兩組 Tab 分隔（TSV）純文字表格輸出（不要使用 Markdown 圍欄以外的多餘廢話，每欄不可包含 Tab 或換行符），方便我直接全選貼入 Google Sheet A–R 共 18 欄（不要輸出標題列）：
   欄順序：
   Active	Question_ID	Stage	Part_Group	Part_Badge	Category	Prompt	Opt_A	Opt_B	Opt_C	Opt_D	Answer	Explanation_Zh	Explanation_En	Context_Passage	Listening_Script	Oral_Model_Answer	Question_Mode

【組別 A：Pool_Interview（7 題，Question_ID 格式 INT_YYYYMMDD_01 至 07）】
⚠️ 嚴禁設計「實物動手搭塔／手工製作挑戰」題目！須完全貼合真實英中面試模式（建議填寫 Oral_Model_Answer）：
- INT_S1 禮儀破冰、雙重興趣實證連結（如 STEAM 編程＋關愛動物）與弱項正向重塑 (Reframing)
- INT_S2 英語句子／短文朗讀（`Question_Mode=ORAL_READ`，於 `Context_Passage` 加入 `//` 停頓標記與 `-s/-ed` 尾音咬字）及零雙連詞（禁 Because...so / Although...but）
- INT_S3 兩段式連環追問（例如「點解擔心 AI 影響思考＋你點樣管理自己用 AI」）與環保 STEAM 思辨
- INT_S4 閱讀心得反思（《A Christmas Carol》P.36–68 救贖等）與雙面比較平衡分析
- INT_S5 圖片處境雙重視角（如港鐵／公眾衝突：學生冷靜應對 ＋ 鐵路管理／職員改善措施）
- INT_S6 純口語小組討論折衷與團隊調解（如「體育課 vs 10 分鐘靜觀呼吸」或組員 Coding 除錯推卸責任調解）
- INT_S7 考官現場英文盲聽追問實戰（Part_Group=LISTENING，必須填寫 Listening_Script）

【組別 B：Pool_SSPA（3 題，Question_ID 格式 SSPA_YYYYMMDD_01 至 03）】
須針對以下錯題高危點及校內進度命題（Stage 從 S1–S7 選擇）：
- 語法焦點：`each / every / both / several` 限定詞、`until / not ... until ...` 時間連詞、`where vs which`（寫 where 刪 there）、`-le` 去 e 加 y 副詞、`So far` 跨子句現在完成式、感官/使役動詞原形、不可數名詞。
- 單空詞彙或連詞題請設 `Question_Mode=SPELL`（`Prompt` 只留一處 `________`）。
- 讀本／聆聽：`A Christmas Carol`（Ghost of Yet to Come / Tiny Tim / Scrooge 悔改）與快速指南掃讀（Quick Guide）。

【本週學習進度與錯題盲點】
（在此貼上「📓 學習日記 ➔ 📤 匯出本週錯題報告」的匿名摘要，或填寫當週校內課文主題）
```
