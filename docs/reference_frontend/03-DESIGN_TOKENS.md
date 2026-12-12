# 03 — Design Tokens

All values are measured from the archive. Copy them into CSS custom properties
(the names below are suggested, not the theme's).

---

## 1. Color

### Brand & accents

| Token | Value | Where it is used |
|-------|-------|------------------|
| `--color-accent` | `#0389DE` | primary buttons, links, active nav, chips, hover |
| `--color-accent-hover` | `#00AFF0` | hover state on accent links/buttons |
| `--color-accent-soft` | `#0389DE4D` (30%) | tinted backgrounds, focus rings |
| `--color-danger` | `#F44336` | form asterisks, error states (`#F443364D` tint) |
| `--color-secondary` | `#00BCD4` | icon accents, small decorative highlights |

### Neutrals (the real palette, by usage frequency)

| Token | Value | Role |
|-------|-------|------|
| `--color-ink` | `#3C3950` | body headings, strong text |
| `--color-ink-alt` | `#394050` / `#46485C` | secondary dark text |
| `--color-text` | `#5F727F` | default body copy |
| `--color-text-muted` | `#99A9B5` | captions, meta, placeholders |
| `--color-text-soft` | `#B6C6C9` | disabled / decorative text |
| `--color-ink-deep` | `#181828` / `#212227` / `#2C2E3D` | footers, dark bands |
| `--color-surface` | `#FFFFFF` | page canvas |
| `--color-surface-alt` | `#F0F3F2` | alternating section bands |
| `--color-surface-soft` | `#F4F6F7` / `#F6F9FA` | cards, ghost buttons |
| `--color-border` | `#DFE5E8` | input borders, dividers |
| `--color-border-soft` | `#D4DEE1` | subtle separators |

Body background is `#FFFFFF`, body text `#000000`, footer background `#FFFFFF`
with `#99A9B5` link color — the footer is **light**, not dark.

Gradient usage is minimal; blue bands are flat `#0389DE`, image bands rely on a
`data:` encoded photo plus a dark overlay.

---

## 2. Typography

One family across the whole site:

```css
--font-sans: 'Plus Jakarta Sans', 'Source Sans Pro', system-ui, sans-serif;
--font-montserrat: 'Montserrat', sans-serif; /* legacy theme fallback only */
```

Embedded in the archive: **28 faces of Plus Jakarta Sans** (weights 200–800,
normal + italic), 28 of Source Sans Pro, 45 of Montserrat — all `woff2`, data-URI
inlined. For a rebuild load only `400`, `500`, `600`, `700`.

### Heading scale (desktop 1440, exactly as rendered)

| Token | size / line-height | weight | extra |
|-------|--------------------|--------|-------|
| `--fs-display` (`.title-xlarge`) | `110px` / `100px` | 600 | hero wordmark, letter-spacing normal |
| `--fs-h1` (`.title-h1`) | `50px` / `69px` | 600 | page titles |
| `--fs-h2` (`.title-h2`) | `36px` / `53px` | 600 | section titles |
| `--fs-h3` (`.title-h3`) | `28px` / `42px` | 600 | sub-section titles |
| `--fs-h4` (`.title-h4`) | `24px` / `38px` | 600 | card/post titles |
| `--fs-h5` (`.title-h5`) | `19px` / `26px` | 600 | names, small headings |
| `--fs-h6` (`.title-h6`) | `16px` / `25px` | 500 | uppercase, `letter-spacing: 2px` |

CSS variables exported by the theme (use them as-is when copying components):

```css
--thegem-to-h1-font-size: 50px;  --thegem-to-h2-font-size: 36px;
--thegem-to-h3-font-size: 28px;  --thegem-to-h4-font-size: 24px;
--thegem-to-h5-font-size: 19px;  --thegem-to-h6-font-size: 16px;
--thegem-to-body-font-size: 16px;
--thegem-to-styled-subtitle-font-size: 19px;
```

### Body scale

| Token | size / line-height | weight | use |
|-------|--------------------|--------|-----|
| `--fs-body` | `16px` / `25px` | 400 | paragraphs, nav sub-items |
| `--fs-body-tiny` | `14px` / `21.875px` | 400 | meta, captions, labels |
| `--fs-subtitle` | `19px` / `26px` | 600 | eyebrow text, buttons |
| `--fs-menu` | `19px` / `30px` | 600 | primary nav links |
| `--fs-button` | `19px` / `50px` | 400 | pill buttons, `letter-spacing: 1px` |

Other text rules: no uppercase except `title-h6` and small eyebrow labels; no
underlines except inline `#0389DE` links in article bodies.

---

## 3. Radius

Rounded geometry is the signature. Measured frequency on the home page:

| Radius | Count | Used on |
|--------|-------|---------|
| `50%` | most | icon circles, avatars |
| `3px`, `4px`, `5px`, `6px` | high | badges, tiny chips, inputs |
| `10px` | medium | small image thumbs |
| `15px`, `18px`, `20px`, `21px` | high | cards, images, ghost buttons |
| `23px` | high | primary pill buttons (height `50px` → fully pill) |
| `25px`, `33px`, `43px`, `45px` | high | large image cards, hero media frames |
| `55px` | medium | big soft panels |

Suggested tokens:

```css
--radius-pill: 23px;      /* primary button */
--radius-pill-lg: 45px;   /* large hero frame */
--radius-card: 20px;      /* cards, ghosts */
--radius-input: 20px;     /* form fields */
--radius-chip: 5px;       /* small chips */
--radius-circle: 50%;
```

---

## 4. Shadow

Only one shadow exists in the UI:

```css
--shadow-soft: 0 0 20px rgba(0, 0, 0, 0.07);
```

Used on floating cards, the sticky “book” chip and dropdown panels. No hard
shadows, no colored shadows.

---

## 5. Borders

```css
--border-hairline: 0.8px solid #000000;   /* ghost button on home */
--border-input:     1px solid #DFE5E8;    /* contact form fields */
```

Hairline `0.8px` is intentional — Elementor emits it, and it reads as “off” versus
a normal `1px`.

---

## 6. Spacing scale

Derived from section paddings (`0 50px 120px`, `35px 30px 40px`,
`70px 70px 90px`, `100px 50px 0`):

```css
--space-1: 4px;   --space-2: 8px;   --space-3: 12px;
--space-4: 15px;  --space-5: 20px;  --space-6: 21px;
--space-7: 30px;  --space-8: 35px;  --space-9: 40px;
--space-10: 50px; --space-11: 70px; --space-12: 90px;
--space-13: 100px; --space-14: 110px; --space-15: 120px;
```

Common pairs: section padding-top `0–100px`, padding-bottom `100–120px`, inner
card padding `30–40px`, grid gutters `21px`, gap `50px` for two-column bands.

---

## 7. Motion tokens

```css
--ease-out: cubic-bezier(.25, .46, .45, .94);
--dur-fast: 200ms;  --dur-base: 400ms;  --dur-slow: 800ms;
```

Reveal animations run `800ms` (see `10-ANIMATIONS.md`).

---

## 8. Z-index

```css
--z-base: 1;      /* content */
--z-header: 11;   /* #site-header — the theme really sets z-index: 11 */
--z-dropdown: 100;
--z-modal: 1000;  /* booking modal / overlay menu */
```
