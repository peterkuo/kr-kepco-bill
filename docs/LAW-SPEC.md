# LAW-SPEC — `kr-kepco-bill` (`South Korea` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `kr-kepco-bill`
- **Primary Model / Region**: `M02` · `KR` (`timeZone`: `Asia/Seoul`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
- **R0 Status**: `DRAFT`（獨立雙核通過後改為 `R0-VERIFIED` · Checked At: `2026-12-30`）
- **Rule pin**: KR.KEPCO.2026.v1 / entitlement (§3.1), payment (§3.2), exclusions (§3.3). Require matching LAW_META, service, dates and primary evidence before use. Offline parameter snapshot SHA-256 (UTF-8, no newline) `b445d1dfed56280c36c89540b2f461e9f889d3e4b387e9885c93330bd9ea9c35` over `KR.KEPCO.2026.v1|regular=200,400|summerLV=300,450|LV=910,1600,7300:120.0,214.6,307.3|HV=730,1260,6060:105.0,174.0,242.3|fuel=5,5,?,5|fund=2.7|VAT=10`.
- **Review**: KEPCO ordinary residential monthly metering in South Korea. Partial reconstruction only. Verified ordinary blocks, low-voltage summer blocks and three quarterly adjustments. Exclude discounts and separately invoiced services. Hold complete bills pending §5.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Ministry of Government Legislation, household energy, 15 November 2026 edition, pp. 2–3, supply terms §§56, 67, schedule 1 and 2.7% levy | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getCurrentPagePdf.do?csmfldSeq=1008&itrfldNo=2&itritmNo=1&itrrlNo=1#page=3` |
| S2 | Ministry of Government Legislation, Q&A 407, seasonal residential low-voltage table and adjustments | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.easylaw.go.kr/CSP/csp2/issueQa/getIssueQaDetail.do?issueqaSeq=407&lang=ko#page=1` |
| S3 | Ministry of Government Legislation, calculation components, VAT and levy only, statutory references under §82 | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=1008&itrfldNo=2&itritmNo=1&itrrlNo=1` |
| S4 | KEPCO, 22 December 2025, Q1 final fuel adjustment §4 | `2026-01-01` – `2026-03-31` | `in-force` | `https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2496` |
| S5 | KEPCO, 23 March 2026, Q2 final fuel adjustment §4 | `2026-04-01` – `2026-06-30` | `in-force` | `https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2573` |
| S6 | KEPCO, 21 September 2026, Q4 final fuel adjustment | `2026-10-01` – `2026-12-31` | `in-force` | `https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2759` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

S1–S3: KRW, one residential contract over a whole monthly billing period. Select one basic charge at final consumption and progressive energy rates by block. S1 is the dated national guidance for ordinary blocks. S2 provides the low-voltage summer thresholds.

| Band | Ordinary months, kWh | Low-voltage July–August, kWh | Low-voltage basic | Low-voltage KRW/kWh | High-voltage ordinary basic | High-voltage ordinary KRW/kWh |
|---|---|---|---:|---:|---:|---:|
| 1 | up to 200 | up to 300 | 910 | 120.0 | 730 | 105.0 |
| 2 | 201–400 | 301–450 | 1,600 | 214.6 | 1,260 | 174.0 |
| 3 | above 400 | above 450 | 7,300 | 307.3 | 6,060 | 242.3 |

- July 1 through August 31 inclusive is summer (S2). Apply the block table only to the supported ranges. Do not extrapolate to exceptional high consumption or seasonal splits without KEPCO schedule 1.
- Fuel adjustment in KRW/kWh: January–March +5.0 (S4), April–June +5.0 (S5), July–September pending, October–December +5.0 (S6). S4–S5 expressly apply a final determination in place of the preliminary calculated figure. S6 caps the computed 7.3 at 5.0. Do not fill the missing quarter by interpolation.
- S1, S3: electricity industry fund 2.7% of the applicable electricity charge and VAT 10%. The dated S1 and seasonal S2 amounts take precedence over the undated older base-rate example on S3.

### 3.2 Formula, Calculation Order & Statutory Rounding

1. Let u be whole kWh and a,b the two applicable thresholds. For prices p1,p2,p3 the unrounded energy component is p1 × min(u,a) + p2 × max(0,min(u,b) − a) + p3 × max(0,u − b). Basic charge uses only the band containing u.
2. Add climate/environment and fuel components separately, each applicable rate times u. Establish applicable reductions before determining VAT and the industry fund. Full billing requires both adjustments and official rounding instructions. Do not apply the levy to VAT or treat TV charges as kWh.
3. **Statutory Rules vs Local Conventions / Product Assumptions**: An entire period in a single season with no changes or concessions is an illustration. Keep exact tenths of KRW for tier arithmetic. The examples below avoid fractional energy charges and stop before any component whose rate or rounding lacks complete primary evidence.

### 3.3 Eligibility, Exceptions & Exclusions

- S1: residential use includes eligible dwellings and residential officetels. Specified dormitory or group welfare facilities can opt in. The ≤3 kW route has exceptions for agricultural, street-light and temporary contracts. Separate qualifying geothermal installations use their own tariff. Confirm actual supply contract before applying low or high voltage.
- Exclude common-area allocations, special metering, partial or mixed seasons, welfare or family reductions, individual energy credits, TV, green premium and third-party charges. Do not infer eligibility from kWh alone.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

These are component checks for ordinary households without discounts. They are not authorizations for final invoice estimation.

1. **Case 1 (Low-voltage last first-block unit)**: January, 200 kWh → 910 + 200 × 120 + 200 × 5 = **KRW 25,910** including fuel, before climate, VAT and levy.
2. **Case 2 (Low-voltage second block)**: April, 300 kWh → 1,600 + 200 × 120 + 100 × 214.6 + 300 × 5 = **KRW 48,560** on the same basis.
3. **Case 3 (Summer endpoint)**: July, low voltage, 450 kWh → 1,600 + 300 × 120 + 150 × 214.6 = **KRW 69,790** basic plus energy only.
4. **Case 4 (Summer third block)**: August, low voltage, 460 kWh → 7,300 + 300 × 120 + 150 × 214.6 + 10 × 307.3 = **KRW 78,563** basic plus energy only.
5. **Case 5 (High voltage)**: October, 500 kWh → 6,060 + 200 × 105 + 200 × 174 + 100 × 242.3 + 500 × 5 = **KRW 88,590** including fuel, before climate, VAT and levy.

---

## 5. Uncertainties & Open Questions

- BLOCKED. Need the Q3 2026 final KEPCO adjustment, current climate/environment schedule, high-voltage summer and exceptional winter/summer bands above 1,000 kWh, minimum invoice rule and verified rounding for fractional energy, VAT, levy and settlement. KEPCO tariff and calculation pages could not be directly verified at https://online.kepco.co.kr/PRM004D00 and https://cyber.kepco.co.kr/ckepco/front/jsp/CY/D/C/CYDCHP00401.jsp . Indexed extracts alone do not establish the applicable 2026 edition.

- **Component reconciliation**. All five independently calculated components agree. The first, second and fifth checks include verified quarter-specific fuel. The July and August checks intentionally cover basic plus usage only. The default fund setting uses 27 per mille. Alternative historical fund rates and editable climate, fuel and season inputs are scenarios. The product expressly excludes welfare, multiple-child and medical concessions, solar net metering and television fees.
- **Unverified cases**. The product quotes KRW 400 for high-voltage zero consumption and KRW 250,030 for 1,001 high-voltage winter kWh under default adjustments. These are observed outputs only. Neither is a verified expected bill. Do not infer an implementation defect from the incomplete schedule.
- **Date scope**. Product metadata extends back to 1 July 2025. The engine accepts that date and both 2026 endpoints, rejects 30 June 2025 and 1 January 2027, and identifies 30 February 2026 as invalid. The evidence here is limited to 2026 and does not validate earlier dates.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | 2026 residential tariffs | `verified-enacted-in-force` | S1–S6 | Recorded official rates for independent review. |
| `2026-12-30` | Seasonal and adjustment gaps | `insufficient-evidence` | S1–S6 | Hold final totals. Require full tariff, adjustment and rounding notices. |
| `2026-12-30` | Older general-page example inconsistent with 2026 rates | `misread-or-false-alarm` | S1–S3 | Used the dated tables for energy prices. No product changes. |
