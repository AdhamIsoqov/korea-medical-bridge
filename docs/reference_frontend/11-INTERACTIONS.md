# 11 — Interactions

Behaviour spec for every interactive element. "Archive" notes say where to check
the original in `reference-singlefile/`.

---

## 1. Header navigation

* Desktop: 6 top-level items, 3 with dropdowns (`Doctors`, `About`, `Team`).
  Dropdown opens on click **and** on hover after `120ms`; closes on `Esc`, on
  outside click, on focus-out.
* Active item: colour `#0389DE` + `2px` underline offset `8px`.
* Mobile (`≤991px`): hamburger `.menu-toggle` opens a full-screen overlay;
  `body` gets `overflow: hidden`; links stagger in `60ms`; close button top-right.
* Scroll: after `80px` the header shrinks (`104 → 72`) and gains
  `background: #fff` + `box-shadow: 0 0 20px rgba(0,0,0,.07)`.
* Skip link (`#content`) is the first focusable element.

---

## 2. Primary CTAs

| CTA | Action |
|-----|--------|
| `MAKE AN APPOINMENT`, `Book Online`, card `Make an appoinment` | open booking modal (no page change) |
| `Choose a doctor` | scroll to team grid / `/doctors-grid/` |
| `Read more`, card body | navigate to the post |
| `View profile` | navigate to `/team-person/{slug}/` |
| Phone number | `tel:+19168752235` |

Booking modal can also be a route (`/contact/#book`) if you prefer deep links —
keep the same fields either way.

---

## 3. Booking form

```
on submit
  ├─ validate name / email / phone / date (client)
  ├─ invalid  → inline error under the field, focus the first one, no close
  └─ valid    → POST, disable button + spinner, success panel
                ("Thank you! We will contact you shortly.")
```

* Date input: no past dates (`min = today`).
* Time input: 30-minute steps within opening hours (Mon–Tue `8–17`,
  Wed & Fri `8–16`, Sat–Sun closed) — disable the submit on closed days.
* Email pattern `^[^@\s]+@[^@\s]+\.[a-z]{2,}$`.
* Phone: optional, `+1` prefix hint.
* Error colour `#F44336`, border `#F44336`, message `14px`.
* Success state replaces the form with a check icon + message; `Esc` closes.

---

## 4. Doctors grid filtering

Archive: `/doctors-grid/`.

* Specialty tab row: `All · Dentist · Cardiologist · Dermatologist ·
  Endocrinologist · Psychiatrist · Urologist` — tab `19px/600`, active =
  `#0389DE` text + `2px` bottom border, inactive `#5F727F`.
* Search input filters by doctor name, debounce `200ms`, case-insensitive,
  clears with an `×` button.
* Result count text under the bar: “Showing 21 doctors”.
* Empty state: “No doctors match your filters” + “Reset filters” link.
* URL should reflect state (`?specialty=dentist&q=emma`) so links are shareable.
* Filtering is instant, no loading state — data is static (21 rows).

---

## 5. Testimonials slider

* 3 slides visible ≥992px, 2 at 768–991, 1 ≤767.
* No autoplay. Arrows prev/next, drag with pointer, keyboard `←`/`→` when the
  region has focus.
* Loop: clamped (not infinite) — arrows disable at ends.
* Slide height equalised to the tallest quote.

---

## 6. FAQ accordion

* Single-open mode (opening one closes others) on `/faq/`; multi-open allowed on
  home. Pick single-open for a rebuild — it is the more common pattern.
* `aria-expanded` on the trigger, `aria-controls` to the panel, panel uses
  `hidden` + height animation (`grid-template-rows: 0fr → 1fr` is the cleanest).
* First item open on load (`/faq/`).
* Deep link: `#faq-3` opens and scrolls to item 3.

---

## 7. Blog interactions

* Archive pages: year → month → day drilldown via the routes in `01-SITE_MAP.md`.
* Post page: share buttons (`facebook/sharer`, `twitter/intent`,
  `linkedin/shareArticle` — present in the archive) open in a new tab; the
  canonical URL is injected by the theme's `insertCanonicalLink` setting.
* Tag chips navigate to `/tag/{slug}/`.
* “Prev/Next” uses chronological order among posts.
* Reading time is not shown in the original — adding it is fine but optional.

---

## 8. Doctor profile interactions

* “Make an appointment” prefills the booking modal with the doctor's name
  (department select = doctor's specialty).
* Socials open in a new tab (`rel="noopener"`).
* Related doctors: 3 cards, same specialty first.

---

## 9. Contact page

* Form validation as in the booking form; `Message` minimum 20 characters.
* Map: iframe with `loading="lazy"`, `title="Clinic location"`; fallback static
  image + “Open in Google Maps”.
* Address/phone/email rows are links (`tel:`, `mailto:`, maps).

---

## 10. Keyboard & focus

| Key | Action |
|-----|--------|
| `Tab` | visible focus ring `2px #0389DE4D` offset `2px` on every control |
| `Esc` | closes modal / overlay / dropdown |
| `←` `→` | slider navigation when focused |
| `Enter` / `Space` | activates accordion heads and buttons |
| `/` | optional: focus the doctors search |

---

## 11. State model (suggested, framework-agnostic)

```ts
type BookingState = { open: boolean; doctor?: string; step: 'form' | 'success' };
type FilterState  = { specialty: string; q: string; sort: 'name' | 'specialty' };
type UiState      = { menuOpen: boolean; headerShrunk: boolean };
```

Keep these three slices at app level; everything else is local to the page.

---

## 12. Persistence

Nothing in the archive stores user state (no cookies banner, no theme switcher).
If you add dark mode, derive it from tokens in `03-DESIGN_TOKENS.md` — the light
palette is the only one the template ships.
