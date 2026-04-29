# 鮮一杯命名提示詞產生器 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立一個純靜態網頁工具，讓鮮一杯內部員工填入產品資訊後，自動產生可複製貼到 AI 的命名提示詞（prompt）。

**Architecture:** HTML + CSS + Vanilla JS 三檔分離，無框架無 build。`prompt-template.js` 匯出一個純函式 `buildPrompt()`，其餘互動邏輯在 `app.js`。品牌設定與上次填寫的表單值存入 `localStorage`。

**Tech Stack:** HTML5、CSS3（手機優先 RWD）、Vanilla JavaScript（ES6+）、瀏覽器 localStorage、navigator.clipboard API

---

## 檔案結構

```
naming-prompt-generator/        ← 工作目錄根
├── index.html                  # 表單結構、輸出區
├── styles.css                  # 手機優先 RWD 樣式
├── app.js                      # 表單讀寫、驗證、複製、localStorage
├── prompt-template.js          # buildPrompt() 純函式 + DEFAULT_BRAND
├── tests/
│   └── test.html               # 瀏覽器開啟即跑的 buildPrompt 單元測試
├── docs/
│   └── qa-checklist.md         # 手動驗證清單
└── README.md                   # 部署說明
```

---

## Task 1: 建立專案 Scaffold

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `app.js`
- Create: `prompt-template.js`
- Create: `tests/test.html`
- Create: `README.md`

- [ ] **Step 1: 初始化 git 並建立所有空白檔案**

```bash
cd "C:/Users/Sam/Desktop/101 app"
git init
mkdir -p tests docs/superpowers/plans docs/superpowers/specs
touch index.html styles.css app.js prompt-template.js tests/test.html README.md docs/qa-checklist.md
```

- [ ] **Step 2: 確認檔案結構**

```bash
find . -not -path './.git/*' -not -path './docs/superpowers/*' | sort
```

預期輸出包含：
```
./README.md
./app.js
./docs/qa-checklist.md
./index.html
./prompt-template.js
./styles.css
./tests/test.html
```

- [ ] **Step 3: 第一次 commit（空白 scaffold）**

```bash
git add .
git commit -m "chore: scaffold project structure"
```

---

## Task 2: 寫 buildPrompt() 的失敗測試

**Files:**
- Modify: `tests/test.html`

- [ ] **Step 1: 把以下完整內容寫入 `tests/test.html`**

