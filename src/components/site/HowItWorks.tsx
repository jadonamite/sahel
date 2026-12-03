'use client';

import { useState } from 'react';
import { Paint } from './Paint';

const STEPS = [
  { num: '01', label: 'Send the quote', caption: 'Take a photo, upload a PDF or paste the supplier’s message.' },
  { num: '02', label: 'Check what was read', caption: 'Review the extracted products, quantities and prices. Correct anything before running the check.' },
  { num: '03', label: 'Read the report', caption: 'See estimated landed cost in naira, expected solar output and cost per kWh.' },
];

const SOURCES = ['Photo', 'PDF', 'Paste'] as const;

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [source, setSource] = useState<(typeof SOURCES)[number]>('Paste');

  return (
    <div className="panel-paint" style={{ padding: '32px 16px 0' }}>
      <Paint variant="tide" id="how" />

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="tabs" role="tablist" aria-label="How Sahel works">
          {STEPS.map((s, i) => (
            <button
              key={s.label}
              role="tab"
              id={`how-tab-${i}`}
              aria-selected={i === active}
              aria-controls="how-panel"
              className="tab"
              onClick={() => setActive(i)}
            >
              <span>{s.num}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <p
        className="small centered"
        style={{
          maxWidth: '48ch',
          margin: '16px auto 0',
          padding: '8px 16px',
          borderRadius: 12,
          background: 'rgb(255 253 247 / 0.85)',
          color: '#1c1c1c',
        }}
      >
        {STEPS[active].caption}
      </p>

      <div style={{ maxWidth: 480, margin: '24px auto 0' }}>
        <div className="mock" id="how-panel" role="tabpanel" aria-labelledby={`how-tab-${active}`} style={{ transform: 'translateY(24px)' }}>
          <div className="mock-chrome" aria-hidden><span /><span /><span /></div>

          {active === 0 && (
            <div className="mock-body">
              <div className="mock-top">
                <span className="small">New check</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  {SOURCES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSource(s)}
                      style={{
                        minHeight: 44,
                        padding: '4px 12px',
                        borderRadius: 8,
                        border: 0,
                        font: 'inherit',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        background: source === s ? 'var(--accent)' : 'var(--card)',
                        color: source === s ? '#1c1c1c' : 'var(--ink-2)',
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div
                style={{
                  marginTop: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--card)',
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: 'var(--ink-2)',
                  minHeight: 112,
                }}
              >
                {source === 'Paste' && (
                  <>
                    Dear friend, quotation as below:
                    <br />450W mono panel x12 pcs, USD 62/pc
                    <br />Hybrid inverter x1, USD 540
                    <br />Lithium battery x1, USD 1150
                    <br />FOB Ningbo.
                    <br />Ningbo Sunrise Energy
                  </>
                )}
                {source === 'Photo' && <>quotation-ningbo.jpg<br />Taken on your phone</>}
                {source === 'PDF' && <>PI-2026-1187.pdf<br />Proforma invoice · 2 pages</>}
              </div>
              <div className="mock-row" style={{ marginTop: 4 }}>
                <span className="small">Installed in</span>
                <span>Lagos</span>
              </div>
              <div className="mock-cta">Read the quote</div>
            </div>
          )}

          {active === 1 && (
            <div className="mock-body">
              <div className="mock-top">
                <span className="small">Ningbo Sunrise Energy Co., Ltd.</span>
                <span className="badge badge-good">4 lines read</span>
              </div>
              <div style={{ marginTop: 8 }}>
                <div className="mock-row"><span>12 × panel · 450 W</span><span>$62 each</span></div>
                <div className="mock-row"><span>1 × inverter</span><span>$540</span></div>
                <div className="mock-row"><span>1 × lithium battery</span><span>$1,150</span></div>
                <div className="mock-row"><span className="small">Currency:</span><span>US dollars</span></div>
                <div className="mock-row"><span className="small">Shipping terms:</span><span>FOB</span></div>
              </div>
              <div className="mock-cta">Run the check</div>
            </div>
          )}

          {active === 2 && (
            <div className="mock-body">
              <div className="mock-top">
                <span className="small">Landed in Lagos</span>
                <span className="badge">Exchange rate: $1 = ₦1,382</span>
              </div>
              <div className="small" style={{ marginTop: 8 }}>Estimated landed cost:</div>
              <div className="mock-big" style={{ marginTop: 0 }}>₦4,333,193</div>
              <div style={{ marginTop: 8 }}>
                <div className="mock-row"><span className="small">Estimated annual output:</span><span>7,765 kWh</span></div>
                <div className="mock-row"><span className="small">Against the label:</span><span>21% below manufacturer&rsquo;s label</span></div>
                <div className="mock-row"><span className="small">Cost per kWh over 25 years, solar:</span><span>₦24</span></div>
                <div className="mock-row"><span className="small">Petrol generator:</span><span>₦630</span></div>
              </div>
              <div className="mock-note">Full breakdown: Import charges, supplier checks and freight below.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
