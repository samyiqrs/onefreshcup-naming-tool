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
  try { saved = JSON.parse(localStorage.getItem('brandSettings')) || {}; } catch (e) { console.warn('localStorage read error:', e); }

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
  } catch (e) { console.warn('localStorage write error:', e); }
}

function loadLastForm() {
  let last = {};
  try { last = JSON.parse(localStorage.getItem('lastForm')) || {}; } catch (e) { console.warn('localStorage read error:', e); }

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
  } catch (e) { console.warn('localStorage write error:', e); }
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
  const el = document.getElementById('promptOutput');
  const btn = document.getElementById('copyBtn');
  try {
    await navigator.clipboard.writeText(el.value);
    btn.textContent = '✓ 已複製';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = '📋 複製到剪貼簿';
      btn.classList.remove('copied');
    }, 2000);
  } catch {
    el.select();
    el.setSelectionRange(0, 99999);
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