```html
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>buildPrompt() 單元測試</title>
  <script src="../prompt-template.js"></script>
  <style>
    body { font-family: monospace; padding: 20px; background: #f9f9f9; }
    h1 { font-size: 1.1rem; margin-bottom: 16px; }
    .pass { color: #2e7d32; }
    .fail { color: #c62828; font-weight: bold; }
    #summary { font-size: 1rem; font-weight: bold; margin-bottom: 12px; }
    li { margin: 4px 0; }
  </style>
</head>
<body>
  <h1>buildPrompt() 單元測試</h1>
  <p id="summary"></p>
  <ul id="results"></ul>
  <script>
    const results = [];

    function assert(name, condition) {
      results.push({ name, pass: !!condition });
    }

    const FULL_BRAND = {
      name: '鮮一杯（ONEFRESHCUP）',
      positioning: '讓忙碌的人每天享受完美一杯的靜謐生活',
      productLine: '濾掛咖啡、K-POD',
      market: '台灣消費者'
    };

    const FULL_FORM = {
      productType: '咖啡',
      productTypeOther: '',
      features: '衣索比亞日曬豆、果香、淺焙',
      ageGroup: '25–40 歲',
      useContext: '忙碌上班族晨間提神',
      styles: ['中文', '文青有意境'],
      count: 10,
      charLimit: '',
      avoidWords: '',
      referenceNames: ''
    };

    // Test 1: 全欄位 — 產出包含所有必要欄位的值
    const r1 = buildPrompt(FULL_FORM, FULL_BRAND);
    assert('全欄位 - 包含產品類型「咖啡」', r1.includes('咖啡'));
    assert('全欄位 - 包含產品特色', r1.includes('衣索比亞日曬豆'));
    assert('全欄位 - 包含年齡層', r1.includes('25–40 歲'));
    assert('全欄位 - 包含使用情境', r1.includes('忙碌上班族晨間提神'));
    assert('全欄位 - 包含品牌名', r1.includes('鮮一杯（ONEFRESHCUP）'));
    assert('全欄位 - 包含數量 10', r1.includes('10'));

    // Test 2: 選填欄位空白 — 顯示「無」或「不限」
    assert('選填空白 - 字數限制顯示「不限」', r1.includes('字數限制：不限'));
    assert('選填空白 - 避開字詞顯示「無」', r1.includes('避開字詞：無'));
    assert('選填空白 - 參考產品名顯示「無」', r1.includes('參考既有產品名（維持品牌調性）：無'));

    // Test 3: 多選風格用「、」串接
    assert('多選風格 - 用「、」串接', r1.includes('中文、文青有意境'));

    // Test 4: count = 5 時模板中的 N 被替換
    const r4 = buildPrompt({ ...FULL_FORM, count: 5 }, FULL_BRAND);
    assert('數量 = 5 - 輸出含「5 個候選名字」', r4.includes('5 個候選名字'));
    assert('數量 = 5 - 首選推薦段落含「這 5 個」', r4.includes('這 5 個'));

    // Test 5: 特殊字元（引號、換行）不破壞輸出
    const formSpecial = { ...FULL_FORM, features: '「特殊」引號\n換行測試' };
    const r5 = buildPrompt(formSpecial, FULL_BRAND);
    assert('特殊字元 - 回傳字串且長度 > 0', typeof r5 === 'string' && r5.length > 0);
    assert('特殊字元 - 特殊內容出現在輸出中', r5.includes('「特殊」引號'));

    // Test 6: 品牌設定全空 — 套用 DEFAULT_BRAND
    const r6 = buildPrompt(FULL_FORM, {});
    assert('品牌全空 - 使用預設品牌名「鮮一杯」', r6.includes('鮮一杯（ONEFRESHCUP）'));
    assert('品牌全空 - 使用預設定位（含「靜謐生活」）', r6.includes('靜謐生活'));

    // Test 7: productType = 其他，使用 productTypeOther
    const formOther = { ...FULL_FORM, productType: '其他', productTypeOther: '氣泡飲' };
    const r7 = buildPrompt(formOther, FULL_BRAND);
    assert('productType=其他 - 使用 productTypeOther 的值', r7.includes('氣泡飲'));
    assert('productType=其他 - 不出現字面「其他」在產品類型欄', !r7.includes('產品類型：其他'));

    // Render results
    const list = document.getElementById('results');
    results.forEach(r => {
      const li = document.createElement('li');
      li.className = r.pass ? 'pass' : 'fail';
      li.textContent = (r.pass ? '✓ ' : '✗ ') + r.name;
      list.appendChild(li);
    });
    const passed = results.filter(r => r.pass).length;
    document.getElementById('summary').textContent =
      `${passed} / ${results.length} 通過` + (passed === results.length ? ' 🎉' : ' ← 有失敗項目');
  </script>
</body>
</html>
```

- [ ] **Step 2: 在瀏覽器打開 `tests/test.html`，確認全部顯示紅色（buildPrompt 未定義）**

用瀏覽器打開 `tests/test.html`（直接拖曳到瀏覽器，或 `open tests/test.html`）。
預期：頁面顯示「0 / 18 通過」，所有項目紅色（因為 `buildPrompt` 不存在）。

- [ ] **Step 3: Commit 測試檔**

```bash
git add tests/test.html
git commit -m "test: add buildPrompt unit tests (all failing)"
```

---

## Task 3: 實作 buildPrompt()

**Files:**
- Modify: `prompt-template.js`

- [ ] **Step 1: 把以下完整內容寫入 `prompt-template.js`**

```javascript
const DEFAULT_BRAND = {
  name: '鮮一杯（ONEFRESHCUP）',
  positioning: '專注於即溶咖啡與茶飲，讓忙碌的人每天都能享受完美一杯的靜謐生活',
  productLine: '濾掛咖啡、拿鐵咖啡、浸泡式咖啡、南非國寶茶、燕麥奶飲品、K-POD 咖啡/茶餅',
  market: '台灣便利沖泡飲品消費者'
};

function buildPrompt(form, brand) {
  const b = {
    name: (brand && brand.name) || DEFAULT_BRAND.name,
    positioning: (brand && brand.positioning) || DEFAULT_BRAND.positioning,
    productLine: (brand && brand.productLine) || DEFAULT_BRAND.productLine,
    market: (brand && brand.market) || DEFAULT_BRAND.market
  };

  const productType =
    form.productType === '其他' && form.productTypeOther
      ? form.productTypeOther
      : form.productType;

  const styles =
    Array.isArray(form.styles) && form.styles.length > 0
      ? form.styles.join('、')
      : '不限';

  const charLimit = form.charLimit ? form.charLimit : '不限';
  const avoidWords = form.avoidWords ? form.avoidWords : '無';
  const referenceNames = form.referenceNames ? form.referenceNames : '無';

  return `你是一位資深品牌命名顧問，擅長為消費性飲品設計朗朗上口、能吸引大眾的中文產品名。

