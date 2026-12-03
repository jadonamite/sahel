// Naira exchange rates published by the Nigeria Customs Service for duty assessment.

export const CUSTOMS_FX_URL = "https://api.customs.gov.ng/api/exchange-rates";

export type CustomsRate = { code: string; rate: number; effectiveDate: string; source: string };

export function parseCustomsRates(raw: unknown, code: string): CustomsRate {
  const body = raw as { effectiveDate?: unknown; rates?: unknown };
  if (!body || !Array.isArray(body.rates) || typeof body.effectiveDate !== "string") throw new Error("Customs rates unreadable");
  const row = body.rates.find((r) => (r as { code?: unknown })?.code === code) as { rate?: unknown } | undefined;
  const rate = typeof row?.rate === "number" ? row.rate : NaN;
  if (!Number.isFinite(rate) || rate <= 0) throw new Error(`No customs rate for ${code}`);
  return { code, rate: Math.round(rate * 100) / 100, effectiveDate: body.effectiveDate, source: CUSTOMS_FX_URL };
}

export async function customsRate(code: string, date: string, get: typeof fetch = fetch): Promise<CustomsRate> {
  const res = await get(`${CUSTOMS_FX_URL}?date=${encodeURIComponent(date)}`, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; Sahel/0.1)", Accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Customs rates unavailable (${res.status})`);
  return parseCustomsRates(await res.json(), code);
}
