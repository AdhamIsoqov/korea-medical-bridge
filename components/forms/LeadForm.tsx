'use client';

import React, { useCallback, useEffect, useId, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { CANONICAL_DIRECTION_SLUGS } from '@/lib/i18n-helpers';
import { normalizePhone, PHONE_REGEX } from '@/lib/validators';
import { TurnstileWidget } from './TurnstileWidget';

const COUNTRY_PHONE_PREFIX: Record<string, string> = {
  uz: '+998',
  ru: '+7',
  kz: '+7',
  kg: '+996',
  tj: '+992',
  kr: '+82',
  other: '+',
};

interface LeadFormProps {
  sourcePage?: string;
  initialDirection?: string;
  tariffName?: string;
  telegramUrl?: string;
  compact?: boolean;
  onSuccess?: () => void;
  /** Reports the busy state around the submit flow (§19.3 lockClose wiring). */
  onSubmittingChange?: (busy: boolean) => void;
}

export function LeadForm({
  sourcePage = '/',
  initialDirection = '',
  tariffName = '',
  telegramUrl = 'https://t.me/koreamedicalbridge',
  compact = false,
  onSuccess,
  onSubmittingChange,
}: LeadFormProps) {
  const t = useTranslations('forms');
  const tc = useTranslations('common');
  const locale = useLocale();

  /* Instance-scoped, stable error-message ids (aria-describedby targets). */
  const formUid = useId();
  const errorDomId = useCallback(
    (field: string) => `${formUid}-lead-${field}-error`,
    [formUid]
  );

  const [step, setStep] = useState<1 | 2>(1);
  const [hydrated, setHydrated] = useState(false);
  const [name, setName] = useState('');
  const [country, setCountry] = useState('uz');
  const [phone, setPhone] = useState('+998');
  const [messenger, setMessenger] = useState<'telegram' | 'whatsapp' | 'kakaotalk' | 'call'>(
    'telegram'
  );
  const [direction, setDirection] = useState(initialDirection);
  const [message, setMessage] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const [error, setError] = useState('');
  /* Which control the current `error` belongs to — drives aria-describedby
     wiring to the (single) visible role=alert block per layout. Values:
     'name' | 'country' | 'phone' | 'message' | 'privacy' | 'turnstile'
     | 'form' (async/submit-level errors). */
  const [errorField, setErrorField] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    setDirection(initialDirection);
  }, [initialDirection]);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const handleCountryChange = (nextCountry: string) => {
    setCountry(nextCountry);
    const nextPrefix = COUNTRY_PHONE_PREFIX[nextCountry] ?? '+';
    const currentTrimmed = phone.trim();
    const isOnlyPrefix =
      !currentTrimmed ||
      Object.values(COUNTRY_PHONE_PREFIX).some((prefix) => currentTrimmed === prefix);
    if (isOnlyPrefix) {
      setPhone(nextPrefix);
    }
  };

  const handleNextStep = () => {
    setError('');
    setErrorField('');
    if (!name.trim()) {
      setError(t('errors.nameRequired'));
      setErrorField('name');
      return;
    }
    if (name.trim().length < 2) {
      setError(t('errors.nameMin'));
      setErrorField('name');
      return;
    }
    if (!country) {
      setError(t('errors.countryRequired'));
      setErrorField('country');
      return;
    }
    if (!phone.trim()) {
      setError(t('errors.phoneRequired'));
      setErrorField('phone');
      return;
    }
    const normalized = normalizePhone(phone);
    if (!PHONE_REGEX.test(normalized)) {
      setError(t('errors.phoneInvalid'));
      setErrorField('phone');
      return;
    }
    setStep(2);
  };

  const resetForm = useCallback(() => {
    setStep(1);
    setName('');
    setCountry('uz');
    setPhone('+998');
    setMessenger('telegram');
    setDirection(initialDirection);
    setMessage('');
    setPrivacyAccepted(false);
    setHoneypot('');
    setError('');
    setErrorField('');
    setIsSuccess(false);
  }, [initialDirection]);

  useEffect(() => {
    if (!isSuccess) return;
    const timer = window.setTimeout(() => {
      resetForm();
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [isSuccess, resetForm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorField('');

    if (!name.trim()) {
      setError(t('errors.nameRequired'));
      setErrorField('name');
      if (!compact) setStep(1);
      return;
    }
    if (name.trim().length < 2) {
      setError(t('errors.nameMin'));
      setErrorField('name');
      if (!compact) setStep(1);
      return;
    }
    const normalized = normalizePhone(phone);
    if (!PHONE_REGEX.test(normalized)) {
      setError(t('errors.phoneInvalid'));
      setErrorField('phone');
      if (!compact) setStep(1);
      return;
    }
    if (message.length > 1000) {
      setError(t('errors.messageMax'));
      setErrorField('message');
      return;
    }
    if (!privacyAccepted) {
      setError(t('errors.privacyRequired'));
      setErrorField('privacy');
      return;
    }

    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || '';
    const isMockTurnstile = !siteKey || siteKey === 'mock';
    const resolvedTurnstileToken = isMockTurnstile
      ? turnstileToken || 'mock-turnstile-token'
      : turnstileToken.trim();

    if (!resolvedTurnstileToken) {
      setError(t('errors.turnstileFailed'));
      setErrorField('turnstile');
      return;
    }

    setIsSubmitting(true);
    onSubmittingChange?.(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          country,
          phone: normalized,
          messenger,
          direction: direction || 'other',
          tariffName: tariffName || undefined,
          message: message.trim(),
          sourcePage,
          language: locale,
          type: 'patient',
          privacyAccepted: true,
          honeypot,
          turnstile_token: resolvedTurnstileToken,
        }),
      });

      if (response.status === 429) {
        setError(t('errors.rateLimited'));
        setErrorField('form');
        return;
      }

      if (!response.ok) {
        setError(t('errors.serverError'));
        setErrorField('form');
        return;
      }

      setIsSuccess(true);
      onSuccess?.();
    } catch {
      setError(t('errors.serverError'));
      setErrorField('form');
    } finally {
      setIsSubmitting(false);
      onSubmittingChange?.(false);
    }
  };

  if (isSuccess) {
    return (
      <div role="status" className="rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#059669]/10 text-[#059669]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="text-lg font-bold text-[#1E293B]">{t('successTitle')}</h3>
        <p className="text-sm text-[#64748B]">{t('successSubtitle')}</p>
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0088cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0077b5] transition-colors"
        >
          {t('writeTelegram')}
        </a>
        <p className="text-xs text-[#64748B]">{t('resetNotice')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Step Indicator */}
      {!compact ? (
        <>
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>{t('stepOf', { step, total: 2 })}</span>
            <span className="text-[#1D4ED8]">{step === 1 ? t('step1Title') : t('step2Title')}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-[#1D4ED8] transition-all duration-300"
              style={{ width: step === 1 ? '50%' : '100%' }}
            />
          </div>
        </>
      ) : null}

      {/* Honeypot */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden opacity-0"
      >
        <label htmlFor="kmb-hp-field">Website</label>
        <input
          id="kmb-hp-field"
          name="honeypot"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {compact ? (
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-compact-name" className="mb-1 block text-sm font-medium text-[#1E293B]">
                {t('name')} *
              </label>
              <input
                id="lead-compact-name"
                name="name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('namePlaceholder')}
                aria-describedby={errorField === 'name' ? errorDomId('name') : undefined}
                aria-invalid={errorField === 'name' || undefined}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
            </div>

            <div>
              <label htmlFor="lead-compact-phone" className="mb-1 block text-sm font-medium text-[#1E293B]">
                {t('phone')} *
              </label>
              <input
                id="lead-compact-phone"
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('phonePlaceholder')}
                aria-describedby={errorField === 'phone' ? errorDomId('phone') : undefined}
                aria-invalid={errorField === 'phone' || undefined}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lead-compact-direction" className="mb-1 block text-sm font-medium text-[#1E293B]">
              {t('direction')}
            </label>
            <select
              id="lead-compact-direction"
              name="direction"
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            >
              <option value="">{t('directionPlaceholder')}</option>
              {CANONICAL_DIRECTION_SLUGS.map((slug) => (
                <option key={slug} value={slug}>
                  {tc(`directions.${slug}`)}
                </option>
              ))}
              <option value="other">{tc('directions.other')}</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#1E293B]">
            <input
              type="checkbox"
              name="privacyAccepted"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              aria-describedby={errorField === 'privacy' ? errorDomId('privacy') : undefined}
              aria-invalid={errorField === 'privacy' || undefined}
              className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-[#059669] focus:ring-[#059669]"
            />
            <span>
              {t('privacyLabel')}{' '}
              <Link href="/privacy" className="font-medium text-[#1D4ED8] underline hover:text-[#0284C7]">
                ({t('privacyLinkText')})
              </Link>{' '}
              *
            </span>
          </label>

          <TurnstileWidget onToken={handleTurnstileToken} />

          {error ? (
            <p role="alert" id={errorDomId(errorField || 'form')} className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting || !hydrated}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#059669] px-5 py-2.5 text-base font-semibold text-white hover:bg-[#047857] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t('submitting')}</span>
              </>
            ) : (
              <span>{t('submit')}</span>
            )}
          </button>
        </div>
      ) : step === 1 ? (
        <div className="space-y-3.5">
          <div>
            <label htmlFor="lead-name" className="mb-1 block text-sm font-medium text-[#1E293B]">
              {t('name')} *
            </label>
            <input
              id="lead-name"
              name="name"
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('namePlaceholder')}
              aria-describedby={errorField === 'name' ? errorDomId('name') : undefined}
              aria-invalid={errorField === 'name' || undefined}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            />
          </div>

          <div>
            <label htmlFor="lead-country" className="mb-1 block text-sm font-medium text-[#1E293B]">
              {t('country')} *
            </label>
            <select
              id="lead-country"
              name="country"
              value={country}
              onChange={(e) => handleCountryChange(e.target.value)}
              aria-describedby={errorField === 'country' ? errorDomId('country') : undefined}
              aria-invalid={errorField === 'country' || undefined}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            >
              <option value="uz">{tc('countries.uz')}</option>
              <option value="ru">{tc('countries.ru')}</option>
              <option value="kz">{tc('countries.kz')}</option>
              <option value="kg">{tc('countries.kg')}</option>
              <option value="tj">{tc('countries.tj')}</option>
              <option value="kr">{tc('countries.kr')}</option>
              <option value="other">{tc('countries.other')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="lead-phone" className="mb-1 block text-sm font-medium text-[#1E293B]">
              {t('phone')} *
            </label>
            <div className="mb-1.5 flex flex-wrap gap-1.5">
              {(['+998', '+7', '+82'] as const).map((prefix) => (
                <button
                  key={prefix}
                  type="button"
                  onClick={() => {
                    if (!phone.startsWith(prefix)) {
                      setPhone(prefix);
                    }
                  }}
                  className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                >
                  {prefix}
                </button>
              ))}
            </div>
            <input
              id="lead-phone"
              name="phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t('phonePlaceholder')}
              aria-describedby={errorField === 'phone' ? errorDomId('phone') : undefined}
              aria-invalid={errorField === 'phone' || undefined}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            />
            <p className="mt-1 text-xs text-[#64748B]">{t('phoneHint')}</p>
          </div>

          <div>
            <label
              htmlFor="lead-messenger"
              className="mb-1 block text-sm font-medium text-[#1E293B]"
            >
              {t('messenger')}
            </label>
            <select
              id="lead-messenger"
              name="messenger"
              value={messenger}
              onChange={(e) =>
                setMessenger(e.target.value as 'telegram' | 'whatsapp' | 'kakaotalk' | 'call')
              }
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            >
              <option value="telegram">{tc('messengers.telegram')}</option>
              <option value="whatsapp">{tc('messengers.whatsapp')}</option>
              <option value="kakaotalk">{tc('messengers.kakaotalk')}</option>
              <option value="call">{tc('messengers.call')}</option>
            </select>
          </div>

          {error ? (
            <p role="alert" id={errorDomId(errorField || 'form')} className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            disabled={!hydrated}
            onClick={handleNextStep}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-base font-semibold text-white hover:bg-[#0284C7] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <span>{tc('continue')}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="lead-direction"
              className="mb-1 block text-sm font-medium text-[#1E293B]"
            >
              {t('direction')}
            </label>
            <select
              id="lead-direction"
              name="direction"
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            >
              <option value="">{t('directionPlaceholder')}</option>
              {CANONICAL_DIRECTION_SLUGS.map((slug) => (
                <option key={slug} value={slug}>
                  {tc(`directions.${slug}`)}
                </option>
              ))}
              <option value="other">{tc('directions.other')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="lead-message" className="mb-1 block text-sm font-medium text-[#1E293B]">
              {t('message')}
            </label>
            <textarea
              id="lead-message"
              name="message"
              rows={3}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('messagePlaceholder')}
              aria-describedby={errorField === 'message' ? errorDomId('message') : undefined}
              aria-invalid={errorField === 'message' || undefined}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            />
            <div className="mt-1 flex justify-between text-xs text-[#64748B]">
              <span>{t('confidentialNote')}</span>
              <span>{message.length}/1000</span>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#1E293B]">
            <input
              type="checkbox"
              name="privacyAccepted"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              aria-describedby={errorField === 'privacy' ? errorDomId('privacy') : undefined}
              aria-invalid={errorField === 'privacy' || undefined}
              className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-[#059669] focus:ring-[#059669]"
            />
            <span>
              {t('privacyLabel')}{' '}
              <Link
                href="/privacy"
                className="font-medium text-[#1D4ED8] underline hover:text-[#0284C7]"
              >
                ({t('privacyLinkText')})
              </Link>{' '}
              *
            </span>
          </label>

          <TurnstileWidget onToken={handleTurnstileToken} />

          {error ? (
            <p role="alert" id={errorDomId(errorField || 'form')} className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setError('');
                setErrorField('');
                setStep(1);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[#1E293B] hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{tc('back')}</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !hydrated}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#059669] px-5 py-2.5 text-base font-semibold text-white hover:bg-[#047857] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t('submitting')}</span>
                </>
              ) : (
                <span>{t('submit')}</span>
              )}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
