"use client";
import { useRef, useState } from "react";
import { PillButton } from "./kit/PillButton";
import { SelectMenu } from "./kit/SelectMenu";
import { QuoteForm } from "./QuoteForm";
import { TOWNS } from "../core/towns";
import type { ReadKind, ReadQuote } from "../core/read";

const towns = TOWNS.map((t) => ({ value: t.id, label: t.name, hint: t.state }));
const SOURCES = [
  { id: "photo", label: "Photo" },
  { id: "pdf", label: "PDF" },
  { id: "paste", label: "Paste" },
] as const;
type Source = (typeof SOURCES)[number]["id"];
type Line = { kind: ReadKind; description: string; qty: string; price: string; watts: string };
const KIND_LABEL: Record<ReadKind, string> = { panel: "Panels", inverter: "Inverter", battery: "Battery", other: "Other" };
const STEPS = [
  "Getting today's customs exchange rate",
  "Checking solar output for your customer's town against satellite records",
  "Getting freight and port waiting-time information from Telegraph",
  "Checking the supplier against available records",
  "Getting the dust forecast",
];

// Phones send large photos. Scale to 1800 px on the long side before upload.
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("shrink"))), "image/jpeg", 0.85));
  } catch {
    return file;
  }
}

export function QuoteReader() {
  const [manual, setManual] = useState(false);
  const [source, setSource] = useState<Source>("photo");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [town, setTown] = useState("lagos");
  const [stage, setStage] = useState<"send" | "reading" | "review" | "checking">("send");
  const [error, setError] = useState("");
  const [supplier, setSupplier] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [lines, setLines] = useState<Line[]>([]);
  const [left, setLeft] = useState<string[]>([]);
  const [freight, setFreight] = useState("");
  const [sell, setSell] = useState("");
  const [petrol, setPetrol] = useState("");
  const input = useRef<HTMLInputElement>(null);

  if (manual) return <QuoteForm />;

  async function read(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const form = new FormData();
    if (source === "paste") {
      if (text.trim().length < 10) return setError("Paste the supplier's message first.");
      form.set("text", text);
    } else {
      if (!file) return setError(source === "photo" ? "Take or choose a photo of the quote first." : "Choose the PDF first.");
      form.set("file", source === "photo" ? await shrink(file) : file, file.name);
    }
    setStage("reading");
    try {
      const res = await fetch("/api/read", { method: "POST", body: form });
      const body = (await res.json().catch(() => ({}))) as { read?: ReadQuote; error?: string };
      if (!res.ok || !body.read) throw new Error(body.error ?? "Sahel couldn't read that just now. Try again or enter the details by hand.");
      const r = body.read;
      setSupplier(r.supplier);
      setCurrency(r.currency);
      setLines(r.lines.filter((l) => l.kind !== "other").map((l) => ({ kind: l.kind, description: l.description, qty: String(l.qty), price: String(l.unitPrice), watts: l.watts ? String(l.watts) : "" })));
      setLeft(r.lines.filter((l) => l.kind === "other").map((l) => l.description || "Unnamed line"));
      setStage("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sahel couldn't read that just now. Try again or enter the details by hand.");
      setStage("send");
    }
  }

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const n = (s: string) => (s.trim() === "" ? undefined : Number(s.replace(/,/g, "")));
    if (!supplier.trim()) return setError("Add the supplier's name.");
    if (lines.length === 0) return setError("Add at least one panel, inverter or battery.");
    setStage("checking");
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplier, townId: town, freightUsd: n(freight), sellNgn: n(sell), petrolNgnPerLitre: n(petrol),
          items: lines.map((l) => ({ kind: l.kind, description: l.description, qty: n(l.qty), unitUsd: n(l.price), watts: l.kind === "panel" ? n(l.watts) : undefined })),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.id) throw new Error(body.error ?? "The check couldn't be completed. Try again.");
      window.location.href = `/q/${body.id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "The check couldn't be completed. Try again.");
      setStage("review");
    }
  }

  const set = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  if (stage === "send" || stage === "reading")
    return (
      <form className="sh-card" onSubmit={read}>
        <div className="sh-group">
          <div className="qr-seg" role="tablist" aria-label="How you have the quote">
            {SOURCES.map((s) => (
              <button key={s.id} type="button" role="tab" aria-selected={source === s.id} onClick={() => { setSource(s.id); setFile(null); setError(""); }}>
                {s.label}
              </button>
            ))}
          </div>
          {source === "paste" ? (
            <label className="sh-field">
              <span>Supplier&rsquo;s message</span>
              <textarea className="sh-input qr-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the WhatsApp message, email or chat here." rows={7} />
            </label>
          ) : (
            <label className="qr-drop">
              <input
                ref={input}
                type="file"
                accept={source === "photo" ? "image/jpeg,image/png,image/webp" : "application/pdf"}
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <strong>{file ? file.name : source === "photo" ? "Take or choose a photo" : "Choose the PDF"}</strong>
              <span>{file ? "Tap to change it." : source === "photo" ? "The quote, a screenshot or a printed page." : "Proforma invoice or quotation sheet."}</span>
            </label>
          )}
        </div>
        <div className="sh-field">
          <span>Where will it be installed?</span>
          <SelectMenu label="Town" value={town} options={towns} onChange={setTown} searchable searchPlaceholder="Search towns" />
        </div>
        <div className="sh-submit">
          {stage === "reading" && (
            <ul className="sh-steps" aria-live="polite"><li><span className="sh-dot" aria-hidden="true" />Reading...</li></ul>
          )}
          {error && <p className="sh-error" role="alert">{error}</p>}
          <PillButton type="submit" disabled={stage === "reading"}>{stage === "reading" ? "Reading..." : "Read the quote"}</PillButton>
          <button type="button" className="qr-link" onClick={() => setManual(true)}>Enter the details by hand instead</button>
        </div>
      </form>
    );

  return (
    <form className="sh-card" onSubmit={run}>
      <div className="sh-group">
        <p className="sh-group-h">Read from the quote</p>
        <label className="sh-field">
          <span>Supplier</span>
          <input className="sh-input" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
        </label>
        {currency !== "USD" && (
          <p className="qr-warn">Prices are in {currency}. Change them to US dollars below before you run the check.</p>
        )}
      </div>

      <div className="sh-group">
        {lines.map((l, i) => (
          <div className="sh-item" key={i}>
            <div className="qr-line-head">
              <p className="sh-item-h">{KIND_LABEL[l.kind]}</p>
              <button type="button" className="qr-remove" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} aria-label={`Remove ${l.description || KIND_LABEL[l.kind]}`}>Remove</button>
            </div>
            {l.description && <p className="qr-desc">{l.description}</p>}
            <div className={l.kind === "panel" ? "sh-row3" : "sh-row2"}>
              {l.kind === "panel" && (
                <label className="sh-field"><span>Watts each</span><input className="sh-input" inputMode="numeric" value={l.watts} onChange={(e) => set(i, { watts: e.target.value })} /></label>
              )}
              <label className="sh-field"><span>How many</span><input className="sh-input" inputMode="numeric" value={l.qty} onChange={(e) => set(i, { qty: e.target.value })} /></label>
              <label className="sh-field"><span>Price each (USD)</span><input className="sh-input" inputMode="decimal" value={l.price} onChange={(e) => set(i, { price: e.target.value })} /></label>
            </div>
          </div>
        ))}
        {left.length > 0 && (
          <p className="qr-left">Not included in this check: {left.join(", ")}.</p>
        )}
      </div>

      <details className="qr-more">
        <summary>Add your price, freight or petrol price</summary>
        <div className="sh-group" style={{ marginTop: 12 }}>
          <div className="sh-row2">
            <label className="sh-field"><span>Your price to the customer (₦)</span><input className="sh-input" inputMode="decimal" value={sell} onChange={(e) => setSell(e.target.value)} /></label>
            <label className="sh-field"><span>Freight quoted (USD)</span><input className="sh-input" inputMode="decimal" value={freight} onChange={(e) => setFreight(e.target.value)} placeholder="Sahel finds it." /></label>
          </div>
          <label className="sh-field"><span>Petrol where they live (₦ per litre)</span><input className="sh-input" inputMode="decimal" value={petrol} onChange={(e) => setPetrol(e.target.value)} /></label>
        </div>
      </details>

      <div className="sh-submit">
        {stage === "checking" && (
          <ul className="sh-steps" aria-live="polite">
            {STEPS.map((s) => <li key={s}><span className="sh-dot" aria-hidden="true" />{s}</li>)}
          </ul>
        )}
        {error && <p className="sh-error" role="alert">{error}</p>}
        <PillButton type="submit" disabled={stage === "checking"}>{stage === "checking" ? "Checking the quote..." : "Run the check"}</PillButton>
        <button type="button" className="qr-link" onClick={() => { setStage("send"); setError(""); }} disabled={stage === "checking"}>Send a different quote</button>
      </div>
    </form>
  );
}
