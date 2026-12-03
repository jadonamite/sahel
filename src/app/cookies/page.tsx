import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Cookies · Sahel', alternates: { canonical: '/cookies' } };

export default function Cookies() {
  return (
    <article className="legal">
      <h1>Cookies</h1>
      <p>Sahel sets no cookies and runs no analytics or tracking. Nothing is stored in your browser beyond what it needs to show a page.</p>
      <p>Fonts and images are served from this site, so opening Sahel sends no request to a third party.</p>
      <p>If that changes, this page and a consent notice will come first. Namite Studio runs Sahel.</p>
    </article>
  );
}
