'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ChevronDown, Globe } from 'lucide-react';
import { usePathname } from '@/i18n/routing';
import { LOCALES, Locale } from '@/lib/i18n-helpers';

const LOCALE_SHORT: Record<Locale, string> = {
  uz: 'O‘Z',
  ru: 'РУ',
  en: 'EN',
  ko: '한국어',
};

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const currentLocale = useLocale() as Locale;
  const pathname = usePathname();
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const switchLocale = (targetLocale: Locale) => {
    document.cookie = `NEXT_LOCALE=${targetLocale}; path=/; max-age=31536000; SameSite=Lax`;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const targetPath = pathname === '/' ? '' : pathname;
    setOpen(false);
    if (typeof window !== 'undefined') {
      window.location.assign(`/${targetLocale}${targetPath}${search}`);
    }
  };

  if (compact) {
    return (
      <div ref={dropdownRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={t('languageLabel')}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-0.5 sm:gap-1 rounded-lg border border-slate-200 bg-white px-1.5 sm:px-2 text-xs font-semibold text-[#1E293B] hover:border-[#1D4ED8] cursor-pointer"
        >
          <Globe className="h-3.5 w-3.5 text-[#1D4ED8]" />
          <span>{LOCALE_SHORT[currentLocale]}</span>
          <ChevronDown className="h-3 w-3 text-[#64748B]" />
        </button>

        {open ? (
          <div className="absolute right-0 mt-1.5 w-32 rounded-xl border border-slate-200 bg-white p-1 shadow-lg z-50">
            {LOCALES.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => switchLocale(loc)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors cursor-pointer ${
                  loc === currentLocale
                    ? 'bg-[#F0F9FF] text-[#1D4ED8] font-semibold'
                    : 'text-[#1E293B] hover:bg-slate-50'
                }`}
              >
                <span>{LOCALE_SHORT[loc]}</span>
                <span className="text-[11px] uppercase text-[#64748B]">{loc}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={t('languageLabel')}
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
    >
      {LOCALES.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => switchLocale(loc)}
          aria-current={loc === currentLocale ? 'true' : undefined}
          className={`min-h-[36px] rounded-md px-2 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            loc === currentLocale
              ? 'bg-[#1D4ED8] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#1E293B]'
          }`}
        >
          {LOCALE_SHORT[loc]}
        </button>
      ))}
    </div>
  );
}
