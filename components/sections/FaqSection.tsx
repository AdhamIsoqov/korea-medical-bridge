import type { LocalizedFaqItem } from '@/components/public/FaqAccordion';
import { FaqAccordion } from '@/components/public/FaqAccordion';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Container } from '@/components/ui/Container';

interface FaqSectionProps {
  title: string;
  description?: string;
  items: LocalizedFaqItem[];
}

/**
 * Homepage FAQ (plan M3.12): content source is the aggregate of real,
 * admin-managed `Direction.faqs` — nothing invented. Hidden entirely when
 * no FAQ data exists.
 */
export function FaqSection({ title, description, items }: FaqSectionProps) {
  if (!items.length) return null;

  return (
    <section className="bg-bg-subtle py-[var(--kmb-section-py)]">
      <Container>
        <SectionHeading title={title} description={description} />
        <div className="mt-8 max-w-3xl">
          <FaqAccordion items={items} />
        </div>
      </Container>
    </section>
  );
}
