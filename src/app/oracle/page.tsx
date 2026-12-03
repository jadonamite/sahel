import { Mark } from "../../ui/Mark";
import { Foot } from "../../ui/Foot";
import { TARIFF, SURCHARGE_PCT_OF_DUTY, CISS_PCT_OF_FOB, ETLS_PCT_OF_CIF, VAT_PCT } from "../../core/duty";

export const metadata = { title: "Duty oracle · Sahel" };

export default function Oracle() {
  return (
    <div className="sh">
      <header className="sh-top"><a className="sh-brand" href="/"><Mark />Sahel</a></header>
      <section className="sh-hero">
        <h1 className="sh-h1">Nigerian import duty, as a signed answer.</h1>
        <p className="sh-lede">
          Ask for an HS code and a port price. The oracle returns the duty, surcharge, CISS, ETLS and VAT, converts them at the exchange rate Nigeria Customs publishes
          for that day, and signs the whole answer so any app can check it came from here.
        </p>
      </section>
      <div className="rp-grid">
        <section className="sh-card">
          <h2 className="rp-h2">Ask it</h2>
          <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-all", fontSize: 14 }}>GET /api/duty?hs=8541.43&amp;fob_usd=1000&amp;freight_usd=120</pre>
          <p className="rp-p"><a href="/api/duty?hs=8541.43&fob_usd=1000&freight_usd=120">Try it for solar panels</a> · <a href="/api/duty?hs=8507.60&fob_usd=1000&freight_usd=120">for lithium batteries</a></p>
        </section>
        <section className="sh-card">
          <h2 className="rp-h2">Lines it serves</h2>
          <div className="rp-scroll">
            <table className="rp-table">
              <thead><tr><th>HS</th><th>Duty</th><th>VAT</th><th>Status</th></tr></thead>
              <tbody>{TARIFF.map((t) => <tr key={t.hs}><td>{t.hs} {t.label}<br /><span style={{ fontSize: 12, color: "var(--quiet)" }}>{t.source}</span></td><td>{t.dutyPct}%</td><td>{t.vat ? `${VAT_PCT}%` : "none"}</td><td>{t.status}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="rp-p" style={{ fontSize: 14 }}>On every line: {SURCHARGE_PCT_OF_DUTY}% surcharge on the duty, {CISS_PCT_OF_FOB}% CISS on the port price, {ETLS_PCT_OF_CIF}% ETLS on the value with freight and insurance. Exchange rate from api.customs.gov.ng.</p>
        </section>
      </div>
      <Foot />
    </div>
  );
}
