'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Nav } from './Nav';
import { Footer } from './Footer';

// App screens (checking a quote, reading a report) bring their own frame: no site nav, footer or legal links.
const isApp = (path: string | null) => path === '/check' || !!path?.startsWith('/q/');

export function SiteShell({ children }: { children: ReactNode }) {
  if (isApp(usePathname())) return <>{children}</>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Nav />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}
