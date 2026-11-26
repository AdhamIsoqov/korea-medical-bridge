'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useLeadModal } from './LeadModalContext';
import { LeadForm } from './LeadForm';

interface LeadModalProps {
  telegramUrl?: string;
}

export function LeadModal({ telegramUrl }: LeadModalProps) {
  const { isOpen, prefill, closeModal } = useLeadModal();
  const t = useTranslations('leadModal');
  const tc = useTranslations('common');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeModal]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="relative w-full max-w-[480px] rounded-2xl bg-white p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={closeModal}
          aria-label={t('closeAria')}
          className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#1E293B] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 pr-10">
          <h2 id="lead-modal-title" className="text-xl font-bold text-[#1E293B]">
            {t('title')}
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">{t('subtitle')}</p>

          {prefill.tariffName ? (
            <div className="mt-2 inline-flex items-center rounded-md bg-[#F0F9FF] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8]">
              {t('preselectedTariff')}: {prefill.tariffName}
            </div>
          ) : null}

          {!prefill.tariffName && prefill.direction ? (
            <div className="mt-2 inline-flex items-center rounded-md bg-[#F0F9FF] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8]">
              {t('preselectedDirection')}:{' '}
              {tc.has(`directions.${prefill.direction}`)
                ? tc(`directions.${prefill.direction}`)
                : prefill.direction}
            </div>
          ) : null}
        </div>

        <LeadForm
          sourcePage={prefill.sourcePage ?? '/'}
          initialDirection={prefill.direction ?? ''}
          tariffName={prefill.tariffName ?? ''}
          telegramUrl={telegramUrl}
        />
      </div>
    </div>
  );
}
