import type { ReactNode } from 'react';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';

interface CtaBandProps {
  title: string;
  subtitle?: string;
  /** Compact LeadForm (client) rendered in the elevated card. */
  form: ReactNode;
  /** Optional photo backdrop under a navy veil (floating band). */
  bgImage?: string;
  className?: string;
}

/**
 * Homepage CTA band (plan 7.1 §11): navy band, text left, elevated white
 * form card right. The form itself is the existing `LeadForm` (compact).
 */
export function CtaBand({ title, subtitle, form, bgImage, className }: CtaBandProps) {
  return (
    <section
      className={`relative overflow-hidden bg-primary py-[var(--kmb-section-py)] ${className ?? ''}`}
    >
      {bgImage ? (
        <>
          <Image
            src={bgImage}
            alt=""
            fill
            sizes="(max-width: 639px) calc(100vw - 1.5rem), (max-width: 1023px) calc(100vw - 2.5rem), min(1200px, calc(100vw - 4rem))"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(110deg,rgba(11,59,92,0.94),rgba(11,59,92,0.78))]"
          />
        </>
      ) : null}
      <div
        aria-hidden="true"
        className="absolute -left-32 top-0 h-[420px] w-[420px] rounded-full bg-action/20 blur-3xl"
      />
      <Container className="relative z-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="text-[var(--kmb-color-on-primary)] lg:col-span-5">
            <h2 className="text-h2 font-bold text-balance">{title}</h2>
            {subtitle ? (
              <p className="mt-3 text-body-lg opacity-90">{subtitle}</p>
            ) : null}
          </div>
          <div className="rounded-kmb-lg bg-white p-6 shadow-kmb-lg sm:p-8 lg:col-span-7">
            {form}
          </div>
        </div>
      </Container>
    </section>
  );
}
