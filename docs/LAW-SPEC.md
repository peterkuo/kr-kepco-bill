# LAW-SPEC — `kr-kepco-bill` (`South Korea` `2026–2027 Q1`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `kr-kepco-bill`
- **Primary Model / Region**: `M02` · `KR` (`timeZone`: `Asia/Seoul`)
- **Active Law Window**: `2025-07-01` to `2027-03-31` (`reviewDue`: `2027-04-01`)
- **R0 Status**: `R0-VERIFIED`（Checked At: `2027-01-01`）
- **Rule pin**: `KR.KEPCO.2027Q1.v1` / residential LV & HV 3-tier progressive tariff (`2023-05-16` schedule unchanged through Q1 2027), Climate & Environmental Charge (`9.0 KRW/kWh`), Quarterly Fuel Cost Adjustment (`+5.0 KRW/kWh` verified for 2026 Q1–Q4 and 2027 Q1), VAT (`10%`, `HALF_UP` to `1 KRW`), Electric Power Industry Basis Fund (`2.7%` effective `2025-07-01`, `FLOOR` to `10 KRW`), and final monthly bill (`FLOOR` to `10 KRW`).
- **Scope**: Standard KEPCO ordinary residential monthly metering (`주택용 저압` and `주택용 고압`) in South Korea. Excludes welfare/family/multi-child/medical-device discounts, solar net-metering offsets, TOU pilot tariffs, and KBS TV license fee (`2,500 KRW/mo`).

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Ministry of Government Legislation (법제처), Household Energy Life Law (`생활법령정보`), KEPCO Electric Supply Terms §§56, 67, Annex 1, and 2.7% Electric Power Industry Basis Fund | `2025-07-01` – `2027-03-31` | `in-force` | `https://www.easylaw.go.kr/CSP/csp1/lifeLawDetail/getLifeLawDetail.do?csmfldSeq=1008&itrfldNo=2&itritmNo=1&itrrlNo=1` |
| S2 | Ministry of Government Legislation (법제처), Issue Q&A 407, Seasonal residential progressive tiers and surcharge structure | `2025-07-01` – `2027-03-31` | `in-force` | `https://www.easylaw.go.kr/CSP/csp2/issueQa/getIssueQaDetail.do?issueqaSeq=407&lang=ko` |
| S3 | National Law Information Center (국가법령정보센터), Enforcement Decree of the Electric Utility Act (`전기사업법 시행령` Art. 36, amended `2024-06-04`): Electric Power Industry Basis Fund rate `27/1000` (`2.7%`) effective `2025-07-01` | `2025-07-01` – `2027-03-31` | `in-force` | `https://www.law.go.kr/법령/전기사업법시행령/제36조` |
| S4 | KEPCO ON (`한국전력공사`), Electric Supply Terms Annex 1 Residential LV & HV Tariff Schedule (`기본공급약관 별표1`, effective `2023-05-16`, unchanged through `2027-03-31`), Climate Charge `9.0 KRW/kWh`, Super-User `>1,000 kWh`, LV Minimum Charge `1,000 KRW`, HV 0 kWh 50% basic charge (§67(6)(1)), and statutory rounding rules | `2025-07-01` – `2027-03-31` | `in-force` | `https://online.kepco.co.kr/PRM004D00` |
| S5 | KEPCO (`한국전력공사`), 2026 Q1 Final Fuel Cost Adjustment Notice (`+5.0 KRW/kWh`, published `2025-12-22`) | `2026-01-01` – `2026-03-31` | `in-force` | `https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2496` |
| S6 | KEPCO (`한국전력공사`), 2026 Q2 Final Fuel Cost Adjustment Notice (`+5.0 KRW/kWh`, published `2026-03-23`) | `2026-04-01` – `2026-06-30` | `in-force` | `https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2573` |
| S7 | KEPCO (`한국전력공사`), 2026 Q4 Final Fuel Cost Adjustment Notice (`+5.0 KRW/kWh` capped from `+7.3`, published `2026-09-21`; 2026 Q3 also maintained at `+5.0 KRW/kWh` per `2026-06-22` KEPCO announcement) | `2026-07-01` – `2026-12-31` | `in-force` | `https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2759` |
| S8 | KEPCO (`한국전력공사`), 2027 Q1 Final Fuel Cost Adjustment Notice (`2027년 1분기 연료비조정단가 산정내역`: `+5.0 KRW/kWh` capped from `+12.9`, 19th consecutive quarter at `+5.0` cap; base tariff and `9.0 KRW/kWh` climate charge unchanged) | `2027-01-01` – `2027-03-31` | `in-force` | `https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2872` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

All amounts in KRW for one residential contract over a full monthly billing period (`S1`–`S8`).

