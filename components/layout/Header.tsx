'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { LOCALES, Locale } from '@/lib/i18n-helpers';
import { useLeadModal } from '@/components/forms/LeadModalContext';
import { LanguageSwitcher } from './LanguageSwitcher';

const NAV_ITEMS = [
  { href: '/', key: 'home' },
  { href: '/directions', key: 'directions' },
  { href: '/tariffs', key: 'tariffs' },
  { href: '/library', key: 'library' },
  { href: '/reviews', key: 'reviews' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
] as const;

const LOCALE_LABELS: Record<Locale, string> = {
  uz: 'O‘Z',
  ru: 'РУ',
  en: 'EN',
  ko: '한국어',
};

export function Header() {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const pathname = usePathname();
  const router = useRouter();
  const currentLocale = useLocale() as Locale;
  const { openModal } = useLeadModal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleMobileLocaleChange = (loc: Locale) => {
    document.cookie = `NEXT_LOCALE=${loc}; path=/; max-age=31536000; SameSite=Lax`;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(`${pathname}${search}`, { locale: loc });
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center py-1"
          aria-label={tc('siteName')}
        >
          <Image
            src="/images/logo-dark.svg"
            alt="K-Travel Agency | Korea Medical Bridge"
            width={160}
            height={40}
            priority
            className="h-7 w-[96px] sm:h-9 sm:w-[144px] lg:h-10 lg:w-[160px] object-contain"
          />
        </Link>

        {/* Desktop 7-Link Navigation (unmounted when mobile drawer open so mobile links resolve first) */}
        {!mobileMenuOpen ? (
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1 xl:gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive(item.href)
                    ? 'bg-[#F0F9FF] text-[#1D4ED8] font-semibold'
                    : 'text-[#1E293B] hover:bg-slate-50 hover:text-[#0284C7]'
                }`}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
        ) : null}

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <div className="hidden lg:block">
            <LanguageSwitcher />
          </div>
          <div className="lg:hidden">
            <LanguageSwitcher compact />
          </div>

          <button
            type="button"
            onClick={() => openModal({ sourcePage: pathname || '/' })}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#059669] max-w-[116px] px-2 py-1 text-[11px] leading-tight text-center font-semibold text-white hover:bg-[#047857] transition-colors cursor-pointer sm:max-w-none sm:px-4 sm:py-2 sm:text-sm sm:whitespace-nowrap"
          >
            {tc('freeConsultation')}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#1E293B] hover:bg-slate-50 lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                  isActive(item.href)
                    ? 'bg-[#F0F9FF] text-[#1D4ED8] font-semibold'
                    : 'text-[#1E293B] hover:bg-slate-50'
                }`}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              {t('languageLabel')}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {LOCALES.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => handleMobileLocaleChange(loc)}
                  className={`min-h-[44px] rounded-lg border text-sm font-semibold cursor-pointer ${
                    loc === currentLocale
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                      : 'border-slate-200 bg-white text-[#1E293B]'
                  }`}
                >
                  {LOCALE_LABELS[loc]}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
