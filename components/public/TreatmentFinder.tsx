'use client';

import React, { useState } from 'react';
import { ArrowRight, Compass, CalendarCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { CANONICAL_DIRECTION_SLUGS } from '@/lib/i18n-helpers';
import { useLeadModal } from '@/components/forms/LeadModalContext';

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
      className="mb-10 rounded-2xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
            <Compass className="h-4 w-4" />
            <span>KMB</span>
          </div>
          <h3 className="mt-0.5 text-lg font-bold text-[#1E293B] sm:text-xl">
            {t('finderTitle')}
          </h3>
          <p className="text-sm text-[#64748B]">{t('finderSubtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* 1st select MUST be direction so E2E finder.locator('select').first() works */}
        <div>
          <label
            htmlFor="finder-direction"
            className="mb-1.5 block text-xs font-semibold text-[#1E293B]"
          >
            {t('finderQ2')}
          </label>
          <select
            id="finder-direction"
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
          >
            {CANONICAL_DIRECTION_SLUGS.map((slug) => (
              <option key={slug} value={slug}>
                {tc(`directions.${slug}`)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="finder-goal"
            className="mb-1.5 block text-xs font-semibold text-[#1E293B]"
          >
            {t('finderQ1')}
          </label>
          <select
            id="finder-goal"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
          >
            <option value="checkup">{te('finderGoalCheckup')}</option>
            <option value="treatment">{te('finderGoalTreatment')}</option>
            <option value="consultation">{te('finderGoalConsultation')}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="finder-escort"
            className="mb-1.5 block text-xs font-semibold text-[#1E293B]"
          >
            {t('finderQ3')}
          </label>
          <select
            id="finder-escort"
            value={escort}
            onChange={(e) => setEscort(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
          >
            <option value="yes">{te('finderEscortYes')}</option>
            <option value="no">{te('finderEscortNo')}</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link
          href={`/directions/${resolvedDirection}`}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#1D4ED8] bg-[#F0F9FF] px-4 py-2 text-sm font-semibold text-[#1D4ED8] hover:bg-sky-100 transition-colors"
        >
          <span>{t('finderOpenDirection')}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>

        <button
          type="button"
          onClick={() =>
            openModal({
              sourcePage: 'treatment-finder',
              direction: resolvedDirection,
            })
          }
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-[#047857] transition-colors cursor-pointer"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>{t('finderOpenModal')}</span>
        </button>
      </div>
    </div>
  );
}