| Band | Other / Winter (Mar–Jun, Sep–Nov, Dec–Feb), kWh | Summer (Jul 1 – Aug 31), kWh | LV Basic (KRW) | LV Energy (KRW/kWh) | HV Basic (KRW) | HV Energy (KRW/kWh) |
|---|---|---|---:|---:|---:|---:|
| Tier 1 | `0–200` | `0–300` | `910` | `120.0` | `730` | `105.0` |
| Tier 2 | `201–400` | `301–450` | `1,600` | `214.6` | `1,260` | `174.0` |
| Tier 3 | `401–1,000` (or `>400` in Other) | `451–1,000` | `7,300` | `307.3` | `6,060` | `242.3` |
| Super-User (Summer Jul–Aug & Winter Dec–Feb only) | `>1,000` (Winter) | `>1,000` (Summer) | `7,300` | `736.2` | `6,060` | `601.3` |

- **Summer Expanded Tiers (`하계 누진 구간 확대`)**: July 1 through August 31 inclusive (`0–300` / `301–450` / `>450 kWh`), applying identically to both Low-Voltage (`주택용 저압`) and High-Voltage (`주택용 고압`) (`S2`, `S4`).
- **Super-User Surcharge (`슈퍼유저 요금`)**: Applies to consumption exceeding `1,000 kWh/month` during Summer (Jul–Aug) and Winter (Dec–Feb) only: `736.2 KRW/kWh` (LV) and `601.3 KRW/kWh` (HV); Tier 3 basic charge remains `7,300 KRW` (LV) / `6,060 KRW` (HV) (`S4`).
- **Climate & Environmental Charge (`기후환경요금`)**: `9.0 KRW/kWh` across all residential tiers (unchanged from 2023 through `2027-03-31`, `S4`, `S8`).
- **Quarterly Fuel Cost Adjustment (`연료비조정단가`)**: Statutory quarterly band `-5.0` to `+5.0 KRW/kWh`. Verified `+5.0 KRW/kWh` for 2026 Q1 (`S5`), 2026 Q2 (`S6`), 2026 Q3 (`2026-06-22` freeze), 2026 Q4 (`S7`), and 2027 Q1 (`S8`).
- **Minimum Monthly Charge & Zero-Usage Rules (`S4`)**:
  - Low-Voltage (`주택용 저압`): Monthly minimum charge of `1,000 KRW` applies when `Basic + Usage < 1,000 KRW` (including `0 kWh`, where Tier-1 basic `910 KRW < 1,000 KRW`).
  - High-Voltage (`주택용 고압`): Not subject to the LV `1,000 KRW` minimum charge; under KEPCO Electric Supply Terms §67(6)(1) (`사용전력량이 없는 월에는 기본요금의 50%를 감액합니다. 다만, 최저요금을 적용하는 주택용전력은 제외합니다`), `0 kWh` bills 50% of Tier-1 basic charge (`730 × 50% = 365 KRW`).
- **Taxes & Statutory Levies (`S1`, `S3`, `S4`)**:
  - **VAT (`부가가치세`)**: `10%` of pre-tax Electricity Subtotal.
  - **Electric Power Industry Basis Fund (`전력산업기반기금`)**: `2.7%` (`27/1000`) of pre-tax Electricity Subtotal effective `2025-07-01` under `전기사업법 시행령 제36조` (reduced from `3.7%` → `3.2%` on `2024-07-01` → `2.7%` on `2025-07-01`; historical `3.2%` and `3.7%` rates retained as selectable comparison modes).

### 3.2 Formula, Calculation Order & Statutory Rounding

1. **Energy Usage Charge (`전력량요금`)**: Compute exact progressive sum across applicable seasonal slabs in tenths of KRW (`0.1 KRW`), then `FLOOR` to `1 KRW` (`원 미만 절사`).
2. **Basic Charge (`기본요금`)**: Single slab basic charge for the highest slab reached by total kWh (or `365 KRW` for HV `0 kWh`).
3. **LV Minimum Charge Floor (`최저요금`)**: For Low-Voltage only, `BasePlusUsage = max(1,000, Basic + Usage)`. For High-Voltage, `BasePlusUsage = Basic + Usage`.
4. **Climate & Fuel Adjustments**:
   - `ClimateCharge = FLOOR(kWh × climateRate)` to `1 KRW` (`원 미만 절사`).
   - `FuelAdjCharge = TRUNC(kWh × fuelAdjRate)` toward zero to `1 KRW` (`원 미만 절사`).
