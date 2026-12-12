import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Phase 1 design-token parity guard (master plan M1.1–M1.7).
 * Statically verifies that every token name from plan sections 6.1–6.4
 * exists in src/app/globals.css, and that global a11y rules are present.
 */

const ROOT_DIR = path.resolve(__dirname, '../..');
const GLOBALS_PATH = path.join(ROOT_DIR, 'app/globals.css');

const css = fs.readFileSync(GLOBALS_PATH, 'utf8');

function expectToken(name: string): void {
  expect(css, `Missing token: ${name}`).toContain(`--${name}:`);
}

const RAW_TOKENS = [
  'kmb-raw-navy-900',
  'kmb-raw-navy-800',
  'kmb-raw-blue-600',
  'kmb-raw-blue-700',
  'kmb-raw-blue-50',
  'kmb-raw-teal-600',
  'kmb-raw-teal-50',
  'kmb-raw-ink-900',
  'kmb-raw-ink-600',
  'kmb-raw-line-200',
  'kmb-raw-line-300',
  'kmb-raw-surface-50',
  'kmb-raw-amber-100',
  'kmb-raw-red-600',
  'kmb-raw-green-600',
  'kmb-raw-white',
  'kmb-raw-black',
];

const SEMANTIC_TOKENS = [
  'kmb-color-bg',
  'kmb-color-bg-subtle',
  'kmb-color-fg',
  'kmb-color-fg-muted',
  'kmb-color-border',
  'kmb-color-primary',
  'kmb-color-action',
  'kmb-color-action-hover',
  'kmb-color-action-subtle',
  'kmb-color-accent',
  'kmb-color-accent-subtle',
  'kmb-color-danger',
  'kmb-color-success',
  'kmb-color-warning',
  'kmb-color-focus',
  'kmb-color-on-primary',
];

const SCALE_TOKENS = [
  'kmb-space-1',
  'kmb-space-2',
  'kmb-space-3',
  'kmb-space-4',
  'kmb-space-5',
  'kmb-space-6',
  'kmb-space-7',
  'kmb-space-8',
  'kmb-space-9',
  'kmb-space-10',
  'kmb-section-py',
  'kmb-container',
  'kmb-container-wide',
  'kmb-container-gutter',
  'kmb-radius-xs',
  'kmb-radius-sm',
  'kmb-radius-md',
  'kmb-radius-lg',
  'kmb-radius-pill',
  'kmb-shadow-sm',
  'kmb-shadow-md',
  'kmb-shadow-lg',
  'kmb-hairline',
  'kmb-z-header',
  'kmb-z-sticky-bar',
  'kmb-z-float',
  'kmb-z-modal',
  'kmb-z-lightbox',
  'kmb-z-toast',
  'kmb-dur-fast',
  'kmb-dur-base',
  'kmb-dur-slow',
  'kmb-dur-reveal',
  'kmb-ease',
  'kmb-ease-out',
  'kmb-focus-ring',
  'kmb-focus-ring-soft',
  'kmb-header-h',
];

const TYPOGRAPHY_TOKENS = [
  'kmb-font-sans',
  'kmb-font-kr',
  'kmb-fs-display',
  'kmb-fs-h1',
  'kmb-fs-h2',
  'kmb-fs-h3',
  'kmb-fs-body-lg',
  'kmb-fs-body',
  'kmb-fs-sm',
  'kmb-fs-xs',
  'kmb-lh-tight',
  'kmb-lh-snug',
  'kmb-lh-normal',
  'kmb-lh-relaxed',
  'kmb-tracking-tight',
  'kmb-tracking-wide',
];

const THEME_MAPPINGS = [
  'color-bg',
  'color-fg',
  'color-fg-muted',
  'color-border',
  'color-action',
  'color-accent',
  'radius-kmb-sm',
  'shadow-kmb-sm',
  'text-display',
  'text-h1',
  'text-h2',
];

describe('Phase 1 design tokens (globals.css)', () => {
  it('defines every primitive token (plan 6.1)', () => {
    for (const token of RAW_TOKENS) expectToken(token);
  });

  it('defines every semantic token (plan 6.2)', () => {
    for (const token of SEMANTIC_TOKENS) expectToken(token);
  });

  it('defines spacing, radius, shadow, z-index and motion scales (plan 6.3)', () => {
    for (const token of SCALE_TOKENS) expectToken(token);
  });

  it('defines the typography scale (plan 6.4)', () => {
    for (const token of TYPOGRAPHY_TOKENS) expectToken(token);
  });

  it('maps semantic tokens to Tailwind theme utilities (M1.2)', () => {
    for (const key of THEME_MAPPINGS) {
      expect(css, `Missing @theme mapping: --${key}`).toContain(`--${key}:`);
    }
  });

  it('keeps the legacy brand layer unchanged for Phase 1 (plan 6.2)', () => {
    expect(css).toContain('--color-brand-blue: #1d4ed8');
    expect(css).toContain('--color-brand-accent: #0284c7');
    expect(css).toContain('--color-brand-emerald: #059669');
    expect(css).toContain('--color-brand-emerald-dark: #047857');
    expect(css).toContain('--color-surface-sky: #f0f9ff');
    expect(css).toContain('--color-ink: #1e293b');
    expect(css).toContain('--color-muted: #64748b');
    expect(css).toContain('--color-warning: #fef9c3');
  });

  it('removes the phantom Pretendard font from font stacks (M1.4, audit PERF-06)', () => {
    // The name may appear in explanatory comments, but never in a declaration.
    const cssWithoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(cssWithoutComments).not.toContain('Pretendard');
    expect(css).toContain('var(--font-inter)');
    expect(css).toContain('var(--font-korean)');
  });

  it('declares a responsive header height (M1.3)', () => {
    expect(css).toMatch(/--kmb-header-h:\s*64px/);
    expect(css).toMatch(/@media \(min-width: 1024px\)[\s\S]*?--kmb-header-h:\s*88px/);
  });

  it('declares a global focus-visible ring (M1.5)', () => {
    expect(css).toMatch(/:where\(\*\):focus-visible/);
    expect(css).toMatch(/outline:\s*2px solid var\(--kmb-color-focus\)/);
  });

  it('disables animation under prefers-reduced-motion, including the marquee (M1.6)', () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(css).toMatch(/\.animate-kmb-marquee\s*{\s*animation:\s*none[^}]*}/);
  });

  it('applies Korean typography rules for [lang="ko"] (M1.7)', () => {
    expect(css).toMatch(/\[lang="ko"\]\s*{[^}]*line-height:\s*1\.75/);
    expect(css).toMatch(/\[lang="ko"\]\s*{[^}]*word-break:\s*keep-all/);
  });
});
