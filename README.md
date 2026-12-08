# P6 English 3D Town

小六英文呈分試與升中面試互動 3D 城鎮學習遊戲（支援 iPad Safari 與桌面瀏覽器，100% 離線資源、零外部 CDN）。

## 核心特色
- **三層獨立架構**：3D 引擎（`js/engine/`）、互動 UI 與狀態層（`js/ui/`）、純 JSON 學習資料片（`data/packs/`）完全解耦。
- **離線與校園網絡友善**：本地內置 Three.js r128（`vendor/three.min.js`）與原生 CSS Design Tokens（`css/tokens.css`、`css/ui.css`），不依賴外部 CDN。
- **雙資料片即時切換**：內置 `p6-sspa-sprint-2026`（小六呈分試衝刺）與 `s1-interview-mastery`（升中英語面試與小組討論 PREP 實戰），切換後 3D 商店招牌、題庫與筆記即時更新。
- **學習日記與錯題時間軸**：自動記錄每日答對率、通關紀錄、1-Tap 反思蓋章、待溫習錯題累積次數與跟讀示範句。

## 目錄結構

```text
├── index.html                  # 主頁入口（ES Modules + 本地資源）
├── vendor/three.min.js         # 本地化 Three.js r128
├── css/
│   ├── tokens.css              # 色系、字體與高對比語義變數
│   └── ui.css                  # 100dvh 響應式佈局與觸控 HUD
├── data/packs/
│   ├── manifest.json           # 學習資料片清單
│   ├── p6-sspa-sprint-2026.json
│   └── s1-interview-mastery.json
└── js/
    ├── app.js                  # 啟動與模組串接入口
    ├── engine/                 # 第 1 層：純 Three.js 3D 城鎮與室內木屋引擎
    └── ui/                     # 第 2 層：狀態存檔、音效朗讀、答題卡、日記與彈窗
```

## 本機啟動與 GitHub Pages 部署

由於瀏覽器不允許透過 `file://` 讀取 ES Modules 與 JSON 檔案，請透過 HTTP/HTTPS 伺服器開啟：

```powershell
# Windows PowerShell 啟動本機測試伺服器
python -m http.server 8080
```

然後於瀏覽器開啟 `http://localhost:8080`。部署至 GitHub Pages 後，亦可在 iPad Safari 打開網站並使用「加入主畫面」作全螢幕練習。

## 如何新增純 JSON 學習單元（不需改動 3D 引擎或 UI 代碼）

1. 複製一份現有資料片（例如 `data/packs/p6-sspa-sprint-2026.json`）並命名為新檔案（如 `data/packs/p6-term2-review.json`）。
2. 修改 `id`、`title`、`shortLabel`、`stages[]`（`buildingSlot` 對應 `shop_1`–`shop_6` 與 `town_hall`）、`questions[]`、`oralDialogues[]`、`bookshelfTips[]` 與 `pocketCards[]`。
3. 於 `data/packs/manifest.json` 的 `packs` 陣列登記新資料片路徑即可於遊戲頂部切換使用。
