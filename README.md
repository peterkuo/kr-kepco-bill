# 한전(KEPCO) 주택용 전기요금 계산기 (`kr-kepco-bill`)

South Korea KEPCO 2026–2027 Q1 Residential Low-Voltage / High-Voltage 3-Tier Progressive Electricity Bill Calculator (`v003 · Beta`, `(A)`-class `data-region="KR"`, `KR-11`, `Asia/Seoul`, `KRW`, UI `[ko, en]`).

## Features
- **Low-Voltage (`주택용 저압`) & High-Voltage (`주택용 고압`)** 3-tier progressive tariffs (`2023-05-16` schedule maintained through `2027 Q1`) with side-by-side comparison.
- **Summer (Jul 1 – Aug 31) Expanded Tiers** (`0–300` / `301–450` / `>450` kWh) vs **Other / Winter Tiers** (`0–200` / `201–400` / `>400` kWh).
- **Super-User Surcharge (`>1,000` kWh in Jul–Aug & Dec–Feb)**: `₩736.2/kWh` (LV) / `₩601.3/kWh` (HV).
- **Climate & Environmental Charge (`₩9.0/kWh`)** + **Fuel Cost Adjustment (`+₩5.0/kWh`, `-5.0` to `+5.0` editable)**.
- **Statutory Taxes & Rounding (Exact BigInt)**:
  - Usage & Climate sub-items: `FLOOR` to `₩1`; signed Fuel Cost Adjustment: `TRUNC` toward zero (`원미만 절사`) to `₩1`
  - Low-Voltage Monthly Minimum Charge: `₩1,000`; High-Voltage `0 kWh`: `50%` of Tier-1 basic charge (`₩365` → `₩400` final bill)
  - VAT (`10%`): `HALF_UP` to `₩1`
  - Electric Power Industry Basis Fund (`2.7%` effective `2025-07-01`, with `3.2%` / `3.7%` historical compare): `FLOOR` to `₩10`
  - Final Monthly Bill: `FLOOR` to `₩10`
- 100% offline, default-deny Share privacy, localized CSV export (`ko` / `en`), clean A4 print, and standalone `offline.html`.

## Official Sources
- KEPCO Electric Supply Terms Annex 1 Residential Tariff Schedule (`https://online.kepco.co.kr/PRM004D00`)
- MOTIE Electric Power Industry Basis Fund 2.7% Reduction effective `2025-07-01` (`motie.go.kr` / `korea.kr`)
