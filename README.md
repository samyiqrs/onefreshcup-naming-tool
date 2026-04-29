# 鮮一杯 · 命名提示詞產生器

讓內部員工填入新產品資訊，一鍵產生可貼到 ChatGPT / Claude 的命名提示詞。

## 本地開發

無需安裝任何工具，直接用瀏覽器開啟 `index.html`。

## 部署到 GitHub Pages

1. 把整個資料夾推到 GitHub repo
2. 到 repo → Settings → Pages
3. Source 選 `Deploy from a branch`，Branch 選 `main`，Folder 選 `/ (root)`
4. 儲存後等約 1 分鐘，GitHub 會給你一個 `https://<user>.github.io/<repo>` 的網址

## 部署到 Netlify

1. 登入 [netlify.com](https://netlify.com)
2. Sites → Add new site → Import an existing project → 選 GitHub repo
3. Build command 留空，Publish directory 填 `.`
4. Deploy site，Netlify 會自動給一個 HTTPS 網址

## 修改品牌設定預設值

修改 `prompt-template.js` 頂部的 `DEFAULT_BRAND` 物件：

```javascript
const DEFAULT_BRAND = {
  name: '品牌名稱',
  positioning: '品牌定位描述',
  productLine: '產品線1、產品線2',
  market: '目標市場描述'
};
```

## 修改 Prompt 模板

修改 `prompt-template.js` 的 `buildPrompt()` 函式中的模板字串。
改完後在瀏覽器開啟 `tests/test.html` 確認單元測試全部通過。

## 單元測試

瀏覽器開啟 `tests/test.html`，自動執行，應顯示「18 / 18 通過 🎉」。
