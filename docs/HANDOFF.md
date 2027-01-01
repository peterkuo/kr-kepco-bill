# Handoff (`kr-kepco-bill`)

- **Version**: `v003 · Beta` (local commit only; NO `git push` / NO publish)
- **Region / Class**: `(A)`-class `data-region="KR"` (`KR-11`, `Asia/Seoul`, `KRW`, UI `[ko, en]`, 18-language `tools/directory-names.json`)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`status: "confirmed"`, `checkedVersion: "v003"`)
- **Statutory Basis (`R0-VERIFIED`, Checked At `2027-01-01`)**:
  - **Active Law Window**: `2025-07-01` to `2027-03-31` (`reviewDue: "2027-04-01"`, `ruleSets[0].id: "kr-kepco-2027q1"`)
  - KEPCO Electric Supply Terms Annex 1 Residential LV & HV 3-Tier Progressive Tariff (`effective 2023-05-16`, frozen through `2027 Q1`; `https://online.kepco.co.kr/PRM004D00`): LV `910/1,600/7,300` & `120.0/214.6/307.3` (Super-User `>1,000 kWh`: `736.2`, LV min `1,000 KRW`), HV `730/1,260/6,060` & `105.0/174.0/242.3` (Super-User `>1,000 kWh`: `601.3`, HV `0 kWh` 50% Tier-1 basic `365 KRW` under §67(6)(1)), Summer Jul–Aug expanded slabs (`0–300 / 301–450 / >450 kWh`) for both LV & HV.
  - Climate & Environmental Charge `₩9.0/kWh` (unchanged through `2027 Q1`) + Quarterly Fuel Cost Adjustment `+₩5.0/kWh` verified for all 4 quarters of 2026 (Q1 `boardNo=2496`, Q2 `boardNo=2573`, Q3 `2026-06-22` freeze, Q4 `boardNo=2759`) and **2027 Q1** (`boardNo=2872`, 19th consecutive quarter at `+5.0` cap from `+12.9` calculated).
  - Electric Power Industry Basis Fund (`전기사업법 시행령 제36조`): `2.7%` (`27/1000`, effective `2025-07-01`, active through `2026–2027`), `FLOOR` to `₩10`; VAT `10%`, `HALF_UP` to `₩1`; Final monthly bill `FLOOR` to `₩10`.
- **Architecture**: `calculator-kit` descriptor (`tools/calculator-kit/descriptor.json`) with exact BigInt tenths-of-KRW arithmetic, 19 independent-hand-calculation Oracles (added `KR-KEPCO-19-HV-SUMMER-550KWH-EXPANDED`) + 8 R230 probes (`tools/oracles/index.json`).
- **MAINT-0101 Remediation (`v002` → `v003`, `2027-01-01`)**:
  - Fast-forwarded local `main` to `origin/main` (`8fbe9b4`, preserving `22a60be` `?` help dialog Share button and `v001` history) and preserved `calculator-kit` `calc-kit.css` (`44px` `#undoBtn`) + `calculator-kit.lock.json` updates.
  - Replaced `window.prompt()` fallback in `#helpShareApp` (`app.js`) with clean non-blocking `#copyFallbackBox` fallback (`stability-lint --strict` 0 error / 0 warn).
  - Upgraded `docs/LAW-SPEC.md` from `DRAFT` to `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS).
  - Rebuilt `offline.html` (`v003`) and passed all local gates (`check-law-spec --require-r0-verified`, `verify-calc-app`, `tools/verify.mjs`, `stability-lint --strict`, `stability-smoke`).
- **Status**: Local commit completed; lock released; **NO `git push` / NO publish / NO `directory-queue` submission**. Ready for **Codex ThinkTank-2 / Maintenance Control / Independent Verification Center** re-verification.
