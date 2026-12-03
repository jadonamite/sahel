import type { Metadata } from 'next';
import { Accordion } from '@/components/site/Accordion';
import { CheckFeatures } from '@/components/site/CheckFeatures';
import { HeroPhoto } from '@/components/site/HeroPhoto';
import { HowItWorks } from '@/components/site/HowItWorks';
import { InputsGrid } from '@/components/site/InputsGrid';
import { Paint } from '@/components/site/Paint';
import { Reveal } from '@/components/site/Reveal';
import { Scatter } from '@/components/site/Scatter';
import { SourcesOrbit } from '@/components/site/SourcesOrbit';
import { WhyCards } from '@/components/site/WhyCards';
import { PillLink } from '@/ui/kit/PillButton';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const PEOPLE = [
  { label: 'You', body: 'A price to quote from, and your margin on it.' },
  { label: 'Your customer', body: 'Real kWh a year, priced against their generator.' },
  { label: 'Your supplier', body: 'Hard numbers for the next price talk.' },
];

const FAQ = [
  { title: 'What do I need?', body: 'The quote and the town. Add your selling price to see your margin.' },
  { title: 'What does it price?', body: 'Solar panels, inverters and lithium batteries.' },
  { title: 'Which towns?', body: '63 towns across all 36 states and Abuja.' },
  { title: 'What does it cost?', body: 'Nothing.' },
];

export default function Home() {
  return (
    <>
      <section className="page" style={{ paddingTop: 8 }}>
        <div
          className="panel-paint panel-scrim"
          style={{
            display: 'grid',
            placeItems: 'center',
            minHeight: 'min(640px, 78svh)',
            padding: '64px 24px',
            textAlign: 'center',
            color: '#fff8e6',
          }}
        >
          <HeroPhoto alt="Two installers in hard hats fitting solar panels on a flat city rooftop" priority />
          <div>
            <h1 className="display" style={{ maxWidth: '15ch', marginInline: 'auto' }}>
              The real cost of a solar quote, <em>before you pay.</em>
            </h1>
            <p className="lede measure" style={{ margin: '24px auto 32px', color: 'rgb(255 248 230 / 0.9)' }}>
              Send the supplier&rsquo;s quote. Get the landed price in naira and what the panels really make in your
              customer&rsquo;s town.
            </p>
            <PillLink href="/check" className="pill-gold">Check a quote</PillLink>
          </div>
        </div>
      </section>

      <section className="page section" id="why">
        <Reveal>
          <div className="split">
            <div>
              <span className="eyebrow">Why Sahel</span>
              <h2 className="head" style={{ maxWidth: '14ch' }}>
                The quote, priced in Nigeria
              </h2>
            </div>
            <p className="lede">
              Freight, duty and every port charge, at today&rsquo;s customs rate.
            </p>
          </div>
        </Reveal>
        <WhyCards />
      </section>

      <section className="page section">
        <Reveal>
          <div className="split">
            <div>
              <span className="eyebrow">One check</span>
              <h2 className="head">
                Send the quote.
                <br />
                <em>Sahel does the rest.</em>
              </h2>
            </div>
            <p className="lede">
              Freight, supplier, weather and your margin, in one report.
            </p>
          </div>
        </Reveal>
        <Reveal>
          <CheckFeatures />
        </Reveal>
      </section>

      <section className="page section">
        <Reveal>
          <div className="centered">
            <span className="eyebrow">Who it&rsquo;s for</span>
            <h2 className="head" style={{ maxWidth: '18ch', marginInline: 'auto' }}>
              One report, three conversations
            </h2>
          </div>
        </Reveal>
        <div className="cards cards-3">
          {PEOPLE.map((p, i) => (
            <Reveal key={p.label} delay={i * 70}>
              <div className="card" style={{ justifyContent: 'flex-start', gap: 12, minHeight: 200 }}>
                <h3 className="card-title" style={{ color: 'var(--accent-ink)', fontSize: 16 }}>
                  {p.label}
                </h3>
                <p style={{ margin: 0, fontSize: 17, lineHeight: 1.45 }}>{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="page section" id="how">
        <Reveal>
          <div className="centered" style={{ marginBottom: 48 }}>
            <span className="eyebrow">How it works</span>
            <h2 className="head" style={{ maxWidth: '20ch', marginInline: 'auto' }}>
              From quote to report. <em>In one go.</em>
            </h2>
          </div>
        </Reveal>
        <Reveal>
          <HowItWorks />
        </Reveal>
      </section>

      <SourcesOrbit />

      <section className="page section" id="faq">
        <div className="faq-grid">
          <Reveal>
            <div style={{ position: 'relative', minHeight: 320 }}>
              <span className="eyebrow">FAQ</span>
              <h2 className="head">Questions answered.</h2>
              <p className="lede" style={{ margin: '16px 0 24px' }}>
                Ready to try one?
              </p>
              <PillLink href="/check" variant="ghost">Check a quote</PillLink>
              <Scatter count={13} offset={6} style={{ top: '45%' }} />
            </div>
          </Reveal>
          <Reveal delay={80}>
            <Accordion items={FAQ} look="filled" initial={-1} />
          </Reveal>
        </div>
      </section>

      <InputsGrid />

      <section className="page" style={{ paddingBottom: 'var(--section)' }}>
        <Reveal>
          <div
            className="panel-paint"
            style={{ display: 'grid', placeItems: 'center', minHeight: 420, padding: '64px 24px', textAlign: 'center', color: '#fff8e6' }}
          >
            <Paint variant="dusk" id="cta" />
            <div>
              <h2 className="head" style={{ maxWidth: '17ch', marginInline: 'auto' }}>
                Check the next quote <em style={{ color: '#f5b700' }}>before you pay.</em>
              </h2>
              <p className="lede measure" style={{ margin: '24px auto 32px', color: 'rgb(255 248 230 / 0.88)' }}>
                Landed cost and real output, in one report.
              </p>
              <PillLink href="/check" className="pill-gold">Check a quote</PillLink>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
