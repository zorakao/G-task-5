# 🐠 Code Aquarium V1.1.0 — Immersive Aquarium Update

**Watch your code come to life.**

## 🌐 Live Demo

**[開啟 Code Aquarium](https://zorakao.github.io/G-task-5/)** — 無須安裝或登入，直接在瀏覽器使用。僅支援公開 GitHub Repository；不需 GitHub Token。資料保存在目前瀏覽器的 IndexedDB，不會與本機開發網址或其他裝置自動同步。匿名 GitHub API 受共用額度與 60 秒同步冷卻限制；Playwright WebKit 不等同實體 Safari 驗收。

將公開 GitHub 專案的開發活動，轉化成會成長的像素水族箱，讓寫程式的每一步都有看得見的回饋。

![V1.1.0 C2 Hybrid／Moonlight（Fixture）](docs/images/v110-c2-workspace.png)

> V1.1.0正式Renderer、C2背景與C+月光；本張為隔離Fixture，不是真實GitHub活動；可透過上方正式網站體驗。

## 💡 解決什麼問題與目標使用者

Issue、Commit、PR 與 CI 分散在不同畫面，不容易直接感受進度。Code Aquarium 將它們整合成開發儀表板，再以魚群、XP、等級及裝飾呈現成長，讓成果有更直觀的回饋。

適合管理個人公開專案的開發者、希望展示學習成果的程式學習者，以及喜歡療癒像素美術的使用者。長期是否能鼓勵持續開發尚未完成驗證，不宣稱已有成效研究。

## ✨ 功能特色

| 功能 | 體驗與優點 |
|---|---|
| GitHub 儀表板 | 集中查看已保存的 Issue、Commit、PR 與一個具名 CI Workflow，可回查 GitHub 來源。 |
| 六種魚與生命週期 | Issue Labels 決定魚種；Open 是卵、in-progress Label 是幼魚、Closed 且 Completed 是成魚。 |
| XP 與裝飾 | 完成 Issue +50、Merged PR +30、合格 Commit +5 XP；帳本去重並限制獎勵，唯一已保存合併 PR 解鎖裝飾。 |
| 三種顯示模式 | Developer 著重資訊、Hybrid 同時看資料與魚群、Aquarium 著重觀賞。 |
| 獨立外觀設定 | Light／Dark Dashboard、Daylight／Moonlight Aquarium，850ms 光照過渡與本機偏好保存。 |
| 魚類圖鑑 | 六魚中英名稱、Labels、分類順序、固定分類及成長／獎勵規則集中於響應式 Modal。 |
| 清楚的同步狀態 | 顯示最後成功時間、額度與 Partial／Gap／Stale／Blocked；失敗保留快取，冷卻以停用按鈕倒數呈現。 |
| 沉浸式全螢幕 | 原生Fullscreen、16:10 contain、低干擾控制；滑鼠閒置3秒隱藏，Hover／鍵盤Focus固定，觸控常駐；魚詳情支援Backdrop關閉。 |
| 多種操作方式 | 響應式版面、鍵盤選單及魚群文字清單，支援 Reduced Motion 與暫停動畫。 |

每 repo 每 UTC 日最多 10 個 Commit 計獎，近30日初匯 XP cap 1000。部分及零額也記帳，重複同步不重複獎勵。Not Planned 封存，未知關閉不發獎；幼魚只表示任務標記，不表示 AI 正在執行。

## 🖼️ 產品展示

### 系統畫面

頁首為V1.1.0實際運作畫面的Fixture。下圖保留V1.0真實GitHub API系統畫面：公開參考專案vitejs/vite當時快照，背景屬舊版本。

![V1.0真實GitHub資料系統畫面（歷史）](docs/images/workspace.png)

### 工具畫面

V1.0圖鑑歷史畫面，背景為真實公開GitHub快照。V1.1.0新C2素材的全螢幕畫面如下（Fixture）：

![V1.1.0 C2日光全螢幕，Fixture](docs/images/v110-c2-daylight.png)

![V1.1.0 C2月光全螢幕，Fixture](docs/images/v110-c2-moonlight.png)

![魚類圖鑑](docs/images/fish-guide.png)

六魚種、50條可見生命：**Demo Fixture**，不是遠端開發活動；產品沒有 Demo Mode 或假資料回退。

![50魚水族箱，Light／Daylight，模擬資料](docs/images/aquarium-fixture.png)

### 運作概念

```mermaid
flowchart TD
    REPO["公開 GitHub Repository"] --> API["匿名唯讀 REST API"]
    SYNC["共用額度、冷卻與有界同步"] --> API
    API --> ZOD["Zod 驗證與正規化"]
    ZOD --> TX["Dexie 交易：合併快照、重讀帳本與遊戲規則"]
    TX --> FISH["Labels → 固定魚種；Issue 狀態 → 成長"]
    TX --> XP["完成 Issue／Merged PR／合格 Commit → XP 去重及上限"]
    TX --> DECOR["唯一已保存 Merged PR → 裝飾"]
    TX --> CI["單一 CI Workflow：僅資訊，不獎勵 XP"]
    FISH --> DB[("IndexedDB 本機原子保存")]
    XP --> DB
    DECOR --> DB
    CI --> DB
    DB --> UI["React Dashboard／Canvas 2D Aquarium"]
    UI --> MODES["Developer／Hybrid／Aquarium"]
```

網路請求與 Zod 處理在遊戲交易外；交易內依既有快照與帳本計算後一併保存。額度／冷卻另存設定交易，資料不會上傳。

## 🚀 安裝與使用

| 項目 | 需求 |
|---|---|
| OS | 已有 macOS／Apple Silicon 本機工程驗證；Windows、Linux 尚未完成安裝驗證。 |
| 必要工具 | Node.js 24、npm 11、Git，以及可使用 IndexedDB 的現代瀏覽器。 |
| 版本 | 驗證環境 Node.js 24.13.0／npm 11.6.2；套件精確版本由 lockfile 管理。 |
| 網路／登入 | 安裝及 GitHub 匯入需網路；產品不需 Token、GitHub 登入或 .env。 |

取得此 Repository 的原始碼後，在專案目錄執行：

```sh
npm ci
npm run dev
```

預設開啟 http://127.0.0.1:5173 ，依終端實際網址為準；停止按 Ctrl+C。本機正式建置預覽：

```sh
npm run build
npm run preview
```

預設 http://127.0.0.1:4173 ，不要直接雙擊 dist/index.html。

1. 新增公開 Repository URL，例如 https://github.com/vitejs/vite 。
2. 等待匯入，查看各來源同步狀態與時間；Partial／Gap 代表有界視窗，非完整歷史。
3. 在工作區切換三種模式，點魚或文字清單看 Issue，開啟魚類圖鑑理解規則。
4. 滑鼠移入水族箱，點右上角進入全螢幕，ESC或退出控制返回；不支援/拒絕時提示，不提供模擬Fallback。
5. 在設定調整外觀、同步頻率與動畫；首次 Dark／Moonlight／Hybrid，保存的偏好優先。

預設10分鐘同步，可改15／30分鐘或僅手動；只更新目前可見專案。手動與自動共用60秒冷卻，按鈕顯示剩餘秒數；倒數結束不額外同步。初匯後約90秒有一次有界補同步，僅手動模式等待操作，關頁不更新。

## 🛠️ 技術選型與原因

| 技術 | 用途及原因 |
|---|---|
| TypeScript | 為外部快照、帳本與遊戲狀態建立明確型別。 |
| React 19／React Router | 組合儀表板與圖鑑，HashRouter 適合靜態前端四頁路由。 |
| Vite | 本機開發與正式資源建置，維持簡單工具鏈。 |
| Canvas 2D／CSS | 分層背景、Sprite、魚尾動畫及光照過渡，避免大型遊戲引擎。 |
| Dexie／IndexedDB | 本機持久化與原子交易，無需後端資料庫。 |
| Zod | 驗證及正規化 GitHub 回應，只保存必要欄位。 |
| Vitest／Playwright／ESLint | 核心邏輯、同步、瀏覽器操作與程式品質檢查。 |

## 🤝 AI 協作與開發挑戰

ChatGPT 協助產品構想、需求分析、規劃與審查；Codex 協助技術設計、實作、AI 美術處理、自動化測試與文件；使用者負責產品決策、設計核准及人工驗收。

實際採 Design First、SDD、本機任務追蹤、Codex 自主開發、自動化測試與 UAT。未以 GitHub Issues 管理此版本，也未使用獨立 Automated Loop Runner。

| 挑戰 | 實際解法 |
|---|---|
| 初期畫面偏工程示意 | AI 圖像生成與素材 PoC，經人工選定療癒日系像素方向；透明度清理與圖集重用改善呈現。 |
| 部分 API 失敗及重複同步 | 保留快照、批次與獎勵帳本，以資料庫交易、唯一識別及邊界測試維持一致性。 |
| 主題／光照切換會影響陪伴感 | 背景與魚分層，透過連續動畫相位與獨立偏好控制，驗證狀態不被重置。 |
| 使用者難理解魚種與等待 | 圖鑑集中說明既有規則；正常同步冷卻使用按鈕倒數，保留真正錯誤提示。 |

## 🔐 資料與權限

產品只讀本身提供的 JS、CSS、圖片／Sprite 及此 origin 的 IndexedDB，沒有掃描電腦檔案、上傳檔案或讀取本機 Repository 原始碼的功能。不讀其他工具設定／登入、Token、密碼、Cookie 憑證或系統金鑰圈，不執行 shell。Git 工具自身認證與產品執行分開。

| 情境 | 連線與送出資料 |
|---|---|
| 產品載入 | 正式網站 `https://zorakao.github.io/G-task-5/` 或本機127.0.0.1:5173／4173，載入該 origin 提供的靜態資源。 |
| GitHub 同步 | 匿名HTTPS GET https://api.github.com/repos/{owner}/{repo} 及 /issues、/commits、/pulls、/actions/runs；送出repo路徑、分支、時間游標、狀態／排序／事件與分頁筆數、JSON Accept header。credentials omit，不帶Token、不寫GitHub，拒絕redirect。 |
| 主動點擊來源 | 新頁開啟 https://github.com/... ，該頁適用自身登入／隱私政策。 |
| 開發模式熱更新 | Vite與同機dev server使用WebSocket HMR（loopback port）；正式build不啟動HMR。 |
| 安裝／測試 | npm ci依lock連 https://registry.npmjs.org ；Playwright工具下載與測試瀏覽器屬開發階段，不是產品runtime。 |

GitHub會收到正常連線的來源IP與瀏覽器資訊；產品沒有追蹤、分析、廣告、後端、代理、遠端字型或遊戲上傳。公開文件未使用遠端Badges。

本機 IndexedDB `code-aquarium-v1` 保存：

- repo ID、名稱、分支、連結、head、初始化識別及時間。
- Issue ID／編號／標題／Labels／狀態及原因／日期／連結；Commit SHA／日期／parent數／Bot訊號／連結；PR ID／編號／標題／狀態／合併與更新時間／連結；CI Run ID、Workflow ID與名稱、head、分支、attempt、狀態、結果、時間與連結。
- 魚種與階段、XP、合併PR識別、裝飾、初始化結算；獎勵資源、應發／實發XP、原因、UTC日期與批次；活動的發生及首次觀測時間。
- 各來源狀態、游標、缺口、錯誤、最後成功時間；請求／冷卻／額度與恢復時間；主題、光照、顯示模式、同步頻率與動畫偏好。

API原始回應可能含更多公開資料，驗證後不保存Issue body、作者Email或完整原始回應。資料僅在本機；localhost、127.0.0.1、不同port及GitHub Pages站點皆是不同origin，不自動遷移。清除瀏覽器資料、私密模式或空間回收可能失去進度，沒有備份／雲端／跨裝置恢復。本機移除／清除有確認，不影響GitHub。

## ✅ 測試與已知限制

V1.1.0正式工程驗證213個不同案例有通過覆蓋（57核心／78dev／78production），C2新背景50魚月光全螢幕600.6秒約59.80–60.00FPS；初始工具失敗與重驗均保留。Final Manual UAT30/30 PASS為使用者回報，不是自動化測試。本次公開衍生版的獨立安裝/測試結果另見[測試說明](docs/TESTING.md)，不把原產品結果當作每次clone都重驗。
- 匿名GitHub額度受IP共用影響：本機保守60 GET／小時、每輪最多8 GET，遵守Retry-After、reset及冷卻。
- 初始Issues／PR各最多100筆、近30日Commits最多100、Actions20筆；Issue API排除PR後可能少於100，不追完整歷史。
- 裝飾以已觀測保存的唯一Merged PR為準；最多50可見生命，其他資料仍保留。CI僅代表一個具名Workflow，不代表全repo健康或安全評分。
- React開發模式Warning仍Unresolved，根因未確認，不宣稱完全無害；目前未確認重大安全、資料完整性或核心功能阻擋問題，條件式接受。
- GPU硬體使用率、新C2實體手機及實際Safari仍NOT TESTED；Playwright WebKit不是實際Safari。獨立OS隔離環境的Firefox限制另見測試說明。
- Private或不存在的repo可能回404；不要求Token繞過限制。沒有帳號、私人repo整合、Demo Mode或完整晝夜系統。

## 📚 文件與權利

[功能](docs/FEATURES.md) · [架構](docs/ARCHITECTURE.md) · [測試](docs/TESTING.md) · [安全](docs/SECURITY_REVIEW.md) · [素材來源](docs/ASSET_SOURCES.md)

原始碼與素材保留適用權利，未授予額外轉授權，未採MIT或其他開源授權；第三方依賴依各自條款。不對AI素材作未驗證的排他著作權保證。課程要求中的README七項與三類展示已呈現，截止日／提交表單等其他要求仍由使用者核實與繳交。
