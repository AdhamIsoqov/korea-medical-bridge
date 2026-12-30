/**
 * Phone / country registry (~100 countries). Used by the phone-input
 * dropdown (flag + dial code) and the residence-country selects.
 * Names are shared English forms (universal in phone pickers); dial codes
 * are ITU E.164.
 */
export interface CountryEntry {
  /** ISO 3166-1 alpha-2 (lowercase) — doubles as the flag file code. */
  code: string;
  /** Display name (English). */
  name: string;
  /** Dial code without '+', e.g. '998'. */
  dial: string;
}

/** Preselected country in every public form: the clinics and coordinators are in Korea. */
export const DEFAULT_COUNTRY = 'kr';
export const DEFAULT_PHONE_PREFIX = '+82';

export const COUNTRIES: CountryEntry[] = [
  { code: 'af', name: 'Afghanistan', dial: '93' },
  { code: 'al', name: 'Albania', dial: '355' },
  { code: 'dz', name: 'Algeria', dial: '213' },
  { code: 'ar', name: 'Argentina', dial: '54' },
  { code: 'am', name: 'Armenia', dial: '374' },
  { code: 'au', name: 'Australia', dial: '61' },
  { code: 'at', name: 'Austria', dial: '43' },
  { code: 'az', name: 'Azerbaijan', dial: '994' },
  { code: 'bh', name: 'Bahrain', dial: '973' },
  { code: 'bd', name: 'Bangladesh', dial: '880' },
  { code: 'by', name: 'Belarus', dial: '375' },
  { code: 'be', name: 'Belgium', dial: '32' },
  { code: 'ba', name: 'Bosnia and Herzegovina', dial: '387' },
  { code: 'br', name: 'Brazil', dial: '55' },
  { code: 'bg', name: 'Bulgaria', dial: '359' },
  { code: 'kh', name: 'Cambodia', dial: '855' },
  { code: 'cm', name: 'Cameroon', dial: '237' },
  { code: 'ca', name: 'Canada', dial: '1' },
  { code: 'cl', name: 'Chile', dial: '56' },
  { code: 'cn', name: 'China', dial: '86' },
  { code: 'co', name: 'Colombia', dial: '57' },
  { code: 'hr', name: 'Croatia', dial: '385' },
  { code: 'cy', name: 'Cyprus', dial: '357' },
  { code: 'cz', name: 'Czechia', dial: '420' },
  { code: 'dk', name: 'Denmark', dial: '45' },
  { code: 'eg', name: 'Egypt', dial: '20' },
  { code: 'ee', name: 'Estonia', dial: '372' },
  { code: 'et', name: 'Ethiopia', dial: '251' },
  { code: 'fi', name: 'Finland', dial: '358' },
  { code: 'fr', name: 'France', dial: '33' },
  { code: 'ge', name: 'Georgia', dial: '995' },
  { code: 'de', name: 'Germany', dial: '49' },
  { code: 'gh', name: 'Ghana', dial: '233' },
  { code: 'gr', name: 'Greece', dial: '30' },
  { code: 'hk', name: 'Hong Kong', dial: '852' },
  { code: 'hu', name: 'Hungary', dial: '36' },
  { code: 'is', name: 'Iceland', dial: '354' },
  { code: 'in', name: 'India', dial: '91' },
  { code: 'id', name: 'Indonesia', dial: '62' },
  { code: 'ir', name: 'Iran', dial: '98' },
  { code: 'iq', name: 'Iraq', dial: '964' },
  { code: 'ie', name: 'Ireland', dial: '353' },
  { code: 'il', name: 'Israel', dial: '972' },
  { code: 'it', name: 'Italy', dial: '39' },
  { code: 'jp', name: 'Japan', dial: '81' },
  { code: 'jo', name: 'Jordan', dial: '962' },
  { code: 'kz', name: 'Kazakhstan', dial: '7' },
  { code: 'ke', name: 'Kenya', dial: '254' },
  { code: 'kw', name: 'Kuwait', dial: '965' },
  { code: 'kg', name: 'Kyrgyzstan', dial: '996' },
  { code: 'la', name: 'Laos', dial: '856' },
  { code: 'lv', name: 'Latvia', dial: '371' },
  { code: 'lb', name: 'Lebanon', dial: '961' },
  { code: 'ly', name: 'Libya', dial: '218' },
  { code: 'lt', name: 'Lithuania', dial: '370' },
  { code: 'lu', name: 'Luxembourg', dial: '352' },
  { code: 'mo', name: 'Macao', dial: '853' },
  { code: 'my', name: 'Malaysia', dial: '60' },
  { code: 'mv', name: 'Maldives', dial: '960' },
  { code: 'mt', name: 'Malta', dial: '356' },
  { code: 'mx', name: 'Mexico', dial: '52' },
  { code: 'md', name: 'Moldova', dial: '373' },
  { code: 'mn', name: 'Mongolia', dial: '976' },
  { code: 'me', name: 'Montenegro', dial: '382' },
  { code: 'ma', name: 'Morocco', dial: '212' },
  { code: 'mm', name: 'Myanmar', dial: '95' },
  { code: 'np', name: 'Nepal', dial: '977' },
  { code: 'nl', name: 'Netherlands', dial: '31' },
  { code: 'nz', name: 'New Zealand', dial: '64' },
  { code: 'ng', name: 'Nigeria', dial: '234' },
  { code: 'mk', name: 'North Macedonia', dial: '389' },
  { code: 'no', name: 'Norway', dial: '47' },
  { code: 'om', name: 'Oman', dial: '968' },
  { code: 'pk', name: 'Pakistan', dial: '92' },
  { code: 'pe', name: 'Peru', dial: '51' },
  { code: 'ph', name: 'Philippines', dial: '63' },
  { code: 'pl', name: 'Poland', dial: '48' },
  { code: 'pt', name: 'Portugal', dial: '351' },
  { code: 'qa', name: 'Qatar', dial: '974' },
  { code: 'ro', name: 'Romania', dial: '40' },
  { code: 'ru', name: 'Russia', dial: '7' },
  { code: 'sa', name: 'Saudi Arabia', dial: '966' },
  { code: 'rs', name: 'Serbia', dial: '381' },
  { code: 'sg', name: 'Singapore', dial: '65' },
  { code: 'sk', name: 'Slovakia', dial: '421' },
  { code: 'si', name: 'Slovenia', dial: '386' },
  { code: 'za', name: 'South Africa', dial: '27' },
  { code: 'kr', name: 'South Korea', dial: '82' },
  { code: 'es', name: 'Spain', dial: '34' },
  { code: 'lk', name: 'Sri Lanka', dial: '94' },
  { code: 'sd', name: 'Sudan', dial: '249' },
  { code: 'se', name: 'Sweden', dial: '46' },
  { code: 'ch', name: 'Switzerland', dial: '41' },
  { code: 'tw', name: 'Taiwan', dial: '886' },
  { code: 'tj', name: 'Tajikistan', dial: '992' },
  { code: 'tz', name: 'Tanzania', dial: '255' },
  { code: 'th', name: 'Thailand', dial: '66' },
  { code: 'tn', name: 'Tunisia', dial: '216' },
  { code: 'tr', name: 'Türkiye', dial: '90' },
  { code: 'tm', name: 'Turkmenistan', dial: '993' },
  { code: 'ug', name: 'Uganda', dial: '256' },
  { code: 'ua', name: 'Ukraine', dial: '380' },
  { code: 'ae', name: 'United Arab Emirates', dial: '971' },
  { code: 'gb', name: 'United Kingdom', dial: '44' },
  { code: 'us', name: 'United States', dial: '1' },
  { code: 'uz', name: "Uzbekistan", dial: '998' },
  { code: 've', name: 'Venezuela', dial: '58' },
  { code: 'vn', name: 'Vietnam', dial: '84' },
];

