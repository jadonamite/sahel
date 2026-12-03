"use client";
import { useEffect, useState } from "react";
import { PillButton } from "./kit/PillButton";
import { SelectMenu } from "./kit/SelectMenu";
import { AppShell, Caret, StepNav } from "./app/AppShell";
import { Sheet } from "./app/Sheet";
import { TOWNS } from "../core/towns";
import type { ReadQuote } from "../core/read";

const towns = TOWNS.map((t) => ({ value: t.id, label: t.name, hint: t.state }));
const SOURCES = [
  { id: "photo", label: "Photo" },
  { id: "pdf", label: "PDF" },
  { id: "paste", label: "Paste" },
] as const;
type Source = (typeof SOURCES)[number]["id"];
type Kind = "panel" | "inverter" | "battery";
type Line = { kind: Kind; description: string; qty: string; price: string; watts: string };
const KIND_LABEL: Record<Kind, string> = { panel: "Panels", inverter: "Inverter", battery: "Battery" };
const KINDS: Kind[] = ["panel", "inverter", "battery"];
const PROGRESS = [
  "Getting today's customs exchange rate",
  "Checking solar output for your customer's town against satellite records",
  "Getting freight and port waiting-time information from Telegraph",
  "Checking the supplier against available records",
  "Getting the dust forecast",
];
const money = (s: string) => {
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}` : s;
};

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
  const [source, setSource] = useState<Source>("photo");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [town, setTown] = useState("lagos");
  const [stage, setStage] = useState<"send" | "review" | "checking">("send");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [supplier, setSupplier] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [lines, setLines] = useState<Line[]>([]);
  const [left, setLeft] = useState<string[]>([]);
  const [freight, setFreight] = useState("");
  const [sell, setSell] = useState("");
  const [petrol, setPetrol] = useState("");
  const [editing, setEditing] = useState<number | "supplier" | "extras" | null>(null);
  const [tick, setTick] = useState(0);

  // While the check runs, move down the list; the last item stays open until the report is ready.
  useEffect(() => {
    if (stage !== "checking") return;
    setTick(0);
    const t = setInterval(() => setTick((n) => Math.min(n + 1, PROGRESS.length - 1)), 2400);
    return () => clearInterval(t);
  }, [stage]);

  async function read() {
    setError("");
    const form = new FormData();
    if (source === "paste") {
      if (text.trim().length < 10) return setError("Paste the supplier's message first.");
      form.set("text", text);
    } else {
      if (!file) return setError(source === "photo" ? "Take or choose a photo of the quote first." : "Choose the PDF first.");
      form.set("file", source === "photo" ? await shrink(file) : file, file.name);
    }
    setBusy(true);
    try {
      const res = await fetch("/api/read", { method: "POST", body: form });
      const body = (await res.json().catch(() => ({}))) as { read?: ReadQuote; error?: string };
      if (!res.ok || !body.read) throw new Error(body.error ?? "Sahel couldn't read that just now. Try again or enter the details by hand.");
      const r = body.read;
      setSupplier(r.supplier);
      setCurrency(r.currency);
      setLines(r.lines.flatMap((l) => (l.kind === "other" ? [] : [{ kind: l.kind, description: l.description, qty: String(l.qty), price: String(l.unitPrice), watts: l.watts ? String(l.watts) : "" }])));
      setLeft(r.lines.filter((l) => l.kind === "other").map((l) => l.description || "Unnamed line"));
      setStage("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sahel couldn't read that just now. Try again or enter the details by hand.");
    } finally {
      setBusy(false);
    }
  }

  function byHand() {
    setError("");
    setSupplier("");
    setCurrency("USD");
    setLines([]);
    setLeft([]);
    setStage("review");
  }

  async function run() {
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
      setTick(PROGRESS.length);
      window.location.href = `/q/${body.id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "The check couldn't be completed. Try again.");
      setStage("review");
    }
  }

  const set = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const addLine = () => {
    setLines((ls) => [...ls, { kind: "panel", description: "", qty: "1", price: "", watts: "" }]);
    setEditing(lines.length);
  };
  const line = typeof editing === "number" ? lines[editing] : undefined;
  const townName = TOWNS.find((t) => t.id === town)?.name ?? "";

  if (stage === "send")
    return (
      <AppShell
        step="send"
        nav={<StepNav n={1} total={3} />}
        actions={
          <>
            <PillButton onClick={read} disabled={busy}>{busy ? "Reading..." : "Read the quote"}</PillButton>
            <button type="button" className="ap-more" onClick={byHand} disabled={busy}>Enter the details by hand instead</button>
          </>
        }
      >
        <div className="ap-head">
          <p className="ap-eyebrow">New check</p>
          <h1 className="ap-title">Check a quote</h1>
        </div>
        <div className="ap-seg" role="tablist" aria-label="How you have the quote">
          {SOURCES.map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={source === s.id} onClick={() => { setSource(s.id); setFile(null); setError(""); }}>
              {s.label}
            </button>
          ))}
        </div>
        {source === "paste" ? (
          <textarea className="ap-input" aria-label="Supplier's message" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the WhatsApp message, email or chat here." />
        ) : (
          <label className="ap-drop">
            <input type="file" accept={source === "photo" ? "image/jpeg,image/png,image/webp" : "application/pdf"} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <strong>{file ? file.name : source === "photo" ? "Take or choose a photo" : "Choose the PDF"}</strong>
            <span>{file ? "Tap to change it." : source === "photo" ? "The quote, a screenshot or a printed page." : "Proforma invoice or quotation sheet."}</span>
          </label>
        )}
        <div className="ap-group">
          <p className="ap-label">Where will it be installed?</p>
          <SelectMenu label="Town" value={town} options={towns} onChange={setTown} searchable searchPlaceholder="Search towns" />
        </div>
        <p className={`ap-hint${error ? " is-bad" : ""}`} role={error ? "alert" : undefined}>{error}</p>
      </AppShell>
    );

  if (stage === "checking")
    return (
      <AppShell step="checking" nav={<StepNav n={3} total={3} />}>
        <div className="ap-head">
          <p className="ap-eyebrow">{townName}</p>
          <h1 className="ap-title">Checking the quote...</h1>
        </div>
        <ul className="ap-steps" aria-live="polite">
          {PROGRESS.map((p, i) => (
            <li key={p} className={i < tick ? "is-done" : i === tick ? "is-now" : ""}>
              <span className="ap-tick" aria-hidden="true">{i < tick && <svg viewBox="0 0 256 256" width="14" height="14" fill="currentColor"><path d="M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z" /></svg>}</span>
              {p}
            </li>
          ))}
        </ul>
      </AppShell>
    );

  return (
    <AppShell
      step="review"
      nav={<StepNav n={2} total={3} onBack={() => { setStage("send"); setError(""); }} />}
      actions={
        <>
          <PillButton onClick={run}>Run the check</PillButton>
          <button type="button" className="ap-more" onClick={() => { setStage("send"); setError(""); }}>Send a different quote</button>
        </>
      }
    >
      <div className="ap-head">
        <p className="ap-eyebrow">Read from the quote</p>
      </div>
      <div className="ap-rows">
        <button type="button" className="ap-row" onClick={() => setEditing("supplier")}>
          <span><small>Supplier</small>{supplier || "Add the supplier's name"}</span>
          <Caret />
        </button>
        {lines.map((l, i) => (
          <button type="button" className="ap-row" key={i} onClick={() => setEditing(i)}>
            <span>
              <small>{l.description || KIND_LABEL[l.kind]}</small>
              {l.qty} × {KIND_LABEL[l.kind]}{l.kind === "panel" && l.watts ? ` · ${l.watts} W` : ""}
            </span>
            <b>{l.price ? `${money(l.price)} each` : "Add price"}</b>
          </button>
        ))}
        <button type="button" className="ap-row" onClick={addLine}>
          <span>Add a line</span>
          <Caret />
        </button>
      </div>
      {currency !== "USD" && <p className="ap-hint is-bad">Prices are in {currency}. Change them to US dollars below before you run the check.</p>}
      {left.length > 0 && <p className="ap-hint">Not included in this check: {left.join(", ")}.</p>}
      <button type="button" className="ap-more" onClick={() => setEditing("extras")}>Add your price, freight or petrol price</button>
      <p className={`ap-hint${error ? " is-bad" : ""}`} role={error ? "alert" : undefined}>{error}</p>

      <Sheet open={editing === "supplier"} onClose={() => setEditing(null)} title="Supplier">
        <input className="ap-input" aria-label="Supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
        <div className="ap-group">
          <p className="ap-label">Where will it be installed?</p>
          <SelectMenu label="Town" value={town} options={towns} onChange={setTown} searchable searchPlaceholder="Search towns" />
        </div>
      </Sheet>

      <Sheet open={line !== undefined} onClose={() => setEditing(null)} title={line ? KIND_LABEL[line.kind] : "Line"}>
        {line && typeof editing === "number" && (
          <>
            <div className="ap-seg" role="tablist" aria-label="Product">
              {KINDS.map((k) => (
                <button key={k} type="button" role="tab" aria-selected={line.kind === k} onClick={() => set(editing, { kind: k })}>{KIND_LABEL[k]}</button>
              ))}
            </div>
            {line.description && <p>{line.description}</p>}
            {line.kind === "panel" && (
              <label className="ap-group"><span className="ap-label">Watts each</span><input className="ap-input" inputMode="numeric" value={line.watts} onChange={(e) => set(editing, { watts: e.target.value })} /></label>
            )}
            <div className="ap-two">
              <label className="ap-group"><span className="ap-label">How many</span><input className="ap-input" inputMode="numeric" value={line.qty} onChange={(e) => set(editing, { qty: e.target.value })} /></label>
              <label className="ap-group"><span className="ap-label">Price each (USD)</span><input className="ap-input" inputMode="decimal" value={line.price} onChange={(e) => set(editing, { price: e.target.value })} /></label>
            </div>
            <button type="button" className="ap-more" onClick={() => { setLines((ls) => ls.filter((_, j) => j !== editing)); setEditing(null); }}>Remove</button>
          </>
        )}
      </Sheet>

      <Sheet open={editing === "extras"} onClose={() => setEditing(null)} title="Add your price, freight or petrol price">
        <label className="ap-group"><span className="ap-label">Your price to the customer (₦)</span><input className="ap-input" inputMode="decimal" value={sell} onChange={(e) => setSell(e.target.value)} /></label>
        <label className="ap-group"><span className="ap-label">Freight quoted (USD)</span><input className="ap-input" inputMode="decimal" value={freight} onChange={(e) => setFreight(e.target.value)} placeholder="Sahel finds it." /></label>
        <label className="ap-group"><span className="ap-label">Petrol where they live (₦ per litre)</span><input className="ap-input" inputMode="decimal" value={petrol} onChange={(e) => setPetrol(e.target.value)} /></label>
      </Sheet>
    </AppShell>
  );
}
