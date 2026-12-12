# 01 — Site Map

46 archived routes, grouped by template. `slug.html` is the file in
[`../reference-singlefile/`](../reference-singlefile).

## Core pages (top-level)

| # | Route | Slug file | Template | Notes |
|---|-------|-----------|----------|-------|
| 1 | `/` | `index.html` | `home` | Landing page, all marketing sections |
| 2 | `/about-us/` | `about-us.html` | `content` | Story, team intro, values |
| 3 | `/our-services/` | `our-services.html` | `content` | Service grid + CTA |
| 4 | `/doctors-grid/` | `doctors-grid.html` | `grid-filter` | All doctors with filters |
| 5 | `/team/` → `/our-team/` | `our-team.html` | `grid` | Doctors/team listing |
| 6 | `/faq/` | `faq.html` | `content` | Accordion of questions |
| 7 | `/contact/` | `contact.html` | `content+form` | Address, form, map |
| 8 | `/2024/` | `2024.html` | `blog-archive` | Blog archive (year) |
| 9 | `/2024/08/` | `2024_08.html` | `blog-archive` | Month archive |
| 10 | `/2024/08/21/` | `2024_08_21.html` | `blog-archive` | Day archive |
| 11 | `/2024/08/23/` | `2024_08_23.html` | `blog-archive` | Day archive |

## Blog posts (single)

| # | Route | Slug file | Title |
|---|-------|-----------|-------|
| 12 | `/awareness-about-oral-diseases-signs-symptoms-prevention/` | `awareness-about-oral-diseases-signs-symptoms-prevention.html` | Awareness about oral diseases: signs, symptoms, prevention |
| 13 | `/oral-cancer-awareness-signs-symptoms-prevention/` | `oral-cancer-awareness-signs-symptoms-prevention.html` | Oral Cancer Awareness: Signs, Symptoms, Prevention |
| 14 | `/the-dos-and-donts-of-teeth-whitening-expert-advice/` | `the-dos-and-donts-of-teeth-whitening-expert-advice.html` | The Dos and Don’ts of Teeth Whitening: Expert Advice |

The post that appears as **“Keeping Your Teeth Healthy”** on the home page is the
same single-post template; the archive shows it through the home/archive pages.

## Taxonomy & author

| # | Route | Slug file | Template |
|---|-------|-----------|----------|
| 15 | `/category/dental/` | `category_dental.html` | `blog-archive` |
| 16 | `/tag/dental/` | `tag_dental.html` | `blog-archive` |
| 17 | `/tag/doctor/` | `tag_doctor.html` | `blog-archive` |
| 18 | `/tag/medical/` | `tag_medical.html` | `blog-archive` |
| 19 | `/author/admin/` | `author_admin.html` | `blog-archive` |

## Team categories

| # | Route | Slug file |
|---|-------|-----------|
| 20 | `/teams/cardiologist/` | `teams_cardiologist.html` |
| 21 | `/teams/dentist/` | `teams_dentist.html` |
| 22 | `/teams/dermatologist/` | `teams_dermatologist.html` |
| 23 | `/teams/endocrinologist/` | `teams_endocrinologist.html` |
| 24 | `/teams/psychiatrist/` | `teams_psychiatrist.html` |
| 25 | `/teams/urologist/` | `teams_urologist.html` |

## Doctor profiles (single, 21 pages)

All share one template (`doctor-profile`): hero portrait, name/position,
biography column, appointment CTA, FAQ block, related doctors.

| Doctor | Slug file |
|--------|-----------|
| Dr. Addison Ariel | `team-person_dr-addison-ariel.html` |
| Dr. Anna Cullen | `team-person_dr-anna-cullen.html` |
| Dr. Daniel Groff | `team-person_dr-daniel-groff.html` |
| Dr. Emily Penton | `team-person_dr-emily-penton.html` |
| Dr. Emma Morgan | `team-person_dr-emma-morgan.html` |
| Dr. Emma Smiths | `team-person_dr-emma-smiths.html` |
| Dr. Eva Norwood | `team-person_dr-eva-norwood.html` |
| Dr. Evelyn Kenner | `team-person_dr-evelyn-kenner.html` |
| Dr. Henry Brown | `team-person_dr-henry-brown.html` |
| Dr. Janice Hughes | `team-person_dr-janice-hughes.html` |
| Dr. Liam Emerson | `team-person_dr-liam-emerson.html` |
| Dr. Logan Anderson | `team-person_dr-logan-anderson.html` |
| Dr. Logan Rayner | `team-person_dr-logan-rayner.html` |
| Dr. Marya Smith | `team-person_dr-marya-smith.html` |
| Dr. Mason Safford | `team-person_dr-mason-safford.html` |
| Dr. Michael Dekker | `team-person_dr-michael-dekker.html` |
| Dr. Oliver Adelman | `team-person_dr-oliver-adelman.html` |
| Dr. Oliver Prescott | `team-person_dr-oliver-prescott.html` |
| Dr. Sarah Smith | `team-person_dr-sarah-smith.html` |
| Dr. Tom Anderson | `team-person_dr-tom-anderson.html` |
| Dr. William Felder | `team-person_dr-william-felder.html` |

## Route → component map for a new app

```
/                       HomePage
/about-us/              AboutPage
/our-services/          ServicesPage
/doctors-grid/          DoctorsGridPage          (filters: specialty, name)
/our-team/              TeamPage                 (category cards)
/teams/:specialty/      TeamCategoryPage         (6 static routes)
/team-person/:slug/     DoctorProfilePage        (21 static routes)
/faq/                   FaqPage
/contact/               ContactPage
/:year/  /:year/:month/ /:year/:month/:day/
/category/:slug/ /tag/:slug/ /author/:slug/       BlogArchivePage
/:post-slug/            BlogPostPage
```

Blog URLs are flat (`/awareness-about-…/`), so post slugs must be distinguished
from the reserved routes above — keep a generated `routes.json` or a slug index.
