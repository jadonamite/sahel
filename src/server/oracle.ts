import { privateKeyToAccount } from "viem/accounts";
import { dutyFor, TARIFF, VAT_PCT, SURCHARGE_PCT_OF_DUTY, CISS_PCT_OF_FOB, ETLS_PCT_OF_CIF } from "../core/duty";
import { customsRate } from "../core/fx";

// Duty answer for one HS line, converted at the customs rate and signed by the oracle key.
export async function dutyAnswer(params: URLSearchParams, privateKey: `0x${string}`) {
  const hs = params.get("hs") ?? "";
  const fobUsd = Number(params.get("fob_usd"));
  const freightUsd = Number(params.get("freight_usd") ?? 0);
  const date = params.get("date") ?? new Date(Date.now() + 3_600_000).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("date must be YYYY-MM-DD");
  const duty = dutyFor({ hs, fobUsd, freightUsd });
  const fx = await customsRate("USD", date);
  const ngn = (usd: number) => Math.round(usd * fx.rate);
  const answer = {
    intent: "IMPORT_DUTY_NG",
    hs: duty.line.hs,
    description: duty.line.label,
    rate_status: duty.line.status,
    rate_source: duty.line.source,
    duty_pct: duty.line.dutyPct,
    vat_applies: duty.line.vat,
    rules: { surcharge_pct_of_duty: SURCHARGE_PCT_OF_DUTY, ciss_pct_of_fob: CISS_PCT_OF_FOB, etls_pct_of_cif: ETLS_PCT_OF_CIF, vat_pct: VAT_PCT },
    usd: { fob: duty.fobUsd, freight: duty.freightUsd, insurance: duty.insuranceUsd, cif: duty.cifUsd, duty: duty.dutyUsd, surcharge: duty.surchargeUsd, ciss: duty.cissUsd, etls: duty.etlsUsd, vat: duty.vatUsd, total_charges: duty.totalChargesUsd },
    ngn: { cif: ngn(duty.cifUsd), total_charges: ngn(duty.totalChargesUsd), landed: ngn(duty.cifUsd + duty.totalChargesUsd) },
    fx: { usd_ngn: fx.rate, effective_date: fx.effectiveDate, source: fx.source },
    as_of: new Date().toISOString(),
    signal: `${duty.line.hs} ${duty.line.dutyPct}% duty; charges NGN ${ngn(duty.totalChargesUsd).toLocaleString("en-NG")} on CIF NGN ${ngn(duty.cifUsd).toLocaleString("en-NG")}`,
  };
  const account = privateKeyToAccount(privateKey);
  const canonical = JSON.stringify(answer);
  const signature = await account.signMessage({ message: canonical });
  return { ...answer, attestation: { signer: account.address, signature, signed: "EIP-191 personal_sign over the JSON of every field except attestation" } };
}

export const TARIFF_LINES = TARIFF;