export const flagPath = (code: string) => `/images/flags/${code}.svg`;

export const countryByCode = (code: string): CountryEntry | undefined =>
  COUNTRIES.find((c) => c.code === code);

/** Dial code (no '+') for a country id, '' when unknown. */
export const dialByCode = (code: string): string =>
  countryByCode(code)?.dial ?? '';

/** Uzbek country names typed in the admin review form → `common.countries` message keys. */
const REVIEW_COUNTRY_CODES = {
  ozbekiston: 'uz',
  rossiya: 'ru',
  qozogiston: 'kz',
  qirgiziston: 'kg',
  tojikiston: 'tj',
  koreya: 'kr',
  'janubiy koreya': 'kr',
} as const;

export type ReviewCountryCode =
  (typeof REVIEW_COUNTRY_CODES)[keyof typeof REVIEW_COUNTRY_CODES];

/** Message key for a review's free-text country, undefined when it is not a known name. */
export function reviewCountryCode(country: string): ReviewCountryCode | undefined {
  const key = country.trim().toLowerCase().replace(/['‘’ʻʼ`]/g, '');
  return Object.hasOwn(REVIEW_COUNTRY_CODES, key)
    ? REVIEW_COUNTRY_CODES[key as keyof typeof REVIEW_COUNTRY_CODES]
    : undefined;
}

/** Auto-detect table — longest dial prefixes first. */
export const DIAL_DETECT: Array<[string, string]> = [...COUNTRIES]
  .sort((a, b) => b.dial.length - a.dial.length)
  .map((c) => [c.dial, c.code] as [string, string]);
