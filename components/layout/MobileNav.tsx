'use client';

import { useEffect, useId, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import Image from 'next/image';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { LOCALES, type Locale } from '@/lib/i18n-helpers';
import { cn } from '@/components/ui/cn';
import { IconButton } from '@/components/ui/IconButton';
import { Button } from '@/components/ui/Button';
import { useLeadModal } from '@/components/forms/LeadModalContext';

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

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Full-height right-side navigation drawer (plan 19.3 / 19.5).
 * `role="dialog"`, focus trap, `Esc`, overlay click, body scroll lock with
 * scrollbar compensation, closes on route change. Motion durations come from
 * the Phase 1 tokens and are disabled under `prefers-reduced-motion`.
 */
export function MobileNav({ open, onClose }: MobileNavProps) {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const { openModal } = useLeadModal();

  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Close on route change (covers link navigation + language switch).
  // Only routeKey is a dependency: reacting to `open` would close the
  // drawer immediately after it opens.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    onCloseRef.current();
  }, [pathname]);

  // Body scroll lock with scrollbar-width compensation (plan 19.3)
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    const prevOverflow = root.style.overflow;
    const prevPaddingRight = root.style.paddingRight;
    root.style.overflow = 'hidden';
    if (scrollbarWidth > 0) root.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      root.style.overflow = prevOverflow;
      root.style.paddingRight = prevPaddingRight;
    };
  }, [open]);

  // Esc + focus trap (capture phase; LeadModal's bubble-phase Esc listener
  // must not fire while the drawer is open on top of the page)
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !panelRef.current.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [open]);

  // Move focus into the drawer when it opens
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const handleCta = () => {
    onCloseRef.current();
    openModal({ sourcePage: pathname || '/' });
  };

  const switchLocale = (loc: Locale) => {
    onCloseRef.current();
    // Sync the document language immediately (see LanguageSwitcher)
    document.documentElement.lang = loc;
    const search = window.location.search;
    if (search) {
      // Preserve query parameters during soft locale navigation (M2.6)
      router.replace(`${pathname || '/'}${search}`, { locale: loc });
    }
    // Without a query the Link's default client navigation runs as-is.
  };

  const localeLabels = t.raw('localeLabels') as Record<Locale, string>;

  return (
    <div
      className={cn(
        'fixed inset-0 z-[var(--kmb-z-modal)] overflow-hidden transition-[visibility] duration-[280ms] xl:hidden',
        open ? 'visible' : 'invisible'
      )}
    >
      {/* Overlay */}
      <div
        className={cn(
          'absolute inset-0 bg-[rgba(16,34,46,.55)] backdrop-blur-[2px] transition-opacity duration-[200ms] ease-[var(--kmb-ease)]',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={open ? onClose : undefined}
      />

      {/* Panel */}
      <div
        id="mobile-nav-panel"
        ref={panelRef}
        role={open ? 'dialog' : undefined}
        aria-modal={open || undefined}
        aria-labelledby={titleId}
        className={cn(
          'absolute right-0 top-0 flex h-[100dvh] w-[85vw] max-w-[360px] flex-col bg-bg shadow-kmb-lg transition-[transform,visibility] duration-[280ms] ease-[var(--kmb-ease-out)]',
          open ? 'visible translate-x-0' : 'invisible translate-x-full'
        )}
      >
        <div className="flex h-[var(--kmb-header-h)] shrink-0 items-center justify-between border-b border-border px-4">
          <p id={titleId} className="text-base font-semibold text-fg">
            {tc('siteName')}
          </p>
          <IconButton
            label={t('closeMenu')}
            icon={<X className="h-5 w-5" aria-hidden="true" />}
            variant="ghost"
            onClick={onClose}
          />
        </div>

        <nav aria-label={t('openMenu')} className="flex-1 overflow-y-auto px-2 py-3">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center rounded-kmb-sm px-3 text-[18px] font-medium transition-colors duration-[120ms]',
                    isActive(item.href)
                      ? 'bg-action-subtle font-semibold text-action-hover'
                      : 'text-fg hover:bg-bg-subtle'
                  )}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-border pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[var(--kmb-tracking-wide)] text-fg-muted">
              {t('languageLabel')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={pathname || '/'}
                  locale={loc}
                  onClick={() => switchLocale(loc)}
                  aria-current={loc === locale ? 'true' : undefined}
                  className={cn(
                    'flex min-h-11 items-center justify-center gap-2 rounded-kmb-sm border px-3 text-sm font-semibold transition-colors duration-[120ms]',
                    loc === locale
                      ? 'border-primary bg-primary text-[var(--kmb-color-on-primary)]'
                      : 'border-border bg-white text-fg hover:bg-bg-subtle'
                  )}
                >
                  <Image
                    src={`/images/flags/${loc}.svg`}
                    alt=""
                    width={20}
                    height={15}
                    unoptimized
                    draggable={false}
                    className="rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
                  />
                  {localeLabels[loc]}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <div className="shrink-0 border-t border-border p-4">
          <Button size="md" className="w-full" onClick={handleCta}>
            {tc('freeConsultation')}
          </Button>
        </div>
      </div>
    </div>
  );
}
