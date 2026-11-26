import Link from 'next/link';

export default function RootNotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-6xl font-bold text-[#1D4ED8]">404</p>
      <h1 className="mt-4 text-2xl font-bold text-[#1E293B]">Sahifa topilmadi / Page Not Found</h1>
      <p className="mt-2 text-base text-[#64748B]">
        Siz qidirayotgan sahifa ko‘chirilgan yoki mavjud emas.
      </p>
      <Link
        href="/uz"
        className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#059669] px-6 py-2.5 text-base font-semibold text-white hover:bg-[#047857] transition-colors"
      >
        Bosh sahifaga qaytish
      </Link>
    </section>
  );
}
