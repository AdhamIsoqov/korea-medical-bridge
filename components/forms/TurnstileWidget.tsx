'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AlertTriangle } from 'lucide-react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      remove?: (widgetId: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  onToken: (token: string) => void;
}

export function TurnstileWidget({ onToken }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || '';
  const isMock = !siteKey || siteKey === 'mock';
  /* M5.4: visible (non-blocking) notice when the Turnstile script cannot
     load. Text comes from the EXISTING key forms.errors.turnstileFailed;
     submission policy is unchanged — LeadForm still blocks when the token
     is missing (non-mock mode). */
  const t = useTranslations('forms');
  const [scriptFailed, setScriptFailed] = useState(false);

  useEffect(() => {
    if (isMock) {
      onToken('mock-turnstile-token');
      return;
    }

    let widgetId: string | undefined;
    let cancelled = false;
    let timeoutId: number | undefined;

    const markFailed = () => {
      if (!cancelled && !window.turnstile) setScriptFailed(true);
    };

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      window.clearTimeout(timeoutId);
      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        callback: (token) => onToken(token),
        'expired-callback': () => onToken(''),
        'error-callback': () => onToken(''),
      });
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com/turnstile"]'
      );
      if (existingScript) {
        existingScript.addEventListener('load', mountWidget, { once: true });
        existingScript.addEventListener('error', markFailed, { once: true });
      } else {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.onload = mountWidget;
        script.onerror = markFailed;
        document.head.appendChild(script);
      }
      /* Load timeout: if the script never arrives, surface the notice. */
      timeoutId = window.setTimeout(markFailed, 10000);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      if (widgetId && window.turnstile?.remove) {
        window.turnstile.remove(widgetId);
      }
    };
  }, [isMock, onToken, siteKey]);

  if (isMock) {
    return <input type="hidden" name="turnstile_token" value="mock-turnstile-token" readOnly />;
  }

  return (
    <div className="my-2">
      <div ref={containerRef} />
      {scriptFailed ? (
        <p
          role="status"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-fg-muted"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {t('errors.turnstileFailed')}
        </p>
      ) : null}
    </div>
  );
}
