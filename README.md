# 116 學年度大學專題｜Edge AI 機械臂

- **指導老師：Magi Chen**
- **專題組：6 人**
- **目前狀態：初步方向與第一版技術規劃（尚未實作或驗收）**

## 專題目標

以一台共用的開源 SO-101 從臂為共同實作平台，將學生提案中的機電整合、嵌入式感測、電腦視覺、動作控制及 AI 任務決策能力累積成可測試、可重現、可交接的桌上抓放系統。

第一版優先完成相機辨識料盤、低壓感測 PCB、機構自製改件及規則式抓放流程，能辨識異常、停止並記錄。LLM、本地小模型及企業場域整合皆不作為基本驗收門檻。

## 文件入口

- [技術元素盤點與驗收規劃](docs/technical-elements.md)：老師提出的第一版範圍、四階段成果、六人分工、驗收與技術資產要求。
- [學生提案與共同技術元素對照](docs/proposal-mapping.md)：將九項原始構想映射為可共用能力，並辨別 MVP 與後續延伸方向。
- [模組交接清單](docs/module-handoff-template.md)：每項自行完成的技術成果應記錄的最低資訊。

## 專題發展路徑

1. **能力建立**：每人完成設計／實作、實測、修改的循環。
2. **完成專題**：共同整合一台經驗證的桌上抓放原型。
3. **可重用技術資產**：模組化、版本化、可由第三人重現，確認授權後再評估產品化。
4. **企業問題解決**：用實際工件和工序證明相對於現有流程的增量效益。

## 邊界

- 第一階段只規劃輕量桌上零件、有監督的操作及低壓感測電路。
- 不將教學臂直接視為量產設備；測試規格、預算、設備清單及里程碑由實測和老師確認後再定。
- 原始提案的成員姓名不在本 Repository 複製；正式組員分工由老師與學生確認。
- 所有第三方內容、自製成果及校內資源支持的成果需分別記錄來源與授權。不得將任何憑證或私人資料提交到 Repository。

## 課程地圖與網站維護

- [課程地圖](https://gradinnovate-capstone.github.io/116-project/) · [技術實作](docs/modules.html) · [驗收交接](docs/tests.html)
- [GitHub 儲存庫](https://github.com/gradinnovate-capstone/116-project)

在專案根目錄執行 `python3 -m http.server 8116 --bind 127.0.0.1 --directory docs`，開啟 http://127.0.0.1:8116/ 預覽。網站使用靜態 HTML，規劃文件修改後需同步更新對應頁面。

GitHub Pages 從 `main` 的 `/docs` 發布。提交前檢查公開內容與相對連結，推送後確認 Pages 建置及四頁導覽。整個儲存庫公開，學生個資、評量與私人紀錄請另行保存。

## 深度學習與 AI 辨識

[M4 視覺實作](docs/modules.html#ai) 由格位校正延伸到 CNN 遷移學習，M5 接收辨識結果，M6 用保留樣本比較傳統視覺與模型。提供[逐格紀錄範本](docs/vision-record.csv)。這是課程規劃，尚無已訓練模型或實測成績。

## 論文與參考資料

[閱讀資料庫](https://gradinnovate-capstone.github.io/116-project/references.html) 收錄八篇論文及七份官方或上游文件，附各模組的練習方向。六個[技術模組](docs/modules.html)均依學習目標、閱讀順序、實作練習與驗收條件編排，附原文連結、交付項目與複測問題。延伸閱讀中的學習式策略不列入第一版驗收。

執行 `python3 scripts/check_site.py` 檢查四頁導覽、檔案與錨點。部署後執行 `python3 scripts/check_site.py --base https://gradinnovate-capstone.github.io/116-project/` 比對線上檔案。外部文獻與工具網站需另行核對。
