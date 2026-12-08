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

## 二、Google Sheet 17 欄結構對照表（`Pool_SSPA` ＆ `Pool_Interview`）

| 欄 | 欄位名稱 | 填寫規則 |
| :---: | :--- | :--- |
| `A` | `Active` | 勾選框 `TRUE` / `FALSE`（`FALSE` 代表暫存草稿，不會推上 GitHub） |
| `B` | `Question_ID` | 唯一題號，如 `SSPA_20261213_01` / `INT_20261213_01`（留空時同步腳本會自動產生） |
| `C` | `Stage` | `Pool_SSPA` 用 `S1`–`S7`；`Pool_Interview` 用 `INT_S1`–`INT_S7` |
| `D` | `Part_Group` | `GRAMMAR`、`LISTENING`、`WRITING`、`READING` |
| `E` | `Part_Badge` | 題目右上角標籤，如 `Part D • Word Forms` 或 `PREP • Structure` |
| `F` | `Category` | 考點分類名稱 |
| `G` | `Prompt` | 英文題幹（填充題可用 `________` 代表空格） |
| `H`–`K` | `Opt_A`–`Opt_D` | 4 個選項內容（雙空題請用 ` ... ` 分隔，例如 `encourage ... bravery`） |
| `L` | `Answer` | 正確選項字母：`A`、`B`、`C` 或 `D` |
| `M` | `Explanation_Zh` | 繁體中文（香港教學用語）詳細解析與避坑重點 |
| `N` | `Explanation_En` | 簡明英文文法／口試解析（供切換 English 模式使用） |
| `O` | `Context_Passage` | *(選填)* Word Box、短文段落或情境提示 |
| `P` | `Listening_Script` | *(選填，`S7` / `INT_S7` 必填)* 瀏覽器英語朗讀稿原文 |
| `Q` | `Oral_Model_Answer` | *(選填，`Pool_Interview` 建議填寫)* 供學生按掣「🗣️ 跟讀滿分示範句」使用 |

---

## 三、每週 Gemini AI 命題 Prompt 範本（直接貼入 Gemini 排程／對話）

> [!TIP]
> 每次執行前，只需將 `[本週校內進度／最近錯題重點]` 替換成當週重點（例如學生日記錯題截圖或近期測驗盲點），Gemini 就會直接輸出可貼入 Google Sheet 的 **17 欄 TSV 表格**。

```text
你是香港小學六年級英文呈分試（P.6 SSPA）及直資／官津英中升中面試首席導師。
請根據我提供的【本週學習進度與錯題盲點】，設計 10 題高質素英語訓練題（7 題「小六呈分試衝刺 Pool_SSPA」＋ 3 題「升中英語面試實戰 Pool_Interview」）。

【私隱與格式硬性規定】
1. 絕對禁止出現任何真實學生姓名、學校名稱、區域或私人資料；故事角色請統一使用 Maya、Leo、Chef Barnaby、Dr. Mochi、Prof. Hoot 或 DJ K.K.。
2. 題目設計比例：40% 針對下列「錯題盲點」作變形重練 ＋ 60% 緊貼本週課文及面試高頻題。
3. 四個選項長度與語氣要相近，干擾項須精準模擬小六生常見中式英語錯誤（如 comfortablely、became successfully、Because...so...、寫了 where 忘記刪 there、a 後接複數名詞、So far 跨 and 漏 has/have）。
4. 請嚴格以兩組 Tab 分隔（TSV）純文字表格輸出（不要使用 Markdown 圍欄以外的多餘廢話，每欄不可包含 Tab 或換行符），方便我直接全選貼入 Google Sheet A–Q 共 17 欄（不要輸出標題列）：
   欄順序：
   Active	Question_ID	Stage	Part_Group	Part_Badge	Category	Prompt	Opt_A	Opt_B	Opt_C	Opt_D	Answer	Explanation_Zh	Explanation_En	Context_Passage	Listening_Script	Oral_Model_Answer

【組別 A：Pool_SSPA（7 題，Question_ID 格式 SSPA_YYYYMMDD_01 至 07）】
須覆蓋以下關卡考點（Stage 請從 S1–S7 選擇）：
- S1：複合詞連寫（如 fund-raising fair、wildlife）與動詞搭配（put out / take part in）
- S2：詞性轉換（-le 去 e 加 y、連綴動詞 become/stay+adj、不可數名詞、高危介詞）
- S3：So far 跨子句現在完成式、感官/使役動詞 (made/saw/heard + bare infinitive)、不規則三態
- S4：Proofreading 挑錯（much/many、介詞 to + V-ing、would 後雙動詞原形）
- S5：條件句 (First/Second/Unless) 與 who/which/where（寫 where 刪 there）
- S6：經典讀本細節理解與長答直述句型
- S7：電台聆聽 BEFORE/AFTER 時序陷阱與同義替換（Part_Group=LISTENING，必須填寫 Listening_Script）

【組別 B：Pool_Interview（3 題，Question_ID 格式 INT_YYYYMMDD_01 至 03）】
須緊貼升中個人面見與小組討論技巧（Stage 從 INT_S1–INT_S7 選擇，並必須填寫 Oral_Model_Answer 供學生跟讀，INT_S7 須填寫 Listening_Script）：
- INT_S1 禮儀破冰與弱項正向重塑 (Reframing)
- INT_S2 PREP 四步結構 (Point-Reason-Example-Point) 與零雙連詞
- INT_S3 AI 認知副駕駛 (Cognitive Copilot) 與環保 STEAM 思辨
- INT_S4 閱讀心得反思與雙面比較平衡分析
- INT_S5 校園積極旁觀者 (Active Bystander) 與同理調解
- INT_S6 小組討論推進金句與邀請安靜組員技巧
- INT_S7 考官現場英文盲聽追問實戰

【本週學習進度與錯題盲點】
（在此貼上本週課文主題或 Learning Journal 錯題記錄；若無特別指定，請平均涵蓋 S1–S7 與 PREP 面試實戰）
```
