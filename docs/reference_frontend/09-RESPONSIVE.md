# 09 — Responsive

Breakpoints are **not** invented — they are the ones the archive really uses.
Frequency on the home page:

| Breakpoint | Occurrences | Meaning |
|------------|-------------|---------|
| `max-width: 767px` | 80 + 7 (`screen and`) | mobile |
| `min-width: 768px` | 64 | tablet and up |
| `min-width: 992px` | 37 (+ 7 combined `992–1150`) | desktop |
| `max-width: 1199px` | 23 | small desktop |
| `max-width: 991px` | 21 | tablet down |
| `max-width: 1024px` | 20 | tablet / small laptop |
| `max-width: 768px` | 16 | mobile edge |
| `max-width: 600px` | 7 | small phone |
| `max-width: 1200px`, `max-width: 1400px`, `max-width: 1000px` | 7 / 6 / 6 | fine-tunes |

### Recommended canonical set

```css
:root {
  --bp-sm: 600px;   /* small phones */
  --bp-md: 768px;   /* phones → tablet */
  --bp-lg: 992px;   /* tablet → desktop */
  --bp-xl: 1200px;  /* desktop */
  --bp-2xl: 1400px; /* wide */
}
```

Media query order (mobile-first): base = mobile, then `min-width: 768px`,
`min-width: 992px`, `min-width: 1200px`. The original theme is desktop-first
(`max-width`), so when porting values invert the direction carefully.

---

## What changes per breakpoint

### Header

| Viewport | Behaviour |
|----------|-----------|
| ≥ 992 | logo · phone · nav · pill, height `104px`, padding `0 45px` |
| 768–991 | nav collapses to hamburger overlay, phone hidden, height `80px` |
| ≤ 767 | logo centred, hamburger left/right, pill becomes icon or stays compact, height `72px` |

### Sections

| Viewport | Section padding | Container |
|----------|-----------------|-----------|
| ≥ 1200 | `0 50px 120px` | fluid, `1265px` at 1440 |
| 992–1199 | `0 40px 100px` | fluid |
| 768–991 | `0 30px 80px` | fluid |
| ≤ 767 | `0 20px 60px` | fluid, full width |

### Grids

| Viewport | Columns |
|----------|---------|
| ≥ 1200 | 3 (services/doctors/blog), 2 (split bands) |
| 992–1199 | 3 → 2 for wide cards |
| 768–991 | 2 |
| ≤ 767 | 1 |

### Typography (fluid clamp suggestion that preserves the measured desktop scale)

```css
h1 { font-size: clamp(34px, 3.5vw, 50px); }
.h2 { font-size: clamp(28px, 2.6vw, 36px); }
.display { font-size: clamp(56px, 7.6vw, 110px); line-height: .92; }
p, .body { font-size: 16px; }
@media (max-width: 767px) {
  .display { font-size: 56px; line-height: 1.05; }
  h1 { font-size: 34px; line-height: 1.2; }
  h2 { font-size: 28px; line-height: 1.3; }
  .body-tiny { font-size: 13px; }
}
```

The `110px` display is impossible on a 390px screen; the theme itself falls back
to ~`70px`, so the clamp above matches the visual weight.

### Components on mobile

* Buttons: full-width (`100%`), height `48px`, radius `24px`.
* Booking form: single column, fields stacked with `15px` gap.
* Testimonials: 1 slide, arrows `36px`, no dots.
* Tables/facts lists in doctor profiles become stacked rows.
* Images keep the radius but drop to `16px` on ≤767.
* Footer: 1 column, accordion-style “Opening Hours”.

---

## Touch & input

* Hamburger target ≥ `44×44`.
* Slider drag: `touch-action: pan-y`.
* Inputs: `font-size: 16px` minimum to avoid iOS zoom; `border-radius: 20px`.
* Hover-only effects (image zoom, card lift) must have a `@media (hover: hover)`
  guard so mobile does not get stuck states.

---

## Testing matrix

| Width | Device class |
|-------|--------------|
| 390 | iPhone 14 |
| 430 | iPhone 15 Pro Max |
| 768 | iPad portrait |
| 1024 | iPad landscape |
| 1280 | laptop |
| 1440 | desktop (reference viewport for all measurements) |
| 1920 | wide desktop (verify container does not stretch text lines) |
