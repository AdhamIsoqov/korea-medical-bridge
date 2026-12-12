# 10 — Animations

The theme's motion language is **quiet**: elements fade/slide in once when they
enter the viewport, images scale slightly on hover, and nothing loops. There are
no parallax layers, no lottie files, and one marquee-free hero.

---

## 1. Tokens

```css
--ease-out: cubic-bezier(.25, .46, .45, .94);
--ease-in-out: cubic-bezier(.6, 0, .4, 1);
--dur-fast: 200ms;   /* hover colours, icon nudge */
--dur-base: 400ms;   /* dropdowns, modal */
--dur-reveal: 800ms; /* scroll reveal */
--stagger: 80ms;     /* list items */
```

---

## 2. Scroll reveal (dominant effect)

Archive evidence: **86** nodes carry `gem-anim` / `data-anim` / `thegem-animated`
classes on the home page.

Behaviour: element starts `opacity: 0; translateY(30px)`, then when it crosses
`IntersectionObserver` threshold `0.15` it becomes `opacity: 1; translateY(0)` in
`800ms` `--ease-out`. Children in a list stagger by `80ms`.

```css
[data-reveal] { opacity: 0; transform: translateY(30px); transition: opacity 800ms var(--ease-out), transform 800ms var(--ease-out); }
[data-reveal].is-visible { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) {
  [data-reveal] { opacity: 1; transform: none; transition: none; }
}
```

```js
const io = new IntersectionObserver((es) => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
}), { threshold: 0.15 });
document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
```

Variants seen: `fade-up` (default), `fade` (no translation), `fade-left/right`
(`±40px` X), used on about/team bands.

---

## 3. Split-text / animated headings

Archive class `.thegem-animated-heading` and `.thegem-heading` — large headings
are split per word and lifted on mount:

```
word:  translateY(100%) → 0
delay: index * 60ms, total 700ms, ease-out
mask : overflow hidden per line
```

Apply to the hero display (`Dental Care`) and section H2s only — using it
everywhere becomes noisy.

---

## 4. Hover states

| Element | Effect | Duration |
|---------|--------|----------|
| Primary pill | background `#0389DE → #00AFF0` | 200ms |
| Ghost button | border `#000 → #0389DE`, text `#0389DE` | 200ms |
| Nav link | colour → `#0389DE` | 200ms |
| Service card | `translateY(-4px)` + icon `translateY(-4px)` | 200ms |
| Doctor portrait | `scale(1.04)` inside `overflow: hidden` | 400ms |
| Blog card image | `scale(1.03)`, title → `#0389DE` | 300ms |
| Social circle | background `#F0F3F2 → #0389DE`, icon → `#fff` | 200ms |
| Link with arrow | arrow `translateX(4px)` | 200ms |

All guarded with `@media (hover: hover) and (pointer: fine)`.

---

## 5. Counters

Stats (`2,325+`) animate from `0` to the target on first view:
`1200ms`, ease-out-cubic, numbers formatted with a thousands separator. Labels
appear with the same reveal as the surrounding band.

---

## 6. Header transitions

* Shrink on scroll: `104px → 72px`, logo scales to `0.8`, transition `300ms`.
* Dropdown: `opacity 0→1`, `translateY(-8px)→0`, `300ms`.
* Mobile overlay menu: full-screen `#fff` panel, `clip-path` or
  `translateX(100%)→0`, `400ms`; body scroll locked; links stagger `60ms`.

---

## 7. Slider motion

* Autoplay **off** on the testimonials slider (arrows + drag).
* Slide transition `600ms` ease-in-out, crossfade optional.
* Arrows: `background #F4F6F7 → #0389DE`, icon `#5F727F → #fff`.

---

## 8. Modal motion

Backdrop `rgba(24,24,40,0) → .6` in `200ms`; panel `scale(.96) opacity 0 →
1` in `300ms` ease-out. Reverse on close, `200ms`. Focus trapped, `Esc` closes.

---

## 9. Page transitions

The original is a classic multi-page site with no transition — full reload.
If you build an SPA, keep it understated: `150ms` cross-fade, no slide, because
the pages share an identical header and the content bands are heavy.

---

## 10. Do-nots

* No bouncing/elastic easings — the brand reads calm and clinical.
* No infinite loops (no marquees on this template).
* No animate on every scroll re-entry — reveal once.
* Respect `prefers-reduced-motion` everywhere; disable reveal, counters and
  split text, keep hover colour changes.
