import Link from 'next/link';
import { Scatter } from './Scatter';
import { Wordmark } from './Wordmark';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Check a quote', href: '/check' },
      { label: 'How it works', href: '/#how' },
      { label: 'Questions', href: '/#faq' },
    ],
  },
  {
    title: 'Data',
    links: [
      { label: 'Duty oracle', href: '/oracle' },
      { label: 'Nigeria Customs', href: 'https://customs.gov.ng' },
      { label: 'PVGIS solar data', href: 'https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis_en' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '/terms' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Cookies', href: '/cookies' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="page">
        <div className="footer-cols">
          <div>
            <Wordmark size={24} />
            <p className="small measure-narrow" style={{ marginTop: 12 }}>
              Sahel checks a solar quote from China before a Nigerian installer pays for it: the landed cost in naira and the
              real output in your customer&rsquo;s town.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div className="footer-col" key={column.title}>
              <h3>
                <span className="bullet bullet-accent" aria-hidden />
                {column.title}
              </h3>
              {column.links.map((link) =>
                link.href.startsWith('http') ? (
                  <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                ) : (
                  <Link key={link.label} href={link.href}>
                    {link.label}
                  </Link>
                ),
              )}
            </div>
          ))}
        </div>

        <div className="footer-mark-wrap" aria-hidden>
          <div className="footer-mark">Sahel</div>
          <Scatter count={16} offset={3} style={{ top: '18%', bottom: '18%' }} />
        </div>

        <div className="footer-base">
          <span>&copy; 2026 Namite Studio</span>
          <span>Built for Nigerian solar installers</span>
        </div>
      </div>
    </footer>
  );
}
