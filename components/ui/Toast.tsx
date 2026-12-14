'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastProps {
  message: string;
  /** default 'info' */
  variant?: ToastVariant;
  /** Called ONCE per dismissal (button click or auto-dismiss). Optional. */
  onDismiss?: () => void;
  /** Auto-dismiss delay in ms. Default 5000. 0 (or negative) disables. */
  autoDismissMs?: number;
}

/* §11.2 "Toast | appear | translateY(-8px) → 0 | 200ms". Scoped keyframes;
   reduced motion renders instantly. */
const styles = `
@keyframes t7e1-toast-in {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}
.t7e1-toast {
  animation: t7e1-toast-in 200ms var(--kmb-ease-out) both;
}
@media (prefers-reduced-motion: reduce) {
  .t7e1-toast { animation-duration: 0.01ms; }
}
`;

const VARIANT_ICON: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />,
  error: <AlertCircle className="h-5 w-5 text-danger" aria-hidden="true" />,
  info: <Info className="h-5 w-5 text-action" aria-hidden="true" />,
};

/**
 * Toast notification (M5.8). role="status" (success/info, polite) or
 * role="alert" (error, assertive) — no second live region. Fixed position,
 * z-index var(--kmb-z-toast) (1300): desktop bottom-right, mobile
 * bottom-center. Pointer-events only on the toast itself. Auto-dismiss
 * timer pauses on hover/focus and RESUMES the remaining time.
 */
export function Toast({
  message,
  variant = 'info',
  onDismiss,
  autoDismissMs = 5000,
}: ToastProps) {
  const tc = useTranslations('common');
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef<number | null>(autoDismissMs > 0 ? autoDismissMs : null);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const dismissedRef = useRef(false);
  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    onDismissRef.current = onDismiss;
  });

  /* Single fire-guard: the callback is called once per dismissal. */
  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setVisible(false);
    onDismissRef.current?.();
  }, []);

  /* Timer with pause/resume of the REMAINING time. */
  useEffect(() => {
    if (!visible) return;
    if (autoDismissMs <= 0) return; /* 0 / negative → never auto-dismiss */

    remainingRef.current = remainingRef.current ?? autoDismissMs;
    startedAtRef.current = Date.now();
    if (paused) return;

    timerRef.current = window.setTimeout(dismiss, remainingRef.current);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
        const startedAt = startedAtRef.current;
        const remaining = remainingRef.current ?? autoDismissMs;
        /* Save what is left so resume does not restart the full duration. */
        remainingRef.current = Math.max(0, remaining - (Date.now() - startedAt));
      }
    };
  }, [visible, paused, autoDismissMs, dismiss]);

  /* Timer reset when the message changes (re-arm full duration). */
  useEffect(() => {
    dismissedRef.current = false;
    setVisible(true);
    remainingRef.current = autoDismissMs > 0 ? autoDismissMs : null;
  }, [message, autoDismissMs]);

  if (!visible) return null;

  return (
    /* Wrapper owns fixed positioning + z ladder; pointer-events none so the
       page below stays interactive. Inner element re-enables events and
       carries the entrance animation (transform-safe centering). */
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-[var(--kmb-z-toast)] max-md:bottom-4 max-md:right-auto max-md:left-1/2 max-md:-translate-x-1/2"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <style>{styles}</style>
      <div
        role={variant === 'error' ? 'alert' : 'status'}
        className="t7e1-toast pointer-events-auto flex w-full max-w-[360px] items-center gap-3 rounded-kmb-lg border border-border bg-bg p-4 shadow-kmb-lg max-md:w-[calc(100vw-2rem)]"
      >
        {VARIANT_ICON[variant]}
        <p className="min-w-0 flex-1 text-sm leading-snug text-fg">{message}</p>
        <button
          type="button"
          onClick={dismiss}
          aria-label={tc('close')}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-fg-muted hover:bg-bg-subtle hover:text-fg focus-visible:outline-none focus-visible:shadow-[var(--kmb-focus-ring)] cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
