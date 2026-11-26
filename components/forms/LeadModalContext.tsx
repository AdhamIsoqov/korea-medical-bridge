'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';

export interface LeadModalPrefill {
  sourcePage?: string;
  direction?: string;
  tariffName?: string;
}

interface LeadModalContextValue {
  isOpen: boolean;
  prefill: LeadModalPrefill;
  openModal: (options?: LeadModalPrefill) => void;
  closeModal: () => void;
}

const LeadModalContext = createContext<LeadModalContextValue | null>(null);

export function LeadModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefill, setPrefill] = useState<LeadModalPrefill>({});

  const openModal = useCallback((options?: LeadModalPrefill) => {
    setPrefill(options ?? {});
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <LeadModalContext.Provider value={{ isOpen, prefill, openModal, closeModal }}>
      {children}
    </LeadModalContext.Provider>
  );
}

export function useLeadModal() {
  const ctx = useContext(LeadModalContext);
  if (!ctx) {
    throw new Error('useLeadModal must be used inside LeadModalProvider');
  }
  return ctx;
}
