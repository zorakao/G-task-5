# 安全與隱私說明

本產品為匿名唯讀GitHub儀表板，無後端、登入、廣告或分析服務。完整資料與權限見[README](../README.md)。

| 檢查面向 | 設計及驗證方式 |
|---|---|
| 機密 | 執行期不需要secret；發布前掃描候選檔案及新Git歷史，不提交env／私鑰／登入設定。 |
| Gitignore | 排除env、憑證、本機認證、依賴、build與測試產物；範本只能含占位值。 |
| 畫面及文件 | 展示使用公開來源或標示fixture，避免私人帳號、Email、內部網址與本機路徑。 |
| 其他工具 | 不讀寫其他工具登入或設定，不保存Token，IndexedDB僅限產品自身資料。 |
| 網路 | 固定api.github.com/repos匿名GET，credentials omit、redirect error、timeout、大小及額度限制。 |
| 輸入與shell | URL限定HTTPS github.com與owner/repo格式；產品無shell，開發命令不得拼接外部輸入。 |
| 權限 | 無自動執行AI Agent功能，不預設使用任何跳過確認參數。 |

GitHub回應經Zod正規化，剝除Issue body與作者Email等多餘欄位。來源文字以React文字節點呈現，連結僅HTTPS GitHub，開新頁帶noopener／noreferrer。

限制：掃描器、靜態檢查與自動化都有覆蓋邊界，不是絕對安全保證。npm套件安裝會執行依賴工具，必須遵循lockfile並審閱變更；CSP目前仍含本機開發連線例外，正式部署headers／iframe保護／HTTPS路由需另行驗證。沒有備份功能，清除瀏覽器資料可能失去進度。

若發現有效憑證，先停止發布並回報位置／類型，不輸出完整值；撤銷／輪換、歷史清理與任何遠端操作均需明確授權。
