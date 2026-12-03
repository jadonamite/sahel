import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = "Sahel: know what a solar quote really costs before the money leaves";

export default function OpengraphImage() {
  const font = readFileSync(join(process.cwd(), 'src/assets/og-switzer-700.ttf'));
  const photo = `data:image/jpeg;base64,${readFileSync(join(process.cwd(), 'public/img/hero.jpg')).toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: 'flex', position: 'relative', background: '#1c1c1c', fontFamily: 'Switzer' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} width={1200} height={802} style={{ position: 'absolute', top: -60, left: 0, width: 1200, height: 802, objectFit: 'cover' }} alt="" />
        <div style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex', background: 'linear-gradient(90deg, rgba(28,28,28,0.94) 0%, rgba(28,28,28,0.8) 50%, rgba(28,28,28,0.25) 100%)' }} />
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 64, width: 760, height: 630 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#fff8e6', fontSize: 36, fontWeight: 700 }}>
            <svg width="48" height="48" viewBox="0 0 32 32">
              <circle cx="16" cy="14.5" r="7.5" fill="#f5b700" />
              <rect x="5" y="16.5" width="22" height="2.2" rx="1.1" fill="#fff8e6" />
              <rect x="8" y="20.5" width="16" height="2.2" rx="1.1" fill="#fff8e6" />
              <rect x="11" y="24.5" width="10" height="2.2" rx="1.1" fill="#fff8e6" opacity="0.55" />
            </svg>
            Sahel
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', fontSize: 60, lineHeight: 1.05, letterSpacing: -1, fontWeight: 700, color: '#fff8e6' }}>
              <span>Know what a solar quote really costs,</span>
              <span style={{ color: '#f5b700' }}>before the money leaves.</span>
            </div>
            <div style={{ fontSize: 26, color: 'rgba(255,248,230,0.85)' }}>Landed cost in naira and real output for your customer&apos;s town.</div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Switzer', data: font, weight: 700, style: 'normal' }] },
  );
}
