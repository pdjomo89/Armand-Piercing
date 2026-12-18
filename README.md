# Armand-Piercing
This is a landing page that will showcase a piercing company/store.

## Preview

Static site, no build step. Open `index.html` directly, or serve it locally:

```bash
python3 serve.py   # then open port 8000 (always serves the latest version, no stale cache)
```

## Files

- `index.html`: page structure and content (services, prices, jewelry, FAQ, contact details)
- `styles.css`: black & gold theme (colors are CSS variables at the top)
- `script.js`: interactions (piercing map, reveals, counters, testimonials, booking form)
- `i18n.js`: French translations for the EN/FR switch. Edit the `fr` values to change French wording; English text lives in `index.html`, and new text needs a `data-i18n="key"` attribute plus an entry here
- `assets/`: logo files made from the original upload: `logo.webp`/`logo.jpg` (full crest, hero), `crown.png` (transparent crown cut-out for nav and footer), `favicon.png`, `apple-touch-icon.png`
- `assets/gallery/`: gallery photos (`*-thumb.*` for the grid, full size for the lightbox). To add one, copy a `<figure class="shot">` block in `index.html`, bump its `data-index`, and add its caption/alt text to `i18n.js`
- `assets/photo-ear.*`, `assets/photo-face.*`: atelier photos cropped from the business card

The booking form is front-end only. Connect it to a backend or a form service (e.g. Formspree) before going live.
Testimonials, prices, address and stats are placeholders. Replace them with real ones.
