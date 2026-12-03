import { dutyFor, type DutyResult } from "./duty";
import { labelKwhYear, lifetimeKwh, LIFETIME_YEARS, type SiteYield } from "./yield";
import type { CustomsRate } from "./fx";

export type QuoteItem = { kind: "panel" | "inverter" | "battery"; hs: string; description: string; qty: number; unitUsd: number; watts?: number };
export type QuoteInput = {
  supplier: string;
  townId: string;
  items: QuoteItem[];
  freightUsd?: number;
  sellNgn?: number;
  petrolNgnPerLitre?: number;
  litresPerKwh?: number;
};

export const DEFAULT_LITRES_PER_KWH = 0.6;
// Packed volume per unit, for sharing a 40 ft container rate with a part load.
export const VOLUME_M3: Record<QuoteItem["kind"], number> = { panel: 0.12, inverter: 0.05, battery: 0.08 };
export const CONTAINER_M3 = 60;
export const MIN_PART_LOAD_USD = 150;

export function partLoadFreight(items: QuoteItem[], containerUsd: number): { usd: number; m3: number } {
  const m3 = items.reduce((s, i) => s + i.qty * VOLUME_M3[i.kind], 0);
  const containers = Math.ceil(m3 / CONTAINER_M3);
  const usd = m3 >= CONTAINER_M3 * 0.6 ? containers * containerUsd : Math.max(MIN_PART_LOAD_USD, (containerUsd * m3) / CONTAINER_M3);
  return { usd: Math.round(usd * 100) / 100, m3: Math.round(m3 * 100) / 100 };
}
const KIND_HS: Record<QuoteItem["kind"], string> = { panel: "8541.43", inverter: "8504.40", battery: "8507.60" };

export function validateQuote(raw: unknown): QuoteInput {
  const q = raw as Partial<QuoteInput>;
  if (!q || typeof q !== "object") throw new Error("Quote missing");
  const supplier = typeof q.supplier === "string" ? q.supplier.trim().slice(0, 120) : "";
  if (!supplier) throw new Error("Supplier name missing");
  if (typeof q.townId !== "string" || !q.townId) throw new Error("Town missing");
  if (!Array.isArray(q.items) || q.items.length === 0 || q.items.length > 12) throw new Error("Add between 1 and 12 items");
  const items = q.items.map((it, i) => {
    const kind = it?.kind;
    if (kind !== "panel" && kind !== "inverter" && kind !== "battery") throw new Error(`Item ${i + 1}: unknown kind`);
    const qty = Number(it.qty), unitUsd = Number(it.unitUsd), watts = it.watts === undefined ? undefined : Number(it.watts);
    if (!Number.isInteger(qty) || qty < 1 || qty > 100000) throw new Error(`Item ${i + 1}: quantity`);
    if (!Number.isFinite(unitUsd) || unitUsd <= 0 || unitUsd > 1e6) throw new Error(`Item ${i + 1}: unit price`);
    if (kind === "panel" && (!Number.isFinite(watts) || watts! < 10 || watts! > 1000)) throw new Error(`Item ${i + 1}: panel watts`);
    return { kind, hs: KIND_HS[kind], description: String(it.description ?? "").trim().slice(0, 120), qty, unitUsd, watts: kind === "panel" ? watts : undefined };
  });
  const num = (v: unknown, max: number) => (v === undefined || v === null || v === "" ? undefined : Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= max ? Number(v) : (() => { throw new Error("Invalid number"); })());
  return {
    supplier,
    townId: q.townId,
    items,
    freightUsd: num(q.freightUsd, 1e6),
    sellNgn: num(q.sellNgn, 1e12),
    petrolNgnPerLitre: num(q.petrolNgnPerLitre, 1e5),
    litresPerKwh: num(q.litresPerKwh, 5),
  };
}

export type Report = {
  fx: CustomsRate;
  freightUsd: number;
  freightSource: "telegraph" | "buyer";
  containerUsd?: number;
  volumeM3?: number;
  lines: (DutyResult & { item: QuoteItem })[];
  fobUsd: number;
  landedUsd: number;
  landedNgn: number;
  kwp: number;
  site: SiteYield;
  realKwhYear: number;
  labelKwhYear: number;
  shortfallPct: number;
  lifetimeKwh: number;
  ngnPerKwh: number;
  generatorNgnPerKwh?: number;
  sellNgn?: number;
  marginNgn?: number;
  marginPct?: number;
};

// Freight is shared across lines by FOB value, as customs apportions it.
export function buildReport(q: QuoteInput, fx: CustomsRate, site: SiteYield, freightIn: number, freightSource: Report["freightSource"]): Report {
  const part = freightSource === "telegraph" ? partLoadFreight(q.items, freightIn) : undefined;
  const freightUsd = part ? part.usd : freightIn;
  const fobUsd = q.items.reduce((s, it) => s + it.qty * it.unitUsd, 0);
  const lines = q.items.map((item) => {
    const fob = item.qty * item.unitUsd;
    return { ...dutyFor({ hs: item.hs, fobUsd: fob, freightUsd: fobUsd > 0 ? (freightUsd * fob) / fobUsd : 0 }), item };
  });
  const landedUsd = lines.reduce((s, l) => s + l.cifUsd + l.totalChargesUsd, 0);
  const landedNgn = Math.round(landedUsd * fx.rate);
  const kwp = q.items.filter((i) => i.kind === "panel").reduce((s, i) => s + (i.qty * (i.watts ?? 0)) / 1000, 0);
  const realKwhYear = Math.round(kwp * site.kwhPerKwpYear);
  const label = labelKwhYear(kwp);
  const life = lifetimeKwh(kwp, site.kwhPerKwpYear);
  const report: Report = {
    fx, freightUsd: Math.round(freightUsd * 100) / 100, freightSource, lines,
    ...(part ? { containerUsd: freightIn, volumeM3: part.m3 } : {}),
    fobUsd: Math.round(fobUsd * 100) / 100, landedUsd: Math.round(landedUsd * 100) / 100, landedNgn,
    kwp: Math.round(kwp * 100) / 100, site, realKwhYear, labelKwhYear: label,
    shortfallPct: label > 0 ? Math.round((1 - realKwhYear / label) * 1000) / 10 : 0,
    lifetimeKwh: life, ngnPerKwh: life > 0 ? Math.round((landedNgn / life) * 10) / 10 : 0,
  };
  if (q.petrolNgnPerLitre) report.generatorNgnPerKwh = Math.round(q.petrolNgnPerLitre * (q.litresPerKwh ?? DEFAULT_LITRES_PER_KWH) * 10) / 10;
  if (q.sellNgn) {
    report.sellNgn = q.sellNgn;
    report.marginNgn = q.sellNgn - landedNgn;
    report.marginPct = Math.round(((q.sellNgn - landedNgn) / q.sellNgn) * 1000) / 10;
  }
  return report;
}

export { LIFETIME_YEARS };
