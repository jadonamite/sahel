import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/site/SiteShell';
import '../ui/kit/pill-button.css';
import '../ui/kit/select-menu.css';
import '../ui/site.css';
import '../ui/sahel.css';

const SITE = process.env.SITE_URL ?? 'https://sahel.namite.xyz';
const TITLE = 'Sahel: check a solar quote before you pay';
const DESCRIPTION =
  "Send the supplier's quote as a photo, a PDF or a WhatsApp message. Sahel works out the landed cost in naira at today's customs rate and what the panels will really make in your customer's town.";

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
