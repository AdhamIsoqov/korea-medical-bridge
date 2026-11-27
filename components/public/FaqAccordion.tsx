'use client';

import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

export interface LocalizedFaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: LocalizedFaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!items.length) return null;

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;

        return (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors"
          >
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex min-h-[48px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[#1E293B] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span>{item.question}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F0F9FF] text-[#1D4ED8]">
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
            </h3>
            {isOpen ? (
              <div
                id={panelId}
                className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-[#475569]"
              >
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
