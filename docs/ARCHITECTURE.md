# 系統架構

Code Aquarium是React／TypeScript／Vite靜態前端，HashRouter提供總覽、工作區、活動與設定四頁；沒有登入、後端或雲端資料庫。

| 模組 | 責任 |
|---|---|
| src/github/client.ts | 固定API目的地、匿名GET、額度預留、15秒timeout、一次有預算重試、5MiB上限。 |
| src/github/schema.ts | Zod驗證及最小欄位正規化。 |
| src/sync/engine.ts、cooldown.ts | 有界快照、cursor／gap、取消過時請求、共用保存冷卻、交易內合併與事件。 |
| src/domain | 型別、Labels分類、生命週期、XP帳本及去重、裝飾與單Workflow顯示規則。 |
| src/db/database.ts | Dexie八stores、原子寫入、偏好驗證與本機移除。 |
| src/app | 資料read model、響應式UI、圖鑑及局部更新的冷卻按鈕。 |
| src/aquarium | Canvas2D場景、背景／魚分層、Sprite共用與連續動畫。 |

網路與Zod處理在遊戲交易外完成，交易內重讀既有快照與帳本，再原子寫入repositories、snapshots、syncStates、aquariums、rewardLedger、events、fish；settings保存外觀、API預算與冷卻，使用獨立交易。

XP以帳本為權威，aquarium.xp為重算快取；唯一資源識別避免重複獎勵。來源失敗保留舊資料，不將未知當零。初始化批次保留部分來源恢復與cap結算狀態，不聲稱跨GitHub API有原子快照。

Canvas960×600邏輯尺寸，背景buffer與魚類圖集分離，光照850ms過渡而魚保留原色。渲染讀取ref中的最新資料，偏好或冷卻倒數不重新建立場景。Reduced Motion與隱藏頁暫停動畫。每repo獨立資料、同origin跨分頁共用API預算與保存冷卻。

所有素材由本地bundle載入。CSP限制外部腳本，GitHub文字透過React文字節點呈現。部署後HTTP headers與存取控制必須另行驗證；目前不宣稱已有正式站。
