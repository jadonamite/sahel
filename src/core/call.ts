// The agent's call on a checked quote: pay, renegotiate or stop, with the reasons and what to ask the supplier.
import type { QuoteInput, Report } from "./quote";

// FOB China market bands, late 2026. Panels in US dollars per watt, lithium rack batteries per kWh.
export const PANEL_USD_PER_W = { low: 0.085, fairLow: 0.1, fairHigh: 0.13, high: 0.16 };
export const BATTERY_USD_PER_KWH = { low: 80, fairLow: 105, fairHigh: 145, high: 180 };
export const MIN_MARGIN_PCT = 10;
export const TARGET_MARGIN_PCT = 20;

export type Verdict = "pay" | "renegotiate" | "stop";
// `lead` is the one line shown under the verdict: the reason behind it, or for Good to pay the first thing to ask.
export type Call = { verdict: Verdict; headline: string; lead?: string; reasons: string[]; asks: string[] };
export type SupplierScreen = { sanctionsHit: boolean; registryFound: boolean } | undefined;

const usd = (n: number, dp = 0) => `$${n.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

// Battery energy from its description: "10kWh", "5.12 kWh" or "51.2V 200Ah".
export function batteryKwh(description: string): number | undefined {
  const kwh = description.match(/(\d+(?:\.\d+)?)\s*kwh/i);
  if (kwh) return Number(kwh[1]);
  const v = description.match(/(\d+(?:\.\d+)?)\s*v\b/i);
  const ah = description.match(/(\d+(?:\.\d+)?)\s*ah\b/i);
  if (v && ah) return Math.round(((Number(v[1]) * Number(ah[1])) / 1000) * 100) / 100;
  return undefined;
}

export function makeCall(input: QuoteInput, report: Report, supplier: SupplierScreen): Call {
  const reasons: string[] = [];
  const asks: string[] = [];
  let renegotiate = false;
  let decisive: string | undefined;
  const flag = (reason: string) => { renegotiate = true; decisive ??= reason; reasons.push(reason); };

  for (const item of input.items) {
    if (item.kind === "panel" && item.watts) {
      const perW = item.unitUsd / item.watts;
      const b = PANEL_USD_PER_W;
      if (perW > b.high) {
        flag(`Panels at ${usd(perW, 3)} per watt, above the ${usd(b.fairLow, 2)} to ${usd(b.fairHigh, 2)} market. Ask for ${usd(b.fairHigh * item.watts, 2)} each.`);
      } else if (perW > b.fairHigh) {
        reasons.push(`Panels at ${usd(perW, 3)} per watt, slightly above the ${usd(b.fairLow, 2)} to ${usd(b.fairHigh, 2)} market.`);
        asks.push(`Ask for ${usd(b.fairHigh * item.watts, 2)} per panel, the top of the market.`);
      } else if (perW < b.low) {
        reasons.push(`Panels at ${usd(perW, 3)} per watt, below the ${usd(b.fairLow, 2)} to ${usd(b.fairHigh, 2)} market.`);
        asks.push("Ask for the panel datasheet and flash test report: this price is below the market.");
      } else if (perW < b.fairLow) {
        reasons.push(`Panels at ${usd(perW, 3)} per watt, slightly below the ${usd(b.fairLow, 2)} to ${usd(b.fairHigh, 2)} market.`);
      } else {
        reasons.push(`Panels at ${usd(perW, 3)} per watt, in line with the ${usd(b.fairLow, 2)} to ${usd(b.fairHigh, 2)} market.`);
      }
    }
    if (item.kind === "battery") {
      const kwh = batteryKwh(item.description);
      if (!kwh) continue;
      const perKwh = item.unitUsd / kwh;
      const b = BATTERY_USD_PER_KWH;
      if (perKwh > b.high) {
        flag(`Battery at ${usd(perKwh)} per kWh, above the ${usd(b.fairLow)} to ${usd(b.fairHigh)} market. Ask for ${usd(b.fairHigh * kwh)} each.`);
      } else if (perKwh > b.fairHigh) {
        reasons.push(`Battery at ${usd(perKwh)} per kWh, slightly above the ${usd(b.fairLow)} to ${usd(b.fairHigh)} market.`);
        asks.push(`Ask for ${usd(b.fairHigh * kwh)} per battery, the top of the market.`);
      } else if (perKwh < b.low) {
        reasons.push(`Battery at ${usd(perKwh)} per kWh, below the ${usd(b.fairLow)} to ${usd(b.fairHigh)} market.`);
        asks.push("Ask whether the cells are grade A and the BMS is included: this price is below the market.");
      } else {
        reasons.push(`Battery at ${usd(perKwh)} per kWh, in line with the ${usd(b.fairLow)} to ${usd(b.fairHigh)} market.`);
      }
    }
  }

  if (report.sellNgn !== undefined && report.marginPct !== undefined) {
    const target = report.landedNgn / (1 - TARGET_MARGIN_PCT / 100);
    if (report.marginPct < 0) {
      flag(`The landed cost is above your price to the customer. Charge ${naira(target)} for a ${TARGET_MARGIN_PCT}% margin.`);
    } else if (report.marginPct < MIN_MARGIN_PCT) {
      flag(`Your margin is ${report.marginPct}%. Charge ${naira(target)} for ${TARGET_MARGIN_PCT}%.`);
    } else {
      reasons.push(`Your margin is ${report.marginPct}% at your price.`);
    }
  }

  if (supplier && !supplier.registryFound) asks.push("Ask the supplier for its business licence before you pay.");

  if (supplier?.sanctionsHit) {
    const sanctions = "The supplier matches the US Treasury sanctions list.";
    return { verdict: "stop", headline: "Don't pay", lead: sanctions, reasons: [sanctions, ...reasons], asks };
  }
  if (renegotiate) return { verdict: "renegotiate", headline: "Renegotiate", lead: decisive, reasons, asks };
  return { verdict: "pay", headline: "Good to pay", lead: asks[0] ?? reasons[0], reasons, asks };
}
