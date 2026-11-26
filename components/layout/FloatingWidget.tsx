'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, PhoneCall, MessagesSquare, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface FloatingWidgetProps {
  telegramUrl: string;
  whatsappUrl: string;
  kakaoUrl: string;
}

export function FloatingWidget({
  telegramUrl,
  whatsappUrl,
  kakaoUrl,
}: FloatingWidgetProps) {
  const t = useTranslations('floatingWidget');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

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
      className="fixed bottom-5 right-5 z-[1000] flex flex-col items-end gap-2.5"
    >
      {open ? (
        <div className="flex flex-col items-end gap-2">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0088cc] px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:opacity-95 transition-transform"
          >
            <Send className="h-4 w-4" />
            <span>{t('telegram')}</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:opacity-95 transition-transform"
          >
            <PhoneCall className="h-4 w-4" />
            <span>{t('whatsapp')}</span>
          </a>

          <a
            href={kakaoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FFE812] px-4 py-2.5 text-sm font-semibold text-[#1E293B] shadow-lg hover:opacity-95 transition-transform"
          >
            <MessagesSquare className="h-4 w-4" />
            <span>{t('kakaotalk')}</span>
          </a>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? t('closeLabel') : t('openLabel')}
        className="inline-flex h-14 w-14 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#059669] text-white shadow-xl hover:bg-[#047857] transition-colors cursor-pointer"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
