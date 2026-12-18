# S1 EMI Interview 3D Town（升中英語及粵語面試實戰小鎮）

專為小六升中自行分配學位（DP）面試而設的互動 3D 城鎮教練（支援 iPad Safari 與桌面瀏覽器，100% 本地離線資源、零外部 CDN、零個人私隱）。與筆試文法系統嚴格分流，本鎮 100% 聚焦 **Part i 英語個人朗讀與追問**、**Part ii 粵語三人小組協作討論** 及 **面試進退場禮儀與時事表達**。

## 核心特色
- **三層解耦架構（3D 引擎零改動）**：純 Three.js r128 3D 城鎮（`js/engine/`）、啟導模式互動與語音層（`js/ui/`）、每週 JSON 訓練包（`data/weeks/`）。
- **每週完成率儀表板 ＆ 100% 達標證書閉環**：頂部常駐每週進度條（`0/7 -> 100%`）與三大分項徽章（🇬🇧 英文個人 3 項、🇭🇰 粵語小組 3 項、🎀 禮儀 1 項），完成 100% 即自動解鎖週冠軍證書與屋內 3D 榮耀金星盃。
- **啟導模式 UX（Teach *How* to Answer）**：
  - 任務前先看 **30 秒啟導錦囊**（拆解考官考察重點與結構）。
  - **Part i 英語個人面見**：130–180 字實戰朗讀短文（支援一鍵開關 `//` 斷句輔助、`en-GB` Web Speech API 語音辨識＋`MediaRecorder` 錄音重播降級方案、`-ed / -s / th` 難字點讀）＋ 3 題個人追問（預設隱藏、可展開之 3 步啟導提示卡：`立場 ➔ 真實實例 ➔ 方案得著`）。
  - **Part ii 粵語小組討論**：互動三人圓桌（友善型 🐶、搶話型 🦁、安靜型 🐰 + `zh-HK` 粵語朗讀）針對評分關鍵痛點作 4 回合教練實訓——具體肯定、被打斷時保持微笑零嘆氣、主動邀請安靜組員（`+1 🌟`）及統合共識收尾。
  - **任務後 3 項自評反思卡**：誠實自檢達標點後先頒發任務獎勵。
- **家長週末對練摘要 ＆ 本機個人履歷提示**：一鍵檢視本週已練項目與週末模擬面試建議；所有個人暱稱、目標中學與風紀／機械人隊經歷提示僅儲存於本機 `LocalStorage`，永不上傳。
- **每週日全自動 AI 更新**：透過 GitHub Actions 定時（星期日 07:00 HKT）呼叫 Gemini API 生成下一週訓練包並通過自動化字數／私隱／結構驗證後推送上線。

## 目錄結構

```text
├── index.html                               # 主頁入口（Weekly Progress HUD + Guided Modals）
├── sw.js                                    # Network-First 離線 PWA 快取
├── css/                                     # 設計變數與響應式／觸控 44px+ UI
├── vendor/three.min.js                      # 本地 Three.js r128
├── data/weeks/
│   ├── manifest.json                        # currentWeek 指標與週次清單
│   └── week_01.json                         # 第 1 週完整面試訓練包
├── js/
│   ├── app.js                               # 模組串接入口
│   ├── engine/                              # 3D 城鎮、室內木屋、跟班寵物與 NPC 引擎
│   └── ui/                                  # GameStore / SpeechCoach / WeekPackLoader / InterviewMissionModal / ParentSummaryModal
├── tools/
│   ├── weekly_curriculum_plan.json          # 10 週進階課綱
│   └── generate_weekly_pack.py              # 每週 AI 自動生成＋嚴格驗證腳本
├── docs/WEEKLY_AUTOMATION_GUIDE.md          # 每週自動化 Workflow 與設定說明
└── .github/workflows/weekly-interview-pack.yml  # 逢週日 07:00 HKT 全自動排程
```

## 本機啟動與自動化設定
1. 本機測試啟動（Windows PowerShell 5.1）：`python -m http.server 8080`，瀏覽 `http://localhost:8080/`。
2. 啟用逢週日全自動 AI 更新：請查閱 [docs/WEEKLY_AUTOMATION_GUIDE.md](./docs/WEEKLY_AUTOMATION_GUIDE.md)。
