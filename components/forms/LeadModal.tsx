'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useLeadModal } from './LeadModalContext';
import { LeadForm } from './LeadForm';
import { Dialog } from '@/components/ui/Dialog';

interface LeadModalProps {
  telegramUrl?: string;
}

export function LeadModal({ telegramUrl }: LeadModalProps) {
  const { isOpen, prefill, closeModal } = useLeadModal();
  const t = useTranslations('leadModal');
  const tc = useTranslations('common');

  /* §19.3: while the form is submitting, the modal must not be closable
     via Esc / overlay / close button. Prop-driven close stays possible. */
  const [busy, setBusy] = React.useState(false);

  return (
    <Dialog
      open={isOpen}
      onClose={closeModal}
      titleId="lead-modal-title"
      closeLabel={t('closeAria')}
      size="lead"
      lockClose={busy}
    >
      {/* Inner scroll wrapper: the Dialog panel has no height constraint by
          design — long form content scrolls here. */}
      <div className="max-h-[92vh] overflow-y-auto p-6">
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
          onSubmittingChange={setBusy}
        />
      </div>
    </Dialog>
  );
}
