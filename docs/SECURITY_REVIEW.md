# 安全性與隱私

產品只匿名HTTPS GET api.github.com，不存Token、Email、Issue body或完整回應，不讀其他工具登入；外部連結HTTPS github.com。輸入白名單、Zod、React文字渲染、大小/時間限制、共用API額度與去重交易保護資料。

V1.1.0發布前重新檢查Git歷史、工作檔、正式build、依賴及公開邊界；Gitleaks未偵測到機密、鎖定依賴advisory當時0已知漏洞。公開衍生版本仍需獨立重新掃描，未將原產品結果當作公開匯出PASS。偵測工具不是不存在所有漏洞的保證，不應保存或提交憑證。

.gitignore排除.env、npm/netrc/SSH/AWS本機設定、私鑰/憑證、build/cache及artifacts；只有public-files.json列明文件可被追蹤。套件安裝透過npm，Playwright下載屬開發工具，不是runtime追蹤。

Known Issues：React開發模式Warning仍Unresolved；未確認重大資安/資料完整性或核心功能阻擋，但根因未明，不能宣稱無害。GPU、新C2實機手機、實際Safari仍未驗證。WebKit不是Safari實機。

正式網站採GitHub Pages：正式HTML的meta CSP只允許本站及HTTPS api.github.com連線，已移除dev loopback WebSocket；保留既有inline style。2026-12-17實測HTTPS回應有HSTS，未觀測到X-Content-Type-Options、HTTP Referrer-Policy或可用於frame-ancestors的HTTP CSP／Frame Protection Header。GitHub Pages未提供本專案可自訂的HTTP response headers；meta referrer-policy為no-referrer，meta CSP不能取代frame-ancestors。第三方授權文字及Dexie NOTICE隨網站靜態資源提供；不宣稱缺失的HTTP Header已生效。本專案不新增MIT授權。
