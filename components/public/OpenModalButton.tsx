'use client';

import React from 'react';
import { useLeadModal } from '@/components/forms/LeadModalContext';

interface OpenModalButtonProps {
  label: string;
  sourcePage?: string;
  direction?: string;
  tariffName?: string;
  className?: string;
}

export function OpenModalButton({
  label,
  sourcePage,
  direction,
  tariffName,
  className,
}: OpenModalButtonProps) {
  const { openModal } = useLeadModal();

  return (
    <button
      type="button"
      onClick={() => openModal({ sourcePage, direction, tariffName })}
      className={
        className ||
        'inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#047857] transition-colors cursor-pointer'
      }
    >
      {label}
    </button>
  );
}
