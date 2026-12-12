# 12 — Accessibility & SEO

---

## 1. Landmarks

```
<header id="site-header">      banner
<main id="content">            main  (skip link target)
  <section> …                   each band
<footer id="colophon">         contentinfo
```

The archive's markup uses `#site-header`, `#content`, `#colophon`,
`#primary-menu`, `#persistent-menu`, `#page` — reuse those IDs, they are a stable
hook for QA and automation.

---

## 2. Heading order

| Page | H1 | H2s |
|------|----|-----|
| Home | `Dental Care` (display hero) | `Dentist Team to Serve You`, `Creating Beautiful Smiles Every Day`, `Review From Our Clients`, `Book Dentail Appointment`, `Latest News from Our Blog`, `Frequently Asked Question` |
| About / Services / FAQ / Contact | page name | one per band |
| Teams | specialty name | doctor grid title |
| Doctor profile | doctor name | `Frequently Asked Question`, related doctors |
| Blog archive | archive title | — |
| Blog post | post title | sub-headings inside the article |

The template paints many headings with `.title-h5/h6` divs — when rebuilding,
use real `<h1>`–`<h3>` tags and style them, so the outline is machine readable.

---

## 3. Alt text (from the archive)

| Image | Alt |
|-------|-----|
| Brand / hero photo | `Dental Care` |
| Doctor portraits | `Dr. Liam Emerson`, `Dr. Eva Norwood`, `Dr. Mason Safford`, `Dr. Anna Cullen` |
| Post cover | `Oral Cancer Awareness: Signs, Symptoms, Prevention` |
| Decorative icons | `alt=""` + `aria-hidden="true"` |

Rule: portraits = `Dr. {Full Name}, {Specialty}`; covers = the post title.

---

## 4. Color contrast (measured pairings)

| Foreground | Background | Ratio | Verdict |
|------------|-----------|-------|---------|
| `#000000` body | `#FFFFFF` | 21:1 | ✅ |
| `#3C3950` heading | `#FFFFFF` | 10.9:1 | ✅ |
| `#5F727F` body alt | `#FFFFFF` | 4.6:1 | ✅ (AA normal) |
| `#99A9B5` meta | `#FFFFFF` | 2.5:1 | ⚠️ AA large only — raise to `#7A8C99` for small text |
| `#FFFFFF` on `#0389DE` | — | 3.6:1 | ⚠️ ok for `19px/600` (large), not for 14px — use `#0389DE` darkened or bold |
| `#B6C6C9` | `#FFFFFF` | 1.9:1 | ❌ decorative only |

Fix while porting: darken the pill background to `#0278C4` (≈4.9:1 with white)
or keep `#0389DE` for ≥19px text only.

---

## 5. Forms

* Every input has a `<label>` (visible on desktop, not placeholder-only).
* Required fields: `required` + `aria-required="true"`, `*` marked
  `aria-hidden` with a visually-hidden `required` word.
* Errors: `aria-invalid`, `aria-describedby` to the message node,
  `role="alert"` on the summary.
* Autocomplete: `name`, `email`, `tel`, `off` for date.

---

## 6. Motion & media

* `prefers-reduced-motion` disables reveal/split-text/counters.
* Video band: poster + text alternative; if it autoplays it must be `muted`
  `playsinline` with a pause control.
* Slider: `role="region" aria-label="Client reviews"`, arrows labelled
  (`aria-label="Previous review"`).

---

## 7. SEO essentials

| Item | Value |
|------|-------|
| `<title>` | `Dental Care` on home, `{Page} – Dental Care` elsewhere |
| Meta description | 1–2 sentences per page (theme injects none for inner pages — write them) |
| Canonical | every inner page has one via the theme setting `insertCanonicalLink` |
| OG/Twitter | `og:title`, `og:description`, `og:image` (hero), `og:type=website` |
| Structured data | `Dentist` / `MedicalClinic` JSON-LD: name, phone `+1 916-875-2235`, address `908 New Hampshire, Avenue #100, Washington`, `openingHoursSpecification` from `07-CONTENT_INVENTORY.md` |
| Sitemap | 46 URLs, flat slugs from `01-SITE_MAP.md` |
| `lang` | `en` (archive `<html lang="en">`) |
| Favicons | regenerate |

---

## 8. Performance budget for a rebuild

| Metric | Target |
|--------|--------|
| HTML per page | < 60 KB (the archive is 2.8–4.9 MB because assets are inlined) |
| Font faces | 4 (one variable family) |
| Images | `webp`, `srcset`, lazy below fold |
| JS | islands only (filter, slider, modal, accordion) |
| LCP | hero image preloaded, `font-display: swap` |
| CLS | reserve image dimensions with `aspect-ratio` |

---

## 9. QA checklist

- [ ] One `<h1>` per page
- [ ] Skip link works
- [ ] All images have meaningful alt (or empty when decorative)
- [ ] Contrast passes AA for body text and pill labels
- [ ] Focus visible on every interactive element
- [ ] Modal traps focus and returns it on close
- [ ] Form errors announced
- [ ] `prefers-reduced-motion` respected
- [ ] 200% zoom, no horizontal scroll
- [ ] Keyboard-only path: header → content → footer
