// Nigerian import charges for solar equipment, applied to a CIF value in US dollars.

export type TariffLine = {
  hs: string;
  label: string;
  dutyPct: number;
  vat: boolean;
  status: "confirmed" | "unconfirmed";
  source: string;
};

export const TARIFF: readonly TariffLine[] = [
  {
    hs: "8541.43",
    label: "Solar panels (photovoltaic modules)",
    dutyPct: 0,
    vat: false,
    status: "confirmed",
    source: "Nigeria Customs Service Circular T&T/2024/CIRCULAR NO.18: panels under 8541.42 and 8541.43 at 0% duty and VAT-free, ECOWAS CET 2022-2027.",
  },
  {
    hs: "8504.40",
    label: "Inverters (static converters)",
    dutyPct: 10,
    vat: true,
    status: "unconfirmed",
    source: "ECOWAS CET band for static converters as reported by trade guides; not yet read in an official Nigeria Customs schedule.",
  },
  {
    hs: "8507.60",
    label: "Lithium-ion batteries",
    dutyPct: 20,
    vat: true,
    status: "unconfirmed",
    source: "ECOWAS CET band for accumulators as reported by trade guides; not yet read in an official Nigeria Customs schedule.",
  },
];

// Charges every import pays on top of the duty line.
export const SURCHARGE_PCT_OF_DUTY = 7;
export const CISS_PCT_OF_FOB = 1;
export const ETLS_PCT_OF_CIF = 0.5;
export const VAT_PCT = 7.5;
export const INSURANCE_PCT = 1;

export function tariffLine(hs: string): TariffLine | undefined {
  const code = hs.trim().replace(/[^0-9.]/g, "");
  return TARIFF.find((t) => code === t.hs || code.startsWith(t.hs) || code.replace(/\./g, "").startsWith(t.hs.replace(".", "")));
}

export type DutyInput = { hs: string; fobUsd: number; freightUsd: number; insuranceUsd?: number };
export type DutyResult = {
  line: TariffLine;
  fobUsd: number;
  freightUsd: number;
  insuranceUsd: number;
  cifUsd: number;
  dutyUsd: number;
  surchargeUsd: number;
  cissUsd: number;
  etlsUsd: number;
  vatUsd: number;
  totalChargesUsd: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;
const pct = (base: number, p: number) => (base * p) / 100;

export function dutyFor(input: DutyInput): DutyResult {
  const line = tariffLine(input.hs);
  if (!line) throw new Error(`No tariff line for HS ${input.hs}`);
  for (const [k, v] of Object.entries({ fobUsd: input.fobUsd, freightUsd: input.freightUsd })) {
    if (!Number.isFinite(v) || v < 0) throw new Error(`Invalid ${k}`);
  }
  const insuranceUsd = input.insuranceUsd ?? pct(input.fobUsd + input.freightUsd, INSURANCE_PCT);
  const cifUsd = input.fobUsd + input.freightUsd + insuranceUsd;
  const dutyUsd = pct(cifUsd, line.dutyPct);
  const surchargeUsd = pct(dutyUsd, SURCHARGE_PCT_OF_DUTY);
  const cissUsd = pct(input.fobUsd, CISS_PCT_OF_FOB);
  const etlsUsd = pct(cifUsd, ETLS_PCT_OF_CIF);
  const vatUsd = line.vat ? pct(cifUsd + dutyUsd + surchargeUsd + cissUsd + etlsUsd, VAT_PCT) : 0;
  const r = {
    line,
    fobUsd: round2(input.fobUsd),
    freightUsd: round2(input.freightUsd),
    insuranceUsd: round2(insuranceUsd),
    cifUsd: round2(cifUsd),
    dutyUsd: round2(dutyUsd),
    surchargeUsd: round2(surchargeUsd),
    cissUsd: round2(cissUsd),
    etlsUsd: round2(etlsUsd),
    vatUsd: round2(vatUsd),
    totalChargesUsd: 0,
  };
  r.totalChargesUsd = round2(r.dutyUsd + r.surchargeUsd + r.cissUsd + r.etlsUsd + r.vatUsd);
  return r;
}
