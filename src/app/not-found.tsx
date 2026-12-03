import { PillLink } from '@/ui/kit/PillButton';

export default function NotFound() {
  return (
    <article className="legal centered">
      <span className="eyebrow">404</span>
      <h1>This page isn&rsquo;t here</h1>
      <p style={{ marginBottom: 32 }}>The link may be mistyped, or the report it pointed to has gone.</p>
      <PillLink href="/check">Check a quote</PillLink>
    </article>
  );
}
