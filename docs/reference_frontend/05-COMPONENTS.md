# 05 — Components

Anatomy + real CSS for every reusable block. Selectors on the left are the
archive's (Elementor/theme) names — use them only as a lookup key when comparing
against `reference-singlefile/`.

---

## 1. Button — primary pill

Archive: `a.gem-button`, home “MAKE AN APPOINMENT”.

| Property | Value |
|----------|-------|
| height / line-height | `50px` |
| font | `19px`, weight 400, `letter-spacing: 1px` |
| padding | horizontal `~40px` (text fixed 50px line box) |
| background | `#0389DE` |
| color | `#FFFFFF` |
| radius | `23px` |
| hover | `#00AFF0` background, no size change |
| focus | `2px` ring `#0389DE4D` |

```css
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  height: 50px; padding: 0 40px; border: 0; border-radius: 23px;
  background: #0389DE; color: #fff; text-decoration: none;
  font: 400 19px/50px 'Plus Jakarta Sans', sans-serif; letter-spacing: 1px;
  transition: background 200ms ease;
}
.btn:hover { background: #00AFF0; }
.btn:focus-visible { outline: 2px solid #0389DE4D; outline-offset: 2px; }
```

### Ghost / secondary button

Home “Choose a doctor”: `background: #F4F6F7`, `color: #000`,
`border: 0.8px solid #000`, `radius: 20px`, `padding: 13px 60px 15px 30px`,
`16px/600`, arrow icon on the right.

### Small pill (card CTA)

“Make an appoinment” inside cards: `14px/40px`, `radius: 20px`,
`background: #0389DE`, `color: #fff`, height `38px`.

---

## 2. Header

* Height `104px`, padding `0 45px`, `z-index: 11`.
* Structure: `logo` → `phone` → `nav` → `cta pill` → `menu-toggle` (mobile).
* Nav link: `19px/600`, `line-height: 30px`, color `#3C3950`, hover `#0389DE`.
* Dropdown (Doctors/About/Team): panel `background: #fff`,
  `box-shadow: 0 0 20px rgba(0,0,0,.07)`, `radius: 10px`, links `16px/600`,
  `padding: 12px 20px`.

---

## 3. Service card (wrapbox)

Archive: `.gem-wrapbox.gem-wrapbox-default`, 24 instances on home.

```
┌───────────────────────────┐
│  [icon 40px, #0389DE]     │
│  Title (h5 19/26 600)     │
│  Excerpt (14px, #99A9B9)  │
│  → link                   │
└───────────────────────────┘
```

| Property | Value |
|----------|-------|
| background | `#FFFFFF` (on `#F0F3F2` band: `#FFFFFF` cards) |
| radius | `20px` |
| padding | `30–40px` |
| shadow | `0 0 20px rgba(0,0,0,.07)` on hover only, or none |
| icon | `40×40`, accent color, icon font |
| hover | icon translate `-4px` / card `translateY(-4px)` 200ms |

---

## 4. Doctor card

* Portrait `3:4`, radius `20px`, `object-fit: cover`; hover: slight zoom `1.04`.
* Name: `19px/26px`, 600, `#3C3950`.
* Specialty: `14px/21.875px`, `#99A9B9`.
* Socials: 3 circles `32px`, background `#F0F3F2`, icon `#5F727F`,
  hover background `#0389DE`, icon `#fff`.
* Link wrapping the whole card.

---

## 5. Testimonial card

* Background `#F4F6F7`, radius `20px`, padding `35px 30px 40px`.
* Quote text `16px/25px`, `#5F727F`.
* Author row: avatar `50%` `48px`, name `19px/600`, role `14px`.
* Slider: 3 visible at 1440, 1 at ≤767, arrows `40px` circles,
  dots hidden (see `11-INTERACTIONS.md`).

---

## 6. Stat / counter block

```
2,325+             💙 Years of Experience
```

