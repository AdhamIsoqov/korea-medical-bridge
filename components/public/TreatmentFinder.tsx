'use client';

import React, { useState } from 'react';
import { ArrowRight, Compass, CalendarCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { CANONICAL_DIRECTION_SLUGS } from '@/lib/i18n-helpers';
import { useLeadModal } from '@/components/forms/LeadModalContext';
import { Select } from '@/components/ui/Select';
import { Button, buttonVariants } from '@/components/ui/Button';
import { cn } from '@/components/ui/cn';

export function TreatmentFinder() {
  const t = useTranslations('home');
  const tc = useTranslations('common');
  const te = useTranslations('publicExtras');
  const { openModal } = useLeadModal();

  const [direction, setDirection] = useState<string>('check-up');
  const [goal, setGoal] = useState<string>('checkup');
  const [escort, setEscort] = useState<string>('yes');

  const resolvedDirection = direction || 'check-up';

  return (
    <div
      data-testid="treatment-finder"
      className="mb-10 rounded-kmb-lg border border-border bg-white p-7 shadow-[0_4px_20px_rgba(16,34,46,0.1)] sm:p-9"
    >
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[var(--kmb-tracking-wide)] text-action-hover">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>KMB</span>
          </div>
          {/* Contract: the finder owns the section heading inside its block */}
          <h2 className="mt-0.5 text-h3 font-bold text-fg sm:text-2xl">
            {t('finderTitle')}
          </h2>
          <p className="text-sm text-fg-muted">{t('finderSubtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* 1st select MUST be direction so E2E finder.locator('select').first() works */}
        <div>
          <label
            htmlFor="finder-direction"
            className="mb-1.5 block text-xs font-semibold text-fg"
          >
            {t('finderQ2')}
          </label>
          <Select
            id="finder-direction"
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
          >
            {CANONICAL_DIRECTION_SLUGS.map((slug) => (
              <option key={slug} value={slug}>
                {tc(`directions.${slug}`)}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label
            htmlFor="finder-goal"
            className="mb-1.5 block text-xs font-semibold text-fg"
          >
            {t('finderQ1')}
          </label>
          <Select
            id="finder-goal"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          >
            <option value="checkup">{te('finderGoalCheckup')}</option>
            <option value="treatment">{te('finderGoalTreatment')}</option>
            <option value="consultation">{te('finderGoalConsultation')}</option>
          </Select>
        </div>

        <div>
          <label
            htmlFor="finder-escort"
            className="mb-1.5 block text-xs font-semibold text-fg"
          >
            {t('finderQ3')}
          </label>
          <Select
            id="finder-escort"
            value={escort}
            onChange={(e) => setEscort(e.target.value)}
          >
            <option value="yes">{te('finderEscortYes')}</option>
            <option value="no">{te('finderEscortNo')}</option>
          </Select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link
          href={`/directions/${resolvedDirection}`}
          className={cn(
            buttonVariants({ variant: 'secondary', size: 'md' }),
            'w-full sm:w-auto'
          )}
        >
          <span>{t('finderOpenDirection')}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        <Button
          size="md"
          className="w-full bg-action hover:bg-action-hover sm:w-auto"
          onClick={() =>
            openModal({
              sourcePage: 'treatment-finder',
              direction: resolvedDirection,
            })
          }
        >
          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          {t('finderOpenModal')}
        </Button>
      </div>
    </div>
  );
}
