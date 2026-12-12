# 07 — Content Inventory

Copy-paste ready content taken from the archive. Typo rule: the template itself
contains typos (`Appoinment`, `Dentail`, `Dentist Team to Serve You`) — keep them
only if you want a 1:1 clone; a real product should fix them.

---

## 1. Global

| Key | Value |
|-----|-------|
| Site name | **Dental Care** (document `<title>`: “Dental Care”) |
| Brand line | **SMILECARE DENTAL** — “WELCOME TO SMILECARE DENTAL” hero eyebrow |
| Phone | `+1 916-875-2235` (`tel:` link, 7 occurrences on home) |
| Email | `thegem@example.com` (placeholder from the theme) |
| Address | `908 New Hampshire, Avenue #100, Washington` |
| Opening hours | `Monday & Tuesday 8:00 – 17:00` · `Wednesday & Friday 8:00 – 16:00` · `Saturday & Sunday – Closed` |
| Primary CTA | `MAKE AN APPOINMENT` |
| Secondary CTA | `Book Online` · `Book Dentail Appointment` · `Choose a doctor` |

---

## 2. Navigation (primary menu)

Top level, in order:

```
Services
Doctors        ▸ Doctors Grid, Doctor Single Page
About          ▸ About Us
Team           ▸ Our Team
FAQ
Contact        ▸ Contact Us
```

* `Doctors Grid` → `/doctors-grid/`, `About Us` → `/about-us/`,
  `Our Team` → `/our-team/`, `FAQ` → `/faq/`, `Contact Us` → `/contact/`.
* Desired rebuild: `Services → /our-services/`, `Doctors → /our-team/` or
  `/doctors-grid/`, `About → /about-us/`, `Team → /our-team/`, `FAQ → /faq/`,
  `Contact → /contact/`.

## 3. Services (8 cards, identical set on home and `/our-services/`)

1. Dental Implants
2. General Dentistry
3. Cleaning Prevention
4. Tooth Extractions
5. Pediatric Dentistry
6. Teeth Alignment
7. Oral Hygiene
8. Cosmetic Dentistry

Each card: icon, title, 1–2 sentence excerpt (theme lorem ipsum), link.

---

## 4. Doctors (21 profiles)

Specialty per doctor — inferred from `/teams/*` membership; verify against the
profile page before shipping.

| Doctor | Profile slug | Specialty (verify) |
|--------|--------------|--------------------|
| Dr. Addison Ariel | `dr-addison-ariel` | Dentist |
| Dr. Anna Cullen | `dr-anna-cullen` | Dentist |
| Dr. Daniel Groff | `dr-daniel-groff` | Cardiologist |
| Dr. Emily Penton | `dr-emily-penton` | Dermatologist |
| Dr. Emma Morgan | `dr-emma-morgan` | Dentist |
| Dr. Emma Smiths | `dr-emma-smiths` | Dentist |
| Dr. Eva Norwood | `dr-eva-norwood` | Endocrinologist |
| Dr. Evelyn Kenner | `dr-evelyn-kenner` | Psychiatrist |
| Dr. Henry Brown | `dr-henry-brown` | Dentist |
| Dr. Janice Hughes | `dr-janice-hughes` | Dermatologist |
| Dr. Liam Emerson | `dr-liam-emerson` | Dentist |
| Dr. Logan Anderson | `dr-logan-anderson` | Urologist |
| Dr. Logan Rayner | `dr-logan-rayner` | Cardiologist |
| Dr. Marya Smith | `dr-marya-smith` | Dentist |
| Dr. Mason Safford | `dr-mason-safford` | Endocrinologist |
| Dr. Michael Dekker | `dr-michael-dekker` | Psychiatrist |
| Dr. Oliver Adelman | `dr-oliver-adelman` | Dentist |
| Dr. Oliver Prescott | `dr-oliver-prescott` | Dermatologist |
| Dr. Sarah Smith | `dr-sarah-smith` | Dentist |
| Dr. Tom Anderson | `dr-tom-anderson` | Urologist |
| Dr. William Felder | `dr-william-felder` | Cardiologist |

