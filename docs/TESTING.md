# 測試與品質驗證

需Node.js24、npm11及可執行Playwright的本機環境。所有測試使用此checkout自己的依賴與新瀏覽器context；fixture不是GitHub真實開發活動。

```sh
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
python3 scripts/validate-public.py
```

E2E設定自行啟動127.0.0.1:5184獨立dev server，該port須可用，不連到使用者5173環境。測試報告、截圖與trace均輸出ignored artifacts。這些輸出只作本機驗證，不自動加入版本庫。

| 類型 | 覆蓋 |
|---|---|
| Unit／Integration | Labels、生命週期、XP及cap、UTC日期、重複同步、部分初始化恢復、API預算與URL邊界、冷卻共用。 |
| E2E三引擎 | fixture匯入、50魚、外觀、圖鑑、鍵盤／320px、重整與資料逐欄一致、跨repo／tab、冷卻不額外請求。 |
| 正式建置 | Vite產物、靜態資源及本機preview smoke須另行記錄；dev E2E不等於已部署驗證。 |

既有來源版本45核心／36E2E通過是歷史證據；獨立公開版本需重新執行上述檢查，未執行不可列PASS。自動化不替代人工驗收，WebKit不等於原生Safari完整矩陣。完整手機、螢幕閱讀器及長期激勵效果仍有限或未驗證。

可選公開工具位於scripts：check-contrast與check-lighting使用fixture；live-smoke會匿名讀取公開參考專案；measure-performance產生本機量測。先啟動dev／preview，工具輸出一律artifacts；量測不構成所有裝置效能保證。

## 本次獨立公開候選結果

全新npm ci、TypeScript、ESLint、45核心／整合、Production Build通過；Chromium／WebKit共24項E2E通過。Firefox12項runner結果為失敗，空白頁重現顯示OS外層隔離與Firefox自身sandbox初始化衝突，故工程判定為環境BLOCKED，不將其列PASS，也未停用sandbox。正式建置的本機fixture smoke涵蓋四路由、素材、圖鑑、模式、外觀、320px及重開保存；不代表HTTPS部署或本輪真GitHub API驗證。

公開檔案59項白名單與引用檢查通過，AGENTS27行；原產品與必要建置輸入27檔位元組相同，正式產物亦與來源目前本機產物相同。發布前需解決Firefox獨立驗證並完成使用者核准。
