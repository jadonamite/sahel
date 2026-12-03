import type { ReactNode } from 'react';
import { Nav } from './Nav';
import { Footer } from './Footer';

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Nav />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}
