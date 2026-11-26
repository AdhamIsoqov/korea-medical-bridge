'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Pencil, Plus, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { AdminLang, MultiLangTabs } from '@/components/admin/MultiLangTabs';
import { TipTapEditor } from '@/components/admin/TipTapEditor';
import { useToast } from '@/components/admin/Toast';
import type { FaqItem } from '@/lib/serializers';

interface DirectionRecord {
  id: number;
  slug: string;
  coverImage: string;
  sortOrder: number;
  isActive: boolean;
  name_uz: string;
  name_ru: string;
  name_en: string;
  name_ko: string;
  shortDesc_uz: string;
  shortDesc_ru: string;
  shortDesc_en: string;
  shortDesc_ko: string;
  body_uz: string;
  body_ru: string;
  body_en: string;
  body_ko: string;
  docsList_uz: string[];
  docsList_ru: string[];
  docsList_en: string[];
  docsList_ko: string[];
  metaTitle_uz: string;
  metaTitle_ru: string;
  metaTitle_en: string;
  metaTitle_ko: string;
  metaDesc_uz: string;
  metaDesc_ru: string;
  metaDesc_en: string;
  metaDesc_ko: string;
  faqs: FaqItem[];
}

const EMPTY_FAQ = (): FaqItem => ({
  question_uz: '',
  answer_uz: '',
  question_ru: '',
  answer_ru: '',
  question_en: '',
  answer_en: '',
  question_ko: '',
  answer_ko: '',
});

