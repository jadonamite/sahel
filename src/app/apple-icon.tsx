import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: 180, height: 180, background: '#1c1c1c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="132" height="132" viewBox="0 0 32 32">
          <circle cx="16" cy="14.5" r="7.5" fill="#f5b700" />
          <rect x="5" y="16.5" width="22" height="2.2" rx="1.1" fill="#fff8e6" />
          <rect x="8" y="20.5" width="16" height="2.2" rx="1.1" fill="#fff8e6" />
          <rect x="11" y="24.5" width="10" height="2.2" rx="1.1" fill="#fff8e6" opacity="0.55" />
        </svg>
      </div>
    ),
    size,
  );
}
