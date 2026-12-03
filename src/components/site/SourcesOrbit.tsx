'use client';

import { useState } from 'react';
import { Mark } from '@/ui/Mark';
import { Reveal } from './Reveal';

type Node = { name: string; role: string; angle: number; logo: string; w?: number };

const NODES: Node[] = [
  { name: 'Nigeria Customs', role: 'Daily customs exchange rate.', angle: 270, logo: '/logos/nigeria-customs.webp', w: 72 },
  { name: 'PVGIS', role: 'Satellite solar records and photovoltaic performance estimates from the EU Joint Research Centre.', angle: 315, logo: '/logos/european-commission.svg', w: 128 },
  { name: 'Telegraph', role: 'Data network used to retrieve information and pay for individual answers.', angle: 0, logo: '/logos/telegraph.webp' },
  { name: 'OFAC', role: 'US Treasury sanctions list.', angle: 45, logo: '/logos/treasury.webp' },
  { name: 'GLEIF', role: 'Global company identification and LEI records.', angle: 90, logo: '/logos/gleif.svg' },
  { name: 'Open-Meteo', role: 'Dust and haze forecast.', angle: 135, logo: '/logos/open-meteo.webp' },
  { name: 'Apapa', role: 'Port waiting-time information.', angle: 180, logo: '/logos/npa.webp', w: 64 },
  { name: 'Base', role: 'Blockchain network used for USDC payments.', angle: 225, logo: '/logos/base.svg' },
];

const BANDS = [
  { size: 396, fill: 0.14, rim: 0.78 },
  { size: 318, fill: 0.16, rim: 0.84 },
  { size: 242, fill: 0.19, rim: 0.9 },
  { size: 172, fill: 0.24, rim: 0.98 },
];

const RADIUS = 230;

export function SourcesOrbit() {
  const [hovered, setHovered] = useState<Node | null>(null);

  return (
    <section className="page section centered" id="sources">
      <Reveal>
        <div style={{ marginBottom: 32 }}>
          <span className="eyebrow">Live data</span>
          <h2 className="head" style={{ maxWidth: '18ch', marginInline: 'auto' }}>
            The data behind every check
          </h2>
        </div>
      </Reveal>

      <div
        className="orbit-container"
        style={{ position: 'relative', width: '100%', maxWidth: 600, height: 540, margin: '0 auto', display: 'grid', placeItems: 'center' }}
      >
        <div className="orbit-scale" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
          <div
            className="orbit-aura"
            style={{
              position: 'absolute',
              width: 400,
              height: 400,
              borderRadius: '50%',
              background: [
                'radial-gradient(circle at 66% 20%, rgb(245 183 0 / 0.7) 0%, transparent 55%)',
                'radial-gradient(circle at 88% 58%, rgb(249 212 102 / 0.75) 0%, transparent 57%)',
                'radial-gradient(circle at 28% 76%, rgb(232 140 40 / 0.55) 0%, transparent 57%)',
                'radial-gradient(circle at 18% 34%, rgb(252 233 168 / 0.8) 0%, transparent 55%)',
              ].join(', '),
              filter: 'blur(34px)',
              pointerEvents: 'none',
            }}
          />
          {BANDS.map((band, i) => (
            <div
              key={band.size}
              className="orbit-band"
              style={{
                position: 'absolute',
                width: band.size,
                height: band.size,
                borderRadius: '50%',
                background: `radial-gradient(circle, rgb(255 253 247 / ${band.fill}) 0%, rgb(255 253 247 / 0) 74%)`,
                boxShadow: `inset 0 0 26px rgb(255 253 247 / ${band.rim}), 0 14px 34px -16px rgb(var(--shadow) / 0.22)`,
                animationDelay: `${i * -1.6}s`,
                pointerEvents: 'none',
              }}
            />
          ))}
          <div style={{ position: 'absolute', width: RADIUS * 2, height: RADIUS * 2, borderRadius: '50%', border: '1px solid var(--hairline)' }} />

          <div
            style={{
              position: 'relative',
              width: 152,
              height: 152,
              borderRadius: 48,
              background: 'rgb(255 253 247 / 0.42)',
              boxShadow: '0 44px 88px -34px rgb(var(--shadow) / 0.25)',
              display: 'grid',
              placeItems: 'center',
              zIndex: 10,
            }}
          >
            <div
              style={{
                width: 104,
                height: 104,
                borderRadius: 32,
                background: '#fffdf7',
                color: '#1c1c1c',
                boxShadow: '0 32px 64px -12px rgb(28 24 12 / 0.2), 0 0 0 1px rgb(28 24 12 / 0.04)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Mark size={56} />
            </div>
          </div>

          <div className="orbit-track" style={{ position: 'absolute', width: RADIUS * 2, height: RADIUS * 2, borderRadius: '50%' }}>
            {NODES.map((node) => {
              const rad = (node.angle * Math.PI) / 180;
              const isHovered = hovered?.name === node.name;
              return (
                <div
                  key={node.name}
                  onMouseEnter={() => setHovered(node)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => setHovered(node)}
                  style={{
                    position: 'absolute',
                    left: `calc(50% + ${Math.cos(rad) * RADIUS}px)`,
                    top: `calc(50% + ${Math.sin(rad) * RADIUS}px)`,
                    width: 'max-content',
                    transform: 'translate(-50%, -50%)',
                    zIndex: isHovered ? 30 : 5,
                    cursor: 'pointer',
                  }}
                >
                  <div className="orbit-node-inner">
                    <div
                      style={{
                        display: 'grid',
                        placeItems: 'center',
                        minWidth: 64,
                        minHeight: 64,
                        padding: 12,
                        borderRadius: 16,
                        background: '#fffdf7',
                        color: '#1c1c1c',
                        fontSize: 13,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        boxShadow: isHovered
                          ? '0 0 0 2px #f5b700, 0 20px 44px -12px rgb(28 24 12 / 0.25)'
                          : '0 12px 28px -10px rgb(28 24 12 / 0.18), 0 0 0 1px rgb(28 24 12 / 0.05)',
                        transform: isHovered ? 'scale(1.08) translateY(-2px)' : 'none',
                        transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 220ms ease',
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={node.logo} alt={node.name} width={node.w ?? 40} height={40} style={{ width: node.w ?? 40, height: 40, objectFit: 'contain', borderRadius: 8 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="small" style={{ marginTop: 24, minHeight: 24 }} aria-live="polite">
        {hovered ? (
          <>
            <strong style={{ color: 'var(--ink)' }}>{hovered.name}:</strong> {hovered.role}
          </>
        ) : (
          'Tap a source'
        )}
      </p>
    </section>
  );
}
