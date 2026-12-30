'use strict';

// Single-source-of-truth adapter delegating all South Korea KEPCO 2026 Residential
// Low-Voltage / High-Voltage 3-Tier Progressive Electricity Bill calculations (including
// Summer Jul-Aug expanded tiers, Super-User >1,000 kWh surcharge, Climate/Fuel charges,
// 10% VAT HALF_UP, 2.7% Electric Power Industry Basis Fund FLOOR 10 KRW, and Final Bill
// FLOOR 10 KRW) to CalculatorKit + CalculatorDescriptor (exact BigInt arithmetic).
const KrKepcoCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const KR_PARAMS = DESCRIPTOR.params.kr2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

// Annual statutory checkpoint, not a hard lockout (R130/R196).
const LAW_META = Object.freeze({
  region: 'KR',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getSeoulIsoDate(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  return getSeoulIsoDate(now) >= LAW_META.reviewDue;
}

const VOLTAGE_TYPES = Object.freeze(['low', 'high']);
const SEASONS = Object.freeze(['other', 'summer', 'winter']);
const FUND_RATE_MODES = Object.freeze(['y2025_27', 'y2024_32', 'legacy_37']);

const MAX_KWH = Number(KR_PARAMS.maxKwh);
const MAX_CLIMATE_TENTHS = Number(KR_PARAMS.maxClimateTenths);
const MIN_FUEL_TENTHS = Number(KR_PARAMS.minFuelTenths);
const MAX_FUEL_TENTHS = Number(KR_PARAMS.maxFuelTenths);

const DEFAULT_STATE = Object.freeze({
  monthlyKwh: 350,
  voltageType: 'low',
  season: 'other',
  climateRateTenths: 90,
  fuelAdjTenths: 50,
  fundRateMode: 'y2025_27'
});

const PRESET_SCENARIOS = Object.freeze({
  single180: Object.freeze({
    monthlyKwh: 180,
    voltageType: 'low',
    season: 'other',
    climateRateTenths: 90,
    fuelAdjTenths: 50,
    fundRateMode: 'y2025_27'
  }),
  family350: Object.freeze({
    monthlyKwh: 350,
    voltageType: 'low',
    season: 'other',
    climateRateTenths: 90,
    fuelAdjTenths: 50,
    fundRateMode: 'y2025_27'
  }),
  summerAc550: Object.freeze({
    monthlyKwh: 550,
    voltageType: 'low',
    season: 'summer',
    climateRateTenths: 90,
    fuelAdjTenths: 50,
    fundRateMode: 'y2025_27'
  }),
  aptHigh420: Object.freeze({
    monthlyKwh: 420,
    voltageType: 'high',
    season: 'other',
    climateRateTenths: 90,
    fuelAdjTenths: 50,
    fundRateMode: 'y2025_27'
  })
});

function normalizeFullwidthNumeric(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/[\uFF10-\uFF19]/g, ch => String(ch.charCodeAt(0) - 0xFF10))
    .replace(/\uFF0E/g, '.')
    .replace(/[\u2212\uFF0D]/g, '-')
    .replace(/\uFF0B/g, '+');
}

function parseStrictKwhInt(raw, { min = 0, max = MAX_KWH } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const norm = normalizeFullwidthNumeric(raw);
  if (!norm) return { ok: false, status: 'missing', reason: 'empty', value: null };
  if (/,/.test(norm)) return { ok: false, status: 'invalid', reason: 'grouping-disabled', value: null };
  const parsed = CK.parseStrictInputNumber(norm, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return { ok: true, status: 'ok', reason: null, value: CK.toSafeIntegerOrThrow(parsed.value) };
}

function parseStrictTenths(raw, { min = 0, max = MAX_CLIMATE_TENTHS, signed = false } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const norm = normalizeFullwidthNumeric(raw);
  if (!norm) return { ok: false, status: 'missing', reason: 'empty', value: null };
  if (/,/.test(norm)) return { ok: false, status: 'invalid', reason: 'grouping-disabled', value: null };
  const parsed = CK.parseStrictInputNumber(norm, {
    digits: 1,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return { ok: true, status: 'ok', reason: null, value: CK.toSafeIntegerOrThrow(parsed.value) };
}

function fmtKrw(won, lang = 'ko') {
  const num = Math.round(Number(won) || 0);
  const abs = Math.abs(num);
  const neg = num < 0 && abs > 0 ? '−' : '';
  const grouped = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 }).format(abs);
  return lang === 'ko' ? `${neg}${grouped}원` : `${neg}₩${grouped}`;
}

function fmtSignedKrw(won, lang = 'ko') {
  const num = Math.round(Number(won) || 0);
  const abs = Math.abs(num);
  const sign = abs === 0 ? '' : (num > 0 ? '+' : '−');
  const grouped = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 }).format(abs);
  return lang === 'ko' ? `${sign}${grouped}원` : `${sign}₩${grouped}`;
}

