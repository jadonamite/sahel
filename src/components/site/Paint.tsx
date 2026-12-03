// Painted backdrop: colour bands pushed around by turbulence for a brushed edge.
// Filter ids are suffixed per instance because SVG ids are global.

type Variant = 'tide' | 'dusk';

const PALETTE: Record<Variant, { sky: [string, string]; bands: string[] }> = {
  tide: {
    sky: ['#f9d466', '#fff8e6'],
    bands: ['#f5b700', '#f9d466', '#fce9a8', '#fff3d1', '#fffdf7'],
  },
  dusk: {
    sky: ['#141414', '#1c1c1c'],
    bands: ['#1c1c1c', '#202020', '#262522', '#c79500', '#f5b700'],
  },
};

export function Paint({ variant = 'tide', id }: { variant?: Variant; id: string }) {
  const { sky, bands } = PALETTE[variant];
  const brush = `brush-${id}`;
  const grain = `grain-${id}`;
  const gradient = `sky-${id}`;

  return (
    <svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor={sky[0]} />
          <stop offset="100%" stopColor={sky[1]} />
        </linearGradient>
        <filter id={brush} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.045" numOctaves="4" seed={variant.length * 7} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="78" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={grain}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" result="g" />
          <feColorMatrix in="g" type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="1200" height="620" fill={`url(#${gradient})`} />
      <g filter={`url(#${brush})`}>
        {bands.map((colour, i) => (
          <ellipse
            key={colour + i}
            cx={180 + i * 230}
            cy={300 + (i % 2 ? 120 : -70) + i * 34}
            rx={620 - i * 40}
            ry={150 - i * 12}
            fill={colour}
            opacity={0.86 - i * 0.08}
          />
        ))}
        {bands.map((colour, i) => (
          <rect key={`b${i}`} x={-100} y={430 + i * 42} width={1400} height={70} fill={bands[bands.length - 1 - i]} opacity={0.7} />
        ))}
      </g>
      <rect width="1200" height="620" filter={`url(#${grain})`} opacity="0.16" />
    </svg>
  );
}
