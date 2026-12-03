import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadCheck } from "../../../server/check";
import { Mark } from "../../../ui/Mark";
import { Foot } from "../../../ui/Foot";
import { PillLink } from "../../../ui/kit/PillButton";
import { LIFETIME_YEARS } from "../../../core/quote";
import { LABEL_SUN_HOURS } from "../../../core/yield";
import type { DustReading, VendorCheck } from "../../../telegraph/buys";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Quote check · Sahel", robots: { index: false, follow: false } };

const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;
const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const KIND = { panel: "Panels", inverter: "Inverters", battery: "Lithium batteries" } as const;
const EXPLORER: Record<string, string> = { "eip155:84532": "https://sepolia.basescan.org/tx/", "eip155:11155111": "https://sepolia.etherscan.io/tx/" };

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = await loadCheck(id);
  if (!check) notFound();
  const { report: r, input, buys, townName } = check;
  const byKind = Object.fromEntries(buys.map((b) => [b.kind, b]));
  const vendor = byKind.vendor?.ok ? (byKind.vendor.value as VendorCheck) : undefined;
  const dust = byKind.dust?.ok ? (byKind.dust.value as DustReading) : undefined;
  const port = byKind.port?.ok ? (byKind.port.value as number) : undefined;
  const maxMonth = Math.max(...r.site.monthly);
  const unconfirmed = r.lines.some((l) => l.line.status === "unconfirmed");
  const totalCharges = r.lines.reduce((s, l) => s + l.totalChargesUsd, 0);

  return (
    <div className="sh">
      <header className="sh-top"><a className="sh-brand" href="/"><Mark />Sahel</a></header>

      <section className="rp-head">
        <p className="rp-kicker">{input.supplier} · installed in {townName} · {r.kwp} kW of panels</p>
        <h1 className="rp-big">{naira(r.landedNgn)}</h1>
        <p className="rp-sub">landed in Lagos, duty and charges paid at the customs rate of <b>{naira(r.fx.rate)}</b> to the dollar ({r.fx.effectiveDate}).</p>
      </section>

      <div className="rp-grid">
        <section className="sh-card">
          <div className="rp-stat">
            <div className="rp-tile is-sun"><span className="n">{naira(r.ngnPerKwh)}</span><span className="l">per kWh it will really produce over {LIFETIME_YEARS} years</span></div>
            {r.generatorNgnPerKwh !== undefined && <div className="rp-tile"><span className="n">{naira(r.generatorNgnPerKwh)}</span><span className="l">per kWh from a petrol generator at {naira(input.petrolNgnPerLitre!)} a litre</span></div>}
            {r.marginNgn !== undefined && <div className="rp-tile"><span className="n">{naira(r.marginNgn)}</span><span className="l">your margin at {naira(r.sellNgn!)} ({r.marginPct}%)</span></div>}
          </div>
        </section>

        <section className="sh-card">
          <h2 className="rp-h2">What the panels will really make in {townName}</h2>
          <p className="rp-p">
            A {r.kwp} kW array is often sold as if it gives its label watts for {LABEL_SUN_HOURS} hours every day. In {townName} the satellite record says
            it gives <b>{r.realKwhYear.toLocaleString("en-NG")} kWh a year</b>, {r.shortfallPct > 0 ? `${r.shortfallPct}% less than that` : `${Math.abs(r.shortfallPct)}% more than that`}.
            Heat alone takes {Math.abs(r.site.tempLossPct).toFixed(1)}% off, because panels lose output as they get hot.
          </p>
          <div className="rp-bars">
            <div className="rp-bar"><span>Label assumption</span><span className="rp-bar-track"><span className="rp-bar-fill" style={{ width: "100%" }} /></span><span>{r.labelKwhYear.toLocaleString("en-NG")} kWh</span></div>
            <div className="rp-bar"><span>Real, {townName}</span><span className="rp-bar-track"><span className="rp-bar-fill is-real" style={{ width: `${Math.min(100, (r.realKwhYear / Math.max(1, r.labelKwhYear)) * 100)}%` }} /></span><span>{r.realKwhYear.toLocaleString("en-NG")} kWh</span></div>
          </div>
          <div className="rp-months" role="img" aria-label="Output per month, kWh per kW of panels">
            {r.site.monthly.map((m, i) => (
              <div key={i} className={`rp-month${i === 11 || i <= 1 ? " is-dust" : ""}`}><i style={{ height: `${(m / maxMonth) * 72}px` }} /><span>{MONTHS[i]}</span></div>
            ))}
          </div>
          {dust && (
            <p className="rp-p">
              Harmattan check: the dust forecast for {townName} over the next {Math.round(dust.hours / 24)} days peaks at <b>{Math.round(dust.peakDust)} µg/m³</b> of dust
              (aerosol depth {dust.peakAod.toFixed(2)}). {dust.peakAod >= 0.4 && dust.peakDust >= 100 ? "That is harmattan haze: expect output this week below the monthly bar, and plan for panel cleaning." : dust.peakAod >= 0.4 ? "There is little dust, but the air is hazy, so expect output this week a little below the monthly bar." : "The sky is clear enough that this week should match the monthly bar."}
            </p>
          )}
          <p className="rp-meta rp-p" style={{ fontSize: 12 }}>{r.site.source}. {r.lifetimeKwh.toLocaleString("en-NG")} kWh over {LIFETIME_YEARS} years, allowing 0.5% panel wear a year.</p>
        </section>

        <section className="sh-card">
          <h2 className="rp-h2">Landed cost, line by line</h2>
          <div className="rp-scroll">
            <table className="rp-table">
              <thead><tr><th>Item</th><th className="rp-wide">At the port</th><th className="rp-wide">Freight and insurance</th><th>Duty</th><th>Charges</th><th>Landed</th></tr></thead>
              <tbody>
                {r.lines.map((l) => (
                  <tr key={l.item.kind}>
                    <td>{l.item.qty} × {KIND[l.item.kind]}<br /><span className={`rp-tag${l.line.status === "confirmed" ? " is-ok" : ""}`}>HS {l.line.hs} · {l.line.status === "confirmed" ? "rate confirmed" : "rate to confirm"}</span></td>
                    <td className="rp-wide">{usd(l.fobUsd)}</td>
                    <td className="rp-wide">{usd(l.freightUsd + l.insuranceUsd)}</td>
                    <td>{l.line.dutyPct}%</td>
                    <td>{usd(l.totalChargesUsd)}</td>
                    <td>{naira((l.cifUsd + l.totalChargesUsd) * r.fx.rate)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td>Total</td><td className="rp-wide">{usd(r.fobUsd)}</td><td className="rp-wide">{usd(r.lines.reduce((s, l) => s + l.freightUsd + l.insuranceUsd, 0))}</td><td /><td>{usd(totalCharges)}</td><td>{naira(r.landedNgn)}</td></tr></tfoot>
            </table>
          </div>
          <p className="rp-p" style={{ fontSize: 14 }}>
            Charges are the duty, a 7% surcharge on the duty, 1% CISS on the port price, 0.5% ETLS and 7.5% VAT where it applies. Solar panels pay no duty and no VAT under
            Customs circular T&amp;T/2024/18. Freight {r.freightSource === "telegraph" ? <>is this order's share of a 40 ft container, by volume ({r.volumeM3} m³), at a container rate of {usd(r.containerUsd ?? 0)} bought on Telegraph: {usd(r.freightUsd)}</> : <>is your quoted {usd(r.freightUsd)}</>}.
            {unconfirmed && " Inverter and battery rates come from the ECOWAS tariff band and are marked until an official schedule line is read."}
          </p>
        </section>

        <section className="sh-card">
          <h2 className="rp-h2">Supplier and shipping</h2>
          {vendor ? (
            <p className="rp-p">
              <b>{vendor.sanctionsHit ? "Sanctions match found." : "No sanctions match."}</b> {input.supplier} was screened against the US Treasury OFAC list.
              {vendor.identityAmbiguous || vendor.verdict !== "Verified" ? " The global company registry (GLEIF) has no confirmed record for this name, which is normal for factories that only trade through Alibaba. Ask for the business licence before you pay." : ` Registry record: ${vendor.legalName}.`}
            </p>
          ) : <p className="rp-p">The supplier check did not answer this time.</p>}
          {port !== undefined && <p className="rp-p">Ships are waiting about <b>{Math.round(port)} hours</b> to berth at Apapa (an estimate bought on Telegraph).</p>}
        </section>

        <section className="sh-card">
          <h2 className="rp-h2">Bought on Telegraph for this check</h2>
          <ul className="rp-buys">
            {buys.map((b) => (
              <li key={b.kind}>
                <div className="top"><span>{b.intent.replace(/_GENERAL$/, "").replace(/_/g, " ").toLowerCase()}</span><span>{b.costUsd !== undefined ? `${b.costUsd} USDC` : b.ok ? "" : "no answer"}</span></div>
                <div className="meta">{b.minerName ?? `Miner ${b.minerId}`}{b.text ? ` · ${b.text.slice(0, 160)}` : ""}</div>
                {b.tx && <div className="meta">Payment <a href={`${EXPLORER[b.network ?? ""] ?? "#"}${b.tx}`} target="_blank" rel="noreferrer">{b.tx.slice(0, 10)}…{b.tx.slice(-6)}</a>{b.signalHash ? ` · signal ${b.signalHash.slice(0, 10)}…` : ""}</div>}
              </li>
            ))}
          </ul>
        </section>

        <div className="rp-actions">
          <PillLink href="/">Check another quote</PillLink>
        </div>
      </div>
      <Foot />
    </div>
  );
}
