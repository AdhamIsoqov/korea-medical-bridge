'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/components/ui/cn';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** Used for aria-labelledby (the caller renders the title with this id). */
  titleId: string;
  /** Accessible name for the built-in close button (existing key value). */
  closeLabel: string;
  /** Used for aria-describedby when provided. */
  descriptionId?: string;
  /** max-w-[480px] (default) | max-w-[960px] */
  size?: 'lead' | 'lightbox';
  /** default true */
  closeOnOverlayClick?: boolean;
  /**
   * Stacking layer for the OVERLAY (the element that creates the stacking
   * context). Maps to the existing z-index ladder in globals.css:
   *   modal    → var(--kmb-z-modal)    = 1100 (default)
   *   lightbox → var(--kmb-z-lightbox) = 1200
   *   toast    → var(--kmb-z-toast)    = 1300
   * A child z-index cannot escape this context (T7-C finding) — the layer
   * makes the stacking structural instead of relying on portal DOM order.
   */
  layer?: 'modal' | 'lightbox' | 'toast';
  /**
   * While true (default false) Esc, overlay click and the close button do
   * nothing — used e.g. while a form inside is submitting (§19.3). Closing
   * stays possible via a prop change; the panel is not force-removed.
   */
  lockClose?: boolean;
  children: React.ReactNode;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusable(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      el.offsetParent !== null || /* not display:none (SVG elements keep offsetParent null) */
      (el instanceof SVGElement && el.checkVisibility?.() !== false)
  );
}

/* Scoped styles (master-plan §19.3): overlay fades 200ms; panel pops
   translateY(8px) scale(.98) → none over 320ms with --kmb-ease-out.
   No suitable animation token pair existed in globals.css, so these
   keyframes live here only. Reduced motion renders instantly. */
const styles = `
@keyframes t7a-dialog-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes t7a-dialog-pop {
  from { opacity: 0; transform: translateY(8px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.t7a-dialog-overlay {
  animation: t7a-dialog-fade 200ms var(--kmb-ease-out) both;
}
.t7a-dialog-panel {
  animation: t7a-dialog-pop 320ms var(--kmb-ease-out) both;
}
@media (prefers-reduced-motion: reduce) {
  .t7a-dialog-overlay, .t7a-dialog-panel { animation-duration: 0.01ms; }
}
`;

const Z_LAYERS = {
  modal: 'var(--kmb-z-modal)',
  lightbox: 'var(--kmb-z-lightbox)',
  toast: 'var(--kmb-z-toast)',
} as const;

/* ------------------------------------------------------------------ */
/* Open-dialog registry (R19 / §19.3).                                 */
/* The visually topmost dialog owns Esc arbitration and the focus      */
/* trap. Topmost = highest semantic layer (toast > lightbox > modal);  */
/* within the same layer, the most recently OPENED instance (largest   */
/* id) wins. */
/* ------------------------------------------------------------------ */
type DialogLayer = 'modal' | 'lightbox' | 'toast';

interface DialogStackEntry {
  id: number;
  layer: DialogLayer;
  isLocked: () => boolean;
  panelRef: React.RefObject<HTMLDivElement | null>;
  trigger: HTMLElement | null;
}

const LAYER_RANK: Record<DialogLayer, number> = { modal: 0, lightbox: 1, toast: 2 };
const dialogStack: DialogStackEntry[] = [];
let nextDialogId = 1;

function topmostEntry(): DialogStackEntry | undefined {
  if (dialogStack.length === 0) return undefined;
  let top = dialogStack[0];
  for (const e of dialogStack) {
    if (LAYER_RANK[e.layer] > LAYER_RANK[top.layer] || (LAYER_RANK[e.layer] === LAYER_RANK[top.layer] && e.id > top.id)) {
      top = e;
    }
  }
  return top;
}

/* Shared scroll lock: the FIRST dialog records the original document
   styles; opening another never overwrites the snapshot; closing one
   keeps the lock while others remain; the last close restores exactly. */
const scrollLockState = { count: 0, overflow: '', paddingRight: '' };

