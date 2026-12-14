'use client';

import React from 'react';
import { Accordion, type LocalizedFaqItem } from '@/components/ui/Accordion';

export type { LocalizedFaqItem } from '@/components/ui/Accordion';

interface FaqAccordionProps {
  items: LocalizedFaqItem[];
}

/**
 * Thin FAQ adapter over the generic Accordion primitive (M3.12).
 * Public name/props unchanged; both consumers keep importing from here.
 * Behaviour preserved exactly: all items closed by default, single-open
 * (opening one closes the others), clicking an open item closes it,
 * items keyed by index, h3 triggers (homepage h2 section heading /
 * directions h2 faqTitle → h3 is the correct nesting).
 */
export function FaqAccordion({ items }: FaqAccordionProps) {
  if (!items.length) return null;

  return (
    <Accordion
      items={items.map((item, idx) => ({
        id: String(idx),
        question: item.question,
        answer: item.answer,
      }))}
    />
  );
}