## 品牌背景
品牌名稱：${b.name}
品牌定位：${b.positioning}
現有產品線：${b.productLine}
目標市場：${b.market}

## 本次要命名的新產品
- 產品類型：${productType}
- 產品特色：${form.features}
- 目標客群年齡：${form.ageGroup}
- 使用情境：${form.useContext}

## 命名要求
- 命名風格：${styles}
- 必須**吸引大眾**：朗朗上口、好念好記、有畫面感或情緒共鳴
- 與品牌既有產品命名風格保持一致
- 字數限制：${charLimit}
- 避開字詞：${avoidWords}
- 參考既有產品名（維持品牌調性）：${referenceNames}

## 輸出格式
請列出 ${form.count} 個候選名字，以表格呈現：

| 編號 | 名字 | 命名靈感（一句話說明） | 建議搭配標語 |
|------|------|------------------------|--------------|
| 1    | ...  | ...                    | ...          |

最後另附一段「**首選推薦**」：從這 ${form.count} 個中挑出你最推薦的 1 個，說明原因。`;
}
```

- [ ] **Step 2: 重新整理 `tests/test.html`，確認全部通過**

重新整理（F5）`tests/test.html`。
預期：顯示「18 / 18 通過 🎉」，所有項目綠色。

- [ ] **Step 3: Commit**

```bash
git add prompt-template.js
git commit -m "feat: implement buildPrompt() with DEFAULT_BRAND"
```

---

## Task 4: HTML 結構

**Files:**
- Modify: `index.html`

- [ ] **Step 1: 把以下完整內容寫入 `index.html`**

```html
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>鮮一杯 · 命名提示詞產生器</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="container">
    <header>
      <h1>鮮一杯 · 命名提示詞產生器</h1>
    </header>

    <!-- 品牌設定 -->
    <section class="card" id="brandSection">
      <button type="button" class="collapsible" id="brandToggle" aria-expanded="false">
        <span>品牌設定</span>
        <span class="chevron" aria-hidden="true">▼</span>
      </button>
      <div class="collapsible-body" id="brandBody" hidden>
        <div class="field">
          <label for="brandName">品牌名稱</label>
          <input type="text" id="brandName">
        </div>
        <div class="field">
          <label for="brandPositioning">品牌定位</label>
          <textarea id="brandPositioning" rows="2"></textarea>
        </div>
        <div class="field">
          <label for="brandProductLine">現有產品線</label>
          <textarea id="brandProductLine" rows="2"></textarea>
        </div>
        <div class="field">
          <label for="brandMarket">目標市場</label>
          <input type="text" id="brandMarket">
        </div>
      </div>
    </section>

    <!-- 命名表單 -->
    <section class="card">
      <form id="namingForm" novalidate>

        <div class="field">
          <label for="productType">產品類型 <span class="req">*</span></label>
          <select id="productType">
            <option value="">請選擇…</option>
            <option value="咖啡">咖啡</option>
            <option value="茶">茶</option>
            <option value="燕麥奶飲">燕麥奶飲</option>
            <option value="禮盒">禮盒</option>
            <option value="其他">其他</option>
          </select>
          <input type="text" id="productTypeOther" class="sub-input hidden" placeholder="請輸入產品類型">
          <p class="error" id="productType-error" role="alert"></p>
        </div>

        <div class="field">
          <label for="features">產品特色關鍵字 <span class="req">*</span></label>
          <textarea id="features" rows="3" placeholder="例：衣索比亞日曬豆、果香、淺焙、單品"></textarea>
          <p class="error" id="features-error" role="alert"></p>
        </div>

        <div class="field">
          <label>目標客群 <span class="req">*</span></label>
          <input type="text" id="ageGroup" placeholder="年齡層，例：25–40 歲">
          <p class="error" id="ageGroup-error" role="alert"></p>
          <input type="text" id="useContext" placeholder="使用情境，例：忙碌上班族、晨間提神" class="mt-6">
          <p class="error" id="useContext-error" role="alert"></p>
        </div>

        <div class="field">
          <label>命名風格 <span class="req">*</span>（可多選）</label>
          <div class="chip-group" id="styleGroup">
            <label class="chip"><input type="checkbox" name="style" value="中文"><span>中文</span></label>
            <label class="chip"><input type="checkbox" name="style" value="英文"><span>英文</span></label>
            <label class="chip"><input type="checkbox" name="style" value="中英混搭"><span>中英混搭</span></label>
            <label class="chip"><input type="checkbox" name="style" value="文青有意境"><span>文青有意境</span></label>
            <label class="chip"><input type="checkbox" name="style" value="直白功能性"><span>直白功能性</span></label>
            <label class="chip"><input type="checkbox" name="style" value="可愛親切"><span>可愛親切</span></label>
            <label class="chip"><input type="checkbox" name="style" value="奢華精品"><span>奢華精品</span></label>
          </div>
          <p class="error" id="style-error" role="alert"></p>
        </div>

        <div class="field field--narrow">
          <label for="count">想產出幾個名字 <span class="req">*</span></label>
          <input type="number" id="count" min="1" max="50" value="10">
          <p class="error" id="count-error" role="alert"></p>
        </div>

        <!-- 進階選項 -->
        <button type="button" class="collapsible collapsible--secondary" id="advancedToggle" aria-expanded="false">
          <span>進階選項（選填）</span>
          <span class="chevron" aria-hidden="true">▼</span>
        </button>
        <div class="collapsible-body" id="advancedBody" hidden>
          <div class="field">
            <label for="charLimit">字數限制</label>
            <input type="text" id="charLimit" placeholder="例：中文 2–4 字">
          </div>
          <div class="field">
            <label for="avoidWords">要避開的字詞</label>
            <input type="text" id="avoidWords" placeholder="例：清涼、健康">
          </div>
          <div class="field">
            <label for="referenceNames">參考既有產品名</label>
            <input type="text" id="referenceNames" placeholder="例：K-POD、濾掛職人">
          </div>
        </div>

        <button type="submit" class="btn-primary">產生 Prompt</button>
      </form>
    </section>

    <!-- 輸出區 -->
    <section class="card" id="outputSection" hidden>
      <h2>產生的 Prompt</h2>
      <textarea id="promptOutput" rows="18"></textarea>
      <button type="button" class="btn-copy" id="copyBtn">📋 複製到剪貼簿</button>
      <p class="hint">複製後貼到 ChatGPT / Claude 即可獲得命名建議</p>
      <p class="warning" id="lengthWarning"></p>
    </section>
  </div>

  <script src="prompt-template.js"></script>
  <script src="app.js"></script>
</body>
</html>
```

