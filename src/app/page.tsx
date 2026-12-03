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
  { label: 'You', body: 'Know your estimated landed cost, set your selling price and see the margin on the installation.' },
  { label: 'Your customer', body: 'Show them how much electricity the system could generate in a year and how that compares with their generator.' },
  { label: 'Your supplier', body: 'Use a clearer breakdown of product and import costs when negotiating your next order.' },
];

const FAQ = [
  { title: 'What do I need?', body: 'Your supplier’s quote and the town where the equipment will be installed. Add your selling price to see your estimated margin.' },
  { title: 'What products can Sahel check?', body: 'Solar panels, inverters and lithium batteries.' },
  { title: 'Which towns are supported?', body: '63 towns across all 36 states and Abuja.' },
  { title: 'What does it cost?', body: 'Nothing. Sahel is free to use.' },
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
              Know what your solar equipment will cost in Nigeria.
            </h1>
            <p className="lede measure" style={{ margin: '24px auto 32px', color: 'rgb(255 248 230 / 0.9)' }}>
              Send your supplier&rsquo;s quote. Sahel calculates the estimated import costs, landed price and expected solar
              output for your customer&rsquo;s town.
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
              Your supplier&rsquo;s price is only part of the cost. Sahel works out the import charges and freight to estimate
              what the equipment will cost when it gets here.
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
              Get your import costs, freight estimate, supplier checks, local weather and expected margin in one report.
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
                Have a supplier&rsquo;s quote ready?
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
                Know the cost of your next solar order <em style={{ color: '#f5b700' }}>before you commit.</em>
              </h2>
              <p className="lede measure" style={{ margin: '24px auto 32px', color: 'rgb(255 248 230 / 0.88)' }}>
                Import costs, expected solar output and your margin, in one report.
              </p>
              <PillLink href="/check" className="pill-gold">Check a quote</PillLink>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
