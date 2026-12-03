'use client';

import { useState } from 'react';
import { Scatter } from './Scatter';
import { Reveal } from './Reveal';

type Mock = 'read' | 'rate' | 'charges' | 'output';

const CARDS: { num: string; title: string; body: string; mock: Mock }[] = [
  {
    num: '01.',
    title: 'Send it the way you got it',
    body: 'Snap the quote, upload the PDF or paste the WhatsApp message. Sahel reads the supplier, the items, the watts, the quantities and the prices, and shows you what it read before it runs.',
    mock: 'read',
  },
  {
    num: '02.',
    title: 'Naira at the customs rate',
    body: 'Converted at the exchange rate Nigeria Customs publishes for the day, the one your clearing agent pays at.',
    mock: 'rate',
  },
  {
    num: '03.',
    title: 'Every charge on its own line',
    body: 'Duty, the 7% surcharge on it, 1% CISS, 0.5% ETLS and 7.5% VAT, for panels, inverters and batteries separately.',
    mock: 'charges',
  },
  {
    num: '04.',
    title: 'What the panels really make',
    body: 'Nineteen years of satellite records for your customer’s town, with the output lost to heat shown on its own.',
    mock: 'output',
  },
];

function MockFor({ mock }: { mock: Mock }) {
  if (mock === 'read')
    return (
      <div className="mock-panel">
        <div className="mock-top" style={{ marginBottom: 8 }}>
          <span className="mock-label">Read from photo</span>
          <span className="badge badge-good">4 lines</span>
        </div>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Ningbo Sunrise Energy Co., Ltd.</div>
        <div className="small tnum" style={{ fontSize: 12, marginTop: 4, lineHeight: 1.6 }}>
          12 × 450 W panel · $62
          <br />1 × inverter · $540
          <br />1 × lithium battery · $1,150
        </div>
      </div>
    );
  if (mock === 'rate')
    return (
      <div className="mock-panel">
        <div className="mock-top" style={{ marginBottom: 8 }}>
          <span className="mock-label">Customs rate</span>
          <span className="badge">2 Dec 2026</span>
        </div>
        <div className="tnum" style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>₦1,382 = $1</div>
        <div className="small" style={{ fontSize: 12, marginTop: 4 }}>Read live from Nigeria Customs</div>
      </div>
    );
  if (mock === 'charges')
    return (
      <div className="mock-panel">
        <div className="mock-top" style={{ marginBottom: 8 }}>
          <span className="mock-label">1 × Inverter</span>
          <span className="badge">HS 8504.40</span>
        </div>
        <div className="mock-top tnum" style={{ fontSize: 12 }}>
          <span className="small" style={{ fontSize: 12 }}>Duty and charges</span>
          <span>$118.94</span>
        </div>
        <div className="mock-top tnum" style={{ fontSize: 12, marginTop: 4 }}>
          <span className="small" style={{ fontSize: 12 }}>Landed</span>
          <span style={{ fontWeight: 600 }}>₦964,595</span>
        </div>
      </div>
    );
  return (
    <div className="mock-panel">
      <div className="mock-top" style={{ marginBottom: 8 }}>
        <span className="mock-label">5.4 kW in Lagos</span>
        <span className="badge">a year</span>
      </div>
      <div className="small tnum" style={{ fontSize: 12, display: 'grid', gap: 4 }}>
        <span>Label 9,855 kWh</span>
        <span className="bar-track"><span className="bar-fill" style={{ display: 'block', width: '100%' }} /></span>
        <span>Real 7,765 kWh</span>
        <span className="bar-track"><span className="bar-fill is-gold" style={{ display: 'block', width: '79%' }} /></span>
      </div>
    </div>
  );
}

export function WhyCards() {
  const [active, setActive] = useState(0);

  return (
    <div className="cards">
      {CARDS.map((card, i) => {
        const isActive = active === i;
        return (
          <Reveal key={card.num} delay={i * 60}>
            <button
              type="button"
              className={`card ${isActive ? 'card-raised' : ''}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-pressed={isActive}
              style={{
                position: 'relative',
                overflow: 'hidden',
                width: '100%',
                border: 0,
                font: 'inherit',
                color: 'inherit',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'transform 320ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 320ms ease, background 320ms ease',
                transform: isActive ? 'translateY(-4px)' : 'none',
                boxShadow: isActive ? '0 20px 48px rgb(var(--shadow) / 0.14), 0 4px 12px rgb(var(--shadow) / 0.05)' : 'none',
                minHeight: 340,
              }}
            >
              {isActive ? (
                <div style={{ width: '100%', marginBottom: 16, animation: 'fadeIn 300ms ease' }}>
                  <MockFor mock={card.mock} />
                </div>
              ) : (
                <>
                  <span className="card-numeral">{card.num}</span>
                  <Scatter count={9} offset={i * 4} style={{ top: '30%', bottom: '42%' }} />
                </>
              )}
              <div style={{ position: 'relative', marginTop: 'auto' }}>
                <h3 className="card-title" style={{ marginBottom: 8 }}>
                  {card.title}
                </h3>
                <p className="small" style={{ margin: 0, lineHeight: 1.5 }}>
                  {card.body}
                </p>
              </div>
            </button>
          </Reveal>
        );
      })}
    </div>
  );
}
