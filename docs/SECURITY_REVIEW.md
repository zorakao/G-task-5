# 安全性與隱私

產品只匿名HTTPS GET api.github.com，不存Token、Email、Issue body或完整回應，不讀其他工具登入；外部連結HTTPS github.com。輸入白名單、Zod、React文字渲染、大小/時間限制、共用API額度與去重交易保護資料。

V1.1.0發布前重新檢查Git歷史、工作檔、正式build、依賴及公開邊界；Gitleaks未偵測到機密、鎖定依賴advisory當時0已知漏洞。公開衍生版本仍需獨立重新掃描，未將原產品結果當作公開匯出PASS。偵測工具不是不存在所有漏洞的保證，不應保存或提交憑證。

.gitignore排除.env、npm/netrc/SSH/AWS本機設定、私鑰/憑證、build/cache及artifacts；只有public-files.json列明文件可被追蹤。套件安裝透過npm，Playwright下載屬開發工具，不是runtime追蹤。

Known Issues：React開發模式Warning仍Unresolved；未確認重大資安/資料完整性或核心功能阻擋，但根因未明，不能宣稱無害。GPU、新C2實機手機、實際Safari仍未驗證。WebKit不是Safari實機。

正式網站未部署：目前CSP保留dev loopback WebSocket與inline style，部署前需重新核對HTTP headers、frame protection及第三方binary授權notice；此Repository release不授權部署。原始碼依賴安裝保留各套件LICENSE；本專案不新增MIT授權。
