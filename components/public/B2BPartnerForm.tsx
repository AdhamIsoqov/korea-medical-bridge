'use client';

import React, { useCallback, useEffect, useId, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { normalizePhone, PHONE_REGEX } from '@/lib/validators';
import { TurnstileWidget } from '@/components/forms/TurnstileWidget';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface B2BPartnerFormProps {
  telegramUrl?: string;
}

export function B2BPartnerForm({
  telegramUrl = 'https://t.me/koreamedicalbridge',
}: B2BPartnerFormProps) {
  const t = useTranslations('forms');
  const tc = useTranslations('common');
  const locale = useLocale();

  const [companyName, setCompanyName] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+998');
  const [country, setCountry] = useState('uz');
  const [activityType, setActivityType] = useState('clinic');
  const [message, setMessage] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const [error, setError] = useState('');
  /* Which control the current `error` belongs to — drives aria-describedby
     wiring to the visible role=alert block. Values: 'company' | 'name'
     | 'email' | 'phone' | 'country' | 'activity' | 'message' | 'privacy'
     | 'turnstile' | 'form' (async/submit-level errors). */
  const [errorField, setErrorField] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  /* Instance-scoped, stable error-message ids (aria-describedby targets). */
  const formUid = useId();
  const errorDomId = useCallback(
    (field: string) => `${formUid}-b2b-${field}-error`,
    [formUid]
  );

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isSuccess) return;
    const timer = window.setTimeout(() => {
      setCompanyName('');
      setName('');
      setEmail('');
      setPhone('+998');
      setCountry('uz');
      setActivityType('clinic');
      setMessage('');
      setPrivacyAccepted(false);
      setHoneypot('');
      setError('');
      setErrorField('');
      setIsSuccess(false);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [isSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorField('');

    if (companyName.trim().length < 2) {
      setError(t('errors.companyRequired'));
      setErrorField('company');
      return;
    }
    if (name.trim().length < 2) {
      setError(t('errors.nameMin'));
      setErrorField('name');
      return;
    }
    if (!email.trim()) {
      setError(t('errors.emailRequired'));
      setErrorField('email');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError(t('errors.emailInvalid'));
      setErrorField('email');
      return;
    }
    const normalizedPhone = normalizePhone(phone);
    if (!PHONE_REGEX.test(normalizedPhone)) {
      setError(t('errors.phoneInvalid'));
      setErrorField('phone');
      return;
    }
    if (!activityType) {
      setError(t('errors.activityRequired'));
      setErrorField('activity');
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
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'b2b',
          companyName: companyName.trim(),
          name: name.trim(),
          email: email.trim(),
          phone: normalizedPhone,
          country,
          activityType,
          direction: 'b2b',
          messenger: 'telegram',
          message: message.trim(),
          sourcePage: 'partners',
          language: locale,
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
    } catch {
      setError(t('errors.serverError'));
      setErrorField('form');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div role="status" className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] p-6 text-center space-y-4">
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
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Honeypot */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden opacity-0"
      >
        <label htmlFor="b2b-hp-field">Website</label>
        <input
          id="b2b-hp-field"
          name="honeypot"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="b2b-company" className="mb-1 block text-sm font-medium text-[#1E293B]">
            {t('companyName')} *
          </label>
          <input
            id="b2b-company"
            name="companyName"
            type="text"
            required
            maxLength={150}
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            aria-describedby={errorField === 'company' ? errorDomId('company') : undefined}
            aria-invalid={errorField === 'company' || undefined}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
          />
        </div>

        <div>
          <label htmlFor="b2b-name" className="mb-1 block text-sm font-medium text-[#1E293B]">
            {t('contactPerson')} *
          </label>
          <input
            id="b2b-name"
            name="name"
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-describedby={errorField === 'name' ? errorDomId('name') : undefined}
            aria-invalid={errorField === 'name' || undefined}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
          />
        </div>

        <div>
          <label htmlFor="b2b-email" className="mb-1 block text-sm font-medium text-[#1E293B]">
            {t('email')} *
          </label>
          <input
            id="b2b-email"
            name="email"
            type="email"
            required
            maxLength={150}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={errorField === 'email' ? errorDomId('email') : undefined}
            aria-invalid={errorField === 'email' || undefined}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
          />
        </div>

        <div>
          <label htmlFor="b2b-phone" className="mb-1 block text-sm font-medium text-[#1E293B]">
            {t('phone')} *
          </label>
          <input
            id="b2b-phone"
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

        <div>
          <label htmlFor="b2b-country" className="mb-1 block text-sm font-medium text-[#1E293B]">
            {t('country')} *
          </label>
          <select
            id="b2b-country"
            name="country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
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
          <label htmlFor="b2b-activity" className="mb-1 block text-sm font-medium text-[#1E293B]">
            {t('activityType')} *
          </label>
          <select
            id="b2b-activity"
            name="activityType"
            value={activityType}
            onChange={(e) => setActivityType(e.target.value)}
            aria-describedby={errorField === 'activity' ? errorDomId('activity') : undefined}
            aria-invalid={errorField === 'activity' || undefined}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
          >
            <option value="clinic">{t('activityOptions.clinic')}</option>
            <option value="travelAgency">{t('activityOptions.travelAgency')}</option>
            <option value="medicalFacilitator">{t('activityOptions.medicalFacilitator')}</option>
            <option value="other">{t('activityOptions.other')}</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="b2b-message" className="mb-1 block text-sm font-medium text-[#1E293B]">
          {t('message')}
        </label>
        <textarea
          id="b2b-message"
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
      </div>

      <label className="flex items-start gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          name="privacyAccepted"
          checked={privacyAccepted}
          onChange={(e) => setPrivacyAccepted(e.target.checked)}
          aria-describedby={errorField === 'privacy' ? errorDomId('privacy') : undefined}
          aria-invalid={errorField === 'privacy' || undefined}
          className="mt-1 h-4 w-4 rounded border-slate-300 text-[#059669] focus:ring-[#059669]"
        />
        <span className="text-sm text-[#475569]">
          {t('privacyLabel')}{' '}
          <Link href="/privacy" className="font-medium text-[#1D4ED8] underline">
            ({t('privacyLinkText')})
          </Link>
        </span>
      </label>

      <TurnstileWidget onToken={setTurnstileToken} />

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
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        <span>{isSubmitting ? t('submitting') : t('submitB2B')}</span>
      </button>
    </form>
  );
}
