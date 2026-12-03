import type { Metadata } from 'next';
import { QuoteReader } from '@/ui/QuoteReader';

export const metadata: Metadata = { title: 'Check a quote · Sahel', alternates: { canonical: '/check' } };

export default function Check() {
  return <QuoteReader />;
}
