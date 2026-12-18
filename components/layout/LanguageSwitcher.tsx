'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter, Link } from '@/i18n/routing';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { LOCALES, type Locale } from '@/lib/i18n-helpers';
import { cn } from '@/components/ui/cn';

/** ISO-style 3-letter uppercase codes (UZB / RUS / ENG / KOR). */
const LOCALE_CODE: Record<Locale, string> = {
  uz: 'UZB',
  ru: 'RUS',
  en: 'ENG',
  ko: 'KOR',
};

/**
 * Flag icons per locale. SVGs from flagcdn.com (flag-icons project, MIT) —
 * served unoptimized from /public, no next/image optimizer involvement.
 */
const LOCALE_FLAG: Record<Locale, string> = {
  uz: '/images/flags/uz.svg',
  ru: '/images/flags/ru.svg',
  en: '/images/flags/en.svg',
  ko: '/images/flags/ko.svg',
};

function FlagIcon({ locale, size = 20 }: { locale: Locale; size?: number }) {
  return (
    <Image
      src={LOCALE_FLAG[locale]}
      alt=""
      width={size}
      height={(size * 3) / 4}
      unoptimized
      draggable={false}
      className="rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
    />
  );
}

/**
 * Language switcher (plan 19.5, M2.6) — select-style dropdown.
 * Closed state: flag + 3-letter code (UZB / RUS / ENG / KOR) + chevron.
 * Open list: flag + code + full language name. Items stay localized
 * `Link`s with real `href="/{locale}/..."` attributes (crawlable,
 * keyboard-friendly, E2E locator contract). Query parameters are
 * preserved at click time (avoids `useSearchParams`, keeping the header
 * hydration-light).
 */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const currentLocale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('nav');
  const localeLabels = t.raw('localeLabels') as Record<Locale, string>;
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const switchLocale = (loc: Locale) => {
    setOpen(false);
    if (loc === currentLocale) return;
    // Sync the document language immediately (before the client navigation
    // commits) so screen readers and head assertions see the new locale.
    document.documentElement.lang = loc;
    const search = window.location.search;
    if (search) {
      router.replace(`${pathname || '/'}${search}`, { locale: loc });
    }
    // Without a query the Link's default client navigation runs as-is;
    // next-intl syncs the NEXT_LOCALE cookie on localized navigation.
  };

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

  // Close the dropdown when the route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div ref={dropdownRef} className={cn('relative', compact && 'text-xs')}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={t('languageLabel')}
        className={cn(
          'inline-flex items-center gap-2 rounded-kmb-sm border border-border bg-white text-fg transition-colors duration-[120ms] hover:border-action/40',
          compact
            ? 'min-h-11 px-2 text-xs font-semibold'
            : 'min-h-11 px-3 text-sm font-semibold'
        )}
      >
        <FlagIcon locale={currentLocale} size={compact ? 18 : 20} />
        <span className="tracking-wide">{LOCALE_CODE[currentLocale]}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-fg-muted transition-transform duration-[150ms]',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          className="absolute right-0 z-[var(--kmb-z-float)] mt-1.5 w-48 rounded-kmb-md border border-border bg-white p-1 shadow-kmb-md"
          role="listbox"
          aria-label={t('languageLabel')}
        >
          {LOCALES.map((loc) => (
            <Link
              key={loc}
              role="option"
              href={pathname || '/'}
              locale={loc}
              onClick={() => {
                switchLocale(loc);
              }}
              aria-selected={loc === currentLocale}
              className={cn(
                'flex min-h-11 w-full items-center gap-2.5 rounded-kmb-sm px-3 text-sm transition-colors duration-[120ms]',
                loc === currentLocale
                  ? 'bg-action-subtle font-semibold text-action-hover'
                  : 'text-fg hover:bg-bg-subtle'
              )}
            >
              <FlagIcon locale={loc} size={20} />
              <span className="font-semibold tracking-wide">{LOCALE_CODE[loc]}</span>
              <span className="ml-auto text-xs text-fg-muted">
                {localeLabels?.[loc]}
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
