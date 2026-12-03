'use client';
import { PillLink } from './kit/PillButton';
import { AppShell } from './app/AppShell';
import { Details } from './app/Sheet';
import type { Check } from '../server/check';
import type { DustReading, VendorCheck } from '../telegraph/buys';
import { makeCall } from '../core/call';

const naira = (n: number) => `₦${Math.round(n).toLocaleString('en-NG')}`;
const usd = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const KIND = { panel: 'Panels', inverter: 'Inverters', battery: 'Lithium batteries' } as const;
const EXPLORER: Record<string, string> = { 'eip155:84532': 'https://sepolia.basescan.org/tx/', 'eip155:11155111': 'https://sepolia.etherscan.io/tx/' };

export function ReportView({ check }: { check: Check }) {
  const { report: r, input, buys, townName } = check;
  const by = Object.fromEntries(buys.map((b) => [b.kind, b]));
  const vendor = by.vendor?.ok ? (by.vendor.value as VendorCheck) : undefined;
  const dust = by.dust?.ok ? (by.dust.value as DustReading) : undefined;
  const port = by.port?.ok ? (by.port.value as number) : undefined;
  const maxMonth = Math.max(...r.site.monthly);
  const below = Math.round(r.shortfallPct);
  const call = makeCall(input, r, vendor ? { sanctionsHit: vendor.sanctionsHit, registryFound: !(vendor.identityAmbiguous || vendor.verdict !== 'Verified') } : undefined);
  const lead = call.verdict === 'pay' ? call.asks[0] ?? call.reasons[0] : call.reasons.find((x) => /above|below your|margin is|sanctions/i.test(x)) ?? call.reasons[0];

  return (
    <AppShell step="report" actions={<PillLink href="/check">Check another quote</PillLink>}>
      <div className="ap-head">
        <p className="ap-eyebrow">{townName} · {r.kwp} kW · {input.supplier}</p>
        <p className={`ap-call is-${call.verdict}`}>{call.headline}</p>
        {lead && <p className="ap-sub">{lead}</p>}
        <h1 className="ap-big">{naira(r.landedNgn)}</h1>
        <p className="ap-sub">Estimated landed cost · $1 = {naira(r.fx.rate)}</p>
      </div>

      <div className="ap-rows">
        <div className="ap-row">
          <span><small>{below > 0 ? `${below}% below what it’s sold as` : 'A year'}</small>Estimated annual output</span>
          <b>{r.realKwhYear.toLocaleString('en-NG')} kWh</b>
        </div>
        <div className="ap-row">
          <span><small>{r.generatorNgnPerKwh !== undefined ? `Petrol generator: ${naira(r.generatorNgnPerKwh)}` : 'Over 25 years'}</small>Cost per kWh, solar</span>
          <b>{naira(r.ngnPerKwh)}</b>
        </div>
        {r.marginNgn !== undefined && (
          <div className="ap-row">
            <span><small>Your price to the customer: {naira(r.sellNgn!)}</small>Your margin</span>
            <b className={r.marginNgn > 0 ? 'is-good' : ''}>{naira(r.marginNgn)} · {r.marginPct}%</b>
          </div>
        )}
      </div>

      <div className="ap-links">
        <Details label="Why, and what to ask" title={call.headline}>
          {call.reasons.map((x) => <p key={x}>{x}</p>)}
          <p>Supplier check: {vendor ? (vendor.sanctionsHit ? 'match found on the US Treasury OFAC list.' : 'no match on the US Treasury OFAC list.') : 'not checked.'}</p>
          {call.asks.length > 0 && <p className="ap-label">What to ask</p>}
          {call.asks.map((x) => <p key={x}>{x}</p>)}
        </Details>
        <Details label="Line by line" title="Line by line">
          {r.lines.map((l, i) => (
            <div className="ap-line" key={i}>
              <div className="ap-line-top"><span>{l.item.qty} × {KIND[l.item.kind]}</span><span>{naira((l.cifUsd + l.totalChargesUsd) * r.fx.rate)}</span></div>
              <div className="ap-line-sub"><span>At the port</span><span>{usd(l.fobUsd)}</span></div>
              <div className="ap-line-sub"><span>Freight and insurance</span><span>{usd(l.freightUsd + l.insuranceUsd)}</span></div>
              <div className="ap-line-sub"><span>Duty {l.line.dutyPct}% and charges</span><span>{usd(l.totalChargesUsd)}</span></div>
              <div className="ap-line-sub"><span>HS {l.line.hs}</span><span>{l.line.status === 'confirmed' ? 'Rate confirmed' : 'ECOWAS tariff band'}</span></div>
            </div>
          ))}
          <p>Charges are the duty, a 7% surcharge on the duty, 1% CISS, 0.5% ETLS and 7.5% VAT where it applies.</p>
        </Details>

        <Details label="Output by month" title={`Output in ${townName}`}>
          <div className="ap-bars">
            <div className="ap-bar-row">
              <span>What it&rsquo;s sold as</span><span>{r.labelKwhYear.toLocaleString('en-NG')} kWh</span>
              <span className="bar-track"><span className="bar-fill" style={{ display: 'block', width: '100%' }} /></span>
            </div>
            <div className="ap-bar-row">
              <span>Estimated output</span><span>{r.realKwhYear.toLocaleString('en-NG')} kWh</span>
              <span className="bar-track"><span className="bar-fill is-gold" style={{ display: 'block', width: `${Math.min(100, (r.realKwhYear / Math.max(1, r.labelKwhYear)) * 100)}%` }} /></span>
            </div>
          </div>
          <div className="ap-months" role="img" aria-label="Output per month">
            {r.site.monthly.map((m, i) => (
              <div key={i} className={i === 11 || i <= 1 ? 'is-dust' : ''}><i style={{ height: `${(m / maxMonth) * 72}px` }} /><span>{MONTHS[i]}</span></div>
            ))}
          </div>
          {dust && <p>Dust forecast, next {Math.round(dust.hours / 24)} days: {Math.round(dust.peakDust)} µg/m³ at peak.</p>}
          <p>Heat takes {Math.abs(r.site.tempLossPct).toFixed(1)}% off. Satellite records 2005 to 2023, EU JRC PVGIS.</p>
        </Details>

        <Details label="Supplier and shipping" title="Supplier and shipping">
          <p><b>{vendor?.sanctionsHit ? 'Sanctions match found.' : 'No sanctions match.'}</b> {input.supplier}, US Treasury OFAC list.</p>
          {vendor && (vendor.identityAmbiguous || vendor.verdict !== 'Verified')
            ? <p>GLEIF company registry: no record. Ask the supplier for its business licence before you pay.</p>
            : vendor && <p>GLEIF company registry: {vendor.legalName}.</p>}
          <p>Freight: {r.freightSource === 'telegraph' ? `${usd(r.freightUsd)}, your share of a 40 ft container at ${usd(r.containerUsd ?? 0)}` : `${usd(r.freightUsd)}, as quoted`}.</p>
          {port !== undefined && <p>Ships waiting to berth at Apapa: about {Math.round(port)} hours.</p>}
        </Details>

        <Details label="Data bought" title="Bought on Telegraph">
          {buys.map((b) => (
            <div className="ap-line" key={b.kind}>
              <div className="ap-line-top"><span>{b.intent.replace(/_GENERAL$/, '').replace(/_/g, ' ').toLowerCase()}</span><span>{b.costUsd !== undefined ? `${b.costUsd} USDC` : ''}</span></div>
              <div className="ap-line-sub"><span>{b.minerName ?? `Miner ${b.minerId}`}</span></div>
              {b.tx && <a className="ap-mono" href={`${EXPLORER[b.network ?? ''] ?? '#'}${b.tx}`} target="_blank" rel="noreferrer">{b.tx}</a>}
            </div>
          ))}
        </Details>
      </div>
    </AppShell>
  );
}