* Number: `50px/69px` 600 (`title-h1`) — sometimes `80px` in the page CSS.
* Label: `14px`, `#99A9B9`, uppercase with `letter-spacing: 2px`.
* Layout: 2×2 or 1×4 grid, gap `30px`, divider `0.8px #DFE5E8` between rows on
  some pages.

---

## 7. FAQ accordion

```html
<div class="accordion">
  <button class="accordion__head" aria-expanded="false">
    <span class="accordion__title">Question</span>
    <span class="accordion__icon" aria-hidden="true">+</span>
  </button>
  <div class="accordion__body" hidden><p>Answer</p></div>
</div>
```

| Property | Value |
|----------|-------|
| item border-bottom | `1px solid #DFE5E8` |
| head padding | `20px 0` |
| title | `19px/26px` 600, `#3C3950`; open → `#0389DE` |
| icon | `24px` circle, turns `−` when open |
| body padding | `0 0 20px`, text `16px/25px`, `#5F727F` |
| motion | height auto animation `300ms` ease-out |

On the home page the accordion is grouped (2 groups of 4–6 items).

---

## 8. Booking modal / form

Triggered by every “MAKE AN APPOINMENT” / “Book Online” CTA.

```
┌──────────────────────────┐
│  Book Dentail Appointment│  ← title-h3 (28px/600)
│  We Are open and Welcoming Patients
│  [Name]  [Email]         │
│  [Phone] [Department ▾]  │
│  [ Date ]   [ Time ]     │
│  [        Submit       ] │  ← blue pill
└──────────────────────────┘
```

| Field | Spec |
|-------|------|
| height | `48px` |
| radius | `20px` |
| border | `1px solid #DFE5E8` |
| focus | border `#0389DE` + ring `#0389DE4D` |
| placeholder | `#99A9B5`, `14px` |
| label | `14px`, `#5F727F`, above the field |
| error | border `#F44336`, message `14px` `#F44336` |
| submit | primary pill, full width on mobile |
| backdrop | `rgba(24,24,40,.6)`, panel `#fff`, radius `20px`, padding `40px` |
| close | `40px` circle, top-right |

The archive's form inputs are native `<input>`/`<textarea>` with theme classes;
there are 16 inputs on the home page (booking + newsletter + contact strip).

---

## 9. Blog card

```
[image 16:10 radius 20]
[date chip  #0389DE  radius 5 12px]
Title (title-h4 24/38 600)
Excerpt (16/25 #5F727F, 3 lines clamp)
Read more →
```

Hover: image `scale(1.03)`, title color `#0389DE`.

---

## 10. Breadcrumb

`Our Team / Dr. Anna Cullen` — `14px`, separators `/`, current item `#3C3950`,
parents `#99A9B9` with hover `#0389DE`.

---

## 11. Iconography

Theme icons are font-based:

| Font family | Faces | Use |
|-------------|-------|-----|
| `thegem-icons` | 1 | UI icons (arrows, play, phone, mail) |
| `thegem-socials` | 1 | social glyphs in footer/cards |
| `ElegantIcons` | 2 | decorative line icons |
| `MaterialDesignIcons` | 2 | utility icons (`mdi-checkbox-blank-circle` used 16×) |
| `swiper-icons` | 1 | slider arrows |

In a rebuild prefer an SVG icon set (Lucide/Heroicons) matched to the same
optical weight (1.5–2 px strokes on a 24px grid); the archive's glyphs are
outline-style, not solid.

---

## 12. Component checklist

- [ ] Primary pill button (+ hover/focus/disabled)
- [ ] Ghost button with arrow
- [ ] Small card pill
- [ ] Header (desktop + mobile overlay)
- [ ] Dropdown menu
- [ ] Service card
- [ ] Doctor card
- [ ] Testimonial card + slider controls
- [ ] Stat block
- [ ] Accordion item + group
- [ ] Booking form + modal shell
- [ ] Newsletter input row
- [ ] Blog card
- [ ] Breadcrumb
- [ ] Footer columns + socials
- [ ] Pagination / load-more (archive pages)
- [ ] Cookie/infobar? — none present in the archive
