'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export default function LangError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errors');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="flex-1">
      <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-6xl font-bold text-[#1D4ED8]">{t('serverErrorCode')}</p>
        <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-[#1E293B]">
          {t('serverErrorTitle')}
        </h1>
        <p className="mt-2 text-base text-[#64748B]">{t('serverErrorDesc')}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D4ED8] px-6 py-2.5 text-base font-semibold text-white hover:bg-[#0284C7] transition-colors cursor-pointer"
          >
            {t('tryAgain')}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-6 py-2.5 text-base font-semibold text-[#1E293B] hover:bg-slate-50 transition-colors"
          >
            {t('backHome')}
          </Link>
        </div>
      </section>
    </main>
  );
}
