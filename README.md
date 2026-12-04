# Don Maguire Fitness website

Plain HTML, CSS and JavaScript. No build step: upload the whole folder to any host (GitHub Pages, Cloudflare Pages, Netlify).

## Files
- `index.html`: home page
- `terms.html`: Terms & Privacy
- `css/style.css`: all styles
- `js/site.js`: settings (top of file) and all interactions
- `images/`: photos (`.webp` plus `.jpg` fallback). `hero-gym` is the header photo (full size plus `-1080` for phones); `gym-*` are the 6 gallery photos (`-600` for the cards, full size for the tap-to-enlarge view); `don-maguire` is the About photo; `logo-white.svg` is the logo (sharp at any size)

## Before launch
1. **LegitFit links**: in `js/site.js`, fill in `legitfit: ['1 month', '3 months', '6 months', '12 months']` with each plan's purchase link.
2. **Instagram**: add the profile link to `instagram` in `js/site.js` (the footer link stays hidden until it's filled in).
3. **Directions**: add Don's Google place ID to the `directions` link (`&destination_place_id=...`).
4. **Prices and hours**: check against Don's current ones (prices are in `js/site.js` and `index.html`, hours in both too).
5. **Terms & Privacy**: Don to confirm the wording in `terms.html`, then delete the dashed draft note.
6. **Photos**: swap in final photos (see shot list). Keep the same file names, or update them in `index.html`.
7. **REMOVE the noindex line** in the `<head>` of `index.html` and `terms.html`: `<meta name="robots" content="noindex, nofollow">`.
8. Once live on donmaguire.fitness, check every Join button, the call buttons, directions and the map on a phone.
