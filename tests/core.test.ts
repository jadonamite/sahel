import { describe, expect, it } from "vitest";
import { dutyFor, tariffLine } from "../src/core/duty";
import { parseCustomsRates } from "../src/core/fx";
import { lifetimeKwh, parsePvgis } from "../src/core/yield";
import { buildReport, validateQuote } from "../src/core/quote";

describe("duty", () => {
  it("charges no duty or VAT on panels but still levies CISS and ETLS", () => {
    const r = dutyFor({ hs: "8541.43", fobUsd: 1000, freightUsd: 100 });
    expect(r.cifUsd).toBe(1111);
    expect(r.dutyUsd).toBe(0);
    expect(r.vatUsd).toBe(0);
    expect(r.cissUsd).toBe(10);
    expect(r.etlsUsd).toBe(5.56);
  });
  it("stacks surcharge and VAT on a dutiable line", () => {
    const r = dutyFor({ hs: "8507.60", fobUsd: 1000, freightUsd: 0, insuranceUsd: 0 });
    expect(r.dutyUsd).toBe(200);
    expect(r.surchargeUsd).toBe(14);
    expect(r.vatUsd).toBe(92.18);
  });
  it("matches ten-digit codes to their subheading", () => {
    expect(tariffLine("8541.43.00.00")?.hs).toBe("8541.43");
    expect(tariffLine("9999")).toBeUndefined();
  });
});

describe("sources", () => {
  it("reads the customs rate for a currency", () => {
    const r = parseCustomsRates({ effectiveDate: "2026-12-02", rates: [{ code: "USD", rate: 1382.04 }] }, "USD");
    expect(r.rate).toBe(1382.04);
    expect(() => parseCustomsRates({ effectiveDate: "x", rates: [] }, "USD")).toThrow();
  });
  it("reads PVGIS totals", () => {
    const s = parsePvgis({ outputs: { totals: { fixed: { E_y: 1748.34, l_tg: -12.46, l_total: -26.56 } }, monthly: { fixed: Array(12).fill({ E_m: 145 }) } } });
    expect(s.kwhPerKwpYear).toBe(1748.34);
    expect(lifetimeKwh(1, 1000)).toBeGreaterThan(23000);
    expect(lifetimeKwh(1, 1000)).toBeLessThan(25000);
  });
});

describe("report", () => {
  const q = validateQuote({
    supplier: "Example Solar Co", townId: "kano", sellNgn: 9_000_000, petrolNgnPerLitre: 1000,
    items: [
      { kind: "panel", qty: 10, unitUsd: 60, watts: 550 },
      { kind: "inverter", qty: 1, unitUsd: 600 },
      { kind: "battery", qty: 1, unitUsd: 1400 },
    ],
  });
  const site = { kwhPerKwpYear: 1748, monthly: Array(12).fill(145), tempLossPct: -12.5, totalLossPct: -26.6, source: "test" };
  const r = buildReport(q, { code: "USD", rate: 1400, effectiveDate: "2026-12-02", source: "test" }, site, 500, "buyer");
  it("adds up the landed cost in naira", () => {
    expect(r.fobUsd).toBe(2600);
    expect(r.landedNgn).toBe(Math.round(r.landedUsd * 1400));
    expect(r.landedUsd).toBeGreaterThan(3100);
  });
  it("compares real output with the label assumption", () => {
    expect(r.kwp).toBe(5.5);
    expect(r.realKwhYear).toBe(9614);
    expect(r.labelKwhYear).toBe(10038);
    expect(r.ngnPerKwh).toBeGreaterThan(0);
    expect(r.generatorNgnPerKwh).toBe(600);
    expect(r.marginNgn).toBe(9_000_000 - r.landedNgn);
  });
  it("rejects a panel without watts", () => {
    expect(() => validateQuote({ supplier: "x", townId: "kano", items: [{ kind: "panel", qty: 1, unitUsd: 10 }] })).toThrow();
  });
});

describe("freight", () => {
  it("charges a small order its share of a container, with a floor", async () => {
    const { partLoadFreight } = await import("../src/core/quote");
    expect(partLoadFreight([{ kind: "panel", hs: "8541.43", description: "", qty: 20, unitUsd: 58, watts: 550 }], 3200).usd).toBe(150);
    const big = partLoadFreight([{ kind: "panel", hs: "8541.43", description: "", qty: 400, unitUsd: 58, watts: 550 }], 3200);
    expect(big.usd).toBe(3200);
  });
});

import { cleanRead, parseReply } from "../src/core/read";

describe("quote reading", () => {
  it("keeps priced lines, reads watts from the description and drops junk", () => {
    const q = cleanRead(parseReply('Here it is ```json\n{"supplier":" Helios Co. ","currency":"usd","terms":"FOB Ningbo","lines":[' +
      '{"kind":"panel","description":"Mono 550W module","qty":"24","unitPrice":"61.50","watts":null},' +
      '{"kind":"inverter","description":"8kW hybrid","qty":2,"unitPrice":715},' +
      '{"kind":"battery","description":"LiFePO4","qty":0,"unitPrice":1280},' +
      '{"kind":"cable","description":"PV cable","qty":1,"unitPrice":"$95"}]}\n```'));
    expect(q.supplier).toBe("Helios Co.");
    expect(q.currency).toBe("USD");
    expect(q.lines).toEqual([
      { kind: "panel", description: "Mono 550W module", qty: 24, unitPrice: 61.5, watts: 550 },
      { kind: "inverter", description: "8kW hybrid", qty: 2, unitPrice: 715 },
      { kind: "other", description: "PV cable", qty: 1, unitPrice: 95 },
    ]);
  });

  it("moves a panel with no readable watts to other", () => {
    const q = cleanRead({ lines: [{ kind: "panel", description: "Solar module", qty: 4, unitPrice: 60 }] });
    expect(q.lines[0].kind).toBe("other");
  });
});
