'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { AdminLang, MultiLangTabs } from '@/components/admin/MultiLangTabs';
import { useToast } from '@/components/admin/Toast';

interface TeamMemberRecord {
  id: number;
  photo: string;
  sortOrder: number;
  isActive: boolean;
  name_uz: string;
  name_ru: string;
  name_en: string;
  name_ko: string;
  position_uz: string;
  position_ru: string;
  position_en: string;
  position_ko: string;
  bio_uz: string;
  bio_ru: string;
  bio_en: string;
  bio_ko: string;
}

const EMPTY_FORM = () => ({
  photo: '',
  sortOrder: 0,
  isActive: true,
  name_uz: '',
  name_ru: '',
  name_en: '',
  name_ko: '',
  position_uz: '',
  position_ru: '',
  position_en: '',
  position_ko: '',
  bio_uz: '',
  bio_ru: '',
  bio_en: '',
  bio_ko: '',
});

export default function AdminTeamPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<TeamMemberRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeLang, setActiveLang] = useState<AdminLang>('uz');
  const [form, setForm] = useState(EMPTY_FORM());
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TeamMemberRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/team');
      const json = (await res.json()) as { success?: boolean; team?: TeamMemberRecord[] };
      if (res.ok && json.success) {
        setItems(json.team ?? []);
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

  const openEdit = (item: TeamMemberRecord) => {
    setEditingId(item.id);
    setActiveLang('uz');
    setForm({
      photo: item.photo,
      sortOrder: item.sortOrder,
      isActive: item.isActive,
      name_uz: item.name_uz,
      name_ru: item.name_ru,
      name_en: item.name_en,
      name_ko: item.name_ko,
      position_uz: item.position_uz,
      position_ru: item.position_ru,
      position_en: item.position_en,
      position_ko: item.position_ko,
      bio_uz: item.bio_uz,
      bio_ru: item.bio_ru,
      bio_en: item.bio_en,
      bio_ko: item.bio_ko,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name_uz.trim()) {
      showToast('warning', "Maydon to'ldirilmagan ⚠️");
      return;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/team/${editingId}` : '/api/admin/team';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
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
      const res = await fetch(`/api/admin/team/${deleteTarget.id}`, { method: 'DELETE' });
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
  const positionKey = `position_${activeLang}` as const;
  const bioKey = `bio_${activeLang}` as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Jamoa a’zolari</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tibbiy koordinatorlar va mutaxassislar ro‘yxati
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Yangi xodim
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Rasm</th>
                <th className="px-4 py-3">Ism (UZ)</th>
                <th className="px-4 py-3">Lavozim (UZ)</th>
                <th className="px-4 py-3">Faol</th>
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
                    Jamoa a’zolari topilmadi
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      {item.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.photo}
                          alt={item.name_uz}
                          className="h-11 w-11 rounded-full border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-full bg-slate-100" />
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{item.name_uz}</td>
                    <td className="px-4 py-3 text-slate-600">{item.position_uz || '—'}</td>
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
                {editingId ? 'Xodimni tahrirlash' : 'Yangi xodim qo‘shish'}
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
              label="Xodim rasmi"
              value={form.photo}
              onChange={(url) => setForm({ ...form, photo: url })}
            />

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800">Ko‘p tilli ma’lumotlar</span>
                <MultiLangTabs activeLang={activeLang} onChange={setActiveLang} />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Ism ({activeLang.toUpperCase()}) {activeLang === 'uz' ? '*' : ''}
                  </label>
                  <input
                    type="text"
                    value={form[nameKey]}
                    onChange={(e) => setForm({ ...form, [nameKey]: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Lavozim ({activeLang.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={form[positionKey]}
                    onChange={(e) => setForm({ ...form, [positionKey]: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Biografiya ({activeLang.toUpperCase()})
                </label>
                <textarea
                  rows={3}
                  value={form[bioKey]}
                  onChange={(e) => setForm({ ...form, [bioKey]: e.target.value })}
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