Doctors visible on the home page team grid: **Liam Emerson, Eva Norwood,
Mason Safford, Anna Cullen** (+1 cut off by the slider).

---

## 5. Team categories (6)

| Title | Route | Doctor count (archive) |
|-------|-------|------------------------|
| Cardiologist | `/teams/cardiologist/` | 3 |
| Dentist | `/teams/dentist/` | 11 |
| Dermatologist | `/teams/dermatologist/` | 3 |
| Endocrinologist | `/teams/endocrinologist/` | 2 |
| Psychiatrist | `/teams/psychiatrist/` | 2 |
| Urologist | `/teams/urologist/` | 18 files → verify |

---

## 6. Blog posts

| Title | Slug | Category | Tags |
|-------|------|----------|------|
| Keeping Your Teeth Healthy | — (home teaser) | Dental | dental, medical |
| Awareness about oral diseases: signs, symptoms, prevention | `awareness-about-oral-diseases-signs-symptoms-prevention` | Dental | dental, medical |
| Oral Cancer Awareness: Signs, Symptoms, Prevention | `oral-cancer-awareness-signs-symptoms-prevention` | Dental | dental, doctor |
| The Dos and Don’ts of Teeth Whitening: Expert Advice | `the-dos-and-donts-of-teeth-whitening-expert-advice` | Dental | dental |

Author archive: **John Doe** → `/author/admin/`.
Dates seen in archive titles: `2024/08/21`, `2024/08/23`.

---

## 7. Home section copy (verbatim)

| Section | Text |
|---------|------|
| Hero eyebrow | `WELCOME TO SMILECARE DENTAL` |
| Hero display | `Dental Care` |
| Hero lead | `Lorem ipsum dolor sit amet consectetur adipiscing elit. Curabitur tempus nisi ut ante tincidunt, quis luctus nisl dictum` |
| Services H | `Lorem ipsum dolor sit amet, consectetur adipiscing elit.` (placeholder — replace with a real statement) |
| Team H | `Dentist Team to Serve You` |
| Statement H | `Creating Beautiful Smiles Every Day` |
| Stats | `2,325+` · `Years of Experience` · `Happy Clients` · `Beautiful Smile Since 2008` |
| Testimonials H | `Review From Our Clients` |
| Booking H | `Book Dentail Appointment` |
| Booking sub | `We Are open and Welcoming Patients` |
| Blog H | `Latest News from Our Blog` |
| FAQ H | `Frequently Asked Question` |
| Contact strip | `Get in Touch with Us Today: +1 916-875-2235` |

Most body paragraphs are theme lorem ipsum. Replace them; keep the **structure**
(2–3 lines of lead, 1 eyebrow, 1 display word, 1 CTA).

---

## 8. CTA inventory

| Label | Where | Style |
|-------|-------|-------|
| `MAKE AN APPOINMENT` | header pill, bands | primary pill |
| `Choose a doctor` | home team, doctors grid | ghost button + arrow |
| `Make an appoinment` | doctor/post cards | small pill |
| `Book Online` | booking band | primary pill |
| `Read more` | blog cards | text link with arrow |
| `View profile` | doctor cards | text link |
| `See all doctors` | team teaser | text link |

---

## 9. Footer content

* Column 1: logo + `Dental Care` + short blurb (`Lorem ipsum…`).
* Column 2: **Opening Hours** — the 3 lines above.
* Column 3: links (Services, Doctors, About, FAQ, Contact).
* Column 4: socials (Facebook, Twitter/X, Instagram, LinkedIn, YouTube).
* Bottom: `© 2026 Dental Care. All rights reserved.` + privacy links.

---

## 10. Form fields

| Form | Fields |
|------|--------|
| Booking (modal) | Name*, Email*, Phone, Department (select: 8 services), Date, Time, Message |
| Contact page | Name*, Email*, Phone, Message* |
| Newsletter strip | Email |

Required fields are marked with `*` in `#F44336`.
