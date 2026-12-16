# 測試與品質驗證

Node.js24、npm11；所有檢查用此checkout自己的依賴，Fixture與新Context不污染使用者資料。報告/Trace/截圖均寫ignored artifacts，不能加入Git。

```sh
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
AQUARIUM_PRODUCTION_PREVIEW=1 npm run test:e2e
python3 scripts/validate-public.py
```

E2E自行啟動獨立5195dev或4195production preview（port須可用），不使用使用者5173。

|類型|覆蓋|
|---|---|
|57核心/整合|Labels/成長/XP/UTC/cap/去重、初始化部分失敗、API預算與URL、取消、控制與Dialog、C2比例。|
|每引擎26E2E|匯入/50魚、外觀/圖鑑/手機/八表/跨repo/tab、冷卻/真正錯誤、取消、nativeFullscreen與unsupported/denied MOCK、idle/focus/觸控、Backdrop、C2 decode與sameCanvas。|
|Production|同套件在正式build執行；fixture不是新真實GitHub活動，不是部署。|

正式來源工程驗證213不同案例有PASS覆蓋，初始工具失敗已保留並重驗；C2新600.6秒FPS59.80–60.00，Final Manual UAT30/30為使用者回報。本次公開匯出獨立安裝/測試結果完成後記錄於下方，不能直接沿用來源結果。

歷史V1.0公開候選在OS隔離下Firefox曾sandbox初始化衝突（Environment BLOCKED），未修掉/停用其sandbox；此歷史不改判。WebKit不等於實際Safari；GPU、新C2實體手機、實際Safari仍NOT TESTED。React Warning未修復，不以未重現當作修復。輔助科技完整矩陣與長期開發激勵仍有限/未驗。

## 本次公開衍生版獨立驗證

本次OS隔離（拒絕讀取原來源/原node_modules/工作記錄3/3）獨立npm ci、TypeScript、ESLint、57核心/整合與Build PASS；Chromium/WebKit Development52及Production Preview52 PASS，共161個本次測試案例。公開Build與核准正式來源產物逐位元一致。

Firefox本次隔離空白頁仍Target crashed，判Environment BLOCKED，沒有執行產品套件或標PASS；目前高階錯誤不足以證明與歷史sandbox_init完全同根因，原因NOT VERIFIED。保留既有Firefox隔離限制，不停用其sandbox來取得PASS。來源版本的非此隔離環境Firefox結果不代替本次公開版PASS。

白名單78檔、B公開精簡、引用/隱私與secret scan檢查通過；未公開完整測試報告/影片。三張新C2截圖與核准輸入hash相同、標示Fixture。公開文件與測試輸出路徑改寫不改runtime/遊戲規則/斷言。

## GitHub Pages 部署驗證（2026-12-17）

在獨立Public工作目錄執行clean install、TypeScript、ESLint、57項Unit／Integration、52項Development E2E及52項Production Preview E2E，均通過。Pages子路徑新增Chromium／WebKit 4項與Firefox 2項專項測試通過；原本受限的隔離OS Firefox完整E2E仍維持BLOCKED，不以本次2項改寫。

正式HTTPS站點以全新隔離Browser Context驗證：匿名首頁與靜態資源、公開GitHub API匯入（5次200）、自動同步（另5次200）、三種顯示模式、Light／Dark、Daylight／Moonlight、圖鑑、原生全螢幕、390px響應式、IndexedDB重新載入及冷卻倒數。404／429錯誤提示以攔截回應模擬，與真實API測試分開。實體Safari、新背景實體手機與GPU量測仍NOT TESTED。
