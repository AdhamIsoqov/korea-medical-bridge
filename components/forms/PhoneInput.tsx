'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { COUNTRIES, DIAL_DETECT, flagPath, dialByCode } from '@/lib/countries';

/** Digit groups after the dial code, keyed by special-cased countries. */
const DIGIT_GROUPS: Record<string, number[]> = {
  uz: [2, 3, 2, 2],
  ru: [3, 3, 2, 2],
  kz: [3, 3, 2, 2],
  kg: [3, 3, 3],
  tj: [2, 3, 4],
  kr: [2, 4, 4],
};

/** Default grouping for countries without a special case. */
const DEFAULT_GROUPS = [3, 3, 2, 2];

/** Max total digits including dial code. */
const MAX_DIGITS: Record<string, number> = {
  uz: 12,
  ru: 11,
  kz: 11,
  kg: 12,
  tj: 12,
  kr: 12,
};

const dialFor = (country: string) => dialByCode(country);

/** Strips formatting from a typed value → clean "+<digits>" raw string,
    auto-detects the country from a typed dial code, and keeps the dial
    prefix sticky while the user deletes into it. */
export function cleanPhoneInput(value: string, country: string): { country: string; raw: string } {
  const explicitPlus = value.trim().startsWith('+');
  let digits = value.replace(/\D/g, '');

  if (explicitPlus) {
    // User is typing an explicit dial code — never re-stick the prefix.
    if (!digits) return { country, raw: '+' };
    for (const [dial, ctry] of DIAL_DETECT) {
      if (digits.startsWith(dial)) {
        const max = MAX_DIGITS[ctry] ?? 15;
        return { country: ctry, raw: '+' + digits.slice(0, max) };
      }
    }
    // Unknown explicit code — keep as typed (capped).
    return { country: 'other', raw: '+' + digits.slice(0, 16) };
  }

  const ownDial = dialFor(country);
  if (!ownDial) return { country, raw: '+' + digits.slice(0, 16) };

  // Sticky prefix: digits the user typed without the dial code get it prepended.
  if (!digits.startsWith(ownDial)) digits = ownDial + digits;
  const max = MAX_DIGITS[country] ?? 15;
  return { country, raw: '+' + digits.slice(0, max) };
}

/** Raw "+998933060929" → "+998 (93) 306 09 29". */
export function formatPhoneDisplay(raw: string, country: string): string {
  const dial = dialFor(country);
  if (!dial || !raw.startsWith('+' + dial)) return raw;
  const rest = raw.slice(1 + dial.length);
  if (!rest) return '+' + dial;
  const groups = DIGIT_GROUPS[country] ?? DEFAULT_GROUPS;

  let out = '+' + dial + ' (';
  let pos = 0;
  // First group sits inside parentheses.
  out += rest.slice(pos, pos + groups[0]);
  pos += groups[0];
  if (rest.length >= groups[0]) out += ')';
  for (const g of groups.slice(1)) {
    if (rest.length <= pos) break;
    out += ' ' + rest.slice(pos, pos + g);
    pos += g;
  }
  // Trailing digits beyond the defined groups (overlong input safety).
  if (rest.length > pos) out += ' ' + rest.slice(pos);
  return out;
}

interface PhoneInputProps {
  id: string;
  name?: string;
  /** Raw normalized value, e.g. "+998933060929". */
  value: string;
  /** Selected country id (DB value). */
  country: string;
  /** Fires with the (possibly auto-detected) country and new raw value. */
  onChange: (country: string, raw: string) => void;
  placeholder?: string;
  ariaDescribedBy?: string;
  invalid?: boolean;
}

/** Options for the country dropdown, built from the shared registry. */
export const PHONE_COUNTRY_OPTIONS = [
  ...COUNTRIES.map((c) => ({
    id: c.code,
    dial: c.dial,
    flag: flagPath(c.code),
    label: c.name,
  })),
  { id: 'other', dial: '', flag: '', label: 'Other / Boshqa' },
];

/**
 * Phone input with a flag-dropdown country selector (language-switcher
 * pattern). Typing a dial code (+7, +82, +998…) auto-selects the country;
 * the value displays grouped ("+998 (93) 306 09 29") while `onChange`
 * receives the raw, DB-ready form ("+998933060929").
 */
