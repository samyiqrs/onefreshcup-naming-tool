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
