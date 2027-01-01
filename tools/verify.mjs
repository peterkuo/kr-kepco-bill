import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, matchLanguage, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  DERIVED_OUTPUT_IDS,
  buildCsvStringForLocale,
  parseStrictKwhInt,
  parseStrictTenths,
  fmtKrw,
  fmtSignedKrw,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeKepcoBill
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('manual update instructions require a visible update control and KR data-region', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="ko"[^>]*\bdata-region="KR"/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) class KR region UI: ko + en locales, complete labels, safe fallback to ko', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'ko']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.ko)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(matchLanguage('ko-KR'), 'ko');
  assert.equal(matchLanguage('en-US'), 'en');
  assert.equal(detectLanguage(['ko-KR']), 'ko');
  assert.equal(detectLanguage(['en-GB']), 'en');
  assert.equal(detectLanguage(['ja-JP']), 'ko');
  assert.equal(detectLanguage([], 'ko-KR'), 'ko');
});

test('KEPCO 2026 Low/High-Voltage 3-tier, Summer expanded tiers, Super-User, 10% VAT & 2.7% Basis Fund accuracy', () => {
  // 1. Default Family 350 kWh (LV, Other, Climate 9.0, Fuel +5.0, Fund 2.7%)
  const def = computeKepcoBill({});
  assert.equal(def.ok, true);
  assert.equal(def.topTierCode, 2);
  assert.equal(def.basicChargeKrw, 1600);
  assert.equal(def.usageChargeKrw, 56190);
  assert.equal(def.climateChargeKrw, 3150);
  assert.equal(def.fuelAdjChargeKrw, 1750);
  assert.equal(def.subtotalKrw, 62690);
  assert.equal(def.vatKrw, 6269);
  assert.equal(def.fundKrw, 1690);
  assert.equal(def.finalBillKrw, 70640);
  assert.equal(def.highFinalBillKrw, 60010);
  assert.equal(def.voltageSavingsKrw, 10630);
  assert.equal(def.kwhToNextTier, 50);
  assert.equal(def.next50KwhCostKrw, 12890);

  // 2. Other-season tier cliffs: 200/201 and 400/401
  assert.equal(computeKepcoBill({ monthlyKwh: '200' }).finalBillKrw, 31220);
  assert.equal(computeKepcoBill({ monthlyKwh: '201' }).finalBillKrw, 32260);
  assert.equal(computeKepcoBill({ monthlyKwh: '400' }).finalBillKrw, 83530);
  assert.equal(computeKepcoBill({ monthlyKwh: '401' }).finalBillKrw, 90310);

  // 3. Summer Jul-Aug expanded tiers: LV 300/301, 450/451 & HV 550
  assert.equal(computeKepcoBill({ monthlyKwh: '300', season: 'summer' }).finalBillKrw, 46320);
  assert.equal(computeKepcoBill({ monthlyKwh: '301', season: 'summer' }).finalBillKrw, 47360);
  assert.equal(computeKepcoBill({ monthlyKwh: '450', season: 'summer' }).finalBillKrw, 85740);
  assert.equal(computeKepcoBill({ monthlyKwh: '451', season: 'summer' }).finalBillKrw, 92530);
  assert.equal(computeKepcoBill({ monthlyKwh: '550', voltageType: 'high', season: 'summer' }).finalBillKrw, 107720);

  // 4. Super-User >1,000 kWh in Summer (LV 736.2) and Winter (HV 601.3)
  const lvSu = computeKepcoBill({ monthlyKwh: '1050', voltageType: 'low', season: 'summer' });
  assert.equal(lvSu.topTierCode, 4);
  assert.equal(lvSu.superUserKwh, 50);
  assert.equal(lvSu.finalBillKrw, 333600);

  const hvSu = computeKepcoBill({ monthlyKwh: '1100', voltageType: 'high', season: 'winter' });
  assert.equal(hvSu.topTierCode, 4);
  assert.equal(hvSu.superUserKwh, 100);
  assert.equal(hvSu.finalBillKrw, 318670);

  // 5. Fund rate comparison (2.7% vs 3.2%), LV 0 kWh minimum 1,000 KRW floor & HV 0 kWh 50% basic (365 -> 400 KRW)
  assert.equal(computeKepcoBill({ monthlyKwh: '350', fundRateMode: 'y2024_32' }).finalBillKrw, 70950);
  const zeroLv = computeKepcoBill({ monthlyKwh: '0', voltageType: 'low' });
  assert.equal(zeroLv.minChargeApplied, true);
  assert.equal(zeroLv.finalBillKrw, 1120);
  const zeroHv = computeKepcoBill({ monthlyKwh: '0', voltageType: 'high' });
  assert.equal(zeroHv.minChargeApplied, false);
  assert.equal(zeroHv.basicChargeKrw, 365);
  assert.equal(zeroHv.vatKrw, 37);
  assert.equal(zeroHv.fundKrw, 0);
  assert.equal(zeroHv.finalBillKrw, 400);

  // 6. Regression test: localized CSV export uses CalculatorKit.formatCsvCell cleanly in both ko and en
  const csvKo = buildCsvStringForLocale(def, 'ko', messages.ko);
  assert.ok(csvKo.startsWith('\uFEFF항목,산출 근거,금액(원)'));
  assert.ok(csvKo.includes('70640'));
  const csvEn = buildCsvStringForLocale(def, 'en', messages.en);
  assert.ok(csvEn.startsWith('\uFEFFLine Item,Calculation Basis,Amount (KRW)'));
  assert.ok(csvEn.includes('70640'));

  // 6. All 4 presets evaluate cleanly
  for (const [key, preset] of Object.entries(PRESET_SCENARIOS)) {
    assert.equal(computeKepcoBill(preset).ok, true, `Preset ${key} must evaluate cleanly`);
  }
});

