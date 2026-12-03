// Real yearly output of a solar array at a place, from the EU JRC PVGIS service (satellite irradiance 2005-2023).

export const PVGIS_URL = "https://re.jrc.ec.europa.eu/api/v5_3/PVcalc";
export const SYSTEM_LOSS_PCT = 14;
export const LIFETIME_YEARS = 25;
export const DEGRADATION_PCT_PER_YEAR = 0.5;
// Output a label buyer often assumes: rated watts for 5 sun hours a day, every day.
export const LABEL_SUN_HOURS = 5;

export type SiteYield = {
  kwhPerKwpYear: number;
  monthly: number[];
  tempLossPct: number;
  totalLossPct: number;
  source: string;
};

export function parsePvgis(raw: unknown): SiteYield {
  const o = (raw as { outputs?: { totals?: { fixed?: Record<string, unknown> }; monthly?: { fixed?: { E_m?: unknown }[] } } })?.outputs;
  const t = o?.totals?.fixed;
  const ey = Number(t?.E_y), tg = Number(t?.l_tg), tot = Number(t?.l_total);
  const monthly = (o?.monthly?.fixed ?? []).map((m) => Number(m.E_m));
  if (!Number.isFinite(ey) || ey <= 0 || monthly.length !== 12 || monthly.some((m) => !Number.isFinite(m))) throw new Error("PVGIS answer unreadable");
  return { kwhPerKwpYear: ey, monthly, tempLossPct: tg, totalLossPct: tot, source: "EU JRC PVGIS 5.3, SARAH3 satellite irradiance and ERA5 weather, 2005-2023" };
}

export async function siteYield(lat: number, lon: number, get: typeof fetch = fetch): Promise<SiteYield> {
  const url = `${PVGIS_URL}?lat=${lat}&lon=${lon}&peakpower=1&loss=${SYSTEM_LOSS_PCT}&optimalangles=1&outputformat=json`;
  const res = await get(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`PVGIS unavailable (${res.status})`);
  return parsePvgis(await res.json());
}

export function lifetimeKwh(kwp: number, kwhPerKwpYear: number): number {
  let total = 0;
  for (let y = 0; y < LIFETIME_YEARS; y++) total += kwp * kwhPerKwpYear * (1 - DEGRADATION_PCT_PER_YEAR / 100) ** y;
  return Math.round(total);
}

export function labelKwhYear(kwp: number): number {
  return Math.round(kwp * LABEL_SUN_HOURS * 365);
}
