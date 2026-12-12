# 08 — Media & Assets

The archive embeds every asset as a `data:` URI (SingleFile default), so all
images/fonts are inside the HTML. This document says **what** to export and how
to re-source it.

---

## 1. Images

| Kind | Where | Notes |
|------|-------|-------|
| Hero portrait | home hero card | cropped ~2:1, `radius 45px` |
| Doctor portraits | team grids, profiles | 3:4, `radius 20px`, ~600×800 export |
| Service icons | service cards | icon-font glyphs, not images |
| Video band poster | home band 7 | large JPEG, `background-size: cover` |
| Blog covers | archive + post pages | 16:10, `radius 20px` |
| Logos | header, footer | SVG preferred; a raster logo ships with the theme |
| Map | contact page | static image or iframe |

Average page weight in the archive is **2.8–4.9 MB**, dominated by embedded
images. For a rebuild, export each unique photo once at 2× its render size and
serve as `webp`:

```css
img { display: block; max-width: 100%; object-fit: cover; }
```

Do not ship the embedded `data:` versions — they are base64 bloat.

---

## 2. Fonts

| Family | Faces in archive | Weights to load |
|--------|------------------|-----------------|
| Plus Jakarta Sans | 28 | 400, 500, 600, 700 |
| Source Sans Pro | 28 | fallback only (can be dropped) |
| Montserrat | 45 | legacy fallback (can be dropped) |
| thegem-icons | 1 | replace with SVG |
| thegem-socials | 1 | replace with SVG |
| ElegantIcons | 2 | replace with SVG |
| MaterialDesignIcons | 2 | replace with SVG |
| swiper-icons | 1 | replace with SVG |

```css
@font-face {
  font-family: 'Plus Jakarta Sans';
  src: url('/fonts/PlusJakartaSans-var.woff2') format('woff2-variations');
  font-weight: 200 800; font-display: swap;
}
body { font-family: 'Plus Jakarta Sans', 'Source Sans Pro', system-ui, sans-serif; }
```

---

## 3. Favicon & meta assets

* `<title>`: `Dental Care`.
* The theme ships `favicon.ico`, `apple-touch-icon.png`, `site.webmanifest`
  references; re-generate these in the new project.
* OG image: use the hero portrait.

---

## 4. Icon set mapping

| UI need | Archive glyph family | Suggested SVG (24px grid) |
|---------|----------------------|---------------------------|
| Phone | `thegem-icons` `phone` | `lucide/phone` |
| Mail | `thegem-icons` `mail` | `lucide/mail` |
| Location | `ElegantIcons` | `lucide/map-pin` |
| Arrow right | `thegem-icons` | `lucide/arrow-right` |
| Play | `thegem-icons` | `lucide/play` |
| Plus/minus (accordion) | `MaterialDesignIcons` | `lucide/plus`, `lucide/minus` |
| Check | `MaterialDesignIcons` `mdi-checkbox-blank-circle` | `lucide/check-circle` |
| Slider arrows | `swiper-icons` | `lucide/chevron-left/right` |
| Socials | `thegem-socials` | `simple-icons` per brand |

Stroke weight in the archive reads ~`1.7px` at 24px — pick the matching weight.

---

## 5. Exporting the real photos from the archive

Every `<img>` in the saved pages has `src="data:image/…;base64,…"`. To harvest:

```bash
# one-off, on a saved page
node -e "const fs=require('fs');const h=fs.readFileSync(process.argv[1],'utf8');
const m=[...h.matchAll(/data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)/g)];
m.forEach((x,i)=>fs.writeFileSync('img_'+i+'.'+(x[1]==='jpeg'?'jpg':x[1]),Buffer.from(x[2],'base64')));
console.log(m.length,'images')" reference-singlefile/index.html
```

Same trick for `data:font/woff2;base64,…` if you want the original woff2 faces.

---

## 6. Asset hygiene rules for the new project

1. One photo = one file, referenced by name, not inlined.
2. Responsive `srcset` at 1×/2×; hero photo also at 3× for retina.
3. Lazy-load everything below the fold (`loading="lazy"`, `decoding="async"`).
4. Keep the rounded-corner look — but apply radius in CSS, not baked into the
   exported image.
5. Alt text: reuse the archive's (`Dental Care`, doctor names, post titles) and
   extend it to describe the content.
