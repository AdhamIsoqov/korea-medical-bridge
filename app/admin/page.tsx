'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BellRing,
  BookOpen,
  Building2,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Star,
  Stethoscope,
  Users,
} from 'lucide-react';

interface DashboardData {
  todayLeads: number;
  monthLeads: number;
  unreadLeads: number;
  totalLeads: number;
  counts: {
    directions: number;
    tariffs: number;
    articles: number;
    reviews: number;
    clinics: number;
    teamMembers: number;
  };
  recentLeads: Array<{
    id: number;
    name: string;
    phone: string;
    direction: string | null;
    language: string;
    type: string;
    isRead: boolean;
    createdAt: string;
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/dashboard')
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success) {
          setData(json as DashboardData);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-white p-5 shadow-sm" />
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: 'Bugungi arizalar',
      value: data?.todayLeads ?? 0,
      icon: CalendarDays,
      color: 'bg-blue-50 text-blue-700',
      href: '/admin/leads',
    },
    {
      label: 'Shu oydagi arizalar',
      value: data?.monthLeads ?? 0,
      icon: ClipboardList,
      color: 'bg-sky-50 text-sky-700',
      href: '/admin/leads',
    },
    {
      label: "Ko'rilmagan arizalar",
      value: data?.unreadLeads ?? 0,
      icon: BellRing,
      color: 'bg-amber-50 text-amber-700',
      href: '/admin/leads',
    },
    {
      label: 'Jami arizalar',
      value: data?.totalLeads ?? 0,
      icon: ClipboardList,
      color: 'bg-emerald-50 text-emerald-700',
      href: '/admin/leads',
    },
  ];

  const contentCounts = [
    {
      label: "Tibbiy yo'nalishlar",
      value: data?.counts.directions ?? 0,
      icon: Stethoscope,
      href: '/admin/directions',
    },
    {
      label: 'Tarif paketlari',
      value: data?.counts.tariffs ?? 0,
      icon: CreditCard,
      href: '/admin/tariffs',
    },
    {
      label: 'Maqolalar (Kutubxona)',
      value: data?.counts.articles ?? 0,
      icon: BookOpen,
      href: '/admin/library',
    },
    {
      label: 'Bemor sharhlari',
      value: data?.counts.reviews ?? 0,
      icon: Star,
      href: '/admin/reviews',
    },
    {
      label: 'Hamkor shifoxonalar',
      value: data?.counts.clinics ?? 0,
      icon: Building2,
      href: '/admin/clinics',
    },
    {
      label: "Jamoa a'zolari",
      value: data?.counts.teamMembers ?? 0,
      icon: Users,
      href: '/admin/team',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Arizalar statistikasi va kontent bo‘limlari umumiy holati
          </p>
        </div>
        <Link
          href="/admin/leads"
          className="inline-flex min-h-[40px] items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Arizalarni ko‘rish
        </Link>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">{card.label}</span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-3 text-3xl font-bold text-slate-900">{card.value}</div>
            </Link>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {contentCounts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-slate-800">{item.label}</span>
              </div>
              <span className="text-xl font-bold text-slate-900">{item.value}</span>
            </Link>
          );
        })}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">So‘nggi arizalar</h2>
          <Link href="/admin/leads" className="text-xs font-semibold text-blue-600 hover:underline">
            Barchasini ko‘rish →
          </Link>
        </div>

        {data?.recentLeads.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">#</th>
                  <th className="py-2.5 pr-4">Ism</th>
                  <th className="py-2.5 pr-4">Telefon</th>
                  <th className="py-2.5 pr-4">Yo‘nalish</th>
                  <th className="py-2.5 pr-4">Til</th>
                  <th className="py-2.5">Holat</th>
                </tr>
              </thead>
              <tbody>
                {data.recentLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className={`border-b border-slate-100 last:border-0 ${
                      !lead.isRead ? 'font-bold bg-blue-50/40' : ''
                    }`}
                  >
                    <td className="py-3 pr-4 text-slate-500">#{lead.id}</td>
                    <td className="py-3 pr-4 text-slate-900">{lead.name}</td>
                    <td className="py-3 pr-4">
                      <a href={`tel:${lead.phone}`} className="text-blue-600 hover:underline">
                        {lead.phone}
                      </a>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{lead.direction || '—'}</td>
                    <td className="py-3 pr-4 uppercase text-slate-600">{lead.language}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          lead.isRead
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {lead.isRead ? 'Ko‘rilgan' : 'Yangi'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Hozircha arizalar mavjud emas.</p>
        )}
      </section>
    </div>
  );
}
