import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/components/ui/cn';

export interface FeatureItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Advantage grid: icon + title + description (plan M3.3, 3×2 responsive). */
export function FeatureGrid({ items }: { items: FeatureItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.title} className="flex flex-col gap-4">
            <div
              className={cn(
                // Reference (index.html): 80×80 vector icon tiles — responsive
                // 48/64/80px glyph inside a tinted square (token-only).
                'flex h-16 w-16 items-center justify-center rounded-kmb-sm bg-action-subtle text-action-hover sm:h-20 sm:w-20 lg:h-24 lg:w-24'
              )}
            >
              <Icon
                className="h-12 w-12 sm:h-16 sm:w-16 lg:h-20 lg:w-20"
                aria-hidden="true"
              />
            </div>
            <div>
              <h3 className="text-lg font-bold text-fg">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {item.description}
              </p>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
