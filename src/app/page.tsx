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
  { label: 'You', body: 'A landed price to quote from, line by line, and your margin at the price you plan to charge.' },
  { label: 'Your customer', body: 'The kWh a year their roof will really produce, and what each one costs next to their petrol generator.' },
  { label: 'Your supplier', body: 'The freight share, the duty on each line and the landed total, so the next call is about numbers.' },
];

const FAQ = [
  {
    title: 'What do I need to start?',
    body: 'The supplier’s quote and the town where the system will go. Your selling price and the local petrol price are optional, and they add your margin and the generator comparison.',
  },
  {
    title: 'Which items does Sahel price?',
    body: 'Solar panels, inverters and lithium batteries. Panels pay no duty and no VAT under Customs circular T&T/2024/18. Inverters and batteries are charged at their ECOWAS tariff bands, plus VAT.',
  },
  {
    title: 'Which towns are covered?',
    body: '63 towns across all 36 states and Abuja, from Lagos and Port Harcourt to Kano, Maiduguri and Sokoto.',
  },
  {
    title: 'Do you keep my quote?',
    body: 'Sahel keeps the finished check so the report link keeps working. The photo or file you send is read once and not stored.',
  },
  { title: 'What does a check cost?', body: 'Nothing. Sahel pays for the data it buys on each check.' },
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
              Know what a solar quote really costs, <em>before the money leaves.</em>
            </h1>
            <p className="lede measure" style={{ margin: '24px auto 32px', color: 'rgb(255 248 230 / 0.9)' }}>
              Send Sahel the supplier&rsquo;s quote as a photo, a PDF or the WhatsApp message. It works out the landed cost in
              naira at today&rsquo;s customs rate, and how much electricity the panels will make in your customer&rsquo;s town.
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
              A supplier quote stops at the Chinese port and counts every panel at its label watts. Sahel adds the freight,
              the duty and the port charges, converts at the rate Customs uses, and reads what the panels give under your
              customer&rsquo;s sky.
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
              Each check buys live answers on Telegraph, an open data network, and puts them into the same report as the duty
              and the solar output.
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
            <p className="lede measure" style={{ marginTop: 16 }}>
              The same check answers the questions you, your customer and your supplier will each ask.
            </p>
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
                Check the next quote <em style={{ color: '#f5b700' }}>before you pay for it.</em>
              </h2>
              <p className="lede measure" style={{ margin: '24px auto 32px', color: 'rgb(255 248 230 / 0.88)' }}>
                Send the quote, pick the town, and get the landed cost and the real output in one report.
              </p>
              <PillLink href="/check" className="pill-gold">Check a quote</PillLink>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
