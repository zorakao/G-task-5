# 系統架構

React19/TypeScript以HashRouter呈現四個主畫面，Canvas2D在960×600 logical/backing內繪製背景、環境及精緻Sprite；不需要遊戲引擎或後端。

- GitHub client固定匿名GET api.github.com/repos，驗證URL、共享額度、超時/大小、冷卻與重試。
- Zod剝除不需要欄位；網路在遊戲交易外，Dexie交易內重讀快照/帳本再原子保存，防止重複XP。
- IndexedDB八表只保存產品自身資料，外觀/額度交易與遊戲交易分開；不同Origin不遷移。
- AquariumViewport以原生Fullscreen保留同一Scene/Canvas；控制idle/hover/focus/touch不重建魚群。
- C2原生1586×992背景採等比例contain；共用背景cache與既有月光光束/motes/ripple，未提升backing或新增loop。
- 魚詳情Dialog留在Fullscreen子樹的top layer，Backdrop處理不穿透；不使用Keyboard Lock或模擬Fullscreen。
- GitHub外部連結只開HTTPS github.com；沒有後端、追蹤、Token/OAuth或AI Agent執行器。

[資料與權限](../README.md#-資料與權限) · [測試](TESTING.md)
