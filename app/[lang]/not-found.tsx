import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';

export default async function LangNotFound() {
  const t = await getTranslations('errors');

  return (
    <main id="main" className="flex-1">
      <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-6xl font-bold text-[#1D4ED8]">{t('notFoundCode')}</p>
        <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-[#1E293B]">
          {t('notFoundTitle')}
        </h1>
        <p className="mt-2 text-base text-[#64748B]">{t('notFoundDesc')}</p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#059669] px-6 py-2.5 text-base font-semibold text-white hover:bg-[#047857] transition-colors"
        >
          {t('backHome')}
        </Link>
      </section>
    </main>
  );
}