- [ ] **Step 2: 在瀏覽器打開 `index.html`，確認結構正確**

以瀏覽器開啟 `index.html`（無樣式也無 JS，仍應看到所有欄位）。
確認：標題、品牌設定按鈕、所有表單欄位、產生按鈕都在頁面上。

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat: add HTML structure with form and output area"
```

---

## Task 5: 響應式 CSS（手機優先）

**Files:**
- Modify: `styles.css`

- [ ] **Step 1: 把以下完整內容寫入 `styles.css`**

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: -apple-system, BlinkMacSystemFont, '微軟正黑體', 'PingFang TC', sans-serif;
  font-size: 16px;
  line-height: 1.6;
  color: #333;
  background: #f7f5f2;
}

.container {
  max-width: 720px;
  margin: 0 auto;
  padding: 16px;
}

header {
  text-align: center;
  padding: 20px 0 12px;
}

h1 {
  font-size: 1.3rem;
  color: #3a2a1a;
  font-weight: 700;
}

h2 {
  font-size: 1rem;
  color: #3a2a1a;
  margin-bottom: 10px;
}

/* Card */
.card {
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 14px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.07);
}

/* Fields */
.field { margin-bottom: 18px; }
.field:last-child { margin-bottom: 0; }
.field--narrow input { max-width: 120px; }

label {
  display: block;
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 6px;
  color: #3a2a1a;
}

.req { color: #c62828; }

input[type="text"],
input[type="number"],
textarea,
select {
  width: 100%;
  padding: 10px 12px;
  border: 1.5px solid #ddd;
  border-radius: 9px;
  font-size: 1rem;
  font-family: inherit;
  color: #333;
  background: #fafafa;
  transition: border-color 0.18s, background 0.18s;
  -webkit-appearance: none;
  appearance: none;
}

input[type="text"]:focus,
input[type="number"]:focus,
textarea:focus,
select:focus {
  outline: none;
  border-color: #8b5e3c;
  background: #fff;
}

input.has-error,
textarea.has-error,
select.has-error { border-color: #c62828; }

.sub-input { margin-top: 8px; }

.mt-6 { margin-top: 6px; }

.error {
  color: #c62828;
  font-size: 0.82rem;
  min-height: 1.3em;
  margin-top: 4px;
}

/* Chips (命名風格多選) */
.chip-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 14px;
  border: 1.5px solid #ddd;
  border-radius: 999px;
  font-weight: normal;
  font-size: 0.88rem;
  cursor: pointer;
  background: #fafafa;
  transition: all 0.15s;
  user-select: none;
}

.chip input[type="checkbox"] { display: none; }

.chip:has(input:checked) {
  border-color: #8b5e3c;
  background: #f5ede6;
  color: #5a3a1a;
}

/* Collapsible */
.collapsible {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  background: none;
  border: none;
  font-size: 0.92rem;
  font-weight: 700;
  color: #5a3a1a;
  cursor: pointer;
  text-align: left;
}

.collapsible--secondary {
  font-weight: 600;
  color: #7a6050;
  margin-bottom: 0;
}

.collapsible:hover { color: #8b5e3c; }

.chevron {
  font-size: 0.72rem;
  transition: transform 0.2s;
}

.collapsible[aria-expanded="true"] .chevron {
  transform: rotate(180deg);
}

.collapsible-body { padding-top: 12px; }

/* Utility */
.hidden { display: none !important; }

/* Buttons */
.btn-primary {
  width: 100%;
  padding: 14px;
  background: #8b5e3c;
  color: #fff;
  border: none;
  border-radius: 11px;
  font-size: 1.05rem;
  font-weight: 700;
  cursor: pointer;
  min-height: 52px;
  transition: background 0.18s;
  margin-top: 4px;
  font-family: inherit;
}

.btn-primary:hover { background: #7a5235; }
.btn-primary:active { background: #6a4428; }

/* Output */
#promptOutput {
  width: 100%;
  background: #f5f4f2;
  border: 1.5px solid #ddd;
  border-radius: 9px;
  padding: 12px;
  font-size: 0.85rem;
  font-family: 'Courier New', Courier, monospace;
  line-height: 1.55;
  resize: vertical;
  color: #333;
}

.btn-copy {
  width: 100%;
  padding: 12px;
  margin-top: 10px;
  background: #fff;
  border: 2px solid #8b5e3c;
  color: #8b5e3c;
  border-radius: 11px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  min-height: 52px;
  transition: all 0.18s;
  font-family: inherit;
}

.btn-copy:hover { background: #f5ede6; }

.btn-copy.copied {
  background: #e8f5e9;
  border-color: #388e3c;
  color: #2e7d32;
}

.hint {
  text-align: center;
  color: #999;
  font-size: 0.83rem;
  margin-top: 8px;
}

.warning {
  color: #b45309;
  font-size: 0.85rem;
  margin-top: 6px;
  min-height: 1.3em;
}

/* Desktop */
@media (min-width: 640px) {
  .container { padding: 24px 20px; }
  h1 { font-size: 1.55rem; }
  .card { padding: 22px 24px; }
}
```

