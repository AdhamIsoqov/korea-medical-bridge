'use client';

import React, { useId, useRef, useState } from 'react';
import { cn } from '@/components/ui/cn';

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  /** Uncontrolled: initial active tab id. */
  defaultId?: string;
  /** Accessible name for the tablist (existing translation key). */
  label: string;
  className?: string;
}

/**
 * Tabs primitive (M4.6). Uncontrolled by design (defaultId) because the
 * existing architecture (catalog pages) renders stateless groupings and
 * the task explicitly prefers uncontrolled with a documented defaultId.
 *
 * ARIA ABP pattern implemented:
 * - role="tablist" on the list; role="tab" on tabs; role="tabpanel" on panels
 * - aria-selected, aria-controls, tabpanel aria-labelledby
 * - Roving tabindex (active tab: tabIndex 0, others -1)
 * - Left/Right/Home/End move focus AND activate; Tab exits the tablist
 * - Reduced-motion: no animation is applied at all (compliant by default)
 * - Unique stable ids via React useId
 */
export function Tabs({ items, defaultId, label, className }: TabsProps) {
  const groupId = useId();
  const [activeId, setActiveId] = useState<string>(
    items.some((i) => i.id === defaultId) ? (defaultId as string) : items[0]?.id
  );

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabIdBy = (id: string) => `${groupId}-tab-${id}`;
  const panelIdBy = (id: string) => `${groupId}-panel-${id}`;

  const moveFocus = (newIndex: number) => {
    const clamped = Math.max(0, Math.min(items.length - 1, newIndex));
    setActiveId(items[clamped].id);
    // Focus the tab button so the roving tabindex visibly follows.
    tabRefs.current[clamped]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const currentIdx = Math.max(0, items.findIndex((i) => i.id === activeId));
      let nextIdx: number;
      if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % items.length;
      else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + items.length) % items.length;
      else if (e.key === 'Home') nextIdx = 0;
      else nextIdx = items.length - 1;
      moveFocus(nextIdx);
    }
    // Tab: let the browser move focus out of the tablist (default).
  };

  if (items.length === 0) return null;

  return (
    <div className={cn('w-full', className)}>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex flex-wrap gap-1 border-b border-border"
      >
        {items.map((item, idx) => {
          const selected = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={tabIdBy(item.id)}
              aria-selected={selected}
              aria-controls={panelIdBy(item.id)}
              tabIndex={selected ? 0 : -1}
              data-testid={`tab-${item.id}`}
              onClick={() => setActiveId(item.id)}
              className={cn(
                'min-h-[44px] rounded-t-lg border-b-2 px-4 py-2 text-sm font-semibold outline-none focus-visible:shadow-[var(--kmb-focus-ring)]',
                selected
                  ? 'border-primary text-primary'
                  : 'border-transparent text-fg-muted hover:text-fg'
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => {
        const selected = item.id === activeId;
        return (
          <div
            key={item.id}
            id={panelIdBy(item.id)}
            role="tabpanel"
            aria-labelledby={tabIdBy(item.id)}
            hidden={!selected}
          >
            {item.content}
          </div>
        );
      })}
    </div>
  );
}
