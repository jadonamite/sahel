'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PillLink } from '@/ui/kit/PillButton';
import { Wordmark } from './Wordmark';

const LINKS = [
  { label: 'How it works', href: '/#how' },
  { label: 'Why Sahel', href: '/#why' },
  { label: 'Sources', href: '/#sources' },
  { label: 'FAQ', href: '/#faq' },
];

// Phosphor List and X, bold weight.
const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden>
    <path d="M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128ZM40,76H216a12,12,0,0,0,0-24H40a12,12,0,0,0,0,24ZM216,180H40a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Z" />
  </svg>
);
const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden>
    <path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z" />
  </svg>
);

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className={scrolled ? 'nav nav-scrolled' : 'nav'}>
        <div className="page nav-inner">
          <Link href="/" aria-label="Sahel home" onClick={closeMenu}>
            <Wordmark />
          </Link>

          <nav className="nav-links" aria-label="Main">
            {LINKS.map((link, i) => (
              <span key={link.href} style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                {i > 0 && <span className="bullet" aria-hidden />}
                <Link href={link.href}>{link.label}</Link>
              </span>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <PillLink href="/check" className="nav-cta">Check a quote</PillLink>
            <button className="nav-toggle" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu ${menuOpen ? 'mobile-menu-open' : ''}`} aria-hidden={!menuOpen} inert={!menuOpen}>
        <div className="mobile-menu-head">
          <Link href="/" aria-label="Sahel home" onClick={closeMenu}>
            <Wordmark />
          </Link>
          <button className="nav-toggle" style={{ display: 'inline-flex' }} onClick={closeMenu} aria-label="Close menu">
            <CloseIcon />
          </button>
        </div>
        <nav className="mobile-links" aria-label="Main">
          {LINKS.map((link) => (
            <Link key={link.label} href={link.href} className="mobile-link" onClick={closeMenu}>
              <span className="bullet bullet-accent" aria-hidden />
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mobile-cta">
          <PillLink href="/check" className="pill-block" onClick={closeMenu}>Check a quote</PillLink>
          <p className="small" style={{ margin: 0, textAlign: 'center' }}>
            Landed cost in naira and real solar output, before you pay
          </p>
        </div>
      </div>
    </>
  );
}