- [ ] **Step 2: 重新整理 `index.html`，在手機寬度（< 640px）確認版面**

在 Chrome DevTools 切換到行動裝置模式（例如 iPhone 12 Pro，390px 寬）。
確認：欄位全寬、按鈕高度夠大（可觸控）、字體清楚、卡片有圓角陰影。

- [ ] **Step 3: 切到桌面寬度，確認內容置中且有上限**

關閉 DevTools 模擬，確認在桌面寬度下，內容最寬 720px 並水平置中。

- [ ] **Step 4: Commit**

```bash
git add styles.css
git commit -m "feat: add mobile-first responsive CSS"
```

---

## Task 6: app.js — 初始化、折疊、localStorage

**Files:**
- Modify: `app.js`

- [ ] **Step 1: 把以下完整內容寫入 `app.js`**

```javascript
// DEFAULT_BRAND 由 prompt-template.js 定義（先載入），此處直接使用全域變數

function initCollapsible(toggleId, bodyId) {
  const btn = document.getElementById(toggleId);
  const body = document.getElementById(bodyId);
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    body.hidden = open;
  });
}

function loadBrandSettings() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('brandSettings')) || {}; } catch {}

  document.getElementById('brandName').value = saved.name || DEFAULT_BRAND.name;
  document.getElementById('brandPositioning').value = saved.positioning || DEFAULT_BRAND.positioning;
  document.getElementById('brandProductLine').value = saved.productLine || DEFAULT_BRAND.productLine;
  document.getElementById('brandMarket').value = saved.market || DEFAULT_BRAND.market;

  const isFirstVisit = !localStorage.getItem('brandSettings');
  if (isFirstVisit) {
    document.getElementById('brandToggle').setAttribute('aria-expanded', 'true');
    document.getElementById('brandBody').hidden = false;
  }
}

function saveBrandSettings() {
  try {
    localStorage.setItem('brandSettings', JSON.stringify({
      name: document.getElementById('brandName').value,
      positioning: document.getElementById('brandPositioning').value,
      productLine: document.getElementById('brandProductLine').value,
      market: document.getElementById('brandMarket').value
    }));
  } catch {}
}

function loadLastForm() {
  let last = {};
  try { last = JSON.parse(localStorage.getItem('lastForm')) || {}; } catch {}

  if (last.productType) {
    document.getElementById('productType').value = last.productType;
    if (last.productType === '其他') {
      document.getElementById('productTypeOther').classList.remove('hidden');
      document.getElementById('productTypeOther').value = last.productTypeOther || '';
    }
  }
  if (last.ageGroup) document.getElementById('ageGroup').value = last.ageGroup;
  if (last.useContext) document.getElementById('useContext').value = last.useContext;
  if (last.count) document.getElementById('count').value = last.count;
  if (last.charLimit) document.getElementById('charLimit').value = last.charLimit;
  if (last.avoidWords) document.getElementById('avoidWords').value = last.avoidWords;
  if (last.referenceNames) document.getElementById('referenceNames').value = last.referenceNames;
  if (last.styles && last.styles.length) {
    document.querySelectorAll('input[name="style"]').forEach(cb => {
      cb.checked = last.styles.includes(cb.value);
    });
  }
  if (last.charLimit || last.avoidWords || last.referenceNames) {
    document.getElementById('advancedToggle').setAttribute('aria-expanded', 'true');
    document.getElementById('advancedBody').hidden = false;
  }
}

function saveLastForm() {
  try {
    const styles = [...document.querySelectorAll('input[name="style"]:checked')].map(cb => cb.value);
    localStorage.setItem('lastForm', JSON.stringify({
      productType: document.getElementById('productType').value,
      productTypeOther: document.getElementById('productTypeOther').value,
      ageGroup: document.getElementById('ageGroup').value,
      useContext: document.getElementById('useContext').value,
      count: document.getElementById('count').value,
      charLimit: document.getElementById('charLimit').value,
      avoidWords: document.getElementById('avoidWords').value,
      referenceNames: document.getElementById('referenceNames').value,
      styles
    }));
  } catch {}
}

function getFormValues() {
  const styles = [...document.querySelectorAll('input[name="style"]:checked')].map(cb => cb.value);
  return {
    productType: document.getElementById('productType').value,
    productTypeOther: document.getElementById('productTypeOther').value,
    features: document.getElementById('features').value.trim(),
    ageGroup: document.getElementById('ageGroup').value.trim(),
    useContext: document.getElementById('useContext').value.trim(),
    styles,
    count: parseInt(document.getElementById('count').value, 10),
    charLimit: document.getElementById('charLimit').value.trim(),
    avoidWords: document.getElementById('avoidWords').value.trim(),
    referenceNames: document.getElementById('referenceNames').value.trim()
  };
}

function getBrandValues() {
  return {
    name: document.getElementById('brandName').value.trim(),
    positioning: document.getElementById('brandPositioning').value.trim(),
    productLine: document.getElementById('brandProductLine').value.trim(),
    market: document.getElementById('brandMarket').value.trim()
  };
}

function setError(fieldId, msg) {
  const errorEl = document.getElementById(fieldId + '-error');
  const inputEl = document.getElementById(fieldId);
  if (errorEl) errorEl.textContent = msg;
  if (inputEl) inputEl.classList.toggle('has-error', !!msg);
}

function validate(form) {
  let valid = true;

  setError('productType', form.productType ? '' : '請選擇產品類型');
  if (!form.productType) valid = false;

  setError('features', form.features ? '' : '請填寫產品特色關鍵字');
  if (!form.features) valid = false;

  setError('ageGroup', form.ageGroup ? '' : '請填寫目標客群年齡層');
  if (!form.ageGroup) valid = false;

  setError('useContext', form.useContext ? '' : '請填寫使用情境');
  if (!form.useContext) valid = false;

  const countOk = !isNaN(form.count) && form.count >= 1 && form.count <= 50;
  setError('count', countOk ? '' : '請填 1–50 之間的整數');
  if (!countOk) valid = false;

  const styleError = document.getElementById('style-error');
  if (form.styles.length === 0) {
    styleError.textContent = '請至少選一種命名風格';
    valid = false;
  } else {
    styleError.textContent = '';
  }

  return valid;
}

async function handleCopy() {
  const text = document.getElementById('promptOutput').value;
  const btn = document.getElementById('copyBtn');
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = '✓ 已複製';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = '📋 複製到剪貼簿';
      btn.classList.remove('copied');
    }, 2000);
  } catch {
    const ta = document.getElementById('promptOutput');
    ta.select();
    ta.setSelectionRange(0, 99999);
    btn.textContent = '請按 Ctrl+C / ⌘+C 複製';
    setTimeout(() => { btn.textContent = '📋 複製到剪貼簿'; }, 3000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initCollapsible('brandToggle', 'brandBody');
  initCollapsible('advancedToggle', 'advancedBody');

  loadBrandSettings();
  loadLastForm();

  // 「其他」條件輸入框
  document.getElementById('productType').addEventListener('change', () => {
    const isOther = document.getElementById('productType').value === '其他';
    document.getElementById('productTypeOther').classList.toggle('hidden', !isOther);
    saveLastForm();
  });

  // 品牌設定自動儲存
  ['brandName', 'brandPositioning', 'brandProductLine', 'brandMarket'].forEach(id => {
    document.getElementById(id).addEventListener('input', saveBrandSettings);
  });

  // 表單自動儲存（不含 features，每次新品都不同）
  ['productType', 'ageGroup', 'useContext', 'count',
   'charLimit', 'avoidWords', 'referenceNames'].forEach(id => {
    document.getElementById(id).addEventListener('input', saveLastForm);
  });
  document.querySelectorAll('input[name="style"]').forEach(cb => {
    cb.addEventListener('change', saveLastForm);
  });

  // 表單送出
  document.getElementById('namingForm').addEventListener('submit', e => {
    e.preventDefault();
    const form = getFormValues();
    const brand = getBrandValues();

    if (!validate(form)) {
      const firstError = document.querySelector('.error:not(:empty)');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const prompt = buildPrompt(form, brand);
    document.getElementById('promptOutput').value = prompt;

    const outputSection = document.getElementById('outputSection');
    outputSection.hidden = false;

    document.getElementById('lengthWarning').textContent =
      prompt.length > 4000 ? '⚠️ Prompt 偏長，部分 AI 可能截斷回應' : '';

    outputSection.scrollIntoView({ behavior: 'smooth', block: 'center' });

    saveBrandSettings();
    saveLastForm();
  });

  // 複製按鈕
  document.getElementById('copyBtn').addEventListener('click', handleCopy);
});
```

