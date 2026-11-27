'use client';

import { useTranslations } from 'next-intl';
import { useLeadModal } from '@/components/forms/LeadModalContext';

export function HomeHeroActions() {
  const t = useTranslations('home');
  const { openModal } = useLeadModal();

  return (
    <div className="mt-8 flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={() => openModal({ sourcePage: '/' })}
        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#059669] px-6 py-3 text-base font-semibold text-white shadow-md hover:bg-[#047857] transition-colors cursor-pointer"
      >
        {t('heroCtaPrimary')}
      </button>

      <a
        href="#directions"
        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/50 bg-white/10 px-6 py-3 text-base font-semibold text-white backdrop-blur-xs hover:bg-white/20 transition-colors"
      >
        {t('heroCtaSecondary')}
      </a>
    </div>
  );
}
