import type { StatItem } from '@/lib/serializers';
import { cn } from '@/components/ui/cn';

interface StatsBandProps {
  stats: StatItem[];
  label: Locale;
  className?: string;
}

type Locale = 'uz' | 'ru' | 'en' | 'ko';

/**
 * Statistics band rendered from admin-managed site settings (`stats`).
 * Shows nothing when no verified stats exist — numbers are never invented.
 */
export function StatsBand({ stats, label, className }: StatsBandProps) {
  if (!stats.length) return null;

  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-px overflow-hidden rounded-kmb-lg bg-border md:grid-cols-4',
        className
      )}
    >
      {stats.slice(0, 4).map((stat, i) => {
        const statLabel = stat[`label_${label}`] || stat.label_uz;
        return (
          <div
            key={`${stat.value}-${i}`}
            className="flex flex-col items-center gap-1 bg-bg px-4 py-6 text-center"
          >
            <span className="text-3xl font-bold tracking-[var(--kmb-tracking-tight)] text-primary">
              {stat.value}
            </span>
            <span className="text-sm text-fg-muted">{statLabel}</span>
          </div>
        );
      })}
    </div>
  );
}