- [ ] **Step 2: 在瀏覽器重新整理 `index.html`，測試品牌設定首次展開**

清除 localStorage（DevTools → Application → Local Storage → 右鍵 Clear），
重新整理頁面，確認：品牌設定自動展開，預設值已填入。

- [ ] **Step 3: 修改品牌設定，重新整理，確認 localStorage 持久化**

把品牌名稱改成「鮮一杯測試」，重新整理，確認欄位仍顯示「鮮一杯測試」，品牌設定為折疊狀態。

- [ ] **Step 4: Commit**

```bash
git add app.js
git commit -m "feat: add collapsible, localStorage, form auto-save, validation, generate, copy"
```

---

## Task 7: 驗收測試（手動 QA + 單元測試確認）

**Files:**
- Modify: `docs/qa-checklist.md`

- [ ] **Step 1: 把以下完整內容寫入 `docs/qa-checklist.md`**

```markdown
# QA 驗收清單

部署前或修改程式後，依序手動確認以下每一項。

## 1. 單元測試
- [ ] 瀏覽器開啟 `tests/test.html` → 顯示「18 / 18 通過 🎉」

## 2. 手機 RWD（Chrome DevTools，375px 寬）
- [ ] 版面不破版、不橫向滾動
- [ ] 所有輸入欄位全寬
- [ ] 按鈕高度夠大可觸控（min-height: 52px）
- [ ] 品牌設定折疊/展開正常

## 3. 桌面
- [ ] 內容寬度上限 720px，水平置中
- [ ] 折疊 chevron 箭頭旋轉正常

## 4. 首次使用流程
- [ ] 清除 localStorage（DevTools → Application → Local Storage → Clear）
- [ ] 重新整理，品牌設定自動展開
- [ ] 品牌設定已填入「鮮一杯」預設值

## 5. 二次使用流程
- [ ] 填寫表單（不填特色關鍵字外的欄位）→ 重新整理
- [ ] 品牌設定折疊，上次填的欄位值保留

## 6. 必填驗證
- [ ] 什麼都不填就按「產生 Prompt」→ 出現紅字提示，頁面捲動到第一個錯誤欄
- [ ] 不勾選任何命名風格 → 出現「請至少選一種命名風格」
- [ ] 數量填 0 或 51 → 出現「請填 1–50 之間的整數」

## 7. 產生 Prompt
- [ ] 填完所有必填欄位，按「產生 Prompt」
- [ ] 輸出區出現，自動捲動
- [ ] 產出的 prompt 包含所有填寫的資訊
- [ ] 選填留空 → prompt 中顯示「無」或「不限」
- [ ] 產品類型選「其他」→ 出現文字輸入框，填入後 prompt 使用自填內容

## 8. 複製功能
- [ ] 按「📋 複製到剪貼簿」→ 按鈕變成「✓ 已複製」2 秒後恢復
- [ ] 貼到記事本確認內容完整

## 9. 瀏覽器相容性
- [ ] Chrome（最新）
- [ ] Safari（最新）
- [ ] Edge（最新）

## 10. 隱私視窗（localStorage 禁用）
- [ ] 用隱私視窗開啟 index.html
- [ ] 工具仍可正常使用（品牌設定展開但無法持久化，不報錯）
```

