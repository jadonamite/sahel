'use client';

import { useState } from 'react';
import { Paint } from './Paint';

const ITEMS = [
  { title: 'Your freight share', body: 'The current container rate to Apapa, with your share estimated from the volume of your order.' },
  { title: 'Supplier screened', body: 'Check the supplier against the US Treasury sanctions list and GLEIF company records before making payment.' },
  { title: 'Harmattan forecast', body: 'See the dust forecast for your customer’s town over the next two days and how it could affect solar output.' },
  { title: 'Your margin', body: 'See your estimated profit at your selling price and compare the cost per kWh with a petrol generator.' },
];

function Screen({ active }: { active: number }) {
  if (active === 0)
    return (
      <div className="mock-body">
        <div className="mock-top">
          <span className="small">Freight — Shanghai to Apapa</span>
          <span className="badge">Bought on Telegraph</span>
        </div>
        <div style={{ marginTop: 8 }}>
          <div className="mock-row"><span className="small">40 ft container rate:</span><span>$3,200</span></div>
          <div className="mock-row"><span className="small">This order by volume:</span><span>1.57 m³</span></div>
          <div className="mock-row"><span className="small">Your share:</span><span style={{ fontWeight: 600 }}>$150</span></div>
        </div>
        <div className="mock-note">Ships waiting to berth at Apapa: about 36 hours.</div>
      </div>
    );
  if (active === 1)
    return (
      <div className="mock-body">
        <div className="mock-top">
          <span className="badge">Supplier check</span>
          <span className="small">Ningbo Sunrise Energy Co., Ltd.</span>
        </div>
        <div style={{ marginTop: 8 }}>
          <div className="mock-row"><span className="small">US Treasury OFAC list:</span><span className="badge badge-good">No match</span></div>
          <div className="mock-row"><span className="small">GLEIF company registry:</span><span className="badge badge-quiet">No record</span></div>
        </div>
        <div className="mock-cta">Ask the supplier for its business licence before you pay.</div>
      </div>
    );
  if (active === 2)
    return (
      <div className="mock-body">
        <div className="mock-top">
          <span className="badge">Dust forecast</span>
          <span className="small">Lagos · Next 2 days</span>
        </div>
        <div style={{ marginTop: 8 }}>
          <div className="mock-row"><span className="small">Peak dust:</span><span>27 µg/m³</span></div>
          <div className="mock-row"><span className="small">Aerosol depth:</span><span>0.54</span></div>
          <div className="mock-row"><span className="small">Source:</span><span>Open-Meteo</span></div>
        </div>
        <div className="mock-note">Hazy conditions could reduce solar output this week compared with the monthly estimate.</div>
      </div>
    );
  return (
    <div className="mock-body">
      <div className="mock-top">
        <span className="small">Your margin</span>
        <span className="badge badge-good">42.2%</span>
      </div>
      <div className="mock-big">₦3,166,807</div>
      <div className="small">estimated profit</div>
      <div style={{ marginTop: 8 }}>
        <div className="mock-row"><span className="small">Your price to the customer:</span><span>₦7,500,000</span></div>
        <div className="mock-row"><span className="small">Estimated landed cost in Lagos:</span><span>₦4,333,193</span></div>
        <div className="mock-row"><span className="small">Cost per kWh, solar:</span><span>₦24</span></div>
        <div className="mock-row"><span className="small">Cost per kWh, petrol generator:</span><span>₦630</span></div>
      </div>
    </div>
  );
}

export function CheckFeatures() {
  const [active, setActive] = useState(0);

  return (
    <div className="two-col">
      <div>
        {ITEMS.map((item, i) => {
          const isOpen = active === i;
          return (
            <div key={item.title} className={['acc-row', isOpen && 'acc-open'].filter(Boolean).join(' ')}>
              <button
                className="acc-head"
                aria-expanded={isOpen}
                onClick={() => setActive(i)}
                style={{ gap: 12 }}
              >
                <span
                  className="tnum"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 'none',
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    background: isOpen ? 'var(--accent)' : 'var(--card)',
                    color: isOpen ? 'var(--charcoal)' : 'var(--ink-2)',
                    transition: 'background 200ms ease, color 200ms ease',
                  }}
                >
                  0{i + 1}
                </span>
                <span style={{ flex: 1 }}>{item.title}</span>
                <span
                  className="acc-mark"
                  aria-hidden
                  style={{ transform: isOpen ? 'rotate(90deg)' : 'none', transition: 'transform 200ms ease' }}
                >
                  ›
                </span>
              </button>
              <div className="acc-body">
                <div>
                  <p style={{ paddingLeft: 40 }}>{item.body}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="panel-paint" style={{ padding: '32px 24px' }}>
        <Paint variant="tide" id="check" />
        <div className="mock" aria-live="polite">
          <div className="mock-chrome" aria-hidden><span /><span /><span /></div>
          <Screen active={active} />
        </div>
      </div>
    </div>
  );
}
