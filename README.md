# 116 學年度大學專題｜Edge AI 機械臂

- **指導老師：Magi Chen**
- **專題組：6 人**

## 選擇學習起點

- 只有電腦時，從 [M3 模擬器](https://gradinnovate-capstone.github.io/116-project/modules.html#simulator) 觀察關節角度和夾爪位置的關係。
- 有機械臂和零件時，從 [M1 治具設計](https://gradinnovate-capstone.github.io/116-project/modules.html#m1) 練習量測、感測和控制。
- 有相機或料盤照片時，從 [M4 影像辨識](https://gradinnovate-capstone.github.io/116-project/modules.html#m4) 練習定位和分類。

熟悉單一技術後，可在 M5 串接辨識與抓放流程，再用 M6 的對照實驗分析失敗原因。

## 延伸資料

- [技術學習指南](docs/technical-elements.md)
- [九項專題構想與共用技術](docs/proposal-mapping.md)
- [學習筆記範本](docs/learning-notes.md)

## 實作範圍與限制

- 第一階段只規劃輕量桌上零件、機械臂的活動範圍及低壓感測電路。
- 設備選擇、經費與時程需依測試需求評估。若要導入產線，需另行驗證負載、作業速度與可靠度。
- 六個模組是分工建議，可依組員專長與實作進度調整。
- 所有第三方內容、自製成果及校內資源支持的成果需分別記錄來源與授權。不得將任何憑證或私人資料提交到 Repository。

## 課程地圖與網站維護

- [課程地圖](https://gradinnovate-capstone.github.io/116-project/) · [技術實作](docs/modules.html) · [探索實驗](docs/tests.html)
- [GitHub 儲存庫](https://github.com/gradinnovate-capstone/116-project)

在專案根目錄執行 `python3 -m http.server 8116 --bind 127.0.0.1 --directory docs`，開啟 http://127.0.0.1:8116/ 預覽。網站使用靜態 HTML，規劃文件修改後需同步更新對應頁面。

GitHub Pages 從 `main` 的 `/docs` 發布。提交前檢查公開內容與相對連結，推送後確認 Pages 建置及四頁導覽。整個儲存庫公開，學生個資、評量與私人紀錄請另行保存。

## SO-101 模擬器

[M3 模擬器操作指引](https://gradinnovate-capstone.github.io/116-project/modules.html#simulator) 說明如何安裝 MuJoCo、載入 SO-101 關節與方塊場景，以及比較目標角度與模擬結果。[Python 範例](docs/so101_sim.py) 只操作模擬模型。模型來源為 [MuJoCo Menagerie](https://github.com/google-deepmind/mujoco_menagerie/tree/main/robotstudio_so101)，測試版本為 `c78175e250ba`，模型授權為 Apache 2.0。

## 深度學習與 AI 辨識

[M4 視覺實作](docs/modules.html#ai) 由格位校正延伸到 CNN 遷移學習，M5 接收辨識結果，M6 用保留樣本比較傳統視覺與模型。提供[逐格紀錄範本](docs/vision-record.csv)。這是課程規劃，尚無已訓練模型或實測成績。

## 論文與參考資料

[閱讀資料庫](https://gradinnovate-capstone.github.io/116-project/references.html) 收錄八篇論文及十份官方或上游文件，附各模組的練習方向。六個[技術模組](docs/modules.html)均提供學習目標、建議閱讀順序、實作練習、觀察重點及下一步的學習方向。

執行 `python3 scripts/check_site.py` 檢查四頁導覽、檔案與錨點。部署後執行 `python3 scripts/check_site.py --base https://gradinnovate-capstone.github.io/116-project/` 比對線上檔案。外部文獻與工具網站需另行核對。
