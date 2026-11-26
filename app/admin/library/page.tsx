'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { AdminLang, MultiLangTabs } from '@/components/admin/MultiLangTabs';
import { TipTapEditor } from '@/components/admin/TipTapEditor';
import { useToast } from '@/components/admin/Toast';
import { getYouTubeNoCookieUrl } from '@/lib/sanitize';
import { ARTICLE_CATEGORIES } from '@/lib/validators';

interface ArticleRecord {
  id: number;
  slug: string;
  category: string;
  coverImage: string;
  youtubeUrl: string | null;
  authorName: string;
  isPublished: boolean;
  publishedAt: string | null;
  title_uz: string;
  title_ru: string;
  title_en: string;
  title_ko: string;
  body_uz: string;
  body_ru: string;
  body_en: string;
  body_ko: string;
  metaTitle_uz: string;
  metaTitle_ru: string;
  metaTitle_en: string;
  metaTitle_ko: string;
  metaDesc_uz: string;
  metaDesc_ru: string;
  metaDesc_en: string;
  metaDesc_ko: string;
  createdAt: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  article: 'Maqola',
  advice: 'Shifokor maslahati',
  video: 'Video',
  'travel-guide': "Safar qo'llanmasi",
};

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

const EMPTY_FORM = () => ({
  slug: '',
  category: 'article' as (typeof ARTICLE_CATEGORIES)[number],
  coverImage: '',
  youtubeUrl: '',
  authorName: '',
  isPublished: false,
  publishedAt: '',
  title_uz: '',
  title_ru: '',
  title_en: '',
  title_ko: '',
  body_uz: '',
  body_ru: '',
  body_en: '',
  body_ko: '',
  metaTitle_uz: '',
  metaTitle_ru: '',
  metaTitle_en: '',
  metaTitle_ko: '',
  metaDesc_uz: '',
  metaDesc_ru: '',
  metaDesc_en: '',
  metaDesc_ko: '',
});

export default function AdminLibraryPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<ArticleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeLang, setActiveLang] = useState<AdminLang>('uz');
  const [form, setForm] = useState(EMPTY_FORM());
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ArticleRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/library');
      const json = (await res.json()) as { success?: boolean; articles?: ArticleRecord[] };
      if (res.ok && json.success) {
        setItems(json.articles ?? []);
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
    setForm(EMPTY_FORM());
    setModalOpen(true);
  };

  const openEdit = (item: ArticleRecord) => {
    setEditingId(item.id);
    setActiveLang('uz');
    setForm({
      slug: item.slug,
      category: (ARTICLE_CATEGORIES.includes(item.category as (typeof ARTICLE_CATEGORIES)[number])
        ? item.category
        : 'article') as (typeof ARTICLE_CATEGORIES)[number],
      coverImage: item.coverImage,
      youtubeUrl: item.youtubeUrl || '',
      authorName: item.authorName,
      isPublished: item.isPublished,
      publishedAt: item.publishedAt ? item.publishedAt.slice(0, 16) : '',
      title_uz: item.title_uz,
      title_ru: item.title_ru,
      title_en: item.title_en,
      title_ko: item.title_ko,
      body_uz: item.body_uz,
      body_ru: item.body_ru,
      body_en: item.body_en,
      body_ko: item.body_ko,
      metaTitle_uz: item.metaTitle_uz,
      metaTitle_ru: item.metaTitle_ru,
      metaTitle_en: item.metaTitle_en,
      metaTitle_ko: item.metaTitle_ko,
      metaDesc_uz: item.metaDesc_uz,
      metaDesc_ru: item.metaDesc_ru,
      metaDesc_en: item.metaDesc_en,
      metaDesc_ko: item.metaDesc_ko,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title_uz.trim() || !form.slug.trim()) {
      showToast('warning', "Maydon to'ldirilmagan ⚠️");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        youtubeUrl: form.youtubeUrl.trim() || null,
        publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
      };
      const url = editingId ? `/api/admin/library/${editingId}` : '/api/admin/library';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast('error', err.error || 'Xatolik yuz berdi ❌');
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
      const res = await fetch(`/api/admin/library/${deleteTarget.id}`, { method: 'DELETE' });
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

  const previewYoutube = getYouTubeNoCookieUrl(form.youtubeUrl);
  const titleKey = `title_${activeLang}` as const;
  const bodyKey = `body_${activeLang}` as const;
  const metaTitleKey = `metaTitle_${activeLang}` as const;
  const metaDescKey = `metaDesc_${activeLang}` as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tibbiy kutubxona (Blog)</h1>
          <p className="mt-1 text-sm text-slate-500">
            Maqolalar, shifokor maslahatlari, video va safar qo‘llanmalari
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yangi maqola
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Muqova</th>
                <th className="px-4 py-3">Sarlavha (UZ)</th>
                <th className="px-4 py-3">Kategoriya</th>
                <th className="px-4 py-3">Holat</th>
                <th className="px-4 py-3">Sana</th>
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
                    Maqolalar topilmadi
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      {item.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.coverImage}
                          alt={item.title_uz}
                          className="h-11 w-16 rounded-lg object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="h-11 w-16 rounded-lg bg-slate-100" />
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{item.title_uz}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {CATEGORY_LABELS[item.category] || item.category}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isPublished
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                      {(item.publishedAt || item.createdAt).slice(0, 10)}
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
            className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Maqolani tahrirlash' : 'Yangi maqola qo‘shish'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Slug *</label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Kategoriya</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value as (typeof ARTICLE_CATEGORIES)[number],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {ARTICLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat] || cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  Chop etish (Published)
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Muallif</label>
                <input
                  type="text"
                  value={form.authorName}
                  onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Nashr sanasi (ixtiyoriy)
                </label>
                <input
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <ImageUpload
                label="Muqova rasmi (16:9)"
                value={form.coverImage}
                onChange={(url) => setForm({ ...form, coverImage: url })}
                aspectClass="aspect-video"
              />
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  YouTube video havolasi (ixtiyoriy)
                </label>
                <input
                  type="url"
                  value={form.youtubeUrl}
                  onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                {previewYoutube && (
                  <div className="aspect-video overflow-hidden rounded-xl border border-slate-200 bg-black">
                    <iframe
                      src={previewYoutube}
                      title="YouTube video preview"
                      className="h-full w-full"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800">Ko‘p tilli maqola</span>
                <MultiLangTabs activeLang={activeLang} onChange={setActiveLang} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Sarlavha ({activeLang.toUpperCase()}) {activeLang === 'uz' ? '*' : ''}
                </label>
                <input
                  type="text"
                  value={form[titleKey]}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      [titleKey]: val,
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
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Maqola matni ({activeLang.toUpperCase()})
                </label>
                <TipTapEditor
                  value={form[bodyKey]}
                  onChange={(html) => setForm((prev) => ({ ...prev, [bodyKey]: html }))}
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
