# 13 — Build Checklist

A port plan that takes you from `reference-singlefile/` to a working frontend.

---

## Phase 0 — Read before coding

1. `00 README` → `01-SITE_MAP` → `02-PAGE_TEMPLATES`: decide **templates**
   (home, content, grid, doctor-profile, blog-archive, blog-post). You do not
   build 46 pages, you build 6.
2. `03-DESIGN_TOKENS`: paste the token block into `styles/tokens.css` unchanged.
3. `04-LAYOUT_AND_GRID`: create `Header`, `Section`, `Container`, `Footer`.

---

## Phase 1 — Foundation

- [ ] Tokens file (colors, type scale, radii, shadow, spacing, easing, z-index)
- [ ] Font loading (`Plus Jakarta Sans` 400/500/600/700, `font-display: swap`)
- [ ] Reset: `box-sizing`, `margin:0`, `img { max-width:100% }`, smooth scroll
- [ ] `Header` (logo, phone, nav, pill, mobile overlay) + sticky shrink
- [ ] `Footer` (opening hours, links, socials)
- [ ] Route table from `01-SITE_MAP` generated (30 core + 21 doctors)

## Phase 2 — Primitives

- [ ] `Button` (primary, ghost, small-pill, text-link-with-arrow)
- [ ] `Field` / `Select` / `Textarea` (48px, radius 20, hairline border)
- [ ] `Icon` wrapper (24px grid, 1.7px stroke)
- [ ] `Card` (radius 20, padding 30–40)
- [ ] `Chip` (date, tag)
- [ ] `Accordion` (single-open, `aria-expanded`)
- [ ] `Modal` (focus trap, `Esc`, backdrop blur)
- [ ] `Reveal` component (`IntersectionObserver`, stagger)

## Phase 3 — Sections (home first)

- [ ] Hero (display 110px, eyebrow, lead, CTA, portrait card)
- [ ] Services grid (8 cards, 3/2/1 cols)
- [ ] Team grid (doctor cards, ghost CTA)
- [ ] Statement + image band
- [ ] Stats with counters
- [ ] Video band
- [ ] Testimonials slider
- [ ] Booking form band
- [ ] Blog teaser (3 cards)
- [ ] FAQ accordion
- [ ] Contact strip

## Phase 4 — Inner templates

- [ ] About (story, icon list, stats, team teaser, CTA)
- [ ] Services (grid + process + info panel)
- [ ] Doctors grid (filters + URL state + empty state)
- [ ] Team categories (6)
- [ ] Doctor profile (breadcrumb, portrait, bio, contact row, CTA, FAQ, related)
- [ ] FAQ page
- [ ] Contact page (form + map)
- [ ] Blog archive (year/month/day/category/tag/author)
- [ ] Blog post (article typography, share, tags, author box, prev/next)

## Phase 5 — Polish

- [ ] Motion tokens + reveal pass; `prefers-reduced-motion` off-switch
- [ ] Hover states per `10-ANIMATIONS.md` §4
- [ ] Responsive pass at 390 / 768 / 1024 / 1440
- [ ] Contrast fixes from `12-ACCESSIBILITY_AND_SEO.md` §4
- [ ] Focus rings, skip link, keyboard paths
- [ ] Meta, canonical, OG, `Dentist` JSON-LD
- [ ] 404 + empty states with the same radii/paddings

---

## Reference screenshots to compare against

Take these from the archive (serve `reference-singlefile/` locally and capture):

| Route | Viewports |
|-------|-----------|
| `/` | 390, 768, 1440 full-page |
| `/about-us/` | 1440 |
| `/our-services/` | 1440 |
| `/doctors-grid/` | 1440 + 390 (filter bar behaviour) |
| `/teams/dentist/` | 1440 |
| `/team-person/dr-anna-cullen/` | 1440 + 390 |
| `/faq/` | 1440 (open state) |
| `/contact/` | 1440 + 390 |
| `/2024/08/` | 1440 |
| `/oral-cancer-awareness-signs-symptoms-prevention/` | 1440 |

---

## Definition of done (per template)

1. Pixel-comparable to the reference at 1440 (± 4px on section paddings).
2. No horizontal overflow at 390.
3. Heading hierarchy and alt text valid.
4. Keyboard reachable and focus visible.
5. Lighthouse: Performance ≥ 90, Accessibility ≥ 95.
6. No `data:` images, no theme class names in the output markup.

---

## Traps found while archiving this site

| Trap | Note |
|------|------|
| Absolute asset paths inside saved pages | SingleFile rewrites them; if you open a saved page and an image is missing, it fell back to `codex-themes.com` — capture again rather than invent a placeholder. |
| Typos in copy | `Appoinment`, `Dentail`, `Frequently Asked Question` (singular). Decide once: clone or fix. |
| Placeholder headings | The home services heading is theme lorem ipsum — replace it, do not “fix” it as if it were real copy. |
| `0.8px` borders | Real value from Elementor, reads thinner than `1px`; reproduce exactly or standardise on `1px` and accept a 0.2px optical difference. |
| `110px` hero | Only fits ≥1200px; use the clamp from `09-RESPONSIVE.md`. |
| Duplicate routes | `team` and `our-team` both exist; pick `/our-team/` and redirect. |
| Flat blog slugs | Posts live at `/{slug}/`, colliding with reserved routes — keep a slug list. |
