'use client';

import { Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import { Button } from '@/components/ui/Button';
import { useLeadModal } from '@/components/forms/LeadModalContext';

interface HeaderActionsProps {
  /** Office phone from site settings (DB-driven). */
  phone: string;
}

/**
 * Shared header actions: phone link + consultation CTA.
 * Used by the desktop header bar and the mobile drawer.
 * CTA behavior is contract-locked: same `openModal` trigger and the same
 * localized label as before the redesign (E2E locator `headerCta`).
 */
export function HeaderActions({ phone }: HeaderActionsProps) {
  const t = useTranslations('common');
  const pathname = usePathname();
  const { openModal } = useLeadModal();

  const telHref = `tel:${phone.replace(/[^+\d]/g, '')}`;

  return (
    <>
      <a
        href={telHref}
        className="hidden min-h-11 items-center gap-1.5 rounded-kmb-sm px-1.5 text-sm font-semibold text-fg transition-colors duration-[120ms] hover:text-action-hover 2xl:flex"
      >
        <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">{phone}</span>
      </a>
      <Button
        size="md"
        className="px-4 text-sm"
        onClick={() => openModal({ sourcePage: pathname || '/' })}
      >
        {t('freeConsultation')}
      </Button>
    </>
  );
}
