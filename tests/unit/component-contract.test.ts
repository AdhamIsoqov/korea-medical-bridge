import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Phase 1 component contract guard (master plan M1.8–M1.10, R1, DoD5–DoD6).
 *
 * Implementation note: the master plan names this file
 * `component-contract.test.tsx` (React render test). The vitest config only
 * includes unit tests as `.test.ts` files with a `node` environment and no
 * DOM test library is installed, so this is implemented as a static source
 * contract instead — the assertions below verify the same contracts
 * (data-testid inventory, no inline hex in primitives) without rendering.
 */

const ROOT_DIR = path.resolve(__dirname, '../..');
const UI_DIR = path.join(ROOT_DIR, 'components/ui');

/** Existing E2E locators (tests/e2e/helpers/locators.ts) — must never regress. */
const REQUIRED_TEST_IDS: Record<string, string[]> = {
  'treatment-finder': ['components/public/TreatmentFinder.tsx'],
  'tariff-card': [
    'components/cards/TariffCard.tsx',
    'app/[lang]/tariffs/page.tsx',
  ],
  'review-card': ['components/public/ReviewsCatalog.tsx'],
  'review-image': ['components/public/ReviewsCatalog.tsx'],
  'certificate-thumb': ['components/public/CertificateGallery.tsx'],
};

function uiFiles(): string[] {
  return fs.readdirSync(UI_DIR).filter((f) => f.endsWith('.tsx') || f.endsWith('.ts'));
}

describe('Phase 1 component contracts', () => {
  it('exposes the planned UI primitive files (M1.8–M1.10)', () => {
    const files = uiFiles();
    const required = [
      'Button.tsx',
      'IconButton.tsx',
      'Badge.tsx',
      'Card.tsx',
      'Container.tsx',
      'Section.tsx',
      'SectionHeading.tsx',
      'Field.tsx',
      'Input.tsx',
      'Select.tsx',
      'Textarea.tsx',
      'Checkbox.tsx',
      'Chip.tsx',
      'Prose.tsx',
      'Skeleton.tsx',
    ];
    for (const file of required) {
      expect(files, `Missing primitive: components/ui/${file}`).toContain(file);
    }
  });

  it('contains no inline hex colors in UI primitives (DoD5, M1.10)', () => {
    for (const file of uiFiles()) {
      const content = fs.readFileSync(path.join(UI_DIR, file), 'utf8');
      const hexMatches = content.match(/#[0-9A-Fa-f]{6}/g) ?? [];
      expect(hexMatches, `Inline hex in components/ui/${file}: ${hexMatches.join(', ')}`).toEqual([]);
    }
  });

  it('does not add hex colors to globals.css outside token definitions', () => {
    const css = fs.readFileSync(path.join(ROOT_DIR, 'app/globals.css'), 'utf8');
    // Every hex value must appear inside a custom-property declaration or comment.
    const lines = css.split('\n').filter((l) => /#[0-9A-Fa-f]{6}\b/.test(l));
    for (const line of lines) {
      expect(
        line.trim(),
        `Hex outside a token declaration: "${line.trim()}"`
      ).toMatch(/--[a-z0-9-]+:|^\s*\/\*|^\s*\*/i);
    }
  });

  it('keeps every E2E data-testid contract in place (R1, DoD6)', () => {
    for (const [testId, files] of Object.entries(REQUIRED_TEST_IDS)) {
      for (const file of files) {
        const content = fs.readFileSync(path.join(ROOT_DIR, file), 'utf8');
        expect(
          content,
          `data-testid="${testId}" missing from ${file}`
        ).toContain(`data-testid="${testId}"`);
      }
    }
  });
});