function fmtInt(n) {
  const num = Math.round(Number(n) || 0);
  const abs = Math.abs(num);
  const neg = num < 0 && abs > 0 ? '−' : '';
  return `${neg}${new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 }).format(abs)}`;
}

function formatTenthsForInput(tenths) {
  const n = Math.trunc(Number(tenths) || 0);
  const neg = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  return `${neg}${Math.floor(abs / 10)}.${abs % 10}`;
}

function normalizeStateRuntime(raw = {}) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const clamp = (v, lo, hi, fallback) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(hi, Math.max(lo, Math.round(n)));
  };
  return {
    monthlyKwh: clamp(s.monthlyKwh, 0, MAX_KWH, DEFAULT_STATE.monthlyKwh),
    voltageType: VOLTAGE_TYPES.includes(s.voltageType) ? s.voltageType : DEFAULT_STATE.voltageType,
    season: SEASONS.includes(s.season) ? s.season : DEFAULT_STATE.season,
    climateRateTenths: clamp(s.climateRateTenths, 0, MAX_CLIMATE_TENTHS, DEFAULT_STATE.climateRateTenths),
    fuelAdjTenths: clamp(s.fuelAdjTenths, MIN_FUEL_TENTHS, MAX_FUEL_TENTHS, DEFAULT_STATE.fuelAdjTenths),
    fundRateMode: FUND_RATE_MODES.includes(s.fundRateMode) ? s.fundRateMode : DEFAULT_STATE.fundRateMode
  };
}

function detectMatchingPreset(state) {
  const n = normalizeStateRuntime(state);
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      n.monthlyKwh === p.monthlyKwh &&
      n.voltageType === p.voltageType &&
      n.season === p.season &&
      n.climateRateTenths === p.climateRateTenths &&
      n.fuelAdjTenths === p.fuelAdjTenths &&
      n.fundRateMode === p.fundRateMode
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(state) {
  const n = normalizeStateRuntime(state);
  const params = new URLSearchParams();
  params.set('kwh', String(n.monthlyKwh));
  params.set('v', n.voltageType);
  params.set('s', n.season);
  if (n.climateRateTenths !== DEFAULT_STATE.climateRateTenths) {
    params.set('clim', formatTenthsForInput(n.climateRateTenths));
  }
  if (n.fuelAdjTenths !== DEFAULT_STATE.fuelAdjTenths) {
    params.set('fuel', formatTenthsForInput(n.fuelAdjTenths));
  }
  if (n.fundRateMode !== DEFAULT_STATE.fundRateMode) {
    params.set('fund', n.fundRateMode);
  }
  return '#' + params.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string') return null;
  const cleaned = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!cleaned) return null;
  const params = new URLSearchParams(cleaned);
  if (!params.has('kwh') && !params.has('v') && !params.has('s')) return null;

  const out = { ...DEFAULT_STATE };
  if (params.has('kwh')) {
    const p = parseStrictKwhInt(params.get('kwh') || '');
    if (!p.ok) return null;
    out.monthlyKwh = p.value;
  }
  if (params.has('v')) {
    const v = params.get('v');
    if (!VOLTAGE_TYPES.includes(v)) return null;
    out.voltageType = v;
  }
  if (params.has('s')) {
    const s = params.get('s');
    if (!SEASONS.includes(s)) return null;
    out.season = s;
  }
  if (params.has('clim')) {
    const p = parseStrictTenths(params.get('clim') || '', { min: 0, max: MAX_CLIMATE_TENTHS, signed: false });
    if (!p.ok) return null;
    out.climateRateTenths = p.value;
  }
  if (params.has('fuel')) {
    const p = parseStrictTenths(params.get('fuel') || '', { min: MIN_FUEL_TENTHS, max: MAX_FUEL_TENTHS, signed: true });
    if (!p.ok) return null;
    out.fuelAdjTenths = p.value;
  }
  if (params.has('fund')) {
    const f = params.get('fund');
    if (!FUND_RATE_MODES.includes(f)) return null;
    out.fundRateMode = f;
  }
  return normalizeStateRuntime(out);
}

const FIELD_DOM_ID = Object.freeze({
  monthlyKwh: 'monthlyKwhInput',
  climateRateKrw: 'climateRateInput',
  fuelAdjKrw: 'fuelAdjInput'
});

function buildEngineInput(state, drafts = {}) {
  const n = normalizeStateRuntime(state);
  const kwhRaw = drafts.monthlyKwh !== undefined ? normalizeFullwidthNumeric(drafts.monthlyKwh) : String(n.monthlyKwh);
  const climRaw = drafts.climateRateKrw !== undefined ? normalizeFullwidthNumeric(drafts.climateRateKrw) : formatTenthsForInput(n.climateRateTenths);
  const fuelRaw = drafts.fuelAdjKrw !== undefined ? normalizeFullwidthNumeric(drafts.fuelAdjKrw) : formatTenthsForInput(n.fuelAdjTenths);
  return {
    monthlyKwh: kwhRaw,
    voltageType: n.voltageType,
    season: n.season,
    climateRateKrw: climRaw,
    fuelAdjKrw: fuelRaw,
    fundRateMode: n.fundRateMode
  };
}

