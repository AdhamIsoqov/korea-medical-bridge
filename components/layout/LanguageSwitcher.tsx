'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, Link } from '@/i18n/routing';
import { useSearchParams } from 'next/navigation';
import { Globe } from 'lucide-react';
import { LOCALES, type Locale } from '@/lib/i18n-helpers';
import { cn } from '@/components/ui/cn';

const LOCALE_SHORT: Record<Locale, string> = {
  uz: 'O‘Z',
  ru: 'РУ',
  en: 'EN',
  ko: '한국어',
};

function useLocaleHref() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  return () => {
    const qs = searchParams.toString();
    const path = pathname || '/';
    return qs ? `${path}?${qs}` : path;
  };
}

/**
 * Language switcher with soft navigation (plan 19.5, M2.6).
 * Uses localized `Link`s with real `href="/{locale}/..."` attributes so the
 * routes remain crawlable and keyboard-friendly; next-intl syncs the
 * `NEXT_LOCALE` cookie during client navigation.
 */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const currentLocale = useLocale() as Locale;
  const pathname = usePathname();
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const getHref = useLocaleHref();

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

  // Close the dropdown when the route changes (language switch or navigation)
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (compact) {
    return (
      <div ref={dropdownRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="true"
          aria-label={t('languageLabel')}
          className="inline-flex min-h-11 items-center justify-center gap-1 rounded-kmb-sm border border-border bg-white px-2 text-xs font-semibold text-fg transition-colors duration-[120ms] hover:border-action/40"
        >
          <Globe className="h-3.5 w-3.5 text-action-hover" aria-hidden="true" />
          <span>{LOCALE_SHORT[currentLocale]}</span>
        </button>

        {open ? (
          <div
            className="absolute right-0 z-[var(--kmb-z-float)] mt-1.5 w-36 rounded-kmb-md border border-border bg-white p-1 shadow-kmb-md"
            role="menu"
            aria-label={t('languageLabel')}
          >
            {LOCALES.map((loc) => (
              <Link
                key={loc}
                role="menuitem"
                href={getHref()}
                locale={loc}
                onClick={() => setOpen(false)}
                aria-current={loc === currentLocale ? 'true' : undefined}
                className={cn(
                  'flex min-h-11 w-full items-center justify-between rounded-kmb-sm px-3 text-sm font-medium transition-colors duration-[120ms]',
                  loc === currentLocale
                    ? 'bg-action-subtle font-semibold text-action-hover'
                    : 'text-fg hover:bg-bg-subtle'
                )}
              >
                <span>{LOCALE_SHORT[loc]}</span>
                <span className="text-[11px] uppercase text-fg-muted">{loc}</span>
              </Link>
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
      className="inline-flex items-center rounded-kmb-sm border border-border bg-bg-subtle p-0.5"
    >
      {LOCALES.map((loc) => (
        <Link
          key={loc}
          href={getHref()}
          locale={loc}
          aria-current={loc === currentLocale ? 'true' : undefined}
          className={cn(
            'flex min-h-9 items-center whitespace-nowrap rounded-kmb-xs px-1.5 py-1 text-xs font-semibold transition-colors duration-[120ms]',
            loc === currentLocale
              ? 'bg-primary text-[var(--kmb-color-on-primary)]'
              : 'text-fg-muted hover:text-fg'
          )}
        >
          {LOCALE_SHORT[loc]}
        </Link>
      ))}
    </div>
  );
}
