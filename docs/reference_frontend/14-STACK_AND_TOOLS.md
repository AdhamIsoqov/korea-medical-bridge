# 14 — Stack & Tooling (what the original is built with)

Everything below is read from the archive (`reference-singlefile/index.html`):
the `<meta name="generator">` tag, the `body` classes, and the decoded headers of
the embedded `<script>` bundles.

---

## 1. Platform

| Layer | Technology | Evidence |
|-------|-----------|----------|
| CMS | **WordPress 6.7.1** | `<meta name="generator" content="WordPress 6.7.1">` |
| Page builder | **Elementor 3.25.11** (free) | generator: `Elementor 3.25.11; features: e_font_icon_svg, additional_custom_breakpoints, e_element_cache; settings: css_print_method-external, google_font-enabled, font_display-swap` |
| Theme | **TheGem** — the Elementor build, folder `wp-content/themes/thegem-elementor` | asset path + `body` class `elementor-kit-7`, `thegem-*` CSS (5 637 hits) |
| Site builder of the theme | TheGem Demo Importer (`gemDemosOverlay*`, `gemSettings`, `gemOptions` globals) | inline theme JS |
| Page type | `page-template-page-fullwidth` (`body` class), page ID `273` for home | `body` class string |
| Language | `en` | `<html lang="en">` |

The site is a **theme demo** served from `codex-themes.com/thegem/sites/dental-care/`
— i.e. a pre-built demo content set, not a hand-written site.

---

## 2. Runtime libraries (decoded from the inline bundles)

| Library | Version | How it appears |
|---------|---------|----------------|
| jQuery | **3.7.1** | `/*! jQuery v3.7.1 | (c) OpenJS Foundation …` |
| jQuery Migrate | **3.4.1** | `/*! jQuery Migrate v3.4.1 …` |
| fancyBox | **3.5.7** (GPLv3) | `// fancyBox v3.5.7` — lightbox for portfolio/gallery images |
| Elementor frontend | — | 2 × `/*! This file is auto-generated */` bundles (webpack) |
| Theme counter | — | `(function(){var COUNT_FRAMERATE, COUNT_MS_PER_FRAME, DIGIT_FORMAT …)` — the animated number blocks (`2,325+`) |
| TheGem theme JS | — | globals `gemSettings`, `gemOptions`, `gemBrowser`, `theGemHeading`, `theGemButtonAnimation`, `gemScriptsElements`, `gem_fix_fullwidth_position` |
| Swiper | bundled in Elementor 3.25 (`CSS` only survives in the capture) | `--swiper-theme-color` custom property, `.elementor-lightbox .swiper-container` rules, `678` hits |
| Isotope layout | referenced by theme CSS (`.isotope-item`, `.portfolio.disable-isotope`) | used by the portfolio/grid layouts, not active on the home page |
| WP core scripts (wp-i18n / wp-polyfill-style webpack bundles) | — | the two auto-generated bundles |

