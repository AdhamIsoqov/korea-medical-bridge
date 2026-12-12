import { cn } from './cn';

export interface SkeletonProps {
  lines?: number;
  className?: string;
}

/**
 * Loading placeholder. `aria-hidden` (announced loading states are handled
 * by the loading container); `prefers-reduced-motion` disables the pulse
 * via the global reduced-motion block in globals.css.
 */
export function Skeleton({ lines = 1, className }: SkeletonProps) {
  return (
    <div aria-hidden="true" className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className="h-4 animate-pulse rounded-kmb-xs bg-bg-subtle last:w-2/3"
        />
      ))}
    </div>
  );
}
