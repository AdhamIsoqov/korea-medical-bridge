'use client';

import React from 'react';

export type AdminLang = 'uz' | 'ru' | 'en' | 'ko';

const LANG_LABELS: Array<{ code: AdminLang; label: string }> = [
  { code: 'uz', label: 'UZ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
  { code: 'ko', label: 'KO' },
];

interface MultiLangTabsProps {
  activeLang: AdminLang;
  onChange: (lang: AdminLang) => void;
}

export function MultiLangTabs({ activeLang, onChange }: MultiLangTabsProps) {
  return (
    <div
      className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
      role="tablist"
      aria-label="Tilni tanlash"
    >
      {LANG_LABELS.map((item) => {
        const isActive = item.code === activeLang;
        return (
          <button
            key={item.code}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.code)}
            className={`min-h-[34px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              isActive
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
