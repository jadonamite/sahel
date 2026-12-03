import type { Metadata } from 'next';
import { QuoteForm } from '@/ui/QuoteForm';

export const metadata: Metadata = { title: 'Check a quote · Sahel', alternates: { canonical: '/check' } };

export default function Check() {
  return (
    <div className="sh">
      <section className="sh-hero" style={{ paddingTop: 16 }}>
        <span className="eyebrow">New check</span>
        <h1 className="sh-h1">Check a solar quote</h1>
        <p className="sh-lede">
          Enter what the supplier quoted and the town where it will be installed. Sahel returns the landed cost in naira and
          the real output for that town.
        </p>
      </section>
      <QuoteForm />
    </div>
  );
}