- [ ] **Step 2: 照著清單跑完所有手動驗收步驟，確認全部通過**

- [ ] **Step 3: Commit**

```bash
git add docs/qa-checklist.md
git commit -m "docs: add manual QA checklist"
```

---

## Task 8: README 與部署說明

**Files:**
- Modify: `README.md`

- [ ] **Step 1: 把以下完整內容寫入 `README.md`**

```markdown
# 鮮一杯 · 命名提示詞產生器

讓內部員工填入新產品資訊，一鍵產生可貼到 ChatGPT / Claude 的命名提示詞。

## 本地開發

無需安裝任何工具，直接用瀏覽器開啟：

```
open index.html
```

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

```
open tests/test.html
```

瀏覽器開啟後自動執行，應顯示「18 / 18 通過 🎉」。
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add README with local dev and deployment instructions"
```

---

## Task 9: 最終確認與推送

- [ ] **Step 1: 跑一遍 `tests/test.html` 確認全部通過**

- [ ] **Step 2: 跑一遍 `docs/qa-checklist.md` 確認全部通過**

- [ ] **Step 3: 確認 git log 乾淨**

```bash
git log --oneline
```

預期（由新到舊）：
```
docs: add README with local dev and deployment instructions
docs: add manual QA checklist
feat: add collapsible, localStorage, form auto-save, validation, generate, copy
feat: add mobile-first responsive CSS
feat: add HTML structure with form and output area
feat: implement buildPrompt() with DEFAULT_BRAND
test: add buildPrompt unit tests (all failing)
chore: scaffold project structure
```

