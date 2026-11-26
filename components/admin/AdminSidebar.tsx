'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Building2,
  ClipboardList,
  CreditCard,
  LogOut,
  Settings,
  Stethoscope,
  Star,
  Users,
  X,
} from 'lucide-react';

interface AdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { href: '/admin', label: '📊 Dashboard', icon: BarChart3, exact: true },
  { href: '/admin/leads', label: '📋 Arizalar (Leads)', icon: ClipboardList },
  { href: '/admin/directions', label: "🏥 Tibbiy yo'nalishlar", icon: Stethoscope },
  { href: '/admin/tariffs', label: '💰 Tarif paketlari', icon: CreditCard },
  { href: '/admin/library', label: '📚 Tibbiy kutubxona (Blog)', icon: BookOpen },
  { href: '/admin/reviews', label: '⭐ Sharhlar (Otzivlar)', icon: Star },
  { href: '/admin/clinics', label: '🏨 Hamkor shifoxonalar', icon: Building2 },
  { href: '/admin/team', label: "👥 Jamoa a'zolari", icon: Users },
  { href: '/admin/settings', label: '⚙️ Sayt sozlamalari', icon: Settings },
];

export function AdminSidebar({ mobileOpen, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } finally {
      setLoggingOut(false);
      onCloseMobile();
      router.push('/admin/login');
      router.refresh();
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <Link href="/admin" onClick={onCloseMobile} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
            KMB
          </span>
          <div>
            <div className="text-sm font-bold text-white">KMB Admin CMS</div>
            <div className="text-[11px] text-slate-400">Korea Medical Bridge</div>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Menyuni yopish"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigatsiya">
        {NAV_ITEMS.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <button
          type="button"
          disabled={loggingOut}
          onClick={handleLogout}
          className="flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-950/50 hover:text-red-200 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>{loggingOut ? 'Chiqilmoqda...' : '🔒 Chiqish'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[1400] flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
