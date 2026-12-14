import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { JsonLd } from '@/components/seo/JsonLd';
import { toAbsoluteUrl } from '@/lib/seo';

export interface BreadcrumbItem {
  label: string;
  /** Locale-prefixed internal path (e.g. `/uz/directions`). Last item omits it. */
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

/**
 * Breadcrumbs (master plan §9.1, M4.1/M4.2/M4.4/M4.5): visible `<nav aria-label="Breadcrumb">`
 * + schema.org `BreadcrumbList` JSON-LD built from the SAME items array (safe-escaped
 * by the shared `JsonLd` component). The last crumb is the current page —
 * `aria-current="page"`, non-interactive; its structured-data entry follows the
 * Google-recommended pattern (name only, no `item` URL).
 */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      ...(item.href ? { item: toAbsoluteUrl(item.href) } : {}),
    })),
  };

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs uppercase tracking-wide text-fg-subtle">
          {items.map((item, i) => {
            const isLast = i === items.length - 1;
            return (
              <li key={`${i}-${item.label}`} className="flex items-center gap-1.5">
                {i > 0 ? (
                  <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                ) : null}
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className="transition-colors duration-[120ms] hover:text-fg"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current="page"
                    className="font-semibold normal-case text-fg"
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
