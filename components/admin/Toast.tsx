'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { X } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'warning';

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ToastContextValue {
  showToast: (kind: ToastKind, message?: string) => void;
}

const DEFAULT_MESSAGES: Record<ToastKind, string> = {
  success: 'Saqlandi ✅',
  error: 'Xatolik yuz berdi ❌',
  warning: "Maydon to'ldirilmagan ⚠️",
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (kind: ToastKind, message?: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      const text = message || DEFAULT_MESSAGES[kind];
      setToasts((prev) => [...prev, { id, kind, message: text }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 3000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed right-4 top-4 z-[2000] flex w-full max-w-sm flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => {
          const palette =
            toast.kind === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : toast.kind === 'warning'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-red-200 bg-red-50 text-red-900';
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${palette}`}
            >
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="rounded p-1 opacity-70 hover:opacity-100"
                aria-label="Yopish"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return ctx;
}