export function Dialog({
  open,
  onClose,
  titleId,
  closeLabel,
  descriptionId,
  size = 'lead',
  closeOnOverlayClick = true,
  layer = 'modal',
  lockClose = false,
  children,
}: DialogProps) {
  /* SSR-safe portal root: document.body is only touched inside effects. */
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  /* Latest callback/flag without re-running the open effect. */
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  const lockCloseRef = useRef(lockClose);
  useEffect(() => {
    lockCloseRef.current = lockClose;
  });

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  /* Open lifecycle: shared scroll lock, registry entry, initial focus,
     topmost-only keydown (Esc + trap), restoration on close/unmount. */
  useEffect(() => {
    if (!open) return;

    const docEl = document.documentElement;

    /* Shared scroll lock with scrollbar-width compensation. */
    if (scrollLockState.count === 0) {
      scrollLockState.overflow = docEl.style.overflow;
      scrollLockState.paddingRight = docEl.style.paddingRight;
      const scrollbarWidth = window.innerWidth - docEl.clientWidth;
      docEl.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        docEl.style.paddingRight = `${scrollbarWidth}px`;
      }
    }
    scrollLockState.count++;

    const entry: DialogStackEntry = {
      id: nextDialogId++,
      layer,
      isLocked: () => lockCloseRef.current === true,
      panelRef,
      trigger: document.activeElement as HTMLElement | null,
    };
    dialogStack.push(entry);

    const panel = panelRef.current;
    if (panel) {
      const focusables = getFocusable(panel);
      (focusables[0] ?? panel.querySelector<HTMLElement>('.close-btn'))?.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      /* Only the visually topmost dialog arbitrates keys. */
      if (topmostEntry() !== entry) return;
      if (e.key === 'Escape') {
        /* Always consume: a locked topmost dialog must never let the
           same event close a lower one. */
        e.preventDefault();
        if (!entry.isLocked()) onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;

      /* Focus trap: cycle Tab / Shift+Tab within the topmost panel. */
      const focusables = getFocusable(panelRef.current);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];
      const activeEl = document.activeElement as HTMLElement | null;
      const activeIdx = activeEl ? focusables.indexOf(activeEl) : -1;
      if (e.shiftKey) {
        if (activeIdx <= 0) {
          e.preventDefault();
          lastEl.focus();
        }
      } else if (activeIdx === focusables.length - 1 || activeIdx === -1) {
        e.preventDefault();
        firstEl.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);

      /* Focus restoration only if THIS dialog was topmost when it
         closed: focus returns to its trigger (which sits inside the
         remaining lower dialog when one exists); otherwise into the
         new topmost panel. A lower dialog closing never steals focus
         from an upper one. */
      const wasTopmost = topmostEntry() === entry;
      const idx = dialogStack.indexOf(entry);
      if (idx !== -1) dialogStack.splice(idx, 1);
      if (wasTopmost) {
        const trigger = entry.trigger;
        if (trigger && document.contains(trigger)) {
          trigger.focus();
        } else {
          const newTop = topmostEntry();
          if (newTop) {
            const focusables = newTop.panelRef.current
              ? getFocusable(newTop.panelRef.current)
              : [];
            (focusables[0] ?? newTop.panelRef.current)?.focus();
          }
        }
      }

      /* Release the shared scroll lock only with the LAST dialog. */
      scrollLockState.count = Math.max(0, scrollLockState.count - 1);
      if (scrollLockState.count === 0) {
        docEl.style.overflow = scrollLockState.overflow;
        docEl.style.paddingRight = scrollLockState.paddingRight;
      }
    };
  }, [open, layer]);

  if (!open || !portalRoot) return null;

  return createPortal(
    <>
      <style>{styles}</style>
      <div
        style={{ zIndex: Z_LAYERS[layer] }}
        className="t7a-dialog-overlay fixed inset-0 flex items-center justify-center bg-[rgba(16,34,46,0.55)] p-4 backdrop-blur-[2px]"
        onMouseDown={(e) => {
          /* Close only for clicks on the overlay itself, never inside the panel. */
          if (lockClose) return;
          if (closeOnOverlayClick && e.target === e.currentTarget) onClose();
        }}
      >
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          className={cn(
            't7a-dialog-panel relative flex max-h-[calc(100vh-2rem)] w-full flex-col overflow-hidden rounded-[var(--kmb-radius-lg)] bg-bg shadow-[var(--kmb-shadow-lg)]',
            size === 'lead' ? 'max-w-[480px]' : 'max-w-[960px]'
          )}
        >
          <button
            type="button"
            className="close-btn absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full text-fg-muted hover:bg-bg-subtle hover:text-fg focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)]"
            aria-label={closeLabel}
            onClick={lockClose ? undefined : onClose}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          {children}
        </div>
      </div>
    </>,
    portalRoot
  );
}