export function PhoneInput({
  id,
  name,
  value,
  country,
  onChange,
  placeholder,
  ariaDescribedBy,
  invalid,
}: PhoneInputProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const lastDisplayRef = useRef('');

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const selected = PHONE_COUNTRY_OPTIONS.find((o) => o.id === country) ?? PHONE_COUNTRY_OPTIONS[0];
  const display = formatPhoneDisplay(value, country);
  const filtered = query.trim()
    ? PHONE_COUNTRY_OPTIONS.filter(
        (o) =>
          o.label.toLowerCase().includes(query.toLowerCase()) ||
          o.dial.startsWith(query.replace(/\D/g, ''))
      )
    : PHONE_COUNTRY_OPTIONS;

  const pick = (opt: { id: string; dial: string }) => {
    const nextDial = opt.dial;
    const prevDial = dialFor(country);
    let digits = value.replace(/\D/g, '');
    if (prevDial && digits.startsWith(prevDial)) {
      digits = digits.slice(prevDial.length);
    } else if (prevDial) {
      // value didn't start with the previous dial — drop any leading dial we can match
      for (const [d] of DIAL_DETECT) {
        if (digits.startsWith(d)) {
          digits = digits.slice(d.length);
          break;
        }
      }
    }
    setOpen(false);
    if (!nextDial) {
      // "other" — freeform national number
      onChange('other', digits ? digits : '');
      return;
    }
    const max = MAX_DIGITS[opt.id] ?? 15;
    onChange(opt.id, ('+' + nextDial + digits).slice(0, nextDial.length + 1 + max));
  };

  return (
    <div className="flex gap-2" ref={rootRef}>
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={selected?.label}
          className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-base text-[#1E293B] outline-none transition-colors hover:border-[#1D4ED8] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
        >
          {selected?.flag ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={selected.flag} alt="" className="h-4 w-6 rounded-[2px] object-cover" />
          ) : null}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-[200ms] ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {open ? (
          <div
            role="listbox"
            aria-label={selected?.label}
            className="absolute left-0 top-full z-[1101] mt-1 w-72 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_12px_40px_rgba(16,34,46,0.18)]"
          >
            <div className="border-b border-slate-100 p-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Qidiruv... / Search"
                className="min-h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 text-sm text-[#1E293B] outline-none focus:border-[#1D4ED8]"
              />
            </div>
            <ul className="max-h-[248px] overflow-y-auto py-1">
              {filtered.map((o) => (
                <li key={o.id} role="option" aria-selected={o.id === country}>
                  <button
                    type="button"
                    onClick={() => pick(o)}
                    className={`flex h-10 w-full items-center gap-2.5 px-3 text-left text-sm transition-colors hover:bg-sky-50 ${
                      o.id === country ? 'bg-sky-50 font-semibold text-[#1D4ED8]' : 'text-[#1E293B]'
                    }`}
                  >
                    {o.flag ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={o.flag} alt="" className="h-4 w-6 shrink-0 rounded-[2px] object-cover" />
                    ) : (
                      <span className="h-4 w-6 shrink-0" />
                    )}
                    <span className="truncate">{o.label}</span>
                    <span className="ml-auto shrink-0 text-xs text-slate-400">
                      {o.dial ? '+' + o.dial : '—'}
                    </span>
                  </button>
                </li>
              ))}
              {filtered.length === 0 ? (
                <li className="px-3 py-2 text-sm text-slate-400">—</li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>

      <input
        id={id}
        name={name}
        type="tel"
        required
        inputMode="tel"
        autoComplete="tel"
        value={display}
        onChange={(e) => {
          const typed = e.target.value;
          const prev = lastDisplayRef.current || display;
          let nextCountry = country;
          let raw = value;
          if (
            typed !== '' &&
            typed.length < prev.length &&
            prev.startsWith(typed)
          ) {
            // Backspacing through a formatting char (paren/space): drop one
            // digit from the raw value instead of getting stuck.
            const digits = value.replace(/\D/g, '');
            const dial = dialFor(country);
            if (digits.length > dial.length) {
              raw = '+' + digits.slice(0, -1);
            }
          } else {
            const cleaned = cleanPhoneInput(typed, country);
            nextCountry = cleaned.country;
            raw = cleaned.raw;
          }
          lastDisplayRef.current = formatPhoneDisplay(raw, nextCountry);
          onChange(nextCountry, raw);
        }}
        placeholder={placeholder}
        aria-describedby={ariaDescribedBy}
        aria-invalid={invalid || undefined}
        className="min-h-[44px] w-full min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base text-[#1E293B] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
      />
    </div>
  );
}
