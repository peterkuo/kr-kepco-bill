'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "kr-kepco-bill",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "KR",
    "jurisdiction": "KR-11",
    "taxYear": 2027,
    "effectiveFrom": "2025-07-01",
    "effectiveTo": "2027-03-31",
    "reviewDue": "2027-04-01",
    "authority": "Korea Electric Power Corporation (KEPCO · 한국전력공사) · MOTIE (산업통상자원부)",
    "officialUrl": "https://online.kepco.co.kr/PRM004D00",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Seoul",
    "sources": [
      "KEPCO Electric Supply Terms Annex 1 Residential Tariff Schedule (online.kepco.co.kr/PRM004D00, effective 2023-05-16 and maintained through 2027 Q1): Low-Voltage Basic Charge KRW 910 / 1,600 / 7,300 & Usage KRW 120.0 / 214.6 / 307.3/kWh (Super-User >1,000 kWh Jul-Aug & Dec-Feb: KRW 736.2/kWh; Monthly Minimum Charge KRW 1,000); High-Voltage Basic Charge KRW 730 / 1,260 / 6,060 & Usage KRW 105.0 / 174.0 / 242.3/kWh (Super-User: KRW 601.3/kWh; 0 kWh bills 50% Tier-1 basic charge KRW 365 under §67(6)(1)); Summer Jul 1 - Aug 31 expanded tiers (0-300 / 301-450 / >450 kWh)",
      "KEPCO Climate & Environmental Charge (KRW 9.0/kWh) and Quarterly Fuel Cost Adjustment (2026 Q1-Q4 & 2027 Q1 cap +KRW 5.0/kWh per KEPCO Notice boardNo=2872, statutory band -5.0 to +5.0 KRW/kWh)",
      "Electric Utility Act Enforcement Decree Art. 36 (law.go.kr): Electric Power Industry Basis Fund reduced from 3.7% to 3.2% (2024-07-01) and to 2.7% (2025-07-01, active in 2026-2027), FLOOR to 10 KRW; Value Added Tax Act 10% VAT HALF_UP to 1 KRW; Final monthly bill FLOOR to 10 KRW"
    ],
    "exclusions": [
      "Models KEPCO Residential Low-Voltage and High-Voltage standard 3-tier progressive tariffs; excludes KBS TV license fee (KRW 2,500/mo), welfare/large-family/multi-child/medical-device discounts, solar net-metering offsets, and TOU pilot tariffs"
    ],
    "assumptions": [
      "All calculations use exact BigInt arithmetic in tenths of KRW (0.1 KRW) with statutory KEPCO rounding: usage & climate charges FLOOR to 1 KRW, signed fuel adjustment TRUNC toward zero to 1 KRW (원미만 절사), VAT 10% HALF_UP to 1 KRW, Electric Power Industry Basis Fund FLOOR to 10 KRW, and final monthly bill FLOOR to 10 KRW"
    ]
  },
  "ruleSets": [
    {
      "id": "kr-kepco-2027q1",
      "from": "2025-07-01",
      "toExclusive": "2027-04-01",
      "paramsRef": "kr2026"
    }
  ],
  "format": {
    "currency": "KRW",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyKwh",
      "type": "integer",
      "min": "0",
      "max": "20000",
      "default": "350",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "voltageType",
      "type": "enum",
      "options": [
        "low",
        "high"
      ],
      "default": "low",
      "privacy": "public",
      "required": true
    },
    {
      "id": "season",
      "type": "enum",
      "options": [
        "other",
        "summer",
        "winter"
      ],
      "default": "other",
      "privacy": "public",
      "required": true
    },
    {
      "id": "climateRateKrw",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "500",
      "default": "9.0",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "fuelAdjKrw",
      "type": "decimal",
      "scale": 1,
      "min": "-50",
      "max": "50",
      "default": "5.0",
      "signed": true,
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "fundRateMode",
      "type": "enum",
      "options": [
        "y2025_27",
        "y2024_32",
        "legacy_37"
      ],
      "default": "y2025_27",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "single-180",
      "kind": "synthetic",
      "values": {
        "monthlyKwh": "180",
        "voltageType": "low",
        "season": "other",
        "climateRateKrw": "9.0",
        "fuelAdjKrw": "5.0",
        "fundRateMode": "y2025_27"
      }
    },
    {
      "id": "family-350",
      "kind": "synthetic",
      "values": {
        "monthlyKwh": "350",
        "voltageType": "low",
        "season": "other",
        "climateRateKrw": "9.0",
        "fuelAdjKrw": "5.0",
        "fundRateMode": "y2025_27"
      }
    },
    {
      "id": "summer-ac-550",
      "kind": "synthetic",
      "values": {
        "monthlyKwh": "550",
        "voltageType": "low",
        "season": "summer",
        "climateRateKrw": "9.0",
        "fuelAdjKrw": "5.0",
        "fundRateMode": "y2025_27"
      }
    },
    {
      "id": "apt-high-420",
      "kind": "synthetic",
      "values": {
        "monthlyKwh": "420",
        "voltageType": "high",
        "season": "other",
        "climateRateKrw": "9.0",
        "fuelAdjKrw": "5.0",
        "fundRateMode": "y2025_27"
      }
    }
  ],
  "params": {
    "kr2026": {
      "maxKwh": "20000",
      "maxClimateTenths": "500",
      "minFuelTenths": "-50",
      "maxFuelTenths": "50",
      "minMonthlyChargeKrw": "1000",
      "vatRatePct": "10",
      "superUserCapKwh": "1000",
      "lowBasicT1": "910",
      "lowBasicT2": "1600",
      "lowBasicT3": "7300",
      "highBasicT1": "730",
      "highZeroBasicKrw": "365",
      "highBasicT2": "1260",
      "highBasicT3": "6060",
      "lowOtherTiers": [
        {
          "upTo": "200",
          "rateNum": "1200"
        },
        {
          "upTo": "400",
          "rateNum": "2146"
        },
        {
          "upTo": null,
          "rateNum": "3073"
        }
      ],
      "lowSummerTiers": [
        {
          "upTo": "300",
          "rateNum": "1200"
        },
        {
          "upTo": "450",
          "rateNum": "2146"
        },
        {
          "upTo": "1000",
          "rateNum": "3073"
        },
        {
          "upTo": null,
          "rateNum": "7362"
        }
      ],
      "lowWinterTiers": [
        {
          "upTo": "200",
          "rateNum": "1200"
        },
        {
          "upTo": "400",
          "rateNum": "2146"
        },
        {
          "upTo": "1000",
          "rateNum": "3073"
        },
        {
          "upTo": null,
          "rateNum": "7362"
        }
      ],
      "highOtherTiers": [
        {
          "upTo": "200",
          "rateNum": "1050"
        },
        {
          "upTo": "400",
          "rateNum": "1740"
        },
        {
          "upTo": null,
          "rateNum": "2423"
        }
      ],
      "highSummerTiers": [
        {
          "upTo": "300",
          "rateNum": "1050"
        },
        {
          "upTo": "450",
          "rateNum": "1740"
        },
        {
          "upTo": "1000",
          "rateNum": "2423"
        },
        {
          "upTo": null,
          "rateNum": "6013"
        }
      ],
      "highWinterTiers": [
        {
          "upTo": "200",
          "rateNum": "1050"
        },
        {
          "upTo": "400",
          "rateNum": "1740"
        },
        {
          "upTo": "1000",
          "rateNum": "2423"
        },
        {
          "upTo": null,
          "rateNum": "6013"
        }
      ],
      "fundRates": {
        "y2025_27": {
          "permille": "27"
        },
        "y2024_32": {
          "permille": "32"
        },
        "legacy_37": {
          "permille": "37"
        }
      },
      "seasonCaps": {
        "other": {
          "t1Cap": "200",
          "t2Cap": "400",
          "hasSuperUser": "0"
        },
        "summer": {
          "t1Cap": "300",
          "t2Cap": "450",
          "hasSuperUser": "1"
        },
        "winter": {
          "t1Cap": "200",
          "t2Cap": "400",
          "hasSuperUser": "1"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedKwh",
      "op": "round.clamp",
      "args": [
        "$in.monthlyKwh"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxKwh",
      "errorField": "monthlyKwh"
    },
    {
      "id": "checkedClimateTenths",
      "op": "round.clamp",
      "args": [
        "$in.climateRateKrw"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxClimateTenths",
      "errorField": "climateRateKrw"
    },
    {
      "id": "checkedFuelTenths",
      "op": "round.clamp",
      "args": [
        "$in.fuelAdjKrw"
      ],
      "hardMin": "$p.minFuelTenths",
      "hardMax": "$p.maxFuelTenths",
      "errorField": "fuelAdjKrw"
    },
    {
      "id": "isLowVoltage",
      "op": "logic.eq",
      "args": [
        "$in.voltageType",
        "low"
      ]
    },
    {
      "id": "isSummer",
      "op": "logic.eq",
      "args": [
        "$in.season",
        "summer"
      ]
    },
    {
      "id": "isWinter",
      "op": "logic.eq",
      "args": [
        "$in.season",
        "winter"
      ]
    },
    {
      "id": "t1CapKwh",
      "op": "lookup.exact",
      "args": [
        "$p.seasonCaps",
        "$in.season"
      ],
      "field": "t1Cap"
    },
    {
      "id": "t2CapKwh",
      "op": "lookup.exact",
      "args": [
        "$p.seasonCaps",
        "$in.season"
      ],
      "field": "t2Cap"
    },
    {
      "id": "hasSuperUserFlag",
      "op": "lookup.exact",
      "args": [
        "$p.seasonCaps",
        "$in.season"
      ],
      "field": "hasSuperUser"
    },
    {
      "id": "hasSuperUser",
      "op": "logic.eq",
      "args": [
        "$n.hasSuperUserFlag",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "fundPermille",
      "op": "lookup.exact",
      "args": [
        "$p.fundRates",
        "$in.fundRateMode"
      ],
      "field": "permille"
    },
    {
      "id": "inTier1",
      "op": "logic.lte",
      "args": [
        "$n.checkedKwh",
        "$n.t1CapKwh"
      ]
    },
    {
      "id": "inTier2",
      "op": "logic.lte",
      "args": [
        "$n.checkedKwh",
        "$n.t2CapKwh"
      ]
    },
    {
      "id": "gt1000",
      "op": "logic.gt",
      "args": [
        "$n.checkedKwh",
        "$p.superUserCapKwh"
      ]
    },
    {
      "id": "isSuperUser",
      "op": "logic.if",
      "args": [
        "$n.hasSuperUser",
        "$n.gt1000",
        false
      ]
    },
    {
      "id": "tier3OrSuperCode",
      "op": "logic.if",
      "args": [
        "$n.isSuperUser",
        {
          "int": "4"
        },
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "tier2PlusCode",
      "op": "logic.if",
      "args": [
        "$n.inTier2",
        {
          "int": "2"
        },
        "$n.tier3OrSuperCode"
      ]
    },
    {
      "id": "topTierCode",
      "op": "logic.if",
      "args": [
        "$n.inTier1",
        {
          "int": "1"
        },
        "$n.tier2PlusCode"
      ]
    },
    {
      "id": "tier1Kwh",
      "op": "math.min",
      "args": [
        "$n.checkedKwh",
        "$n.t1CapKwh"
      ]
    },
    {
      "id": "afterT1Raw",
      "op": "math.sub",
      "args": [
        "$n.checkedKwh",
        "$n.t1CapKwh"
      ]
    },
    {
      "id": "afterT1Pos",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.afterT1Raw"
      ]
    },
    {
      "id": "t2Width",
      "op": "math.sub",
      "args": [
        "$n.t2CapKwh",
        "$n.t1CapKwh"
      ]
    },
    {
      "id": "tier2Kwh",
      "op": "math.min",
      "args": [
        "$n.afterT1Pos",
        "$n.t2Width"
      ]
    },
    {
      "id": "afterT2Raw",
      "op": "math.sub",
      "args": [
        "$n.checkedKwh",
        "$n.t2CapKwh"
      ]
    },
    {
      "id": "afterT2Pos",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.afterT2Raw"
      ]
    },
    {
      "id": "after1000Raw",
      "op": "math.sub",
      "args": [
        "$n.checkedKwh",
        "$p.superUserCapKwh"
      ]
    },
    {
      "id": "after1000Pos",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.after1000Raw"
      ]
    },
    {
      "id": "superUserKwh",
      "op": "logic.if",
      "args": [
        "$n.hasSuperUser",
        "$n.after1000Pos",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tier3Kwh",
      "op": "math.sub",
      "args": [
        "$n.afterT2Pos",
        "$n.superUserKwh"
      ]
    },
    {
      "id": "lowUsageOther",
      "op": "tier.progressive",
      "args": [
        "$n.checkedKwh",
        "$p.lowOtherTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "lowUsageSummer",
      "op": "tier.progressive",
      "args": [
        "$n.checkedKwh",
        "$p.lowSummerTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "lowUsageWinter",
      "op": "tier.progressive",
      "args": [
        "$n.checkedKwh",
        "$p.lowWinterTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "lowUsageNonSummer",
      "op": "logic.if",
      "args": [
        "$n.isWinter",
        "$n.lowUsageWinter",
        "$n.lowUsageOther"
      ]
    },
    {
      "id": "lowUsageKrw",
      "op": "logic.if",
      "args": [
        "$n.isSummer",
        "$n.lowUsageSummer",
        "$n.lowUsageNonSummer"
      ]
    },
    {
      "id": "highUsageOther",
      "op": "tier.progressive",
      "args": [
        "$n.checkedKwh",
        "$p.highOtherTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "highUsageSummer",
      "op": "tier.progressive",
      "args": [
        "$n.checkedKwh",
        "$p.highSummerTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "highUsageWinter",
      "op": "tier.progressive",
      "args": [
        "$n.checkedKwh",
        "$p.highWinterTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "highUsageNonSummer",
      "op": "logic.if",
      "args": [
        "$n.isWinter",
        "$n.highUsageWinter",
        "$n.highUsageOther"
      ]
    },
    {
      "id": "highUsageKrw",
      "op": "logic.if",
      "args": [
        "$n.isSummer",
        "$n.highUsageSummer",
        "$n.highUsageNonSummer"
      ]
    },
    {
      "id": "lowBasic23",
      "op": "logic.if",
      "args": [
        "$n.inTier2",
        "$p.lowBasicT2",
        "$p.lowBasicT3"
      ]
    },
    {
      "id": "lowBasicKrw",
      "op": "logic.if",
      "args": [
        "$n.inTier1",
        "$p.lowBasicT1",
        "$n.lowBasic23"
      ]
    },
    {
      "id": "highBasic23",
      "op": "logic.if",
      "args": [
        "$n.inTier2",
        "$p.highBasicT2",
        "$p.highBasicT3"
      ]
    },
    {
      "id": "highBasicKrw",
      "op": "logic.if",
      "args": [
        "$n.inTier1",
        "$p.highBasicT1",
        "$n.highBasic23"
      ]
    },
    {
      "id": "isZeroKwh",
      "op": "logic.eq",
      "args": [
        "$n.checkedKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "highBasicEffKrw",
      "op": "logic.if",
      "args": [
        "$n.isZeroKwh",
        "$p.highZeroBasicKrw",
        "$n.highBasicKrw"
      ]
    },
    {
      "id": "basicChargeKrw",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.lowBasicKrw",
        "$n.highBasicEffKrw"
      ]
    },
    {
      "id": "usageChargeKrw",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.lowUsageKrw",
        "$n.highUsageKrw"
      ]
    },
    {
      "id": "climateChargeKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.checkedClimateTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "fuelAdjChargeKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.checkedFuelTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "lowRawBaseUsage",
      "op": "math.add",
      "args": [
        "$n.lowBasicKrw",
        "$n.lowUsageKrw"
      ]
    },
    {
      "id": "lowBaseUsageKrw",
      "op": "math.max",
      "args": [
        "$p.minMonthlyChargeKrw",
        "$n.lowRawBaseUsage"
      ]
    },
    {
      "id": "lowWithClimate",
      "op": "math.add",
      "args": [
        "$n.lowBaseUsageKrw",
        "$n.climateChargeKrw"
      ]
    },
    {
      "id": "lowRawSubtotal",
      "op": "math.add",
      "args": [
        "$n.lowWithClimate",
        "$n.fuelAdjChargeKrw"
      ]
    },
    {
      "id": "lowSubtotalKrw",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.lowRawSubtotal"
      ]
    },
    {
      "id": "lowVatKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.lowSubtotalKrw",
        "$p.vatRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lowFundTens",
      "op": "math.mulDivRound",
      "args": [
        "$n.lowSubtotalKrw",
        "$n.fundPermille",
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "lowFundKrw",
      "op": "math.mul",
      "args": [
        "$n.lowFundTens",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "lowSubPlusVat",
      "op": "math.add",
      "args": [
        "$n.lowSubtotalKrw",
        "$n.lowVatKrw"
      ]
    },
    {
      "id": "lowPreFloor",
      "op": "math.add",
      "args": [
        "$n.lowSubPlusVat",
        "$n.lowFundKrw"
      ]
    },
    {
      "id": "lowFinalTens",
      "op": "math.divRound",
      "args": [
        "$n.lowPreFloor",
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "lowFinalBillKrw",
      "op": "math.mul",
      "args": [
        "$n.lowFinalTens",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "highRawBaseUsage",
      "op": "math.add",
      "args": [
        "$n.highBasicEffKrw",
        "$n.highUsageKrw"
      ]
    },
    {
      "id": "highBaseUsageKrw",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.highRawBaseUsage"
      ]
    },
    {
      "id": "highWithClimate",
      "op": "math.add",
      "args": [
        "$n.highBaseUsageKrw",
        "$n.climateChargeKrw"
      ]
    },
    {
      "id": "highRawSubtotal",
      "op": "math.add",
      "args": [
        "$n.highWithClimate",
        "$n.fuelAdjChargeKrw"
      ]
    },
    {
      "id": "highSubtotalKrw",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.highRawSubtotal"
      ]
    },
    {
      "id": "highVatKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.highSubtotalKrw",
        "$p.vatRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "highFundTens",
      "op": "math.mulDivRound",
      "args": [
        "$n.highSubtotalKrw",
        "$n.fundPermille",
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "highFundKrw",
      "op": "math.mul",
      "args": [
        "$n.highFundTens",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "highSubPlusVat",
      "op": "math.add",
      "args": [
        "$n.highSubtotalKrw",
        "$n.highVatKrw"
      ]
    },
    {
      "id": "highPreFloor",
      "op": "math.add",
      "args": [
        "$n.highSubPlusVat",
        "$n.highFundKrw"
      ]
    },
    {
      "id": "highFinalTens",
      "op": "math.divRound",
      "args": [
        "$n.highPreFloor",
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "highFinalBillKrw",
      "op": "math.mul",
      "args": [
        "$n.highFinalTens",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "rawBasePlusUsageKrw",
      "op": "math.add",
      "args": [
        "$n.basicChargeKrw",
        "$n.usageChargeKrw"
      ]
    },
    {
      "id": "lowBelowMin",
      "op": "logic.lt",
      "args": [
        "$n.lowRawBaseUsage",
        "$p.minMonthlyChargeKrw"
      ]
    },
    {
      "id": "minChargeAppliedFlag",
      "op": "logic.and",
      "args": [
        "$n.isLowVoltage",
        "$n.lowBelowMin"
      ]
    },
    {
      "id": "minChargeApplied",
      "op": "logic.if",
      "args": [
        "$n.minChargeAppliedFlag",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "basePlusUsageKrw",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.lowBaseUsageKrw",
        "$n.highBaseUsageKrw"
      ]
    },
    {
      "id": "subtotalKrw",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.lowSubtotalKrw",
        "$n.highSubtotalKrw"
      ]
    },
    {
      "id": "vatKrw",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.lowVatKrw",
        "$n.highVatKrw"
      ]
    },
    {
      "id": "fundKrw",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.lowFundKrw",
        "$n.highFundKrw"
      ]
    },
    {
      "id": "taxAndFundKrw",
      "op": "math.add",
      "args": [
        "$n.vatKrw",
        "$n.fundKrw"
      ]
    },
    {
      "id": "finalBillKrw",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.lowFinalBillKrw",
        "$n.highFinalBillKrw"
      ]
    },
    {
      "id": "altVoltageBillKrw",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.highFinalBillKrw",
        "$n.lowFinalBillKrw"
      ]
    },
    {
      "id": "voltageSavingsKrw",
      "op": "math.sub",
      "args": [
        "$n.lowFinalBillKrw",
        "$n.highFinalBillKrw"
      ]
    },
    {
      "id": "annualProjectedKrw",
      "op": "math.mul",
      "args": [
        "$n.finalBillKrw",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "hasKwh",
      "op": "logic.gt",
      "args": [
        "$n.checkedKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeKwhDiv",
      "op": "logic.if",
      "args": [
        "$n.hasKwh",
        "$n.checkedKwh",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawAvgKrwPerKwh",
      "op": "math.divRound",
      "args": [
        "$n.finalBillKrw",
        "$n.safeKwhDiv"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "avgKrwPerKwh",
      "op": "logic.if",
      "args": [
        "$n.hasKwh",
        "$n.rawAvgKrwPerKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "t1RateTenths",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        {
          "int": "1200"
        },
        {
          "int": "1050"
        }
      ]
    },
    {
      "id": "t2RateTenths",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        {
          "int": "2146"
        },
        {
          "int": "1740"
        }
      ]
    },
    {
      "id": "t3RateTenths",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        {
          "int": "3073"
        },
        {
          "int": "2423"
        }
      ]
    },
    {
      "id": "suRateTenths",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        {
          "int": "7362"
        },
        {
          "int": "6013"
        }
      ]
    },
    {
      "id": "tier1Krw",
      "op": "math.mulDivRound",
      "args": [
        "$n.tier1Kwh",
        "$n.t1RateTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "tier2Krw",
      "op": "math.mulDivRound",
      "args": [
        "$n.tier2Kwh",
        "$n.t2RateTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "tier3Krw",
      "op": "math.mulDivRound",
      "args": [
        "$n.tier3Kwh",
        "$n.t3RateTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "superUserKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.superUserKwh",
        "$n.suRateTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "remT1",
      "op": "math.sub",
      "args": [
        "$n.t1CapKwh",
        "$n.checkedKwh"
      ]
    },
    {
      "id": "remT2",
      "op": "math.sub",
      "args": [
        "$n.t2CapKwh",
        "$n.checkedKwh"
      ]
    },
    {
      "id": "remSuperRaw",
      "op": "math.sub",
      "args": [
        "$p.superUserCapKwh",
        "$n.checkedKwh"
      ]
    },
    {
      "id": "remSuperPos",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.remSuperRaw"
      ]
    },
    {
      "id": "remFromT3",
      "op": "logic.if",
      "args": [
        "$n.hasSuperUser",
        "$n.remSuperPos",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "remFromT2Plus",
      "op": "logic.if",
      "args": [
        "$n.inTier2",
        "$n.remT2",
        "$n.remFromT3"
      ]
    },
    {
      "id": "kwhToNextTier",
      "op": "logic.if",
      "args": [
        "$n.inTier1",
        "$n.remT1",
        "$n.remFromT2Plus"
      ]
    },
    {
      "id": "plus50Kwh",
      "op": "math.add",
      "args": [
        "$n.checkedKwh",
        {
          "int": "50"
        }
      ]
    },
    {
      "id": "p50InT1",
      "op": "logic.lte",
      "args": [
        "$n.plus50Kwh",
        "$n.t1CapKwh"
      ]
    },
    {
      "id": "p50InT2",
      "op": "logic.lte",
      "args": [
        "$n.plus50Kwh",
        "$n.t2CapKwh"
      ]
    },
    {
      "id": "p50LowUOther",
      "op": "tier.progressive",
      "args": [
        "$n.plus50Kwh",
        "$p.lowOtherTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "p50LowUSummer",
      "op": "tier.progressive",
      "args": [
        "$n.plus50Kwh",
        "$p.lowSummerTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "p50LowUWinter",
      "op": "tier.progressive",
      "args": [
        "$n.plus50Kwh",
        "$p.lowWinterTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "p50LowUNonSum",
      "op": "logic.if",
      "args": [
        "$n.isWinter",
        "$n.p50LowUWinter",
        "$n.p50LowUOther"
      ]
    },
    {
      "id": "p50LowU",
      "op": "logic.if",
      "args": [
        "$n.isSummer",
        "$n.p50LowUSummer",
        "$n.p50LowUNonSum"
      ]
    },
    {
      "id": "p50HighUOther",
      "op": "tier.progressive",
      "args": [
        "$n.plus50Kwh",
        "$p.highOtherTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "p50HighUSummer",
      "op": "tier.progressive",
      "args": [
        "$n.plus50Kwh",
        "$p.highSummerTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "p50HighUWinter",
      "op": "tier.progressive",
      "args": [
        "$n.plus50Kwh",
        "$p.highWinterTiers"
      ],
      "rateDenominator": "10",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "p50HighUNonSum",
      "op": "logic.if",
      "args": [
        "$n.isWinter",
        "$n.p50HighUWinter",
        "$n.p50HighUOther"
      ]
    },
    {
      "id": "p50HighU",
      "op": "logic.if",
      "args": [
        "$n.isSummer",
        "$n.p50HighUSummer",
        "$n.p50HighUNonSum"
      ]
    },
    {
      "id": "p50Usage",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.p50LowU",
        "$n.p50HighU"
      ]
    },
    {
      "id": "p50LowB23",
      "op": "logic.if",
      "args": [
        "$n.p50InT2",
        "$p.lowBasicT2",
        "$p.lowBasicT3"
      ]
    },
    {
      "id": "p50LowB",
      "op": "logic.if",
      "args": [
        "$n.p50InT1",
        "$p.lowBasicT1",
        "$n.p50LowB23"
      ]
    },
    {
      "id": "p50HighB23",
      "op": "logic.if",
      "args": [
        "$n.p50InT2",
        "$p.highBasicT2",
        "$p.highBasicT3"
      ]
    },
    {
      "id": "p50HighB",
      "op": "logic.if",
      "args": [
        "$n.p50InT1",
        "$p.highBasicT1",
        "$n.p50HighB23"
      ]
    },
    {
      "id": "p50Basic",
      "op": "logic.if",
      "args": [
        "$n.isLowVoltage",
        "$n.p50LowB",
        "$n.p50HighB"
      ]
    },
    {
      "id": "p50RawBU",
      "op": "math.add",
      "args": [
        "$n.p50Basic",
        "$n.p50Usage"
      ]
    },
    {
      "id": "p50BU",
      "op": "math.max",
      "args": [
        "$p.minMonthlyChargeKrw",
        "$n.p50RawBU"
      ]
    },
    {
      "id": "p50Climate",
      "op": "math.mulDivRound",
      "args": [
        "$n.plus50Kwh",
        "$n.checkedClimateTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p50Fuel",
      "op": "math.mulDivRound",
      "args": [
        "$n.plus50Kwh",
        "$n.checkedFuelTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "p50WithClim",
      "op": "math.add",
      "args": [
        "$n.p50BU",
        "$n.p50Climate"
      ]
    },
    {
      "id": "p50RawSub",
      "op": "math.add",
      "args": [
        "$n.p50WithClim",
        "$n.p50Fuel"
      ]
    },
    {
      "id": "p50Sub",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.p50RawSub"
      ]
    },
    {
      "id": "p50Vat",
      "op": "math.mulDivRound",
      "args": [
        "$n.p50Sub",
        "$p.vatRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p50FundTens",
      "op": "math.mulDivRound",
      "args": [
        "$n.p50Sub",
        "$n.fundPermille",
        {
          "int": "10000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p50Fund",
      "op": "math.mul",
      "args": [
        "$n.p50FundTens",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "p50SubVat",
      "op": "math.add",
      "args": [
        "$n.p50Sub",
        "$n.p50Vat"
      ]
    },
    {
      "id": "p50PreFloor",
      "op": "math.add",
      "args": [
        "$n.p50SubVat",
        "$n.p50Fund"
      ]
    },
    {
      "id": "p50FinalTens",
      "op": "math.divRound",
      "args": [
        "$n.p50PreFloor",
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p50FinalBillKrw",
      "op": "math.mul",
      "args": [
        "$n.p50FinalTens",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "next50KwhCostKrw",
      "op": "math.sub",
      "args": [
        "$n.p50FinalBillKrw",
        "$n.finalBillKrw"
      ]
    }
  ],
  "outputs": [
    {
      "id": "topTierCode",
      "ref": "$n.topTierCode",
      "type": "integer"
    },
    {
      "id": "t1CapKwh",
      "ref": "$n.t1CapKwh",
      "type": "integer"
    },
    {
      "id": "t2CapKwh",
      "ref": "$n.t2CapKwh",
      "type": "integer"
    },
    {
      "id": "tier1Kwh",
      "ref": "$n.tier1Kwh",
      "type": "integer"
    },
    {
      "id": "tier2Kwh",
      "ref": "$n.tier2Kwh",
      "type": "integer"
    },
    {
      "id": "tier3Kwh",
      "ref": "$n.tier3Kwh",
      "type": "integer"
    },
    {
      "id": "superUserKwh",
      "ref": "$n.superUserKwh",
      "type": "integer"
    },
    {
      "id": "tier1Krw",
      "ref": "$n.tier1Krw",
      "type": "money"
    },
    {
      "id": "tier2Krw",
      "ref": "$n.tier2Krw",
      "type": "money"
    },
    {
      "id": "tier3Krw",
      "ref": "$n.tier3Krw",
      "type": "money"
    },
    {
      "id": "superUserKrw",
      "ref": "$n.superUserKrw",
      "type": "money"
    },
    {
      "id": "basicChargeKrw",
      "ref": "$n.basicChargeKrw",
      "type": "money"
    },
    {
      "id": "usageChargeKrw",
      "ref": "$n.usageChargeKrw",
      "type": "money"
    },
    {
      "id": "minChargeApplied",
      "ref": "$n.minChargeApplied",
      "type": "integer"
    },
    {
      "id": "basePlusUsageKrw",
      "ref": "$n.basePlusUsageKrw",
      "type": "money"
    },
    {
      "id": "climateChargeKrw",
      "ref": "$n.climateChargeKrw",
      "type": "money"
    },
    {
      "id": "fuelAdjChargeKrw",
      "ref": "$n.fuelAdjChargeKrw",
      "type": "money"
    },
    {
      "id": "subtotalKrw",
      "ref": "$n.subtotalKrw",
      "type": "money"
    },
    {
      "id": "vatKrw",
      "ref": "$n.vatKrw",
      "type": "money"
    },
    {
      "id": "fundPermille",
      "ref": "$n.fundPermille",
      "type": "integer"
    },
    {
      "id": "fundKrw",
      "ref": "$n.fundKrw",
      "type": "money"
    },
    {
      "id": "taxAndFundKrw",
      "ref": "$n.taxAndFundKrw",
      "type": "money"
    },
    {
      "id": "finalBillKrw",
      "ref": "$n.finalBillKrw",
      "type": "money"
    },
    {
      "id": "lowFinalBillKrw",
      "ref": "$n.lowFinalBillKrw",
      "type": "money"
    },
    {
      "id": "highFinalBillKrw",
      "ref": "$n.highFinalBillKrw",
      "type": "money"
    },
    {
      "id": "altVoltageBillKrw",
      "ref": "$n.altVoltageBillKrw",
      "type": "money"
    },
    {
      "id": "voltageSavingsKrw",
      "ref": "$n.voltageSavingsKrw",
      "type": "money"
    },
    {
      "id": "annualProjectedKrw",
      "ref": "$n.annualProjectedKrw",
      "type": "money"
    },
    {
      "id": "avgKrwPerKwh",
      "ref": "$n.avgKrwPerKwh",
      "type": "money"
    },
    {
      "id": "kwhToNextTier",
      "ref": "$n.kwhToNextTier",
      "type": "integer"
    },
    {
      "id": "next50KwhCostKrw",
      "ref": "$n.next50KwhCostKrw",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "finalBillKrw",
          "subtotalKrw",
          "taxAndFundKrw",
          "next50KwhCostKrw"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "KR-KEPCO-01-DEFAULT-FAMILY-350KWH-LV-OTHER",
      "KR-KEPCO-02-SINGLE-180KWH-LV-OTHER-T1",
      "KR-KEPCO-03-SUMMER-AC-550KWH-LV-EXPANDED",
      "KR-KEPCO-04-APT-HIGH-420KWH-HV-OTHER",
      "KR-KEPCO-05-LV-OTHER-T1-CAP-200KWH",
      "KR-KEPCO-06-LV-OTHER-T2-CLIFF-201KWH",
      "KR-KEPCO-07-LV-OTHER-T2-CAP-400KWH",
      "KR-KEPCO-08-LV-OTHER-T3-CLIFF-401KWH",
      "KR-KEPCO-09-LV-SUMMER-T1-CAP-300KWH",
      "KR-KEPCO-10-LV-SUMMER-T2-CLIFF-301KWH",
      "KR-KEPCO-11-LV-SUMMER-T2-CAP-450KWH",
      "KR-KEPCO-12-LV-SUMMER-T3-CLIFF-451KWH",
      "KR-KEPCO-13-LV-SUMMER-SUPERUSER-1050KWH",
      "KR-KEPCO-14-HV-WINTER-SUPERUSER-1100KWH",
      "KR-KEPCO-15-FUND-RATE-COMPARE-32PCT-VS-27PCT",
      "KR-KEPCO-16-ZERO-KWH-MIN-CHARGE-1000KRW",
      "KR-KEPCO-17-NEGATIVE-FUEL-ADJ-MINUS5",
      "KR-KEPCO-18-HV-ZERO-KWH-50PCT-BASIC-400KRW"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