5. **Pre-Tax Electricity Subtotal (`전기요금계`)**: `Subtotal = max(0, BasePlusUsage + ClimateCharge + FuelAdjCharge)`.
6. **VAT (`부가가치세`, 10%)**: `VAT = HALF_UP(Subtotal × 10 / 100)` to `1 KRW` (`원 미만 4사5입`).
7. **Electric Power Industry Basis Fund (`전력산업기반기금`, 2.7%)**: `Fund = FLOOR(Subtotal × 27 / 1000 / 10) × 10` (`10원 미만 절사`).
8. **Final Monthly Bill (`최종 청구금액`)**: `FinalBill = FLOOR((Subtotal + VAT + Fund) / 10) × 10` (`10원 미만 절사`, National Treasury Management Act & KEPCO Electric Supply Terms).
9. **Statutory Rules vs Product Assumptions**: Models a full single-season monthly billing cycle with whole integer `kWh` (`0–20,000`) using exact BigInt arithmetic in tenths of KRW. Editable climate/fuel rates and historical Basis Fund toggles (`3.2%`, `3.7%`) are provided for scenario/bill comparison while defaulting to the in-force `2026–2027 Q1` statutory values (`9.0`, `+5.0`, `2.7%`).

### 3.3 Eligibility, Exceptions & Exclusions

- Eligible contracts: Residential Low-Voltage (`주택용 저압`, detached houses/villas/small dwellings ≤3 kW or residential low-voltage service) and Residential High-Voltage (`주택용 고압`, apartment complexes with high-voltage transformer service).
- Exclusions: Welfare/large-family/multi-child/newborn/medical-device discounts, solar net-metering offsets, mixed-season pro-rata billing, apartment common-area allocations, TOU pilot tariffs, and KBS TV license fee (`2,500 KRW/month`, billed separately).

---

## 4. Independent Ground-Truth Spot Checks（獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text independently of runtime code:

1. **Case 1 — LV Ordinary 350 kWh (2026–2027 Q1 defaults: Climate 9.0, Fuel +5.0, Fund 2.7%)**: Basic `1,600` + Energy (`200 × 120.0 + 150 × 214.6 = 56,190`) + Climate `3,150` + Fuel `1,750` = Subtotal `62,690`; VAT (10% HALF_UP) `6,269` + Fund (2.7% FLOOR 10) `1,690` = `70,649` → **Final Bill: KRW 70,640**.
2. **Case 2 — HV Summer 550 kWh (HV Summer expanded slabs 0–300 / 301–450 / >450)**: Basic `6,060` + Energy (`300 × 105.0 + 150 × 174.0 + 100 × 242.3 = 81,830`) + Climate `4,950` + Fuel `2,750` = Subtotal `95,590`; VAT (10% HALF_UP) `9,559` + Fund (2.7% FLOOR 10) `2,580` = `107,729` → **Final Bill: KRW 107,720**.
3. **Case 3 — LV Summer Super-User 1,050 kWh (>1,000 kWh at 736.2 KRW/kWh)**: Basic `7,300` + Energy (`300 × 120.0 + 150 × 214.6 + 550 × 307.3 + 50 × 736.2 = 274,015`) + Climate `9,450` + Fuel `5,250` = Subtotal `296,015`; VAT (10% HALF_UP) `29,602` + Fund (2.7% FLOOR 10) `7,990` = `333,607` → **Final Bill: KRW 333,600**.
4. **Case 4 — HV Winter Super-User 1,100 kWh (>1,000 kWh at 601.3 KRW/kWh)**: Basic `6,060` + Energy (`200 × 105.0 + 200 × 174.0 + 600 × 242.3 + 100 × 601.3 = 261,310`) + Climate `9,900` + Fuel `5,500` = Subtotal `282,770`; VAT (10% HALF_UP) `28,277` + Fund (2.7% FLOOR 10) `7,630` = `318,677` → **Final Bill: KRW 318,670**.
5. **Case 5 — Zero-Usage Statutory Boundaries (LV 0 kWh vs HV 0 kWh)**: LV `0 kWh` applies monthly minimum `1,000` + VAT `100` + Fund `20` → **KRW 1,120**; HV `0 kWh` applies 50% of Tier-1 basic (`730 × 50% = 365`) + VAT `37` + Fund `0` = `402` → **KRW 400**.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | 2026 residential tariffs initial backfill | `verified-enacted-in-force` | S1–S7 | Recorded official 2026 LV/HV base rates and Q1/Q2/Q4 fuel adjustments. |
| `2026-12-30` | Older general-page example inconsistent with 2026 rates | `misread-or-false-alarm` | S1–S4 | Used dated 2023-05-16 tariff schedule; no product changes. |
| `2027-01-01` | 2026 Q3 & 2027 Q1 fuel adjustment (`+5.0 KRW/kWh` freeze), HV summer slabs, Super-User (`736.2` / `601.3`), Climate (`9.0`), Basis Fund (`2.7%`), LV minimum (`1,000`), HV `0 kWh` 50% basic (`365`), and statutory rounding verified | `verified-enacted-in-force` | S1–S8 | Upgraded `docs/LAW-SPEC.md` from `DRAFT` to `R0-VERIFIED`; extended active window to `2027-03-31` (`reviewDue: 2027-04-01`); added HV Summer 550 kWh Oracle (`KR-KEPCO-19`); bumped app to `v003`. |
