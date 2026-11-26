'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { AdminLang, MultiLangTabs } from '@/components/admin/MultiLangTabs';
import { TipTapEditor } from '@/components/admin/TipTapEditor';
import { useToast } from '@/components/admin/Toast';
import type { CertificateItem, StatItem } from '@/lib/serializers';
import type { SiteSettingsData } from '@/lib/site-settings';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [activeLang, setActiveLang] = useState<AdminLang>('uz');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/settings');
      const json = (await res.json()) as { success?: boolean; settings?: SiteSettingsData };
      if (res.ok && json.success && json.settings) {
        setForm(json.settings);
      }
    } catch {
      showToast('error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { success?: boolean; settings?: SiteSettingsData };
      if (!res.ok || !json.success) {
        showToast('error');
        return;
      }
      if (json.settings) {
        setForm(json.settings);
      }
      showToast('success');
    } catch {
      showToast('error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Sayt sozlamalari</h1>
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  const addressKey = `address_${activeLang}` as const;
  const workHoursKey = `work_hours_${activeLang}` as const;
  const missionKey = `mission_text_${activeLang}` as const;
  const titleKey = `title_${activeLang}` as const;
  const labelKey = `label_${activeLang}` as const;

  const addCertificate = () => {
    const next: CertificateItem = {
      url: '',
      title_uz: '',
      title_ru: '',
      title_en: '',
      title_ko: '',
    };
    setForm({ ...form, certificates: [...form.certificates, next] });
  };

  const addStat = () => {
    const next: StatItem = {
      value: '',
      label_uz: '',
      label_ru: '',
      label_en: '',
      label_ko: '',
    };
    setForm({ ...form, stats: [...form.stats, next] });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sayt sozlamalari</h1>
          <p className="mt-1 text-sm text-slate-500">
            Aloqa ma’lumotlari, litsenziya, logo, missiya va statistika sozlamalari
          </p>
        </div>
        <div className="flex items-center gap-3">
          <MultiLangTabs activeLang={activeLang} onChange={setActiveLang} />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </div>

      {/* 1. Aloqa ma'lumotlari */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">Aloqa ma’lumotlari</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Ofis telefoni</label>
            <input
              type="text"
              value={form.office_phone}
              onChange={(e) => setForm({ ...form, office_phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Mobil telefon</label>
            <input
              type="text"
              value={form.mobile_phone}
              onChange={(e) => setForm({ ...form, mobile_phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Telegram URL</label>
            <input
              type="url"
              value={form.telegram_url}
              onChange={(e) => setForm({ ...form, telegram_url: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">WhatsApp URL</label>
            <input
              type="url"
              value={form.whatsapp_url}
              onChange={(e) => setForm({ ...form, whatsapp_url: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700">KakaoTalk URL</label>
            <input
              type="url"
              value={form.kakao_url}
              onChange={(e) => setForm({ ...form, kakao_url: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 2. Manzil va Ish vaqti */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Manzil, Ish vaqti va Xarita ({activeLang.toUpperCase()})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Ofis manzili ({activeLang.toUpperCase()})
            </label>
            <input
              type="text"
              value={form[addressKey]}
              onChange={(e) => setForm({ ...form, [addressKey]: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Ish vaqti ({activeLang.toUpperCase()})
            </label>
            <input
              type="text"
              value={form[workHoursKey]}
              onChange={(e) => setForm({ ...form, [workHoursKey]: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700">
              Google Maps Embed URL (yoki &lt;iframe&gt;)
            </label>
            <input
              type="text"
              value={form.google_maps_embed}
              onChange={(e) => setForm({ ...form, google_maps_embed: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Google Maps havolasi</label>
            <input
              type="url"
              value={form.google_maps_link}
              onChange={(e) => setForm({ ...form, google_maps_link: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Kakao Maps havolasi</label>
            <input
              type="url"
              value={form.kakao_maps_link}
              onChange={(e) => setForm({ ...form, kakao_maps_link: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 3. Rasmiy ma'lumotlar va Logo */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">Rasmiy ma’lumotlar va Logo</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Ro‘yxatga olish raqami
            </label>
            <input
              type="text"
              value={form.registration_number}
              onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Sertifikat amal qilish muddati
            </label>
            <input
              type="text"
              value={form.certificate_expiry}
              onChange={(e) => setForm({ ...form, certificate_expiry: e.target.value })}
              placeholder="2028-12-31"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Biznes raqami</label>
            <input
              type="text"
              value={form.business_number}
              onChange={(e) => setForm({ ...form, business_number: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ImageUpload
          label="Sayt logotipi (PNG/WebP/JPEG)"
          value={form.logo}
          onChange={(url) => setForm({ ...form, logo: url })}
        />

        <div className="pt-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.team_visible}
              onChange={(e) => setForm({ ...form, team_visible: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            &ldquo;Biz haqimizda&rdquo; sahifasida Jamoa blokini ko‘rsatish
          </label>
        </div>
      </section>

      {/* 4. Litsenziya va Sertifikatlar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Litsenziya va Sertifikatlar</h2>
          <button
            type="button"
            onClick={addCertificate}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Sertifikat qo‘shish
          </button>
        </div>

        <div className="space-y-4">
          {form.certificates.map((cert, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  Sertifikat #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      certificates: form.certificates.filter((_, i) => i !== idx),
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  O‘chirish
                </button>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Sarlavha ({activeLang.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={cert[titleKey]}
                  onChange={(e) => {
                    const next = [...form.certificates];
                    next[idx] = { ...next[idx], [titleKey]: e.target.value };
                    setForm({ ...form, certificates: next });
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <ImageUpload
                label="Fayl (Rasm <=2MB yoki PDF <=5MB)"
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                helperText="Rasm (max 2MB) yoki PDF hujjat (max 5MB)"
                value={cert.url}
                onChange={(url) => {
                  const next = [...form.certificates];
                  next[idx] = { ...next[idx], url };
                  setForm({ ...form, certificates: next });
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* 5. Missiya matni va Statistika */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Kompaniya missiyasi ({activeLang.toUpperCase()})
        </h2>
        <TipTapEditor
          value={form[missionKey]}
          onChange={(html) => setForm((prev) => ({ ...prev, [missionKey]: html }))}
        />

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Statistika raqamlari ({activeLang.toUpperCase()})
            </h3>
            <button
              type="button"
              onClick={addStat}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Statistika qo‘shish
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {form.stats.map((stat, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">#{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        stats: form.stats.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    O‘chirish
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Qiymat (masalan: 500+)"
                  value={stat.value}
                  onChange={(e) => {
                    const next = [...form.stats];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setForm({ ...form, stats: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
                />
                <input
                  type="text"
                  placeholder={`Izoh (${activeLang.toUpperCase()})`}
                  value={stat[labelKey]}
                  onChange={(e) => {
                    const next = [...form.stats];
                    next[idx] = { ...next[idx], [labelKey]: e.target.value };
                    setForm({ ...form, stats: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saqlanmoqda...' : 'Saqlash'}
        </button>
      </div>
    </form>
  );
}