- [ ] **Step 4: 推送到 GitHub**

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

- [ ] **Step 5: 在 GitHub 開啟 Pages（見 README），取得網址後發給內部員工**

---

## 自我審查（Spec Coverage）

| Spec 需求 | 對應 Task |
|---|---|
| HTML + CSS + Vanilla JS，無框架無 build | Task 1, 4, 5, 6 |
| 純靜態，可放 GitHub Pages / Netlify | Task 8, 9 |
| 品牌設定可編輯，localStorage 持久化 | Task 6 |
| 品牌設定首次展開、二次折疊 | Task 6 |
| 7 個命名風格多選 chip | Task 4, 5 |
| 產品類型「其他」條件輸入框 | Task 4, 6 |
| 目標客群年齡層＋情境兩欄 | Task 4 |
| 選填進階選項折疊區 | Task 4, 6 |
| 必填驗證，紅字提示 | Task 6 |
| buildPrompt() 產出標準 prompt | Task 2, 3 |
| 輸出區自動捲動 | Task 6 |
| 複製按鈕 + 2 秒狀態回饋 | Task 6 |
| clipboard 不支援時 fallback | Task 6 |
| Prompt > 4000 字警告 | Task 6 |
| localStorage 禁用靜默處理 | Task 6 |
| 手機優先 RWD，< 640px 全寬 | Task 5 |
| 桌面上限 720px 置中 | Task 5 |
| 單元測試 tests/test.html | Task 2, 3 |
| 手動 QA 清單 | Task 7 |
| README 含部署說明 | Task 8 |
