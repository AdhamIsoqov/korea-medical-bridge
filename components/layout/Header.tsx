'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/components/ui/cn';
import { HeaderActions } from './HeaderActions';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileNav } from './MobileNav';

/** Final approved navigation: 8 entries, partners included (plan 19.5, M2.8). */
const NAV_ITEMS = [
  { href: '/', key: 'home' },
  { href: '/directions', key: 'directions' },
  { href: '/tariffs', key: 'tariffs' },
  { href: '/library', key: 'library' },
  { href: '/reviews', key: 'reviews' },
  { href: '/about', key: 'about' },
  { href: '/partners', key: 'partners' },
  { href: '/contact', key: 'contact' },
] as const;

interface HeaderProps {
  /** Office phone from site settings (DB-driven, passed by the layout). */
  phone: string;
}

export function Header({ phone }: HeaderProps) {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  // Return focus to the trigger when the drawer closes (plan 19.3)
  const prevOpenRef = useRef(false);
  useEffect(() => {
    if (prevOpenRef.current && !mobileMenuOpen) toggleRef.current?.focus();
    prevOpenRef.current = mobileMenuOpen;
  }, [mobileMenuOpen]);

  // Scroll shadow: scrollY > 8 (plan 19.5)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
    <header
      className={cn(
        'sticky top-0 z-[var(--kmb-z-header)] w-full border-b border-border bg-white/95 backdrop-blur-sm transition-[box-shadow] duration-[200ms] ease-[var(--kmb-ease)]',
        scrolled && 'shadow-[var(--kmb-shadow-sm)]'
      )}
    >
      <div className="mx-auto flex h-[var(--kmb-header-h)] w-full max-w-[var(--kmb-container-wide)] items-center justify-between gap-2 px-[var(--kmb-container-gutter)] lg:gap-3">
        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center"
          aria-label={tc('siteName')}
        >
          <Image
            src="/images/logo-kmb.png"
            alt="K-Travel Agency | Korea Medical Bridge"
            width={160}
            height={63}
            priority
            className="h-9 w-auto object-contain lg:h-11"
          />
        </Link>

        {/* Desktop navigation: 8 links. Unmounted while the mobile drawer is
            open so drawer links resolve first (E2E contract T1-F2-02). */}
        {!mobileMenuOpen ? (
          <nav
            aria-label={t('mainNavLabel')}
            className="hidden items-center xl:flex"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(
                  'relative whitespace-nowrap px-1.5 py-2 text-sm font-medium transition-colors duration-[120ms] 2xl:text-[15px] 2xl:px-2.5',
                  'after:absolute after:inset-x-1.5 after:bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-action after:transition-transform after:duration-[200ms] hover:after:scale-x-100',
                  isActive(item.href)
                    ? 'font-semibold text-action-hover after:scale-x-100'
                    : 'text-fg hover:text-action-hover'
                )}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
        ) : null}

        {/* Right controls (plan 19.5 order: phone · CTA · language · toggle) */}
        <div className="flex shrink-0 items-center gap-2">
          <HeaderActions phone={phone} />
          <div className="hidden lg:flex xl:hidden">
            <LanguageSwitcher compact />
          </div>
          <div className="hidden xl:flex">
            <LanguageSwitcher />
          </div>
          <button
            ref={toggleRef}
            type="button"
            data-testid="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-kmb-sm border border-border text-fg transition-colors duration-[120ms] hover:bg-bg-subtle xl:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer — rendered OUTSIDE <header>: the header's
          backdrop-blur creates a containing block that would clip the
          fixed drawer to the 64px header box. */}
    </header>
    <MobileNav open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
}
