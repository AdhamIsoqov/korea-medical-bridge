# 06 — Page Specs

Per-route section outline, in render order. Use together with
`02-PAGE_TEMPLATES.md` (templates) and `07-CONTENT_INVENTORY.md` (copy).

Legend: **H** = `title-h1/h2` heading, **P** = paragraph, **CTA** = call to action,
**IMG** = image band, **GRID** = repeating card grid.

---

## `/` — Home (`index.html`)

1. **Header** — logo · phone `+1 916-875-2235` · nav · CTA pill.
2. **Hero** — eyebrow “WELCOME TO SMILECARE DENTAL”, display “Dental Care”
   (`110/100`), lead paragraph, CTA, portrait card `443×217`.
3. **Services** — H “Lorem ipsum dolor sit amet, consectetur adipiscing elit.”
   + GRID 8 service cards (icon, title, excerpt).
4. **Team** — H “Dentist Team to Serve You”, GRID 5 doctor cards, ghost CTA
   “Choose a doctor”.
5. **Statement / about** — H “Creating Beautiful Smiles Every Day”, P, IMG.
6. **Stats** — `2,325+` · “Years of Experience” · `Happy Clients` ·
   “Beautiful Smile Since 2008”.
7. **Video band** — background photo, centred play button, quote overlay.
8. **Testimonials** — H “Review From Our Clients”, 3-slide slider.
9. **Booking** — H “Book Dentail Appointment” + P “We Are open and Welcoming
   Patients” + form (name, email, phone, date, time, message).
10. **Blog** — H “Latest News from Our Blog”, GRID 3 post cards.
11. **FAQ** — H “Frequently Asked Question”, accordion (2 groups).
12. **Contact strip** — “Get in Touch with Us Today: +1 916-875-2235”.
13. **Footer** — blurb, Opening Hours, links, socials.

---

## `/about-us/` (`about-us.html`)

1. Hero: H “About Us” + breadcrumb + intro P.
2. Two-column: story P ×3 | IMG (radius 20).
3. Icon list — 4 items (`gem-infobox-icon-horizontal-left`): icon, title, text.
4. Stats band (same 4 numbers as home).
5. Team teaser — GRID 3 doctor cards + “See all doctors”.
6. CTA band on `#0389DE`: “MAKE AN APPOINMENT”.
7. Footer.

---

## `/our-services/` (`our-services.html`)

1. Hero H “Our Services”.
2. GRID 8 service wrapboxes (same as home, larger descriptions).
3. Process infobox — 3–4 steps, numbered circles `45px`.
4. Pricing/info panel — `#F0F3F2` band, list with check icons.
5. CTA band + footer.

---

## `/doctors-grid/` (`doctors-grid.html`)

1. Hero H “Doctors Grid” + subtitle.
2. Filter bar: specialty tabs (All, Dentist, Cardiologist, Dermatologist,
   Endocrinologist, Psychiatrist, Urologist) · search input · sort.
3. GRID doctor cards (`4.32 MB` page, densest card layout on the site).
4. “Choose a doctor” CTA row.
5. Footer.

Filtering is client-side in the original (Elementor + theme JS); replicate with
local state.

---

## `/our-team/` (`our-team.html`)

1. Hero H “Our Team”.
2. Specialty cards GRID (6): Cardiologist, Dentist, Dermatologist,
   Endocrinologist, Psychiatrist, Urologist — each links to `/teams/{slug}/`.
3. Doctor GRID (all 21) optional “all doctors” section.
4. Footer.

## `/teams/{specialty}/` (`teams_*.html` — 6 files)

1. Hero H = specialty name + breadcrumb “Our Team / Dentist”.
2. Description P (1 paragraph).
3. GRID doctor cards filtered by specialty.
4. CTA + footer.

Specialties and their doctors → `07-CONTENT_INVENTORY.md`.

---

## `/team-person/{slug}/` (`team-person_*.html` — 21 files)

1. Breadcrumb “Our Team / {specialty}” + H = doctor name.
2. Two-column: portrait card `485px` | position + bio P ×2 + facts list
   (Experience, Patients, Education…).
3. Contact row: phone, email, socials, working hours.
4. Blue CTA band “MAKE AN APPOINMENT”.
5. FAQ accordion (3–4 items).
6. “Related doctors” GRID 3.
7. Footer.

---

## `/faq/` (`faq.html`)

1. Hero H “Frequently Asked Question(s)” + subtitle.
2. Accordion with ~8 questions (single group), first item open.
3. “Still have questions?” CTA → `/contact/`.
4. Footer.

---

## `/contact/` (`contact.html`)

1. Hero H “Contact Us”.
2. Two-column: address block (icon rows: address, phone, email, hours) | form
   (Name*, Email*, Phone, Message*, submit pill). `*` in `#F44336`.
3. Map embed band (iframe or static image) full container width.
4. Socials row.
5. Footer.

---

## Blog archive (`2024.html`, `2024_08.html`, `2024_08_21.html`, `2024_08_23.html`, `category_*.html`, `tag_*.html`, `author_*.html`)

1. Hero H = archive title (`2024`, `August 2024`, `August 21, 2024`,
   `Dental`, `doctor`, `medical`, `John Doe`).
2. Post list GRID 3: blog card (image, date chip, title, excerpt, read more).
3. Pagination (“Older posts”).
4. Sidebar optional: categories, tags, recent posts.
5. Footer.

## Blog post (3 files + “Keeping Your Teeth Healthy”)

1. Hero: category chip, date, H `title-h1` (up to 2 lines), author row.
2. Cover IMG (radius 20).
3. Article body `16/25`, max-width ~`760px`, H2 `36/53`, blockquote with
   `#0389DE` 3px left rule, lists `16/25` with `15px` gaps.
4. Share row (socials circles) + tag chips.
5. Author box: avatar `50%`, name, bio.
6. Prev/next post GRID 2.
7. Footer.

Post pages contain ~18 images and 25 `<script>` tags in the archive — the
visual content is what matters, not the JS.
