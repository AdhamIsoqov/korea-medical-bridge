'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, PhoneCall, MessagesSquare, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/components/ui/cn';

interface FloatingWidgetProps {
  telegramUrl: string;
  whatsappUrl: string;
  kakaoUrl: string;
}

/**
 * Floating messenger widget (plan 10.2: 56px, bottom-right, `--kmb-z-float`).
 * Settings-driven URLs; `aria-expanded` trigger; focus moves into the open
 * panel, returns to the trigger on close; `Esc` closes.
 */
export function FloatingWidget({
  telegramUrl,
  whatsappUrl,
  kakaoUrl,
}: FloatingWidgetProps) {
  const t = useTranslations('floatingWidget');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  // Return focus to the trigger when the panel closes (any close path)
  const prevOpenRef = useRef(false);
  useEffect(() => {
    if (prevOpenRef.current && !open) toggleRef.current?.focus();
    prevOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    // Move focus into the open panel
    containerRef.current?.querySelector<HTMLAnchorElement>('a[href]')?.focus();
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      data-testid="floating-widget"
      className="fixed bottom-5 right-5 z-[var(--kmb-z-float)] flex flex-col items-end gap-2.5"
    >
      {open ? (
        <div className="flex flex-col items-end gap-2">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-kmb-pill bg-[#0088cc] px-4 py-2.5 text-sm font-semibold text-white shadow-kmb-md transition-opacity duration-[120ms] hover:opacity-95"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{t('telegram')}</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-kmb-pill bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-kmb-md transition-opacity duration-[120ms] hover:opacity-95"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            <span>{t('whatsapp')}</span>
          </a>

          <a
            href={kakaoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-kmb-pill bg-[#FFE812] px-4 py-2.5 text-sm font-semibold text-[#1E293B] shadow-kmb-md transition-opacity duration-[120ms] hover:opacity-95"
          >
            <MessagesSquare className="h-4 w-4" aria-hidden="true" />
            <span>{t('kakaotalk')}</span>
          </a>
        </div>
      ) : null}

      <button
        ref={toggleRef}
        type="button"
        data-testid="floating-widget-toggle"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? t('closeLabel') : t('openLabel')}
        className={cn(
          'inline-flex h-14 w-14 items-center justify-center rounded-full text-white shadow-kmb-lg transition-colors duration-[120ms]',
          'bg-accent hover:bg-accent/90'
        )}
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
