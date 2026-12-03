import type { Metadata } from 'next';
import { QuoteReader } from '@/ui/QuoteReader';

export const metadata: Metadata = { title: 'Check a quote · Sahel', alternates: { canonical: '/check' } };

export default function Check() {
  return (
    <div className="sh">
      <section className="sh-hero" style={{ paddingTop: 16 }}>
        <span className="eyebrow">New check</span>
        <h1 className="sh-h1">Check a quote</h1>
        <p className="sh-lede">Send the supplier&rsquo;s quote. Sahel reads it.</p>
      </section>
      <QuoteReader />
    </div>
  );
}
