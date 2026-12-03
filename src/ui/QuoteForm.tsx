"use client";
import { useState } from "react";
import { PillButton } from "./kit/PillButton";
import { SelectMenu } from "./kit/SelectMenu";
import { TOWNS } from "../core/towns";

const towns = TOWNS.map((t) => ({ value: t.id, label: t.name, hint: t.state }));
const STEPS = [
  "Customs exchange rate for today",
  "Solar output for the town from satellite records",
  "Freight and port wait on Telegraph",
  "Supplier check on Telegraph",
  "Dust forecast on Telegraph",
];

type Num = string;
export function QuoteForm() {
  const [supplier, setSupplier] = useState("");
  const [town, setTown] = useState("kano");
  const [panelW, setPanelW] = useState<Num>("550");
  const [panelQty, setPanelQty] = useState<Num>("20");
  const [panelUsd, setPanelUsd] = useState<Num>("58");
  const [invQty, setInvQty] = useState<Num>("1");
  const [invUsd, setInvUsd] = useState<Num>("650");
  const [batQty, setBatQty] = useState<Num>("2");
  const [batUsd, setBatUsd] = useState<Num>("1100");
  const [freight, setFreight] = useState<Num>("");
  const [sell, setSell] = useState<Num>("");
  const [petrol, setPetrol] = useState<Num>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const n = (s: string) => (s.trim() === "" ? undefined : Number(s.replace(/,/g, "")));
    const items = [
      { kind: "panel", qty: n(panelQty), unitUsd: n(panelUsd), watts: n(panelW) },
      { kind: "inverter", qty: n(invQty), unitUsd: n(invUsd) },
      { kind: "battery", qty: n(batQty), unitUsd: n(batUsd) },
    ].filter((i) => (i.qty ?? 0) > 0);
    setBusy(true);
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplier, townId: town, items, freightUsd: n(freight), sellNgn: n(sell), petrolNgnPerLitre: n(petrol) }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.id) throw new Error(body.error ?? "The check did not finish. Try again.");
      window.location.href = `/q/${body.id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "The check did not finish. Try again.");
      setBusy(false);
    }
  }

  const field = (label: string, value: string, set: (v: string) => void, opts: { hint?: string; placeholder?: string; mode?: "decimal" | "numeric" | "text" } = {}) => (
    <label className="sh-field">
      <span>{label}</span>
      <input className="sh-input" inputMode={opts.mode ?? "decimal"} value={value} placeholder={opts.placeholder} onChange={(e) => set(e.target.value)} />
      {opts.hint && <small>{opts.hint}</small>}
    </label>
  );

  return (
    <form className="sh-card" onSubmit={submit}>
      <div className="sh-group">
        <p className="sh-group-h">The quote</p>
        {field("Supplier name, as on the quote", supplier, setSupplier, { mode: "text", placeholder: "Example: Ningbo Sunrise Energy Co., Ltd." })}
        <div className="sh-field">
          <span>Where the system will be installed</span>
          <SelectMenu label="Town" value={town} options={towns} onChange={setTown} searchable searchPlaceholder="Search towns" />
        </div>
      </div>

      <div className="sh-group">
        <p className="sh-group-h">What you are buying (prices in US dollars, at the Chinese port)</p>
        <div className="sh-item">
          <p className="sh-item-h">Panels</p>
          <div className="sh-row3">
            {field("Watts per panel", panelW, setPanelW, { mode: "numeric" })}
            {field("How many", panelQty, setPanelQty, { mode: "numeric" })}
            {field("Price each (USD)", panelUsd, setPanelUsd)}
          </div>
        </div>
        <div className="sh-item">
          <p className="sh-item-h">Inverters</p>
          <div className="sh-row2">
            {field("How many", invQty, setInvQty, { mode: "numeric", hint: "0 if none" })}
            {field("Price each (USD)", invUsd, setInvUsd)}
          </div>
        </div>
        <div className="sh-item">
          <p className="sh-item-h">Lithium batteries</p>
          <div className="sh-row2">
            {field("How many", batQty, setBatQty, { mode: "numeric", hint: "0 if none" })}
            {field("Price each (USD)", batUsd, setBatUsd)}
          </div>
        </div>
      </div>

      <div className="sh-group">
        <p className="sh-group-h">Optional</p>
        <div className="sh-row2">
          {field("Freight you were quoted (USD)", freight, setFreight, { hint: "Leave empty and Sahel buys an estimate" })}
          {field("Your price to the customer (₦)", sell, setSell, { hint: "Shows your margin" })}
        </div>
        {field("Petrol price where they live (₦ per litre)", petrol, setPetrol, { hint: "Compares the system with running a petrol generator" })}
      </div>

      <div className="sh-submit">
        {busy ? (
          <ul className="sh-steps" aria-live="polite">
            {STEPS.map((s) => <li key={s}><span className="sh-dot" aria-hidden="true" />{s}</li>)}
          </ul>
        ) : null}
        {error && <p className="sh-error" role="alert">{error}</p>}
        <PillButton type="submit" disabled={busy}>{busy ? "Checking the quote" : "Check this quote"}</PillButton>
      </div>
    </form>
  );
}