function evaluateRuntimeWithDrafts(state, drafts = {}, options = {}) {
  const input = buildEngineInput(state, drafts);
  const evalDate = options.evaluationDate || '2026-12-30';
  const res = kitEngine.evaluate(input, { evaluationDate: evalDate });
  if (!res.actionsAllowed) {
    return {
      ok: false,
      actionsAllowed: false,
      status: res.status || 'invalid',
      reason: res.reason || 'invalid',
      errorField: res.errorField || null,
      errorDomId: res.errorField ? (FIELD_DOM_ID[res.errorField] || null) : null,
      ruleSetId: ACTIVE_RULESET.id,
      checkedAt: DESCRIPTOR.LAW_META.checkedAt
    };
  }
  const o = res.snapshot.outputs;
  const toNum = k => CK.toSafeIntegerOrThrow(o[k]);
  return {
    ok: true,
    actionsAllowed: true,
    status: 'ok',
    reason: null,
    errorField: null,
    errorDomId: null,
    ruleSetId: res.snapshot.ruleSetId || ACTIVE_RULESET.id,
    checkedAt: DESCRIPTOR.LAW_META.checkedAt,
    input: normalizeStateRuntime({
      monthlyKwh: Number(input.monthlyKwh),
      voltageType: input.voltageType,
      season: input.season,
      climateRateTenths: Math.round(Number(input.climateRateKrw) * 10),
      fuelAdjTenths: Math.round(Number(input.fuelAdjKrw) * 10),
      fundRateMode: input.fundRateMode
    }),
    topTierCode: toNum('topTierCode'),
    t1CapKwh: toNum('t1CapKwh'),
    t2CapKwh: toNum('t2CapKwh'),
    tier1Kwh: toNum('tier1Kwh'),
    tier2Kwh: toNum('tier2Kwh'),
    tier3Kwh: toNum('tier3Kwh'),
    superUserKwh: toNum('superUserKwh'),
    tier1Krw: toNum('tier1Krw'),
    tier2Krw: toNum('tier2Krw'),
    tier3Krw: toNum('tier3Krw'),
    superUserKrw: toNum('superUserKrw'),
    basicChargeKrw: toNum('basicChargeKrw'),
    usageChargeKrw: toNum('usageChargeKrw'),
    minChargeApplied: toNum('minChargeApplied') === 1,
    basePlusUsageKrw: toNum('basePlusUsageKrw'),
    climateChargeKrw: toNum('climateChargeKrw'),
    fuelAdjChargeKrw: toNum('fuelAdjChargeKrw'),
    subtotalKrw: toNum('subtotalKrw'),
    vatKrw: toNum('vatKrw'),
    fundPermille: toNum('fundPermille'),
    fundKrw: toNum('fundKrw'),
    taxAndFundKrw: toNum('taxAndFundKrw'),
    finalBillKrw: toNum('finalBillKrw'),
    lowFinalBillKrw: toNum('lowFinalBillKrw'),
    highFinalBillKrw: toNum('highFinalBillKrw'),
    altVoltageBillKrw: toNum('altVoltageBillKrw'),
    voltageSavingsKrw: toNum('voltageSavingsKrw'),
    annualProjectedKrw: toNum('annualProjectedKrw'),
    avgKrwPerKwh: toNum('avgKrwPerKwh'),
    kwhToNextTier: toNum('kwhToNextTier'),
    next50KwhCostKrw: toNum('next50KwhCostKrw')
  };
}

function computeKepcoBill(patch = {}, options = {}) {
  const base = { ...DEFAULT_STATE };
  const drafts = {};
  if (patch && typeof patch === 'object') {
    if (patch.monthlyKwh !== undefined) {
      if (typeof patch.monthlyKwh === 'string') drafts.monthlyKwh = patch.monthlyKwh;
      else base.monthlyKwh = patch.monthlyKwh;
    }
    if (patch.voltageType !== undefined) base.voltageType = patch.voltageType;
    if (patch.season !== undefined) base.season = patch.season;
    if (patch.climateRateKrw !== undefined) drafts.climateRateKrw = String(patch.climateRateKrw);
    else if (patch.climateRateTenths !== undefined) base.climateRateTenths = patch.climateRateTenths;
    if (patch.fuelAdjKrw !== undefined) drafts.fuelAdjKrw = String(patch.fuelAdjKrw);
    else if (patch.fuelAdjTenths !== undefined) base.fuelAdjTenths = patch.fuelAdjTenths;
    if (patch.fundRateMode !== undefined) base.fundRateMode = patch.fundRateMode;
  }
  return evaluateRuntimeWithDrafts(base, drafts, options);
}

return Object.freeze({
  LAW_META,
  getSeoulIsoDate,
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
  normalizeFullwidthNumeric,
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
  evaluateRuntimeWithDrafts,
  computeKepcoBill
});
})();

if (typeof module !== 'undefined') module.exports = KrKepcoCalc;
