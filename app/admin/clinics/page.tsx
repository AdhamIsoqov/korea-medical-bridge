'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { AdminLang, MultiLangTabs } from '@/components/admin/MultiLangTabs';
import { useToast } from '@/components/admin/Toast';
import { CANONICAL_DIRECTION_SLUGS } from '@/lib/i18n-helpers';

interface ClinicRecord {
  id: number;
  name: string;
  logo: string;
  websiteUrl: string | null;
  directionSlugs: string[];
  sortOrder: number;
  isActive: boolean;
  city_uz: string;
  city_ru: string;
  city_en: string;
  city_ko: string;
  desc_uz: string;
  desc_ru: string;
  desc_en: string;
  desc_ko: string;
}

const EMPTY_FORM = () => ({
  name: '',
  logo: '',
  websiteUrl: '',
  directionSlugs: [] as string[],
  sortOrder: 0,
  isActive: true,
  city_uz: '',
  city_ru: '',
  city_en: '',
  city_ko: '',
  desc_uz: '',
  desc_ru: '',
  desc_en: '',
  desc_ko: '',
});

export default function AdminClinicsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<ClinicRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeLang, setActiveLang] = useState<AdminLang>('uz');
  const [form, setForm] = useState(EMPTY_FORM());
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ClinicRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/clinics');
      const json = (await res.json()) as { success?: boolean; clinics?: ClinicRecord[] };
      if (res.ok && json.success) {
        setItems(json.clinics ?? []);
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

  const openEdit = (item: ClinicRecord) => {
    setEditingId(item.id);
    setActiveLang('uz');
    setForm({
      name: item.name,
      logo: item.logo,
      websiteUrl: item.websiteUrl || '',
      directionSlugs: item.directionSlugs,
      sortOrder: item.sortOrder,
      isActive: item.isActive,
      city_uz: item.city_uz,
      city_ru: item.city_ru,
      city_en: item.city_en,
      city_ko: item.city_ko,
      desc_uz: item.desc_uz,
      desc_ru: item.desc_ru,
      desc_en: item.desc_en,
      desc_ko: item.desc_ko,
    });
    setModalOpen(true);
  };

  const toggleDirectionSlug = (slug: string) => {
    setForm((prev) => ({
      ...prev,
      directionSlugs: prev.directionSlugs.includes(slug)
        ? prev.directionSlugs.filter((s) => s !== slug)
        : [...prev.directionSlugs, slug],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('warning', "Maydon to'ldirilmagan ⚠️");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        websiteUrl: form.websiteUrl.trim() || null,
      };
      const url = editingId ? `/api/admin/clinics/${editingId}` : '/api/admin/clinics';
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
      const res = await fetch(`/api/admin/clinics/${deleteTarget.id}`, { method: 'DELETE' });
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

  const cityKey = `city_${activeLang}` as const;
  const descKey = `desc_${activeLang}` as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hamkor shifoxonalar</h1>
          <p className="mt-1 text-sm text-slate-500">
            Koreyadagi hamkor klinikalar va ularning yo‘nalishlari
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yangi shifoxona
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Logo</th>
                <th className="px-4 py-3">Nomi</th>
                <th className="px-4 py-3">Shahri (UZ)</th>
                <th className="px-4 py-3">Yo‘nalishlari</th>
                <th className="px-4 py-3">Faol</th>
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
                    Shifoxonalar topilmadi
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      {item.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.logo}
                          alt={item.name}
                          className="h-10 w-16 rounded-lg border border-slate-200 object-contain bg-white p-1"
                        />
                      ) : (
                        <div className="h-10 w-16 rounded-lg bg-slate-100" />
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 text-slate-600">{item.city_uz || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {item.directionSlugs.map((slug) => (
                          <span
                            key={slug}
                            className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700"
                          >
                            {slug}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.isActive ? 'Faol' : 'Nofaol'}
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
                {editingId ? 'Shifoxonani tahrirlash' : 'Yangi shifoxona qo‘shish'}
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
                <label className="block text-sm font-medium text-slate-700">Shifoxona nomi *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Veb-sayt URL</label>
                <input
                  type="url"
                  value={form.websiteUrl}
                  onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Tartib raqami</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 0 })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  Faol
                </label>
              </div>
            </div>

            <ImageUpload
              label="Shifoxona logotipi"
              value={form.logo}
              onChange={(url) => setForm({ ...form, logo: url })}
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Mos tibbiy yo‘nalishlar
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CANONICAL_DIRECTION_SLUGS.map((slug) => (
                  <label
                    key={slug}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={form.directionSlugs.includes(slug)}
                      onChange={() => toggleDirectionSlug(slug)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    {slug}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800">Shahar va tavsif</span>
                <MultiLangTabs activeLang={activeLang} onChange={setActiveLang} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Shahar ({activeLang.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={form[cityKey]}
                  onChange={(e) => setForm({ ...form, [cityKey]: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Tavsif ({activeLang.toUpperCase()})
                </label>
                <textarea
                  rows={3}
                  value={form[descKey]}
                  onChange={(e) => setForm({ ...form, [descKey]: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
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