test('strict parsing, draft retraction, traceRuleVal in DERIVED_OUTPUT_IDS & default-deny privacy', () => {
  assert.ok(DERIVED_OUTPUT_IDS.includes('traceRuleVal'));
  for (const bad of ['', '-1', '1,000', '350.5', '20001']) {
    assert.equal(parseStrictKwhInt(bad).ok, false, 'should reject ' + bad);
  }
  assert.equal(parseStrictTenths('-5.0', { min: -50, max: 50, signed: true }).value, -50);
  assert.equal(parseStrictTenths('5.1', { min: -50, max: 50, signed: true }).ok, false);

  assert.equal(fmtKrw(70640, 'ko'), '70,640원');
  assert.equal(fmtKrw(70640, 'en'), '₩70,640');
  assert.equal(fmtSignedKrw(-1750, 'en'), '−₩1,750');

  const badKwh = evaluateRuntimeWithDrafts(DEFAULT_STATE, { monthlyKwh: '1,000' });
  assert.equal(badKwh.ok, false);
  assert.equal(badKwh.actionsAllowed, false);
  assert.equal(badKwh.errorDomId, 'monthlyKwhInput');

  const hash = encodeScenarioHash(PRESET_SCENARIOS.aptHigh420);
  assert.deepEqual(parseScenarioHash(hash), PRESET_SCENARIOS.aptHigh420);
  assert.equal(parseScenarioHash('#kwh=-5'), null);
  assert.equal(parseScenarioHash('#v=medium'), null);

  const appCode = read('app.js');
  assert.match(appCode, /if\s*\(\s*isShareAction\s*&&\s*!includePrivateScenario\s*\)/);
  assert.match(appCode, /url:\s*baseUrl/);
});

test('LAW_META statutory metadata & Asia/Seoul 2027-04-01 zero-gap reviewDue', () => {
  assert.equal(LAW_META.region, 'KR');
  assert.equal(LAW_META.jurisdiction, 'KR-11');
  assert.equal(LAW_META.taxYear, 2027);
  assert.equal(LAW_META.effectiveFrom, '2025-07-01');
  assert.equal(LAW_META.effectiveTo, '2027-03-31');
  assert.equal(LAW_META.reviewDue, '2027-04-01');
  assert.equal(LAW_META.timeZone, 'Asia/Seoul');
  assert.equal(LAW_META.officialUrl, 'https://online.kepco.co.kr/PRM004D00');

  // Asia/Seoul is UTC+9: 2027-03-31T14:59:59Z is 23:59:59 KST (not due), 15:00:00Z is 2027-04-01 00:00:00 KST (due)
  assert.equal(isLawReviewDue(new Date('2027-03-31T14:59:59Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-03-31T15:00:00Z')), true);
});

test('one portable file with same version, full license and strict whitelist', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, new RegExp(`id="feedback" href="https://peterkuo\\.github\\.io/webApps/feedback/\\?app=kr-kepco-bill&amp;lang=ko&amp;v=${release}"`));
  const indexHtml = read('index.html');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline.html" download=/);
});

test('cache, manifest and localized 18-language directory names', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);

  const names = JSON.parse(read('tools/directory-names.json'));
  validateDirectoryNames(names, 'kr-kepco-bill');
});
