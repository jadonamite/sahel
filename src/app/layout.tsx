import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/site/SiteShell';
import '../ui/kit/pill-button.css';
import '../ui/kit/select-menu.css';
import '../ui/site.css';
import '../ui/sahel.css';

const SITE = process.env.SITE_URL ?? 'https://sahel.namite.xyz';
const TITLE = 'Sahel — Understand the real cost of your solar quote';
const DESCRIPTION =
  "Send your supplier's quote. See the estimated landed cost in naira, import charges and expected solar output for your customer's town.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE, siteName: 'Sahel', locale: 'en_NG', type: 'website' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fff8e6' },
    { media: '(prefers-color-scheme: dark)', color: '#161616' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/Switzer-Variable.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
