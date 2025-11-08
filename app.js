function normalizeToken(value) {
  if (!value) return "";
  const compact = value
    .toUpperCase()
    .replace(/[^A-Z0-9\s\/\-]/g, "")
    .replaceAll("/", " ")
    .replaceAll("-", " ")
    .replace(/\s+/g, " ")
    .trim();
  return compact
    .replaceAll(" TECNO ", " TECNO ") // noop, keeper for clarity
    .replaceAll("P O V A", "POVA")
    .replaceAll("POVA ", "POVA ")
    .replaceAll(" POCO ", " POCO ")
    .replaceAll(" ONEPLUS ", " ONEPLUS ")
    .replaceAll(" \n", " ");
}

function compactModel(model) {
  if (!model) return "";
  const t = normalizeToken(model)
    .replaceAll(" ", "")
    .replace(/PRO(MAX)?/g, "PRO")
    .replace(/PLUS/g, "PLS");
  return t;
}

function compactBrand(brand) {
  if (!brand) return "";
  return normalizeToken(brand).replaceAll(" ", "");
}

function compactColor(color) {
  if (!color) return "";
  const map = {
    BLACK: "BLK",
    BLUE: "BLU",
    GREEN: "GRN",
    RED: "RED",
    WHITE: "WHT",
    PURPLE: "PRP",
    ORANGE: "ORG",
    GOLD: "GLD",
    SILVER: "SLV",
    GRAY: "GRY",
    GREY: "GRY",
  };
  const key = normalizeToken(color);
  return map[key] || key.replaceAll(" ", "").slice(0, 4);
}

function compactStorage(storage) {
  if (!storage) return "";
  // Converts "8GB/128GB" -> "8GB128"
  const t = normalizeToken(storage)
    .replaceAll("GB ", "GB")
    .replaceAll("/", " ")
    .replace(/\s+/g, " ")
    .replaceAll("GBGB", "GB")
    .replaceAll(" ", "")
    .replace(/(\d+)GB(\d+)/, (_, a, b) => `${a}GB${b}`)
    .replace(/[^A-Z0-9]/g, "");
  return t;
}

function randomSuffix(len = 4) {
  const n = Math.floor(Math.random() * Math.pow(10, len));
  return n.toString().padStart(len, "0");
}

function buildSku({ marketplace, brand, model, color, storage, condition, suffix }) {
  const parts = [
    (marketplace || "MSH").toUpperCase(),
    compactBrand(brand),
    compactModel(model),
    compactColor(color),
    compactStorage(storage),
    (condition || "NEW").toUpperCase(),
    suffix && suffix.trim() ? suffix.trim() : randomSuffix(4),
  ].filter(Boolean);

  // Remove duplicate dashes and empty fields gracefully
  return parts
    .map(p => p.replace(/\-+/g, "-").replace(/^\-+|\-+$/g, ""))
    .join("-");
}

function setOutput(value) {
  const out = document.querySelector('#output');
  if (out) out.textContent = value;
}

function copyFromSelector(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  const text = el.textContent || el.value || "";
  navigator.clipboard.writeText(text).then(() => {
    toast("Copied to clipboard");
  }).catch(() => {
    toast("Copy failed");
  });
}

function toast(message) {
  let el = document.querySelector('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.style.position = 'fixed';
    el.style.bottom = '18px';
    el.style.left = '50%';
    el.style.transform = 'translateX(-50%)';
    el.style.padding = '10px 14px';
    el.style.background = '#0e131c';
    el.style.border = '1px solid #223044';
    el.style.borderRadius = '10px';
    el.style.color = '#e6eefc';
    el.style.boxShadow = '0 8px 24px rgba(0,0,0,0.25)';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.style.opacity = '1';
  setTimeout(() => { el.style.opacity = '0'; }, 1200);
}

function init() {
  // Prefill example SKU consistent with defaults
  const example = buildSku({
    marketplace: 'MSH',
    brand: 'Tecno',
    model: 'Pova 7',
    color: 'Black',
    storage: '8GB/128GB',
    condition: 'NEW',
    suffix: '0001',
  });
  document.querySelector('#prefill-sku').textContent = example;
  setOutput(example);

  document.querySelector('#generate').addEventListener('click', () => {
    const form = document.querySelector('#sku-form');
    const data = new FormData(form);
    const sku = buildSku({
      marketplace: data.get('marketplace'),
      brand: data.get('brand'),
      model: data.get('model'),
      color: data.get('color'),
      storage: data.get('storage'),
      condition: data.get('condition'),
      suffix: data.get('suffix'),
    });
    setOutput(sku);
  });

  document.querySelector('#copy').addEventListener('click', (e) => {
    const target = e.currentTarget.getAttribute('data-copy-target');
    copyFromSelector(target);
  });

  document.querySelector('#copy-prefill').addEventListener('click', (e) => {
    const target = e.currentTarget.getAttribute('data-copy-target');
    copyFromSelector(target);
  });
}

document.addEventListener('DOMContentLoaded', init);
