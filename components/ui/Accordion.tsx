'use client';

import React, { useId, useRef, useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { cn } from '@/components/ui/cn';

export interface AccordionItem {
  id: string;
  question: string;
  answer: React.ReactNode;
}

/**
 * FAQ-source type (moved here from FaqAccordion.tsx, shape unchanged —
 * re-exported from FaqAccordion so both consumers keep importing it from
 * the same path). Strings fit AccordionItem.answer (ReactNode).
 */
export interface LocalizedFaqItem {
  question: string;
  answer: string;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Uncontrolled default open item id. Default: nothing open. */
  defaultOpenId?: string;
  /** false (default) → single-open; opening one closes the others. */
  allowMultiple?: boolean;
  /** 2 | 3 | 4 — heading element wrapping each trigger. Default 3. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/**
 * Disclosure accordion (M3.12 / plan §2.3). Each item is
 * <hN><button type=button aria-expanded aria-controls /></hN> followed by a
 * <div role="region" aria-labelledby hidden>. Panels stay in the DOM
 * (hidden attribute) so every aria-controls always resolves. Keyboard:
 * Enter/Space are native button activation; ArrowDown/ArrowUp move focus
 * between triggers (wrapping); Home/End jump to first/last. Focus stays on
 * the trigger. No animation → reduced-motion safe by construction.
 */
export function Accordion({
  items,
  defaultOpenId,
  allowMultiple = false,
  headingLevel = 3,
  className,
}: AccordionProps) {
  const uid = useId();
  const [openIds, setOpenIds] = useState<string[]>(
    defaultOpenId && items.some((i) => i.id === defaultOpenId) ? [defaultOpenId] : []
  );
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const isAlreadyOpen = prev.includes(id);
      if (isAlreadyOpen) return prev.filter((x) => x !== id);
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowDown') next = (idx + 1) % items.length;
    else if (e.key === 'ArrowUp') next = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next !== null) {
      e.preventDefault();
      triggerRefs.current[next]?.focus();
    }
  };

  if (!items.length) return null;

  const Heading = ('h' + headingLevel) as 'h2' | 'h3' | 'h4';

  return (
    <div className={cn('space-y-3', className)}>
      {items.map((item, idx) => {
        const triggerId = `${uid}-trigger-${item.id}`;
        const panelId = `${uid}-panel-${item.id}`;
        const isOpen = openIds.includes(item.id);
        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-xl border border-border bg-bg transition-colors"
          >
            <Heading className="m-0">
              <button
                ref={(el) => {
                  triggerRefs.current[idx] = el;
                }}
                type="button"
                id={triggerId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                onKeyDown={(e) => onKeyDown(e, idx)}
                className="flex min-h-[48px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-fg hover:bg-bg-subtle transition-colors cursor-pointer focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)]"
              >
                <span>{item.question}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-action-subtle text-action">
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
            </Heading>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              hidden={!isOpen}
              className="border-t border-border px-5 py-4 text-sm leading-relaxed text-fg-muted"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
