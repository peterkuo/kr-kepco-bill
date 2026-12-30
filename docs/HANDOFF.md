# Handoff (`kr-kepco-bill`)

- **Version**: `v001 · Beta`
- **Region / Class**: `(A)`-class `data-region="KR"` (`KR-11`, `Asia/Seoul`, `KRW`, UI `[ko, en]`, 18-language `tools/directory-names.json`)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`status: "confirmed"`, `checkedVersion: "v001"`)
- **Statutory Basis**:
  - KEPCO Residential Low-Voltage & High-Voltage 3-Tier Progressive Tariff (`effective 2023-05-16`, unchanged through `2026`, `https://online.kepco.co.kr/PRM004D00`)
  - Electric Power Industry Basis Fund reduced `3.7% -> 3.2% (2024-07-01) -> 2.7% (2025-07-01)` (`LAW_META.effectiveFrom: "2025-07-01"`, `effectiveTo: "2026-12-31"`, `reviewDue: "2027-01-01"`)
  - Climate & Environmental Charge `₩9.0/kWh`, 2026 Q4 Fuel Cost Adjustment `+₩5.0/kWh`
- **Architecture**: `calculator-kit` descriptor (`tools/calculator-kit/descriptor.json`) with exact BigInt tenths-of-KRW arithmetic, 17 independent-hand-calculation Oracles + 8 R230 probes (`tools/oracles/index.json`).
- **Status**: Lock held open (`ID: 10252`) pending parent review / Codex R1 verification; no commit or push performed.

- **Codex R2 Audit**: PASS (96/100, 0 P0 / 0 P1) — KEPCO LV/HV tariffs, 2.7% Basis Fund, HV 0 kWh 50% basic charge (₩400), CSV export & 18/18 Oracles verified. Ready for GH 發布員 single-line repo creation & GitHub Pages publish.

