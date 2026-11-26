'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { AdminLang, MultiLangTabs } from '@/components/admin/MultiLangTabs';
import { useToast } from '@/components/admin/Toast';
import { CANONICAL_DIRECTION_SLUGS } from '@/lib/i18n-helpers';

interface ReviewRecord {
  id: number;
  patientName: string;
  isAnonymous: boolean;
  country: string;
  rating: number;
  directionSlug: string;
  resultImages: string[];
  videoUrl: string | null;
  reviewDate: string;
  isPublished: boolean;
  sortOrder: number;
  reviewText_uz: string;
  reviewText_ru: string;
  reviewText_en: string;
  reviewText_ko: string;
}

const COUNTRIES = [
  "O'zbekiston",
  'Rossiya',
  "Qozog'iston",
  'Turkmaniston',
  'Tojikiston',
  "Qirg'iziston",
  'Boshqa',
];

const EMPTY_FORM = () => ({
  patientName: '',
  isAnonymous: false,
  country: "O'zbekiston",
  rating: 5,
  directionSlug: 'check-up',
  resultImages: [] as string[],
  videoUrl: '',
  reviewDate: new Date().toISOString().slice(0, 10),
  isPublished: true,
  sortOrder: 0,
  reviewText_uz: '',
  reviewText_ru: '',
  reviewText_en: '',
  reviewText_ko: '',
});

export default function AdminReviewsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeLang, setActiveLang] = useState<AdminLang>('uz');
  const [form, setForm] = useState(EMPTY_FORM());
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ReviewRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/reviews');
      const json = (await res.json()) as { success?: boolean; reviews?: ReviewRecord[] };
      if (res.ok && json.success) {
        setItems(json.reviews ?? []);
      }
    } catch {
      showToast('error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditingId(null);
    setActiveLang('uz');
    setForm({ ...EMPTY_FORM(), sortOrder: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (item: ReviewRecord) => {
    setEditingId(item.id);
    setActiveLang('uz');
    setForm({
      patientName: item.patientName,
      isAnonymous: item.isAnonymous,
      country: item.country,
      rating: item.rating,
      directionSlug: item.directionSlug,
      resultImages: item.resultImages,
      videoUrl: item.videoUrl || '',
      reviewDate: item.reviewDate.slice(0, 10),
      isPublished: item.isPublished,
      sortOrder: item.sortOrder,
      reviewText_uz: item.reviewText_uz,
      reviewText_ru: item.reviewText_ru,
      reviewText_en: item.reviewText_en,
      reviewText_ko: item.reviewText_ko,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName.trim()) {
      showToast('warning', "Maydon to'ldirilmagan ⚠️");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        videoUrl: form.videoUrl.trim() || null,
        reviewDate: form.reviewDate ? new Date(form.reviewDate).toISOString() : undefined,
        resultImages: form.resultImages.slice(0, 4),
      };
      const url = editingId ? `/api/admin/reviews/${editingId}` : '/api/admin/reviews';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        showToast('error');
        return;
      }
      showToast('success');
      setModalOpen(false);
      await loadItems();
    } catch {
      showToast('error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/reviews/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('success');
        setDeleteTarget(null);
        await loadItems();
      } else {
        showToast('error');
      }
    } catch {
      showToast('error');
    } finally {
      setDeleting(false);
    }
  };

  const textKey = `reviewText_${activeLang}` as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sharhlar (Otzivlar)</h1>
          <p className="mt-1 text-sm text-slate-500">
            Bemorlar sharhlari, anonimlik va natija rasmlari (maksimum 4 ta)
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yangi sharh
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Bemor ismi</th>
                <th className="px-4 py-3">Davlat</th>
                <th className="px-4 py-3">Reyting</th>
                <th className="px-4 py-3">Yo‘nalish</th>
                <th className="px-4 py-3">Holat</th>
                <th className="px-4 py-3 text-right">Harakatlar</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Yuklanmoqda...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Sharhlar topilmadi
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {item.patientName}
                      {item.isAnonymous && (
                        <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          Anonim
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.country}</td>
                    <td className="px-4 py-3 text-amber-500 font-semibold">{'★'.repeat(item.rating)}</td>
                    <td className="px-4 py-3 text-slate-600">{item.directionSlug}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isPublished
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.isPublished ? 'Published' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Tahrirlash
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          O‘chirish
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[1400] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 py-8"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Sharhni tahrirlash' : 'Yangi sharh qo‘shish'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Bemor ismi *</label>
                <input
                  type="text"
                  required
                  value={form.patientName}
                  onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Davlat</label>
                <select
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Yo‘nalish</label>
                <select
                  value={form.directionSlug}
                  onChange={(e) => setForm({ ...form, directionSlug: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {CANONICAL_DIRECTION_SLUGS.map((slug) => (
                    <option key={slug} value={slug}>
                      {slug}
                    </option>
                  ))}
                  <option value="other">other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Reyting (1–5)</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} yulduz
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Sana</label>
                  <input
                    type="date"
                    value={form.reviewDate}
                    onChange={(e) => setForm({ ...form, reviewDate: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isAnonymous}
                  onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Anonim bemor sifatida ko‘rsatish
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Saytda chop etish (Published)
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Video sharh havolasi (YouTube, ixtiyoriy)
              </label>
              <input
                type="url"
                value={form.videoUrl}
                onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  Natija rasmlari ({form.resultImages.length}/4)
                </span>
              </div>

              {form.resultImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {form.resultImages.map((img, idx) => (
                    <div key={idx} className="relative overflow-hidden rounded-xl border border-slate-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt={`Natija ${idx + 1}`} className="h-24 w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            resultImages: form.resultImages.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute right-1 top-1 rounded bg-white/90 px-1.5 py-0.5 text-[11px] font-semibold text-red-600"
                      >
                        O‘chirish
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {form.resultImages.length < 4 && (
                <ImageUpload
                  label="Yangi natija rasmini qo'shish"
                  value=""
                  onChange={(url) => {
                    if (url && form.resultImages.length < 4) {
                      setForm({ ...form, resultImages: [...form.resultImages, url] });
                    }
                  }}
                />
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800">Sharh matni</span>
                <MultiLangTabs activeLang={activeLang} onChange={setActiveLang} />
              </div>
              <textarea
                rows={4}
                value={form[textKey]}
                onChange={(e) => setForm({ ...form, [textKey]: e.target.value })}
                placeholder={`Sharh matni (${activeLang.toUpperCase()})`}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[42px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
