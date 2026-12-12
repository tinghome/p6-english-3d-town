# P6 English 3D Town

小六英文呈分試與升中面試互動 3D 城鎮學習遊戲（支援 iPad Safari 與桌面瀏覽器，100% 離線資源、零外部 CDN）。

## 核心特色
- **三層獨立架構**：3D 引擎（`js/engine/`）、互動 UI 與狀態層（`js/ui/`）、純 JSON 學習資料片（`data/packs/`）完全解耦。
- **極簡動森四季體驗 HUD**：四角懸浮極簡膠囊＋可摺合關卡／工具抽屜＋NookPhone 手機選單，釋放約 90% 視野欣賞 3D 城鎮與室內木屋。
- **知識經濟閉環 ＋ 🔥 Combo 連擊**：答對題目累積連擊倍率（1.5x／2.0x FEVER）賺取鈴錢、🌟 扭蛋星幣與釣魚／捉蟲／澆花補給，徹底移除無條件作弊按鈕；每次入店採用「待清零錯題 ➔ 未掌握新題 ➔ 已掌握舊題」智能加權隨機抽題。
- **廣場 3D 寵物扭蛋機 ＆ 跟班系統**：使用星幣扭蛋解鎖 6 款稀有度（R / SR / SSR）Q 版 3D 小寵物，於戶外小鎮及室內木屋平滑跟隨探索，清零錯題更可獲贈零食升級解鎖金色星冠。
- **離線與校園網絡友善（真 PWA 離線快取）**：本地內置 Three.js r128（`vendor/three.min.js`）、原生 CSS Design Tokens（`css/tokens.css`、`css/ui.css`）、`manifest.webmanifest` 本地 App 圖示及 Network-First Service Worker（`sw.js`＋`PackLoader` `localStorage` 備援），有網即拎最新題庫、斷網或 iPad Safari「加入主畫面」亦可全螢幕離線暢玩。
- **雙資料片即時切換**：內置 `p6-sspa-sprint-2026`（小六呈分試衝刺）與 `s1-interview-mastery`（升中英語面試與小組討論 PREP 實戰），切換後 3D 商店招牌、題庫與筆記即時更新。
- **學習日記與錯題時間軸**：自動記錄每日答對率、最高連擊、通關紀錄、1-Tap 反思蓋章、待溫習錯題累積次數與跟讀示範句。

## 目錄結構

```text
├── index.html                  # 主頁入口（ES Modules + PWA Meta + 本地資源）
├── manifest.webmanifest        # iPad / 桌面加入主畫面設定（全螢幕獨立模式）
├── sw.js                       # Network-First 離線快取 Service Worker
├── assets/                     # 本地 PNG App 圖示（apple-touch-icon / PWA icons）
├── vendor/three.min.js         # 本地化 Three.js r128
├── css/
│   ├── tokens.css              # 色系、字體與高對比語義變數
│   └── ui.css                  # 100dvh 響應式佈局與極簡四角觸控 HUD
├── data/packs/
│   ├── manifest.json           # 學習資料片清單
│   ├── p6-sspa-sprint-2026.json
│   └── s1-interview-mastery.json
├── tools/gas/                  # Google Sheet -> GitHub GitOps 每週題庫同步腳本與 AI Prompt
└── js/
    ├── app.js                  # 啟動與模組串接入口
    ├── engine/                 # 第 1 層：純 Three.js 3D 城鎮、扭蛋機與 3D 小寵物跟班引擎
    └── ui/                     # 第 2 層：狀態存檔、Combo、扭蛋、音效朗讀、答題卡與日記
```

## 本機啟動與 GitHub Pages 部署

由於瀏覽器不允許透過 `file://` 讀取 ES Modules 與 JSON 檔案，請透過 HTTP/HTTPS 伺服器開啟：

```powershell
# Windows PowerShell 啟動本機測試伺服器
python -m http.server 8080
```

然後於瀏覽器開啟 `http://localhost:8080`。部署至 GitHub Pages 後，亦可在 iPad Safari 打開網站並使用「加入主畫面」作全螢幕練習。

## 如何新增純 JSON 學習單元或接駁每週 AI 命題題池

1. **自動化每週更新（推薦）**：參考 [tools/gas/WEEKLY_GEMINI_PROMPT.md](./tools/gas/WEEKLY_GEMINI_PROMPT.md) 將 [tools/gas/GitHubPoolPublisher.gs](./tools/gas/GitHubPoolPublisher.gs) 貼入私人 Google Sheet，即可由 Gemini AI 產題 ➔ Sheet 人工審題 ➔ 自動推送靜態 JSON 至本專案並更新 GitHub Pages。
2. **手動新增資料片**：複製現有資料片（例如 `data/packs/p6-sspa-sprint-2026.json`）並命名為新檔案（如 `data/packs/p6-term2-review.json`），修改 `id`、`title`、`shortLabel`、`stages[]`、`questions[]`、`oralDialogues[]`、`bookshelfTips[]` 與 `pocketCards[]`，再於 `data/packs/manifest.json` 登記路徑即可。
