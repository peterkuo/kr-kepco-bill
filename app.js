'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const kepcoCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof KrKepcoCalc !== 'undefined' ? KrKepcoCalc : null);

if (!kepcoCalcMod) {
  throw new Error('KrKepcoCalc (calc.js) must be loaded before app.js');
}

const {
  LAW_META,
  isLawReviewDue,
  VOLTAGE_TYPES,
  SEASONS,
  FUND_RATE_MODES,
  MAX_KWH,
  MAX_CLIMATE_TENTHS,
  MIN_FUEL_TENTHS,
  MAX_FUEL_TENTHS,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  parseStrictKwhInt,
  parseStrictTenths,
  fmtKrw,
  fmtSignedKrw,
  fmtInt,
  formatTenthsForInput,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = kepcoCalcMod;

const DERIVED_OUTPUT_IDS = Object.freeze([
  'statusPill',
  'totalMonthlyOut',
  'annualProjectedOut',
  'barLowVal',
  'barHighVal',
  'barSubVal',
  'barTaxVal',
  'subtotalOut',
  'subtotalSub',
  'taxFundOut',
  'taxFundSub',
  'voltageGapOut',
  'voltageGapSub',
  'next50Out',
  'next50Sub',
  'insightBanner',
  'traceRuleVal',
  'breakdownBody'
]);

const PRESET_BTN_MAP = Object.freeze([
  ['single180', 'presetSingle180Btn'],
  ['family350', 'presetFamily350Btn'],
  ['summerAc550', 'presetSummer550Btn'],
  ['aptHigh420', 'presetAptHigh420Btn']
]);

function tierLabel(code, t) {
  if (code === 4) return t.statusSuperUser;
  if (code === 3) return t.statusTier3;
  if (code === 2) return t.statusTier2;
  return t.statusTier1;
}

function tierStatusTone(code) {
  if (code === 4) return 'danger';
  if (code === 3) return 'warn';
  if (code === 2) return 'warn';
  return 'ok';
}

function fundRateText(mode) {
  if (mode === 'y2024_32') return '3.2';
  if (mode === 'legacy_37') return '3.7';
  return '2.7';
}

function seasonShortName(season, lang) {
  if (lang === 'en') {
    if (season === 'summer') return 'Summer (Jul–Aug)';
    if (season === 'winter') return 'Winter (Dec–Feb)';
    return 'Other (Mar–Jun, Sep–Nov)';
  }
  if (season === 'summer') return '하계(7~8월)';
  if (season === 'winter') return '동계(12~2월)';
  return '기타계절';
}

function voltageShortName(voltageType, lang) {
  if (lang === 'en') {
    return voltageType === 'high' ? 'High-Voltage (Apt)' : 'Low-Voltage';
  }
  return voltageType === 'high' ? '주택용 고압(아파트)' : '주택용 저압';
}

function fillFmt(tpl, vars) {
  let out = String(tpl || '');
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

function buildBreakdownRows(res, t, lang) {
  const inp = res.input;
  const isLow = inp.voltageType === 'low';
  const r1 = isLow ? '120.0' : '105.0';
  const r2 = isLow ? '214.6' : '174.0';
  const r3 = isLow ? '307.3' : '242.3';
  const rSu = isLow ? '736.2' : '601.3';
  const wonUnit = lang === 'ko' ? '원/kWh' : '₩/kWh';
  const rows = [];

  rows.push({
    item: t.rowBasic,
    detail: `${voltageShortName(inp.voltageType, lang)} · ${tierLabel(res.topTierCode, t)}`,
    amount: res.basicChargeKrw,
    cls: ''
  });

  if (res.tier1Kwh > 0 || inp.monthlyKwh === 0) {
    rows.push({
      item: t.rowTier1,
      detail: `${fmtInt(res.tier1Kwh)} kWh × ${r1}${wonUnit}`,
      amount: res.tier1Krw,
      cls: ''
    });
  }
  if (res.tier2Kwh > 0) {
    rows.push({
      item: t.rowTier2,
      detail: `${fmtInt(res.tier2Kwh)} kWh × ${r2}${wonUnit}`,
      amount: res.tier2Krw,
      cls: ''
    });
  }
  if (res.tier3Kwh > 0) {
    rows.push({
      item: t.rowTier3,
      detail: `${fmtInt(res.tier3Kwh)} kWh × ${r3}${wonUnit}`,
      amount: res.tier3Krw,
      cls: ''
    });
  }
  if (res.superUserKwh > 0) {
    rows.push({
      item: t.rowSuperUser,
      detail: `${fmtInt(res.superUserKwh)} kWh × ${rSu}${wonUnit}`,
      amount: res.superUserKrw,
      cls: ''
    });
  }
  if (res.minChargeApplied) {
    rows.push({
      item: t.rowMinCharge,
      detail: lang === 'ko' ? '기본+전력량 1,000원 미만 보정' : 'Basic + Usage raised to ₩1,000 floor',
      amount: 1000 - (res.basicChargeKrw + res.usageChargeKrw),
      cls: ''
    });
  }

  rows.push({
    item: t.rowClimate,
    detail: `${fmtInt(inp.monthlyKwh)} kWh × ${formatTenthsForInput(inp.climateRateTenths)}${wonUnit}`,
    amount: res.climateChargeKrw,
    cls: ''
  });
  rows.push({
    item: t.rowFuel,
    detail: `${fmtInt(inp.monthlyKwh)} kWh × ${inp.fuelAdjTenths >= 0 ? '+' : ''}${formatTenthsForInput(inp.fuelAdjTenths)}${wonUnit}`,
    amount: res.fuelAdjChargeKrw,
    cls: ''
  });
  rows.push({
    item: t.rowSubtotal,
    detail: lang === 'ko' ? '기본 + 전력량 + 기후 + 연료비조정' : 'Basic + Usage + Climate + Fuel Adj',
    amount: res.subtotalKrw,
    cls: 'row-sub'
  });
  rows.push({
    item: t.rowVat,
    detail: `${fmtKrw(res.subtotalKrw, lang)} × 10%`,
    amount: res.vatKrw,
    cls: ''
  });
  rows.push({
    item: t.rowFund,
    detail: `${fmtKrw(res.subtotalKrw, lang)} × ${fundRateText(inp.fundRateMode)}%`,
    amount: res.fundKrw,
    cls: ''
  });
  rows.push({
    item: t.rowTotal,
    detail: lang === 'ko' ? '전기요금계 + 부가세 + 기금 (10원 미만 절사)' : 'Subtotal + VAT + Fund (FLOOR ₩10)',
    amount: res.finalBillKrw,
    cls: 'row-total'
  });

  return rows;
}

const ck = isNodeCjs ? require('./calc-kit.js') : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
function buildCsvStringForLocale(res, lang = 'ko', t = null) {
  const dict = t || (typeof messages !== 'undefined' ? (messages[lang] || messages.ko) : {
    csvHeaderItem: 'Item', csvHeaderDetail: 'Detail', csvHeaderAmount: 'Amount'
  });
  const cell = v => ck.formatCsvCell(v);
  const lines = [
    [dict.csvHeaderItem, dict.csvHeaderDetail, dict.csvHeaderAmount].map(cell).join(',')
  ];
  for (const r of buildBreakdownRows(res, dict, lang)) {
    lines.push([r.item, r.detail, String(r.amount)].map(cell).join(','));
  }
  return '\uFEFF' + lines.join('\r\n');
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const STORAGE_KEY = 'kr-kepco-bill:v2';
  const LANG_KEY = 'kr-kepco-bill:lang';

  let langOverride = '';
  try {
    langOverride = localStorage.getItem(LANG_KEY) || '';
  } catch {}

  function activeLang() {
    if (langOverride === 'ko' || langOverride === 'en') return langOverride;
    return detectLanguage(navigator.languages, navigator.language);
  }

  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let includePrivateScenario = false;
  let undoStack = [];
  let redoStack = [];
  let toastTimer = null;

  function showToast(msg) {
    const node = el('toast');
    if (!node) return;
    node.textContent = msg;
    try {
      if (!node.matches(':popover-open')) node.showPopover();
    } catch {
      node.hidden = false;
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      try {
        if (node.matches(':popover-open')) node.hidePopover();
      } catch {
        node.hidden = true;
      }
    }, 2600);
  }

  function loadInitialState() {
    const fromHash = parseScenarioHash(location.hash);
    if (fromHash) {
      state = fromHash;
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || parsed.v !== 2 || !parsed.data) {
        el('storageBanner').hidden = false;
        return;
      }
      state = normalizeStateRuntime(parsed.data);
    } catch {
      el('storageBanner').hidden = false;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 2, data: state }));
    } catch {}
  }

  function snapshotState() {
    return JSON.stringify(state);
  }

  function pushUndo(prevJson) {
    if (!prevJson || prevJson === snapshotState()) return;
    undoStack.push(prevJson);
    if (undoStack.length > 40) undoStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    const u = el('undoStepBtn');
    const r = el('redoStepBtn');
    if (u) u.disabled = undoStack.length === 0;
    if (r) r.disabled = redoStack.length === 0;
  }

  function syncInputsFromState() {
    const kwhEl = el('monthlyKwhInput');
    if (kwhEl && drafts.monthlyKwh === undefined) kwhEl.value = String(state.monthlyKwh);
    const climEl = el('climateRateInput');
    if (climEl && drafts.climateRateKrw === undefined) climEl.value = formatTenthsForInput(state.climateRateTenths);
    const fuelEl = el('fuelAdjInput');
    if (fuelEl && drafts.fuelAdjKrw === undefined) fuelEl.value = formatTenthsForInput(state.fuelAdjTenths);

    for (const btn of document.querySelectorAll('[data-voltage-type]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.voltageType === state.voltageType));
    }
    for (const btn of document.querySelectorAll('[data-season]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.season === state.season));
    }
    for (const btn of document.querySelectorAll('[data-fund-mode]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.fundMode === state.fundRateMode));
    }
    const matchedPreset = Object.keys(drafts).length === 0 ? detectMatchingPreset(state) : null;
    for (const [key, btnId] of PRESET_BTN_MAP) {
      const b = el(btnId);
      if (b) b.setAttribute('aria-pressed', String(matchedPreset === key));
    }
  }

  function applyStaticLocale() {
    const lang = activeLang();
    const t = messages[lang] || messages.ko;
    document.documentElement.lang = lang;
    document.title = t.appTitle;

    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (t[key] !== undefined) node.textContent = t[key];
    }

    const langBtn = el('langToggleBtn');
    if (langBtn) {
      langBtn.textContent = t.langSwitchLabel;
      langBtn.setAttribute('aria-label', t.langSwitchAria);
    }
    const undoBtn = el('undoStepBtn');
    if (undoBtn) undoBtn.setAttribute('aria-label', t.undoAction);
    const redoBtn = el('redoStepBtn');
    if (redoBtn) redoBtn.setAttribute('aria-label', t.redoAction);
    const helpBtn = el('help');
    if (helpBtn) helpBtn.setAttribute('aria-label', t.help);
    const closeGuide = el('closeGuide');
    if (closeGuide) closeGuide.setAttribute('aria-label', t.close);

    const langSel = el('language');
    if (langSel) langSel.value = langOverride;

    const fb = el('feedback');
    if (fb && typeof RELEASE !== 'undefined') {
      fb.href = `https://peterkuo.github.io/webApps/feedback/?app=kr-kepco-bill&lang=${encodeURIComponent(lang)}&v=${encodeURIComponent(RELEASE)}`;
    }
    const installGuide = el('installGuide');
    if (installGuide) {
      const isApple = /iPhone|iPad|iPod|Macintosh/i.test(navigator.userAgent || '') && !/Chrome|Android/i.test(navigator.userAgent || '');
      installGuide.textContent = isApple ? t.installApple : t.installAndroid;
    }
  }

  function setActionsDisabled(disabled) {
    for (const id of ['shareBtn', 'copySummary', 'exportCsvBtn', 'printBtn']) {
      const b = el(id);
      if (b) b.disabled = disabled;
    }
  }

  function clearDerivedOutputs(t) {
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (!node) continue;
      if (id === 'breakdownBody') node.textContent = '';
      else if (id === 'statusPill') {
        node.textContent = t.statusPaused;
        node.dataset.status = 'danger';
      } else {
        node.textContent = '—';
      }
    }
    for (const id of ['barLowFill', 'barHighFill', 'barSubFill', 'barTaxFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const copyBox = el('copyFallbackBox');
    const copyArea = el('copyFallbackArea');
    if (copyArea) copyArea.value = '';
    if (copyBox) copyBox.hidden = true;
  }

  function render() {
    const lang = activeLang();
    const t = messages[lang] || messages.ko;
    syncInputsFromState();

    const errBanner = el('inputErrorMsg');
    for (const domId of ['monthlyKwhInput', 'climateRateInput', 'fuelAdjInput']) {
      const inp = el(domId);
      if (inp) inp.removeAttribute('aria-invalid');
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      setActionsDisabled(true);
      clearDerivedOutputs(t);
      if (res.errorDomId) {
        const badEl = el(res.errorDomId);
        if (badEl) badEl.setAttribute('aria-invalid', 'true');
      }
      if (errBanner) {
        errBanner.textContent =
          res.errorField === 'climateRateKrw' ? t.errInvalidClimate :
          res.errorField === 'fuelAdjKrw' ? t.errInvalidFuel :
          t.errInvalidKwh;
        errBanner.hidden = false;
      }
      return res;
    }

    if (errBanner) {
      errBanner.textContent = '';
      errBanner.hidden = true;
    }
    setActionsDisabled(false);

    const pill = el('statusPill');
    if (pill) {
      pill.textContent = tierLabel(res.topTierCode, t);
      pill.dataset.status = tierStatusTone(res.topTierCode);
    }

    el('totalMonthlyOut').textContent = `${fmtKrw(res.finalBillKrw, lang)} ${t.perMonthSuffix}`;
    el('annualProjectedOut').textContent = `${fmtKrw(res.annualProjectedKrw, lang)} ${t.perYearSuffix}`;

    const maxBar = Math.max(1, res.lowFinalBillKrw, res.highFinalBillKrw, res.subtotalKrw, res.taxAndFundKrw);
    const pct = v => `${Math.max(2, Math.min(100, Math.round((v / maxBar) * 100)))}%`;
    el('barLowFill').style.width = pct(res.lowFinalBillKrw);
    el('barLowVal').textContent = fmtKrw(res.lowFinalBillKrw, lang);
    el('barHighFill').style.width = pct(res.highFinalBillKrw);
    el('barHighVal').textContent = fmtKrw(res.highFinalBillKrw, lang);
    el('barSubFill').style.width = pct(res.subtotalKrw);
    el('barSubVal').textContent = fmtKrw(res.subtotalKrw, lang);
    el('barTaxFill').style.width = pct(res.taxAndFundKrw);
    el('barTaxVal').textContent = fmtKrw(res.taxAndFundKrw, lang);

    el('subtotalOut').textContent = fmtKrw(res.subtotalKrw, lang);
    el('subtotalSub').textContent = fillFmt(t.kpiSubtotalSubFmt, {
      basic: fmtKrw(res.basicChargeKrw, lang),
      usage: fmtKrw(res.usageChargeKrw, lang)
    });

    const rateStr = fundRateText(res.input.fundRateMode);
    el('taxFundOut').textContent = fmtKrw(res.taxAndFundKrw, lang);
    el('taxFundSub').textContent = fillFmt(t.kpiTaxFundSubFmt, {
      vat: fmtKrw(res.vatKrw, lang),
      rate: rateStr,
      fund: fmtKrw(res.fundKrw, lang)
    });

    if (res.voltageSavingsKrw === 0) {
      el('voltageGapOut').textContent = fmtKrw(0, lang);
      el('voltageGapSub').textContent = t.kpiVoltageGapTie;
    } else if (res.input.voltageType === 'low') {
      el('voltageGapOut').textContent = fmtSignedKrw(res.voltageSavingsKrw, lang);
      el('voltageGapSub').textContent = fillFmt(t.kpiVoltageGapLowFmt, {
        diff: fmtKrw(res.voltageSavingsKrw, lang)
      });
    } else {
      el('voltageGapOut').textContent = fmtSignedKrw(-res.voltageSavingsKrw, lang);
      el('voltageGapSub').textContent = fillFmt(t.kpiVoltageGapHighFmt, {
        diff: fmtKrw(res.voltageSavingsKrw, lang)
      });
    }

    el('next50Out').textContent = fmtSignedKrw(res.next50KwhCostKrw, lang);
    const hasSuperUserSeason = res.input.season === 'summer' || res.input.season === 'winter';
    const crossesBasicCliff = (res.topTierCode === 1 || res.topTierCode === 2) && res.kwhToNextTier < 50;
    const crossesSuperUserCliff = res.topTierCode === 3 && hasSuperUserSeason && res.kwhToNextTier < 50;
    el('next50Sub').textContent = crossesBasicCliff
      ? t.kpiNext50SubCliffFmt
      : crossesSuperUserCliff
        ? t.kpiNext50SubSuperUserFmt
        : fillFmt(t.kpiNext50SubNormalFmt, { avg: fmtKrw(res.avgKrwPerKwh, lang) });

    const suRate = res.input.voltageType === 'low' ? '736.2' : '601.3';
    const insight = el('insightBanner');
    if (res.topTierCode === 4) {
      insight.dataset.tone = 'danger';
      insight.textContent = fillFmt(t.insightSuperUserFmt, {
        season: seasonShortName(res.input.season, lang),
        suKwh: fmtInt(res.superUserKwh),
        rate: suRate
      });
    } else if (res.minChargeApplied) {
      insight.dataset.tone = 'info';
      insight.textContent = t.insightMinChargeFmt;
    } else if (res.input.voltageType === 'high' && res.input.monthlyKwh === 0) {
      insight.dataset.tone = 'info';
      insight.textContent = t.insightHvZeroFmt;
    } else if ((res.topTierCode === 1 || res.topTierCode === 2) && res.kwhToNextTier <= 30) {
      insight.dataset.tone = 'warn';
      insight.textContent = res.kwhToNextTier === 0
        ? t.insightCliffAtCapFmt
        : fillFmt(t.insightCliffWarnFmt, { rem: fmtInt(res.kwhToNextTier) });
    } else if (res.topTierCode === 3 && hasSuperUserSeason && res.kwhToNextTier <= 30) {
      insight.dataset.tone = 'warn';
      insight.textContent = fillFmt(t.insightSuperUserNearFmt, {
        rem: fmtInt(res.kwhToNextTier),
        rate: suRate
      });
    } else {
      insight.dataset.tone = 'info';
      insight.textContent = fillFmt(t.insightNormalFmt, {
        tier: tierLabel(res.topTierCode, t),
        rate: rateStr
      });
    }

    el('traceRuleVal').textContent = `${res.ruleSetId} · ${res.checkedAt}`;

    const tbody = el('breakdownBody');
    tbody.textContent = '';
    for (const row of buildBreakdownRows(res, t, lang)) {
      const tr = document.createElement('tr');
      if (row.cls) tr.className = row.cls;
      const td1 = document.createElement('td');
      td1.textContent = row.item;
      const td2 = document.createElement('td');
      td2.textContent = row.detail;
      const td3 = document.createElement('td');
      td3.className = 'num-col';
      td3.textContent = fmtKrw(row.amount, lang);
      tr.append(td1, td2, td3);
      tbody.append(tr);
    }

    return res;
  }

  function buildSummaryText(res) {
    const lang = activeLang();
    const t = messages[lang] || messages.ko;
    const inp = res.input;
    return [
      `${t.appTitle} (${LAW_META.taxYear})`,
      `${voltageShortName(inp.voltageType, lang)} · ${seasonShortName(inp.season, lang)} · ${fmtInt(inp.monthlyKwh)} kWh`,
      `${t.rowTotal}: ${fmtKrw(res.finalBillKrw, lang)} (${t.rowSubtotal} ${fmtKrw(res.subtotalKrw, lang)} + VAT ${fmtKrw(res.vatKrw, lang)} + Fund ${fundRateText(inp.fundRateMode)}% ${fmtKrw(res.fundKrw, lang)})`,
      `${t.kpiVoltageGapLabel}: LV ${fmtKrw(res.lowFinalBillKrw, lang)} vs HV ${fmtKrw(res.highFinalBillKrw, lang)}`
    ].join('\n');
  }

  function buildCsvString(res) {
    const lang = activeLang();
    const t = messages[lang] || messages.ko;
    return buildCsvStringForLocale(res, lang, t);
  }

  function updateState(mutator) {
    const prev = snapshotState();
    mutator();
    state = normalizeStateRuntime(state);
    drafts = {};
    pushUndo(prev);
    saveState();
    render();
  }

  function bindEvents() {
    const kwhInput = el('monthlyKwhInput');
    kwhInput?.addEventListener('input', () => {
      const raw = kwhInput.value;
      const parsed = parseStrictKwhInt(raw);
      if (parsed.ok) {
        const prev = snapshotState();
        state.monthlyKwh = parsed.value;
        delete drafts.monthlyKwh;
        pushUndo(prev);
        saveState();
      } else {
        drafts.monthlyKwh = raw;
      }
      render();
    });

    el('kwhDown')?.addEventListener('click', () => {
      updateState(() => { state.monthlyKwh = Math.max(0, state.monthlyKwh - 50); });
    });
    el('kwhUp')?.addEventListener('click', () => {
      updateState(() => { state.monthlyKwh = Math.min(MAX_KWH, state.monthlyKwh + 50); });
    });

    const climInput = el('climateRateInput');
    climInput?.addEventListener('input', () => {
      const raw = climInput.value;
      const parsed = parseStrictTenths(raw, { min: 0, max: MAX_CLIMATE_TENTHS, signed: false });
      if (parsed.ok) {
        const prev = snapshotState();
        state.climateRateTenths = parsed.value;
        delete drafts.climateRateKrw;
        pushUndo(prev);
        saveState();
      } else {
        drafts.climateRateKrw = raw;
      }
      render();
    });

    const fuelInput = el('fuelAdjInput');
    fuelInput?.addEventListener('input', () => {
      const raw = fuelInput.value;
      const parsed = parseStrictTenths(raw, { min: MIN_FUEL_TENTHS, max: MAX_FUEL_TENTHS, signed: true });
      if (parsed.ok) {
        const prev = snapshotState();
        state.fuelAdjTenths = parsed.value;
        delete drafts.fuelAdjKrw;
        pushUndo(prev);
        saveState();
      } else {
        drafts.fuelAdjKrw = raw;
      }
      render();
    });

    for (const btn of document.querySelectorAll('[data-voltage-type]')) {
      btn.addEventListener('click', () => {
        const v = btn.dataset.voltageType;
        if (!VOLTAGE_TYPES.includes(v)) return;
        updateState(() => { state.voltageType = v; });
      });
    }

    for (const btn of document.querySelectorAll('[data-season]')) {
      btn.addEventListener('click', () => {
        const s = btn.dataset.season;
        if (!SEASONS.includes(s)) return;
        updateState(() => { state.season = s; });
      });
    }

    for (const btn of document.querySelectorAll('[data-fund-mode]')) {
      btn.addEventListener('click', () => {
        const f = btn.dataset.fundMode;
        if (!FUND_RATE_MODES.includes(f)) return;
        updateState(() => { state.fundRateMode = f; });
      });
    }

    for (const [key, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.addEventListener('click', () => {
        updateState(() => { state = { ...PRESET_SCENARIOS[key] }; });
      });
    }

    el('undoStepBtn')?.addEventListener('click', () => {
      if (undoStack.length === 0) return;
      try {
        const nextState = normalizeStateRuntime(JSON.parse(undoStack.pop()));
        redoStack.push(snapshotState());
        state = nextState;
      } catch {
        return;
      }
      drafts = {};
      saveState();
      updateHistoryButtons();
      render();
    });

    el('redoStepBtn')?.addEventListener('click', () => {
      if (redoStack.length === 0) return;
      try {
        const nextState = normalizeStateRuntime(JSON.parse(redoStack.pop()));
        undoStack.push(snapshotState());
        state = nextState;
      } catch {
        return;
      }
      drafts = {};
      saveState();
      updateHistoryButtons();
      render();
    });

    el('langToggleBtn')?.addEventListener('click', () => {
      langOverride = activeLang() === 'ko' ? 'en' : 'ko';
      try { localStorage.setItem(LANG_KEY, langOverride); } catch {}
      applyStaticLocale();
      render();
    });

    el('language')?.addEventListener('change', e => {
      langOverride = e.target.value || '';
      try {
        if (langOverride) localStorage.setItem(LANG_KEY, langOverride);
        else localStorage.removeItem(LANG_KEY);
      } catch {}
      applyStaticLocale();
      render();
    });

    el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
      includePrivateScenario = !includePrivateScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', String(includePrivateScenario));
    });

    el('shareBtn')?.addEventListener('click', async () => {
      const lang = activeLang();
      const t = messages[lang] || messages.ko;
      const res = evaluateRuntimeWithDrafts(state, drafts);
      if (!res.ok) {
        showToast(t.toastInvalidBlocked);
        return;
      }
      const isShareAction = true;
      const baseUrl = location.origin && location.origin !== 'null'
        ? `${location.origin}${location.pathname}`
        : 'https://peterkuo.github.io/kr-kepco-bill/';
      let payload;
      if (isShareAction && !includePrivateScenario) {
        payload = {
          title: t.appTitle,
          text: t.appTitle,
          url: baseUrl
        };
      } else {
        payload = {
          title: t.appTitle,
          text: buildSummaryText(res),
          url: `${baseUrl}${encodeScenarioHash(res.input)}`
        };
      }
      try {
        if (navigator.share) {
          await navigator.share(payload);
          showToast(includePrivateScenario ? t.toastShared : t.toastShareAppOnly);
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
      const fallbackText = includePrivateScenario ? `${payload.text}\n${payload.url}` : payload.url;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(fallbackText);
          showToast(includePrivateScenario ? t.toastShareWithScenario : t.toastShareAppOnly);
          return;
        }
      } catch {}
      const box = el('copyFallbackBox');
      const area = el('copyFallbackArea');
      if (box && area) {
        area.value = fallbackText;
        box.hidden = false;
        area.focus();
        area.select();
      }
    });

    el('copySummary')?.addEventListener('click', async () => {
      const lang = activeLang();
      const t = messages[lang] || messages.ko;
      const res = evaluateRuntimeWithDrafts(state, drafts);
      if (!res.ok) {
        showToast(t.toastInvalidBlocked);
        return;
      }
      const text = buildSummaryText(res);
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          showToast(t.toastCopied);
          return;
        }
      } catch {}
      const box = el('copyFallbackBox');
      const area = el('copyFallbackArea');
      if (box && area) {
        area.value = text;
        box.hidden = false;
        area.focus();
        area.select();
      }
    });

    el('closeCopyFallbackBtn')?.addEventListener('click', () => {
      el('copyFallbackBox').hidden = true;
    });

    el('exportCsvBtn')?.addEventListener('click', () => {
      const lang = activeLang();
      const t = messages[lang] || messages.ko;
      const res = evaluateRuntimeWithDrafts(state, drafts);
      if (!res.ok) {
        showToast(t.toastInvalidBlocked);
        return;
      }
      const csv = buildCsvString(res);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kr-kepco-bill-${res.input.monthlyKwh}kwh-${res.input.voltageType}.csv`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(t.toastCsvExported);
    });

    el('printBtn')?.addEventListener('click', () => window.print());

    const doReset = () => {
      const t = messages[activeLang()] || messages.ko;
      updateState(() => { state = { ...DEFAULT_STATE }; });
      el('errorBanner').hidden = true;
      showToast(t.toastReset);
    };
    el('resetBtn')?.addEventListener('click', doReset);
    el('errorReset')?.addEventListener('click', doReset);

    el('recoverStorageBtn')?.addEventListener('click', () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      el('storageBanner').hidden = true;
      doReset();
    });

    const dialog = el('guideDialog');
    el('help')?.addEventListener('click', () => dialog?.showModal());
    el('closeGuide')?.addEventListener('click', () => dialog?.close());
    dialog?.addEventListener('click', e => {
      if (e.target === dialog) dialog.close();
    });

    window.addEventListener('storage', e => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && parsed.v === 2 && parsed.data) {
            state = normalizeStateRuntime(parsed.data);
            drafts = {};
            render();
          }
        } catch {}
      }
    });
  }

  function init() {
    if (el('version') && typeof RELEASE !== 'undefined') {
      el('version').textContent = RELEASE;
    }
    if (el('lawReview')) {
      el('lawReview').hidden = !isLawReviewDue();
    }
    loadInitialState();
    applyStaticLocale();
    bindEvents();
    updateHistoryButtons();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
}

if (typeof module !== 'undefined') {
  module.exports = {
    ...kepcoCalcMod,
    DERIVED_OUTPUT_IDS,
    buildBreakdownRows,
    buildCsvStringForLocale
  };
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  const L = {en:'Share this app','zh-TW':'分享這個 App','zh-CN':'分享这个 App',ja:'このアプリを共有',ko:'이 앱 공유하기',es:'Compartir esta app',pt:'Compartilhar este app',fr:'Partager cette app',de:'Diese App teilen',it:'Condividi questa app',ru:'Поделиться приложением',tr:'Bu uygulamayı paylaş',ar:'شارك هذا التطبيق',hi:'यह ऐप शेयर करें',bn:'এই অ্যাপটি শেয়ার করুন',id:'Bagikan aplikasi ini',vi:'Chia sẻ ứng dụng này',th:'แชร์แอปนี้',da:'Del denne app',fi:'Jaa tämä sovellus',nl:'Deel deze app',no:'Del denne appen',nb:'Del denne appen',pl:'Udostępnij tę aplikację',sv:'Dela den här appen',ms:'Kongsi aplikasi ini',tl:'Ibahagi ang app na ito',fil:'Ibahagi ang app na ito'};
  const syncLabel = () => {
    const lang = (document.documentElement.lang || 'en').trim();
    b.textContent = L[lang] || L[lang.split('-')[0]] || L.en;
  };
  syncLabel();
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try {
      await navigator.clipboard.writeText(u);
    } catch {
      const box = document.getElementById('copyFallbackBox');
      const area = document.getElementById('copyFallbackArea');
      if (box && area) {
        area.value = u;
        box.hidden = false;
        area.focus();
        area.select();
      }
    }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
