import React from 'react';
import { requireAdminSession } from '@/lib/auth';
import { AdminShell } from '@/components/admin/AdminShell';
import { ToastProvider } from '@/components/admin/Toast';

export const dynamic = 'force-dynamic';

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();

  return (
    <ToastProvider>
      <AdminShell session={session}>{children}</AdminShell>
    </ToastProvider>
  );
}
