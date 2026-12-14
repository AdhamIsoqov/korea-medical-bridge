import type { ReactNode } from 'react';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { cn } from '@/components/ui/cn';

export interface PageHeroProps {
  tone?: 'light' | 'primary' | 'media';
  eyebrow?: string;
  title: string;
  description?: string;
  /** CTA group rendered under the description. */
  actions?: ReactNode;
  /** `media` tone only — absolute-path cover image. */
  imageSrc?: string;
  imageAlt?: string;
  /** Subtle background image (primary tone, e.g. home hero). */
  bgImage?: string;
  /**
   * Edge-bleed dominant image (reference homepage geometry): a rounded framed
   * image above the text on `sm`, bleeding to the viewport edge from `lg`.
   * The right sidebar tile stays inside the container — the asymmetry
   * (dominant block ≈75% / sidebar ≈25%) is the reference composition.
   */
  bleedImage?: string;
  /**
   * Image treatment for `bleedImage`/`media` images. `content` (default) —
   * the image is meaningful (ordinary photograph, full opacity). `texture` —
   * the asset carries baked-in branding/text (KMB cover tiles): rendered as
   * an aria-hidden decorative layer at ~0.18 opacity under a token-only
   * navy duotone veil (`bg-primary/85 → /95`), never carrying text.
   */
  imageTone?: 'content' | 'texture';
  /** Home variant: text left, supporting image right. */
  imageRight?: ReactNode;
  /**
   * Homepage-only compositional dominance (reference hero ≈3:1): the text
   * column expands to the full remaining layout width (`lg:flex-1`, no `ch`
   * cap) while the description paragraph keeps a ~56ch measure. Other heroes
   * keep the default `max-w-[60ch]` measure.
   */
  wide?: boolean;
  className?: string;
  children?: ReactNode;
}

const TONES = {
  light: 'bg-bg text-fg border-b border-border',
  primary: 'bg-primary text-[var(--kmb-color-on-primary)]',
  media: 'text-[var(--kmb-color-on-primary)]',
} as const;

/**
 * Shared page hero (plan 19.4). Exactly one `h1` — the section owns it.
 * `media` renders a priority hero image under a navy gradient overlay.
 */
export function PageHero({
  tone = 'light',
  eyebrow,
  title,
  description,
  actions,
  imageSrc,
  imageAlt = '',
  bgImage,
  bleedImage,
  imageTone = 'content',
  imageRight,
  wide = false,
  className,
  children,
}: PageHeroProps) {
  const texture = imageTone === 'texture';

  return (
    <section className={cn('relative overflow-hidden', TONES[tone], className)}>
      {tone === 'media' && imageSrc ? (
        <>
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,59,92,.92),rgba(11,59,92,.45))]"
          />
        </>
      ) : null}
      {tone === 'primary' && bgImage ? (
        <Image
          src={bgImage}
          alt=""
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover opacity-20 mix-blend-luminosity"
        />
      ) : null}
      {tone === 'primary' ? (
        <div
          aria-hidden="true"
          className="absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-action/20 blur-3xl"
        />
      ) : null}

      {/* Reference (index.html): the dominant image bleeds past the container
          edge; the sidebar tile stays inside. Only applied when the variant
          provides a bleed image. */}
      <Container
        className={cn(
          'relative z-10 py-[var(--kmb-section-py)]',
          bleedImage && 'max-lg:!max-w-none max-lg:!px-0'
        )}
      >
        {/* TEXTURE mode: the bleed image (branded text tile) renders BEFORE
            the text row — image at ~0.18 opacity under a token-only navy
            duotone veil (bg-primary/85 → /95); baked tile text becomes
            illegible and the row always paints on top. */}
        {bleedImage && texture ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[-50vw] right-[-100vw] hidden lg:block"
          >
            <Image
              src={bleedImage}
              alt=""
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1536px) 40vw, 600px"
              className={cn('object-cover object-left', texture && 'opacity-[0.18]')}
            />
            {texture ? (
              <div className="absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-primary)_85%,transparent),color-mix(in_oklab,var(--color-primary)_95%,transparent))]" />
            ) : (
              /* Left-fade keeps the brand text column readable (content mode). */
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,59,92,0.55)_0%,rgba(11,59,92,0.25)_45%,rgba(11,59,92,0)_75%)]" />
            )}
          </div>
        ) : null}

        <div
          className={cn(
            'relative flex flex-col gap-8',
            // Reference hero ratio (index.html): dominant block left ≈75%,
            // narrow weighted sidebar right ≈25%, pinned to the right edge.
            imageRight && 'lg:flex-row lg:items-center lg:justify-between lg:gap-12'
          )}
        >
          {bleedImage ? (
            <div
              aria-hidden="true"
              className={cn(
                'relative aspect-[16/9] w-full sm:rounded-kmb-lg sm:shadow-kmb-lg lg:hidden',
                texture && 'opacity-[0.18]'
              )}
            >
              <Image
                src={bleedImage}
                alt=""
                fill
                priority
                fetchPriority="high"
                sizes="100vw"
                className="object-cover"
              />
              {texture ? (
                <div className="absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-primary)_85%,transparent),color-mix(in_oklab,var(--color-primary)_95%,transparent))]" />
              ) : (
                <div className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(180deg,rgba(11,59,92,0)_55%,rgba(11,59,92,0.55))]" />
              )}
            </div>
          ) : null}
          <div
            className={cn(
              // BODY measure by default; the home hero expands to the layout
              // width so the dominant block outweighs the 25% sidebar (3:1).
              wide ? 'max-w-none' : 'max-w-[60ch]',
              imageRight && 'lg:flex-1'
            )}
          >
            {eyebrow ? (
              tone === 'light' ? (
                <p className="text-xs font-semibold uppercase tracking-[var(--kmb-tracking-wide)] text-[color:var(--kmb-color-action)]">
                  {eyebrow}
                </p>
              ) : (
                <p className="inline-flex w-fit items-center rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
                  {eyebrow}
                </p>
              )
            ) : null}
            <h1
              className={cn(
                'text-display font-bold text-balance',
                eyebrow && 'mt-3',
                tone === 'light' && 'text-fg'
              )}
              style={
                tone !== 'light'
                  ? { color: 'var(--kmb-color-on-primary)' }
                  : undefined
              }
            >
              {title}
            </h1>
            {description ? (
              <p
                className={cn(
                  'mt-4 text-body-lg',
                  wide && 'max-w-[56ch]',
                  tone !== 'light' ? 'opacity-90' : 'text-fg-muted'
                )}
              >
                {description}
              </p>
            ) : null}
            {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
            {children}
          </div>

        {/* CONTENT mode (original T1-B behaviour): the dominant image
            bleeds past the container edge, painted above the row (the row
            text sits over its faint left-fade). */}
        {bleedImage && !texture ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[-50vw] right-[-100vw] hidden lg:block"
          >
            <Image
              src={bleedImage}
              alt=""
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1536px) 40vw, 600px"
              className={cn('object-cover object-left', texture && 'opacity-[0.18]')}
            />
            {texture ? (
              <div className="absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-primary)_85%,transparent),color-mix(in_oklab,var(--color-primary)_95%,transparent))]" />
            ) : (
              /* Left-fade keeps the brand text column readable (content mode). */
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,59,92,0.55)_0%,rgba(11,59,92,0.25)_45%,rgba(11,59,92,0)_75%)]" />
            )}
          </div>
        ) : null}

          {imageRight ? (
            <div className="flex shrink-0 flex-col gap-[var(--kmb-space-4)] lg:w-[25%] lg:flex-none">
              {imageRight}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
