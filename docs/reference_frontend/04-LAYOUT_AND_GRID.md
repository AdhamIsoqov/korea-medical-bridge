# 04 — Layout & Grid

---

## 1. Page shell

```
┌─────────────────────────────────────────────────┐
│ #site-header            height 104px, sticky    │
├─────────────────────────────────────────────────┤
│ <main>  container 1265px (max-width 100%)       │
│    section  padding 0 50px 120px                │
│    section  padding 0 50px 100px                │
│    …                                            │
├─────────────────────────────────────────────────┤
│ footer band  padding 100px 50px 0               │
└─────────────────────────────────────────────────┘
```

Measured at a `1440px` viewport:

| Property | Value |
|----------|-------|
| Header height | **104 px** (`#site-header`, `position: relative`, `z-index: 11`) |
| Container width | **1265 px** rendered, `max-width: 100%` (fluid, no max) |
| Container side padding | `50px` on section bands, `45px` on header row |
| Body background | `#FFFFFF` |
| Body text | `16px / 25px`, `#000000` |

`max-width: 100%` with `50px` side padding means the theme is **full-bleed**, not
boxed. If you want a boxed variant, cap the container at `1265px`.

### CSS skeleton

```css
.page { background: #fff; color: #000; font: 400 16px/25px 'Plus Jakarta Sans', sans-serif; }
.header { height: 104px; display: flex; align-items: center; padding: 0 45px; z-index: 11; }
.container { width: 100%; }
.section { padding: 0 50px 120px; }
.section--tight { padding-bottom: 100px; }
.section--flush-top { padding-top: 100px; }
```

---

## 2. Section rhythm

Vertical rhythm is created by section padding, never by margaps on children:

| Position | Padding |
|----------|---------|
| Hero band | `0 50px 120px` |
| Services | `0 50px 100px` |
| Team | `0 50px 110px` |
| About/statement | `0 50px 120px` |
| Testimonials | `0 50px 120px` |
| Booking | `0 50px 120px` |
| Blog | `0 50px 110px` |
| Contact strip | `0 50px` (no bottom) |
| Closing band | `100px 50px 0` |
| Small image card | `35px 30px 40px` |
| Tall photo band | `70px 70px 90px` |
| Video band | `640px 0 0` (image sized by padding) |

Between the last content band and the footer there is **no extra gap** — the
contact strip's bottom padding is the gap.

---

## 3. Grids

* Card grids (services, doctors, blog) render as `2` to `3` columns at 1440 with
  `21px` gutters (`--space-6`).
* Two-column bands (hero copy | portrait, contact details | form, profile
  portrait | bio) are `1fr 1fr` with `50px` gap; the portrait column measures
  **485 px** in the doctor profile layout.
* Card heights inside one row are equal; images use `aspect-ratio` (see below).

```css
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 21px; }
.grid--2 { grid-template-columns: 1fr 1fr; gap: 50px; }
@media (max-width: 1024px) { .grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 767px)  { .grid, .grid--2 { grid-template-columns: 1fr; gap: 20px; } }
```

---

## 4. Media ratios

| Element | Ratio / size |
|---------|--------------|
| Hero portrait card | `443 × 217` (fixed card, image fills) ≈ 2:1 |
| Doctor card portrait | 3:4, radius `20px` |
| Blog card image | 16:10, radius `20px` |
| Video band | `640px` tall padding box with background-image |
| Article cover | full container width, `20px` radius, 16:9 |

Images are always `object-fit: cover`, never distorted.

---

## 5. Header layout

```
[logo  ~150px]                    [phone]  [nav]  [MAKE AN APPOINMENT pill]
```

* Logo: `site-title`, height fits the 104 px band, optional small logo on shrink.
* Phone: `text-body` with icon, visible on desktop only.
* Nav: 5 top-level items (Services, Doctors, About, Team, FAQ, Contact — with
  “Doctors” and “About”/“Team” as parents), `19px/600`, `line-height: 30px`.
* CTA pill: `19px`, `line-height: 50px`, `background: #0389DE`, `color: #fff`,
  `border-radius: 23px`, text uppercase.
* Mobile ≤ 1024 px: nav collapses into `.menu-toggle` (hamburger) that opens an
  overlay menu; the pill stays visible.

Sticky behaviour: the theme's header is `position: relative`, but a
`#site-header.fixed.shrink` variant exists in the CSS (logo swap on scroll) — if
you want a sticky header, use `position: sticky; top: 0; height: 104px → 72px on
scroll` and keep the same padding.

---

## 6. Footer band

* Padding `100px 50px 0`, background `#FFFFFF`, text `#99A9B5`.
* Columns: logo + blurb | Opening Hours | links | socials.
* Links `14px/21.875px`, hover `#0389DE`.
* Bottom row: copyright `text-body-tiny`, small legal links.
