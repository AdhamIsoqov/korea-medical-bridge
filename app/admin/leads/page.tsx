'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { CANONICAL_DIRECTION_SLUGS, LOCALES } from '@/lib/i18n-helpers';
import { useToast } from '@/components/admin/Toast';

interface LeadRow {
  id: number;
  name: string;
  country: string | null;
  phone: string;
  messenger: string | null;
  direction: string | null;
  tariffName: string | null;
  message: string | null;
  sourcePage: string | null;
  language: string;
  type: string;
  companyName: string | null;
  email: string | null;
  activityType: string | null;
  isRead: boolean;
  telegramSent: boolean;
  createdAt: string;
}

function formatKstDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date) + ' (KST)';
}

function formatUztDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date) + ' (UZT)';
}

export default function AdminLeadsPage() {
  const { showToast } = useToast();
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [direction, setDirection] = useState('');
  const [language, setLanguage] = useState('');
  const [type, setType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [selectedLead, setSelectedLead] = useState<LeadRow | null>(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (direction) params.set('direction', direction);
      if (language) params.set('language', language);
      if (type) params.set('type', type);
      if (from) params.set('from', from);
      if (to) params.set('to', to);

      const res = await fetch(`/api/admin/leads?${params.toString()}`);
      const json = (await res.json()) as {
        success?: boolean;
        leads?: LeadRow[];
        unreadCount?: number;
      };
      if (res.ok && json.success) {
        setLeads(json.leads ?? []);
        setUnreadCount(json.unreadCount ?? 0);
      }
    } catch {
      showToast('error');
    } finally {
      setLoading(false);
    }
  }, [q, direction, language, type, from, to, showToast]);

  useEffect(() => {
    void fetchLeads();
  }, [fetchLeads]);

  const handleOpenLead = async (lead: LeadRow) => {
    setSelectedLead(lead);
    if (!lead.isRead) {
      try {
        const res = await fetch(`/api/admin/leads/${lead.id}/read`, {
          method: 'PATCH',
        });
        const json = (await res.json()) as { success?: boolean; lead?: LeadRow };
        if (res.ok && json.success && json.lead) {
          setLeads((prev) =>
            prev.map((item) => (item.id === lead.id ? { ...item, isRead: true } : item))
          );
          setSelectedLead({ ...lead, isRead: true });
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
      } catch {
        // non-blocking
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Arizalar (Faqat ko‘rish)</h1>
          <p className="mt-1 text-sm text-slate-500">
            O‘qilmagan arizalar qalin shriftda ko‘rsatiladi ({unreadCount} ta yangi)
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ism, telefon yoki kompaniya..."
              className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            aria-label="Yo'nalish bo'yicha filtr"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Barcha yo‘nalishlar</option>
            {CANONICAL_DIRECTION_SLUGS.map((slug) => (
              <option key={slug} value={slug}>
                {slug}
              </option>
            ))}
            <option value="other">other</option>
            <option value="b2b">b2b</option>
          </select>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Til bo'yicha filtr"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Barcha tillar</option>
            {LOCALES.map((loc) => (
              <option key={loc} value={loc}>
                {loc.toUpperCase()}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="Boshlanish sanasi"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />

          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-label="Tugash sanasi"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            aria-label="Ariza turi"
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium"
          >
            <option value="">Barcha turlar</option>
            <option value="patient">Bemor arizasi</option>
            <option value="b2b">B2B Hamkorlik</option>
          </select>
          {(q || direction || language || type || from || to) && (
            <button
              type="button"
              onClick={() => {
                setQ('');
                setDirection('');
                setLanguage('');
                setType('');
                setFrom('');
                setTo('');
              }}
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Filtrlarni tozalash
            </button>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Sana (Koreya)</th>
                <th className="px-4 py-3">Ism</th>
                <th className="px-4 py-3">Telefon</th>
                <th className="px-4 py-3">Messenjer</th>
                <th className="px-4 py-3">Yo‘nalish</th>
                <th className="px-4 py-3">Manba sahifa</th>
                <th className="px-4 py-3">Til</th>
                <th className="px-4 py-3">Xabar</th>
                <th className="px-4 py-3 text-right">Ko‘rish</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-500">
                    Yuklanmoqda...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-500">
                    Arizalar topilmadi
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const preview = lead.message
                    ? lead.message.length > 50
                      ? `${lead.message.slice(0, 50)}...`
                      : lead.message
                    : '—';
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => void handleOpenLead(lead)}
                      className={`cursor-pointer border-b border-slate-100 transition hover:bg-slate-50 ${
                        !lead.isRead ? 'bg-blue-50/50 font-bold' : ''
                      }`}
                    >
                      <td className="px-4 py-3 text-slate-500">#{lead.id}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        {formatKstDateTime(lead.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-slate-900">
                        {lead.name}
                        {lead.type === 'b2b' && (
                          <span className="ml-2 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-700">
                            B2B
                          </span>
                        )}
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <a href={`tel:${lead.phone}`} className="text-blue-600 hover:underline">
                          {lead.phone}
                        </a>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{lead.messenger || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{lead.direction || '—'}</td>
                      <td className="max-w-[160px] truncate px-4 py-3 text-xs text-slate-500">
                        {lead.sourcePage || '—'}
                      </td>
                      <td className="px-4 py-3 uppercase text-slate-600">{lead.language}</td>
                      <td className="max-w-[220px] truncate px-4 py-3 text-slate-600">
                        {preview}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleOpenLead(lead);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Ochish
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedLead && (
        <div
          className="fixed inset-0 z-[1500] flex justify-end bg-slate-900/50"
          role="dialog"
          aria-modal="true"
          aria-label="Ariza tafsilotlari"
        >
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Ariza #{selectedLead.id}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedLead.isRead ? "Ko'rilgan" : 'Yangi'} ·{' '}
                  {selectedLead.type === 'b2b' ? 'B2B Hamkorlik' : 'Bemor arizasi'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Yopish"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                <dt className="font-medium text-slate-500">Ism</dt>
                <dd className="col-span-2 font-semibold text-slate-900">{selectedLead.name}</dd>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                <dt className="font-medium text-slate-500">Telefon</dt>
                <dd className="col-span-2">
                  <a href={`tel:${selectedLead.phone}`} className="font-semibold text-blue-600 hover:underline">
                    {selectedLead.phone}
                  </a>
                </dd>
              </div>
              {selectedLead.country && (
                <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                  <dt className="font-medium text-slate-500">Davlat</dt>
                  <dd className="col-span-2 text-slate-800">{selectedLead.country}</dd>
                </div>
              )}
              {selectedLead.messenger && (
                <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                  <dt className="font-medium text-slate-500">Messenjer</dt>
                  <dd className="col-span-2 text-slate-800">{selectedLead.messenger}</dd>
                </div>
              )}
              {selectedLead.direction && (
                <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                  <dt className="font-medium text-slate-500">Yo‘nalish</dt>
                  <dd className="col-span-2 text-slate-800">{selectedLead.direction}</dd>
                </div>
              )}
              {selectedLead.tariffName && (
                <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                  <dt className="font-medium text-slate-500">Tarif</dt>
                  <dd className="col-span-2 text-slate-800">{selectedLead.tariffName}</dd>
                </div>
              )}
              {selectedLead.companyName && (
                <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                  <dt className="font-medium text-slate-500">Kompaniya</dt>
                  <dd className="col-span-2 text-slate-800">{selectedLead.companyName}</dd>
                </div>
              )}
              {selectedLead.email && (
                <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                  <dt className="font-medium text-slate-500">Email</dt>
                  <dd className="col-span-2 text-slate-800">{selectedLead.email}</dd>
                </div>
              )}
              {selectedLead.activityType && (
                <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                  <dt className="font-medium text-slate-500">Faoliyat turi</dt>
                  <dd className="col-span-2 text-slate-800">{selectedLead.activityType}</dd>
                </div>
              )}
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                <dt className="font-medium text-slate-500">Til</dt>
                <dd className="col-span-2 uppercase text-slate-800">{selectedLead.language}</dd>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                <dt className="font-medium text-slate-500">Manba sahifa</dt>
                <dd className="col-span-2 break-all text-slate-800">
                  {selectedLead.sourcePage || '—'}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                <dt className="font-medium text-slate-500">Koreya vaqti</dt>
                <dd className="col-span-2 text-slate-800">
                  {formatKstDateTime(selectedLead.createdAt)}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                <dt className="font-medium text-slate-500">O‘zbekiston vaqti</dt>
                <dd className="col-span-2 text-slate-800">
                  {formatUztDateTime(selectedLead.createdAt)}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-2">
                <dt className="font-medium text-slate-500">Telegram holati</dt>
                <dd className="col-span-2">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      selectedLead.telegramSent
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {selectedLead.telegramSent ? 'Yuborilgan' : 'Yuborilmagan'}
                  </span>
                </dd>
              </div>
              <div className="pt-1">
                <dt className="font-medium text-slate-500">Xabar matni</dt>
                <dd className="mt-1.5 whitespace-pre-wrap rounded-xl bg-slate-50 p-3.5 text-slate-800">
                  {selectedLead.message || 'Xabar qoldirilmagan'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