Runtime check on the served page: `jQuery 3.7.1 ✅`, `fancyBox ✅`,
direct `Swiper` / `GSAP` / `AOS` / `Isotope` globals `❌` (all wrapped by the theme
or Elementor's own modules).

> There is **no React, Vue, Angular, Svelte, Vite, Webpack-app, Tailwind or
> TypeScript** anywhere on the site. It is server-rendered WordPress HTML with
> jQuery enhancement — i.e. classic MPA + progressive enhancement.

---

## 3. Plugins / features detected

| Feature | Signature in HTML | Notes |
|---------|-------------------|-------|
| Contact Form 7 | `wpcf7-form`, `wpcf7-form-control-wrap`, `wpcf7-submit`, `wpcf7-response-output` (529 / 28 / 14 / 13 hits) | all forms (booking, contact, newsletter) |
| WooCommerce (styles/skin only) | `woocommerce` classes (535 hits) in the theme CSS | the theme ships shop styles; the demo has no shop |
| Mailchimp-form styling | `mailchimp` (196 hits) in theme CSS | newsletter markup uses CF7 |
| Elementor Pro widgets | partial (`gem-*` widgets come from TheGem, not Pro) | e.g. slider / portfolio come from TheGem |
| Google Fonts | `font_display-swap`, `google_font-enabled` in generator | fonts pulled from Google Fonts, then inlined by SingleFile |

No analytics, no cookie consent, no chat widget, no PageSpeed/SEO plugin meta
(no Yoast / Rank Math tags) in the captured HTML.

---

## 4. Stylesheet & asset strategy

| Aspect | Value |
|--------|-------|
| CSS delivery | `css_print_method-external` (Elementor prints one external sheet), plus theme CSS inlined by SingleFile |
| CSS custom properties | `--thegem-to-*` design tokens, `--e-con-*` Elementor container vars, `--swiper-*` |
| Icons | icon **fonts** (`thegem-icons`, `thegem-socials`, `ElegantIcons`, `MaterialDesignIcons`, `swiper-icons`) — 5 families |
| Images | `<img>` ×35 on home, all `data:` inlined by SingleFile |
| Iframes | 1 (map / video) |
| Inline SVG | 13 |
| Scripts | 28 `<script>` tags, all `data:application/javascript;base64` after capture |
| Layout system | Elementor **flex containers** (`e-con`, `e-con-full`, `e-flex`, `e-child`) + CSS Grid (`e-grid`) |
| Breakpoints | Elementor's `additional_custom_breakpoints` feature is on → custom breakpoints, real ones measured in `09-RESPONSIVE.md` |

---

## 5. Content structure

| Layer | Technology |
|-------|-----------|
| Posts | WordPress posts, permalink `/{post-slug}/` |
| Blog archives | `/2024/`, `/2024/08/`, `/2024/08/21/`, `/category/{slug}/`, `/tag/{slug}/`, `/author/{slug}/` |
| Doctors | WordPress **CPT** `team-person` implicitly (URL `/team-person/{slug}/`), taxonomy `teams` (`/teams/dentist/`) |
| Home & static pages | Elementor pages (page IDs like `273`) |
| Nav | one WP menu (`#primary-menu`), 6 top-level items |

---

## 6. What this means for a rebuild

If you are **cloning**: replicate WordPress + Elementor + TheGem? Not worth it —
the visual output is what you want, and the rest is CMS plumbing you will replace
anyway.

If you are **porting** (recommended), the mapping is:

| Original | Modern equivalent |
|----------|-------------------|
| WordPress + Elementor | Next.js / Astro / Nuxt (+ CMS of choice: Sanity, Payload, Strapi) |
| Elementor flex containers | CSS Grid/Flexbox components with the tokens from `03-DESIGN_TOKENS.md` |
| jQuery + fancyBox | framework-native state + native `<dialog>` / a 1 KB lightbox |
| Swiper (Elementor) | Swiper.js or Embla Carousel (2–6 KB) |
| TheGem counters | small `IntersectionObserver` counter (see `10-ANIMATIONS.md` §5) |
| CF7 forms | server action / API route + the field spec in `05-COMPONENTS.md` §8 |
| Icon fonts | SVG icon set (`lucide`-style), see `08-MEDIA_AND_ASSETS.md` §4 |
| Google Fonts | self-hosted `Plus Jakarta Sans` variable woff2 |
| WP archives (`/2024/08/`) | static routes generated from a posts collection |

Metrics that prove the port is worth it: home page is a **4.9 MB** HTML file
(assets inlined), 28 script tags, 250 Elementor nodes, 86 animation hooks — a
clean rebuild lands at a few hundred KB and no jQuery.

---

## 7. Tooling used to *archive* this reference (so you can refresh it later)

| Tool | Details |
|------|---------|
| **SingleFile** Chrome extension `1.47.0` (`mpiodijhokgodhhofbcjdecpffjipkle`) | manual save per page, raw page, scripts kept, deferred content wait 2500 ms, `filenameConflictAction: uniquify`, `removeUnusedFonts: true`, `removeHiddenElements: false` |
| Google Chrome `158.0.8127.109` | saving browser, fresh temp profile for automation |
| Playwright (`chromium.connectOverCDP`) | used only for inspection/serving during extraction, **not** for the final captures |
| Node.js | local static server to view the archive without inlining overhead |
| This `docs/` set | measurements at 1440×900, generated from the archive |
