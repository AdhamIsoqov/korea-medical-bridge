'use client';

import { useTranslations } from 'next-intl';
import { useLeadModal } from '@/components/forms/LeadModalContext';
import { buttonVariants } from '@/components/ui/Button';
import { cn } from '@/components/ui/cn';

export function HomeHeroActions() {
  const t = useTranslations('home');
  const { openModal } = useLeadModal();

  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => openModal({ sourcePage: '/' })}
        className={cn(
          buttonVariants({ variant: 'on-dark', size: 'lg' }),
          'min-h-11'
        )}
      >
        {t('heroCtaPrimary')}
      </button>

      <a
        href="#directions"
        className={cn(
          buttonVariants({ variant: 'outline-on-dark', size: 'lg' }),
          'min-h-11'
        )}
      >
        {t('heroCtaSecondary')}
      </a>
    </div>
  );
}