const EMPTY_FORM = (): Omit<DirectionRecord, 'id'> => ({
  slug: '',
  coverImage: '',
  sortOrder: 0,
  isActive: true,
  name_uz: '',
  name_ru: '',
  name_en: '',
  name_ko: '',
  shortDesc_uz: '',
  shortDesc_ru: '',
  shortDesc_en: '',
  shortDesc_ko: '',
  body_uz: '',
  body_ru: '',
  body_en: '',
  body_ko: '',
  docsList_uz: [],
  docsList_ru: [],
  docsList_en: [],
  docsList_ko: [],
  metaTitle_uz: '',
  metaTitle_ru: '',
  metaTitle_en: '',
  metaTitle_ko: '',
  metaDesc_uz: '',
  metaDesc_ru: '',
  metaDesc_en: '',
  metaDesc_ko: '',
  faqs: [],
});

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function AdminDirectionsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<DirectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeLang, setActiveLang] = useState<AdminLang>('uz');
  const [form, setForm] = useState(EMPTY_FORM());
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DirectionRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/directions');
      const json = (await res.json()) as { success?: boolean; directions?: DirectionRecord[] };
      if (res.ok && json.success) {
        setItems(json.directions ?? []);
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

  const openEdit = (item: DirectionRecord) => {
    setEditingId(item.id);
    setActiveLang('uz');
    setForm({
      slug: item.slug,
      coverImage: item.coverImage,
      sortOrder: item.sortOrder,
      isActive: item.isActive,
      name_uz: item.name_uz,
      name_ru: item.name_ru,
      name_en: item.name_en,
      name_ko: item.name_ko,
      shortDesc_uz: item.shortDesc_uz,
      shortDesc_ru: item.shortDesc_ru,
      shortDesc_en: item.shortDesc_en,
      shortDesc_ko: item.shortDesc_ko,
      body_uz: item.body_uz,
      body_ru: item.body_ru,
      body_en: item.body_en,
      body_ko: item.body_ko,
      docsList_uz: item.docsList_uz,
      docsList_ru: item.docsList_ru,
      docsList_en: item.docsList_en,
      docsList_ko: item.docsList_ko,
      metaTitle_uz: item.metaTitle_uz,
      metaTitle_ru: item.metaTitle_ru,
      metaTitle_en: item.metaTitle_en,
      metaTitle_ko: item.metaTitle_ko,
      metaDesc_uz: item.metaDesc_uz,
      metaDesc_ru: item.metaDesc_ru,
      metaDesc_en: item.metaDesc_en,
      metaDesc_ko: item.metaDesc_ko,
      faqs: item.faqs.length ? item.faqs : [],
    });
    setModalOpen(true);
  };

  const persistOrder = async (nextItems: DirectionRecord[]) => {
    const payload = {
      items: nextItems.map((it, idx) => ({ id: it.id, sortOrder: idx + 1 })),
    };
    setItems(nextItems.map((it, idx) => ({ ...it, sortOrder: idx + 1 })));
    try {
      const res = await fetch('/api/admin/directions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        showToast('error');
        void loadItems();
      } else {
        showToast('success');
      }
    } catch {
      showToast('error');
    }
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    void persistOrder(copy);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name_uz.trim() || !form.slug.trim()) {
      showToast('warning', "Maydon to'ldirilmagan ⚠️");
      return;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/directions/${editingId}` : '/api/admin/directions';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        showToast('error', errJson.error || 'Xatolik yuz berdi ❌');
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
      const res = await fetch(`/api/admin/directions/${deleteTarget.id}`, {
        method: 'DELETE',
      });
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

  const nameKey = `name_${activeLang}` as const;
  const shortDescKey = `shortDesc_${activeLang}` as const;
  const bodyKey = `body_${activeLang}` as const;
  const docsKey = `docsList_${activeLang}` as const;
  const metaTitleKey = `metaTitle_${activeLang}` as const;
  const metaDescKey = `metaDesc_${activeLang}` as const;
  const faqQKey = `question_${activeLang}` as const;
  const faqAKey = `answer_${activeLang}` as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tibbiy yo‘nalishlar</h1>
          <p className="mt-1 text-sm text-slate-500">
            Yo‘nalishlarni boshqarish, tartiblash va 4 tilda tahrirlash
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yangi yo‘nalish
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Tartib</th>
                <th className="px-4 py-3">Nomi (UZ)</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Holat</th>
                <th className="px-4 py-3 text-right">Harakatlar</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Yuklanmoqda...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Yo‘nalishlar topilmadi
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr
                    key={item.id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex === null || dragIndex === idx) return;
                      const copy = [...items];
                      const [moved] = copy.splice(dragIndex, 1);
                      copy.splice(idx, 0, moved);
                      setDragIndex(null);
                      void persistOrder(copy);
                    }}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <GripVertical className="h-4 w-4 cursor-grab text-slate-400" />
                        <span className="w-6 text-center font-medium">{item.sortOrder}</span>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveItem(idx, -1)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                          aria-label="Yuqoriga"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === items.length - 1}
                          onClick={() => moveItem(idx, 1)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                          aria-label="Pastga"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{item.name_uz}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.slug}</td>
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
            className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Yo‘nalishni tahrirlash' : 'Yangi yo‘nalish qo‘shish'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-slate-700">Slug *</label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                  placeholder="check-up"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Tartib raqami</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                  }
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
                  Faol (saytda ko‘rinadi)
                </label>
              </div>
            </div>

            <ImageUpload
              label="Muqova rasmi (Cover Image)"
              value={form.coverImage}
              onChange={(url) => setForm({ ...form, coverImage: url })}
            />

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800">
                  Ko‘p tilli kontent
                </span>
                <MultiLangTabs activeLang={activeLang} onChange={setActiveLang} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Nomi ({activeLang.toUpperCase()}) {activeLang === 'uz' ? '*' : ''}
                </label>
                <input
                  type="text"
                  value={form[nameKey]}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      [nameKey]: val,
                      slug:
                        !editingId && !prev.slug && activeLang === 'uz'
                          ? slugify(val)
                          : prev.slug,
                    }));
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Qisqa tavsif ({activeLang.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  value={form[shortDescKey]}
                  onChange={(e) => setForm({ ...form, [shortDescKey]: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Asosiy matn ({activeLang.toUpperCase()})
                </label>
                <TipTapEditor
                  value={form[bodyKey]}
                  onChange={(html) => setForm((prev) => ({ ...prev, [bodyKey]: html }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Kerakli hujjatlar ro‘yxati ({activeLang.toUpperCase()} — har qatorda 1 ta)
                </label>
                <textarea
                  rows={3}
                  value={form[docsKey].join('\n')}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [docsKey]: e.target.value.split(/\r?\n/),
                    })
                  }
                  placeholder="Xorijga chiqish pasporti&#10;Oxirgi tahlillar natijalari"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Meta Title ({activeLang.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={form[metaTitleKey]}
                    onChange={(e) => setForm({ ...form, [metaTitleKey]: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Meta Description ({activeLang.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={form[metaDescKey]}
                    onChange={(e) => setForm({ ...form, [metaDescKey]: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">
                  Ko‘p beriladigan savollar (FAQ — {activeLang.toUpperCase()})
                </h3>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, faqs: [...form.faqs, EMPTY_FAQ()] })}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Savol qo‘shish
                </button>
              </div>

              {form.faqs.length === 0 ? (
                <p className="text-xs text-slate-500">Hozircha savollar qo‘shilmagan.</p>
              ) : (
                <div className="space-y-3">
                  {form.faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">
                          Savol #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              faqs: form.faqs.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs font-medium text-red-600 hover:underline"
                        >
                          O‘chirish
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder={`Savol (${activeLang.toUpperCase()})`}
                        value={faq[faqQKey]}
                        onChange={(e) => {
                          const next = [...form.faqs];
                          next[idx] = { ...next[idx], [faqQKey]: e.target.value };
                          setForm({ ...form, faqs: next });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                      <textarea
                        rows={2}
                        placeholder={`Javob (${activeLang.toUpperCase()})`}
                        value={faq[faqAKey]}
                        onChange={(e) => {
                          const next = [...form.faqs];
                          next[idx] = { ...next[idx], [faqAKey]: e.target.value };
                          setForm({ ...form, faqs: next });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}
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
