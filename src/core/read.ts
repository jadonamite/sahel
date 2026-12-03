// Turns a model's reading of a supplier quote into lines the check can run on.

export type ReadKind = "panel" | "inverter" | "battery" | "other";
export type ReadLine = { kind: ReadKind; description: string; qty: number; unitPrice: number; watts?: number };
export type ReadQuote = { supplier: string; currency: string; terms: string; lines: ReadLine[] };

export const READ_PROMPT = `You read solar equipment quotes from suppliers (proforma invoices, quotation sheets, chat messages).
Return only JSON in this shape:
{"supplier": string, "currency": string, "terms": string, "lines": [{"kind": "panel"|"inverter"|"battery"|"other", "description": string, "qty": number, "unitPrice": number, "watts": number|null}]}
Rules:
- supplier: the selling company's name as written. Empty string if absent.
- currency: ISO code of the prices, e.g. "USD", "CNY". Use "USD" when prices carry "$" or "USD".
- terms: the trade term if stated, e.g. "FOB Ningbo", "CIF Lagos". Empty string if absent.
- One entry per priced line. kind "panel" for solar modules or panels, "inverter" for inverters, "battery" for batteries of any chemistry, "other" for everything else (cables, mounting, breakers, shipping, fees).
- qty: the count of units. unitPrice: the price of one unit in the quote's currency. If only a line total is given, divide it by qty.
- watts: for panels only, the rated watts of one panel (e.g. 550 from "550W"). null for every other kind.
- Never invent a line or a number that is not in the quote.`;

const KINDS: ReadKind[] = ["panel", "inverter", "battery", "other"];

const num = (v: unknown): number => {
  if (typeof v === "number") return v;
  if (typeof v === "string") return Number(v.replace(/[^0-9.]/g, ""));
  return NaN;
};

const wattsFrom = (text: string): number | undefined => {
  const m = text.match(/(\d{2,4})\s*w(?:p|att)?\b/i);
  return m ? Number(m[1]) : undefined;
};

// Pulls the first JSON object out of a model reply, which may wrap it in prose or a code fence.
export function parseReply(reply: string): unknown {
  const start = reply.indexOf("{");
  const end = reply.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("No quote found in the reply");
  return JSON.parse(reply.slice(start, end + 1));
}

export function cleanRead(raw: unknown): ReadQuote {
  const r = (raw ?? {}) as Record<string, unknown>;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const currency = text(r.currency, 8).toUpperCase().replace(/[^A-Z]/g, "") || "USD";
  const lines: ReadLine[] = [];
  for (const item of Array.isArray(r.lines) ? r.lines.slice(0, 30) : []) {
    const it = (item ?? {}) as Record<string, unknown>;
    const description = text(it.description, 120);
    let kind = KINDS.includes(it.kind as ReadKind) ? (it.kind as ReadKind) : "other";
    const qty = Math.round(num(it.qty));
    const unitPrice = Math.round(num(it.unitPrice) * 100) / 100;
    if (!Number.isFinite(qty) || qty < 1 || qty > 100000) continue;
    if (!Number.isFinite(unitPrice) || unitPrice <= 0 || unitPrice > 1e7) continue;
    let watts: number | undefined;
    if (kind === "panel") {
      const w = num(it.watts);
      watts = Number.isFinite(w) && w >= 10 && w <= 1000 ? Math.round(w) : wattsFrom(description);
      if (watts === undefined || watts < 10 || watts > 1000) kind = "other";
    }
    lines.push({ kind, description, qty, unitPrice, ...(kind === "panel" ? { watts } : {}) });
  }
  return { supplier: text(r.supplier, 120), currency, terms: text(r.terms, 60), lines };
}
