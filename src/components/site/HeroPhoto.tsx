// Stock photo backdrop for a panel. Photo: Pexels 8853536, free to use.
export function HeroPhoto({ alt, priority = false }: { alt: string; priority?: boolean }) {
  return (
    <picture>
      <source type="image/webp" srcSet="/img/hero-1200.webp 1200w, /img/hero-2400.webp 2400w" sizes="(max-width: 1240px) 100vw, 1192px" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/hero.jpg" alt={alt} width={1600} height={1069} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" />
    </picture>
  );
}
