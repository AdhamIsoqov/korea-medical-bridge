# 02 — Page Templates

Five distinct templates cover all 46 routes. Build these, and every page falls out
of them.

---

## A. `home` — `/` (`index.html`)

Elementor page, 250 `.elementor-element` nodes, body height **6052 px** at 1440.
Section band measured top→bottom (top of the viewport = 0):

| Order | top (px) | height | section padding | heading in band |
|-------|----------|--------|-----------------|-----------------|
| 1 | 104 | 761 | `0 50px 120px` | “WELCOME TO SMILECARE DENTAL” |
| 2 | 864 | 773 | `0 50px 100px` | services grid (“Dental Implants”) |
| 3 | 1637 | 814 | `0 50px 110px` | “Dentist Team to Serve You” |
| 4 | 2452 | 922 | `0 50px 120px` | “Creating Beautiful Smiles Every Day” |
| 5 | 3374 | 480 | `0 50px 120px` | “Review From Our Clients” |
| 6 | 3854 | 908 | `0 50px 120px` | “Book Dentail Appointment” |
| 7 | 4762 | 438 | `0 50px 110px` | “Latest News from Our Blog” |
| 8 | 5199 | 226 | `0 50px` | contact strip |
| 9 | 5425 | 627 | `100px 50px 0` | about/closing band |

Header occupies the first **104 px** (`#site-header`, position `relative`).

Block order inside the page (as rendered):

1. **Header** (104 px) — logo left, phone + menu, “MAKE AN APPOINMENT” pill.
2. **Hero** — split layout: left copy (`WELCOME TO SMILECARE DENTAL` over
   `Dental Care` at `110px/100px`, weight 600), right portrait image card
   `443×217` with `35px 30px 40px` padding and rounded corners.
3. **Services grid** — 8 service cards (Dental Implants, General Dentistry,
   Cleaning Prevention, Tooth Extractions, Pediatric Dentistry, Teeth Alignment,
   Oral Hygiene, Cosmetic Dentistry) as wrapboxes with icon + title + excerpt.
4. **Doctor team** — “Dentist Team to Serve You”, 5–6 doctor cards, “Choose a
   doctor” ghost button.
5. **About / statistics** — “Creating Beautiful Smiles Every Day”, counters
   (`2,325+`, `Years of Experience`, `Happy Clients`, `Beautiful Smile Since 2008`).
6. **Video/testimonial band** — image background `url(data:image/jpeg…)`,
   overlaid quote/play.
7. **Testimonials** — “Review From Our Clients”, 3 swiper slides.
8. **Booking** — “Book Dentail Appointment” + “We Are open and Welcoming
   Patients”, form/CTA panel.
9. **Blog** — “Latest News from Our Blog”, 3 post cards.
10. **FAQ** — “Frequently Asked Question”, accordion (2 accordion groups).
11. **Contact strip** — “Get in Touch with Us Today: +1 916-875-2235”.
12. **Footer band** — logo, short blurb, links, opening hours.

Interactive widgets present on this page: **86** animated nodes, **16** form
inputs, **2** accordions, **2** overlay/modal containers, **3** sticky elements.

---

## B. `content` — About / Services / FAQ / Contact

Same shell as home (header + hero + stacked bands + footer). What changes is the
band list:

| Page | Bands |
|------|-------|
| `about-us` | hero → intro text + image → “why us” icon list (4 items) → stats → team teaser → CTA band |
| `our-services` | hero → service wrapbox grid (8) → process/infobox steps → pricing/info panel → CTA |
| `faq` | hero → accordion (single group, ~8 questions) → contact CTA |
| `contact` | hero → 2-col: address/phone/hours + form (name, email, phone, message) → map embed → footer |

Contact form markup: `form`, 16 inputs across the page; labels are
`text-body-tiny` (`14px/21.875px`), inputs are full-width with `0.8px` borders.

---

## C. `grid` / `grid-filter` — Our Team, Doctors Grid

```
hero (title + subtitle)
filter bar  ->  [specialty tabs] [search input] [view toggle]
card grid   ->  3 columns @1440, 2 @1024, 1 @<768
CTA band
footer
```

* Card = portrait photo (rounded `20–45px`), name (`title-h5` 19px/600), specialty
  (`text-body-tiny` 14px, `#99A9B9`), 3 social icons, “View profile” link.
* `doctors-grid.html` adds a sidebar-ish filter column and a “Choose a doctor”
  button (`#F4F6F7` bg, `20px` radius, `0.8px` border).
* `teams_*` pages are the same grid pre-filtered by specialty; the title is the
  specialty name.

---

## D. `doctor-profile` — 21 pages

```
hero: breadcrumb "Our Team / {specialty}" + name (title-h1 50px)
2-col:  portrait card (left, ~485px wide)  |  position, bio paragraphs, facts list
info row: phone / email / socials / working hours
appointment CTA (blue pill, full-width band)
FAQ accordion (3–4 items)
"related doctors" 3-card grid
footer
```

Measured on the doctor pages: left column `485 px` wide at 1440, portrait card
`padding: 0`, photo corners `20px`, body copy `16px/25px`.

---

## E. `blog-archive` and `blog-post`

```
ARCHIVE (2024, 2024/08, 2024/08/21, category, tag, author)
  hero "2024" / "August 2024" / "Dental"
  post list: 3 columns, card = image (16:10, radius 20), date chip, title (title-h4),
             excerpt (text-body), "Read more" link
  pagination / "load more"

SINGLE POST
  hero: category chip + date + title (title-h1 50px, up to 2 lines)
  cover image band (full-bleed inside container, radius 20)
  article body: max-width ~760px, 16px/25px, h2 = title-h2 36px/53px,
                blockquote with #0389DE left rule, lists with 25px line-height
  share row + tags row + author box
  prev/next post cards
  footer
```

Post pages embed **18 images** on average and 9 `@font-face` blocks; nothing in
the article body uses custom JS beyond the theme's reveal effects.
