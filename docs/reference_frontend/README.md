# Dental Care — Frontend Reference

A complete, evidence-based reference for rebuilding the **Dental Care** template
(`https://codex-themes.com/thegem/sites/dental-care/`) as a frontend in any stack
(React, Vue, Svelte, Astro, plain HTML/CSS…).

Every value in these documents was measured from the 46 archived pages in
[`../reference-singlefile/`](../reference-singlefile) — the SingleFile captures are
the source of truth. Where a number looks unusual (e.g. a `110px` hero), it is the
value the live page really renders.

---

## How to read this folder

| # | Document | Use it when you need… |
|---|----------|----------------------|
| 00 | [README](./README.md) | orientation, file map, evidence rules |
| 01 | [SITE_MAP](./01-SITE_MAP.md) | every route, its template, its archive file |
| 02 | [PAGE_TEMPLATES](./02-PAGE_TEMPLATES.md) | what each page type is made of, block by block |
| 03 | [DESIGN_TOKENS](./03-DESIGN_TOKENS.md) | colors, typography, radii, shadows, spacing scale |
| 04 | [LAYOUT_AND_GRID](./04-LAYOUT_AND_GRID.md) | header height, container width, section rhythm, grids |
| 05 | [COMPONENTS](./05-COMPONENTS.md) | anatomy + CSS of buttons, cards, nav, forms, accordions, modals |
| 06 | [PAGE_SPECS](./06-PAGE_SPECS.md) | per-page content outline and section order |
| 07 | [CONTENT_INVENTORY](./07-CONTENT_INVENTORY.md) | the actual texts, nav labels, doctors, services, posts |
| 08 | [MEDIA_AND_ASSETS](./08-MEDIA_AND_ASSETS.md) | images, icon fonts, SVG/logo usage |
| 09 | [RESPONSIVE](./09-RESPONSIVE.md) | breakpoints and what changes at each one |
| 10 | [ANIMATIONS](./10-ANIMATIONS.md) | reveal/split-text/hover/marquee behaviours |
| 11 | [INTERACTIONS](./11-INTERACTIONS.md) | nav, filters, booking modal, accordion, sliders |
| 12 | [ACCESSIBILITY_AND_SEO](./12-ACCESSIBILITY_AND_SEO.md) | landmarks, alt texts, meta, heading order |
| 13 | [BUILD_CHECKLIST](./13-BUILD_CHECKLIST.md) | step-by-step port plan + QA screenshots list |
| 14 | [STACK_AND_TOOLS](./14-STACK_AND_TOOLS.md) | the exact stack: WordPress 6.7.1, Elementor 3.25.11, TheGem, jQuery 3.7.1, fancyBox 3.5.7, CF7… |

---

## The site in one paragraph

**Stack (from the archive):** WordPress `6.7.1` + Elementor `3.25.11` (free) +
TheGem (Elementor edition) theme, Contact Form 7 forms, jQuery `3.7.1`,
jQuery Migrate `3.4.1`, fancyBox `3.5.7`, theme counters, Swiper bundled inside
Elementor. No React/Vue/Tailwind/TS — server HTML + jQuery. Details in
[14-STACK_AND_TOOLS](./14-STACK_AND_TOOLS.md).

A single-page-feel dental clinic site. White canvas, one accent blue (`#0389DE`),
oversized `Plus Jakarta Sans` display headings (up to `110px`) with a giant
`600` weight, generous whitespace, image-led service cards with rounded corners
(`20–45px`), a sticky header with a phone CTA, and Elementor-generated flex
sections inside a `1265px` container.

## Archive conventions

* File names are **slugs of the canonical URL** (`about-us.html`,
  `team-person_dr-emma-morgan.html`, `teams_dentist.html`, `2024_08_21.html`).
* `_index.json` maps every file to its source URL.
* The HTML is a raw SingleFile capture: original JS runs, styles are inlined
  before `<body>`, images are embedded as `data:` URIs.
* To view the archive without a 3 MB page-load penalty, serve the folder with any
  static server and open `index.html`.

## Rules for implementing

1. **Copy the tokens, not the markup.** The archive is Elementor output — its
   class names (`e-con-full`, `elementor-element-8ae02f2`) are meaningless for a
   new codebase. Re-express every visual rule with your own components.
2. **One accent color.** `#0389DE` is the only chromatic color in the UI (plus
   `#F44336` for destructive/asterisk accents). Everything else is a gray/black.
3. **Heading scale is dramatic.** Body text is `16px`, but page heroes are
   `70–110px`. Do not normalize this.
4. **Rounding is the brand.** Nothing is square except full-width image sections:
   pills are `20–45px` (or `50%` for avatars/icon circles).
5. **Spacing is section-based.** Vertical rhythm comes from section padding
   (`70–120px`), horizontal rhythm from the `1265px` container.

## Provenance

* Archived with SingleFile 1.47 (raw page, scripts kept, deferred content 2500 ms,
  hidden elements kept, unused CSS kept) on 2026-12-12.
* Measurements taken at `1440×900` viewport with the archive served locally.
* Screenshot references live in `./screenshots/` (viewport + full-page per route,
  390 / 768 / 1024 / 1440).
