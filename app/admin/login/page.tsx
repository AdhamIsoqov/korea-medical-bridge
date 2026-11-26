import Link from 'next/link';

export default function AdminLoginPlaceholderPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0F9FF] px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-[#1E293B]">KMB Admin Panel</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Admin authentication endpoints and CMS controls will be activated in Milestone 2.
        </p>
        <Link
          href="/uz"
          className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0284C7]"
        >
          Return to Public Site
        </Link>
      </div>
    </main>
  );
}
