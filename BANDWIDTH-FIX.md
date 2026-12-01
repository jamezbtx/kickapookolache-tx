# Bandwidth fix: prepared Nov. 30, 2026; DEPLOYED Dec. 1, 2026 (prod deploy 6b0ec763ca4665d865be4a94, with the Holly Jolly story)

Branch `bandwidth-fix-2026-12`, made from `commscheck-ad` at 1f10697. Before starting I checked that the live public/ files matched exactly: all 258 file SHA-1s were identical to the live deploy.
Status: prepared only. Do not publish until James says "publish".

## Why
Over the last 7 days (Nov 24–30) the site served about 2.3 GB, and about 1.87 GB of that went to Facebook's link-preview bot
(facebookexternalhit). It re-downloads each story's share image every 15–30 minutes because every file is served with
`cache-control: max-age=0, must-revalidate`. Real browsers used about 99 MB.

## What changed
1. **netlify.toml**: `Cache-Control: public, max-age=604800` (7 days) for `/assets/*` and `/images/*`. Both folders hold only
   image files (jpg, jpeg, png, gif, webp, svg). HTML, JS, CSS, JSON data, functions, /api, sw.js and the manifest are not covered.
   Netlify's own headers parser read the file with no errors; the existing headers and the 4 redirects are unchanged.
2. **Share (og) images recompressed**: JPEG quality 82 (86 for the KBB mural so the fine detail holds up), progressive, optimized, 4:2:0 color sampling. Metadata
   stripped by the PIL re-save. Same filenames and same pixel dimensions. Normandy was left as is because the saving was under 10%.
3. **Steven James and Lake Palestine share tags** now point to new 1200x630 files made by downscaling the current 2400x1260 cards
   (`*-og-v2-1200x630.jpg`). og:image, twitter:image and og:image:width/height were updated in public/ and src/. The old hq files stay on disk.
   Page photos were not touched.

## Savings (per file)
| File | Before | After | Saved | Last-7-day fetches | Est. weekly saving |
|---|---:|---:|---:|---:|---:|
| assets/kickapoo-kolache-logo-light.jpg | 225 KB | 123 KB | 45% | 234 | 24.0 MB |
| images/brownsboro-band-state-og.jpg | 214 KB | 177 KB | 18% | 322 | 12.1 MB |
| assets/spotlights/thanksgiving-history/thanksgiving-history-og-1200x630.jpg | 191 KB | 149 KB | 22% | 48 | 2.0 MB |
| assets/spotlights/palady-air-chandler/palady-air-chandler-og-1200x630.jpg | 219 KB | 140 KB | 36% | 735 | 58.3 MB |
| assets/spotlights/normandy-norwegian-colony-brownsboro/normandy-norwegian-colony-brownsboro-og-1200x630.jpg | 270 KB | unchanged | (saving under 10%, left as is) | | |
| assets/spotlights/native-branch/native-branch-christmas-tree-farm-og-1200x630.jpg | 211 KB | 133 KB | 37% | 1252 | 96.6 MB |
| assets/spotlights/morgan-smith-brownsboro/morgan-smith-brownsboro-og-1200x630.jpg | 179 KB | 140 KB | 22% | 45 | 1.8 MB |
| assets/spotlights/lake-palestine-state-park-update-rodney-franklin/lake-palestine-state-park-update-rodney-franklin-og-1200x630.jpg | 201 KB | 106 KB | 47% |  | 0.0 MB |
| assets/spotlights/kornpop-the-klown-brownsboro/kornpop-the-klown-brownsboro-og-1200x630.jpg | 197 KB | 105 KB | 46% |  | 0.0 MB |
| assets/spotlights/kickapoo-kolache-name/kickapoo-kolache-name-og-1200x630.jpg | 158 KB | 122 KB | 23% | 609 | 22.0 MB |
| assets/spotlights/kbb-mural-reveal/kbb-mural-reveal-og-1200x630.jpg | 414 KB | 263 KB | 36% | 1272 | 191.4 MB |
| assets/spotlights/kayla-goodson/kayla-goodson-og-hq-2400x1260.jpg | 705 KB | 359 KB | 49% | 5 | 1.7 MB |
| assets/spotlights/flag-retirement-tyler/flag-retirement-og-hq-2400x1260.jpg | 709 KB | 369 KB | 48% | 10 | 3.4 MB |
| assets/spotlights/empower-christian-academy/empower-christian-academy-og-1200x630.jpg | 300 KB | 156 KB | 48% | 1250 | 179.0 MB |
| assets/spotlights/chris-owens/chris-owens-kbb-og-v2-1200x630.jpg | 214 KB | 107 KB | 50% | 362 | 38.5 MB |
| assets/spotlights/chandler-pow-wow-2026/chandler-pow-wow-2026-og-1200x630.jpg | 265 KB | 138 KB | 48% | 31 | 3.9 MB |
| assets/spotlights/chandler-museum-memorial-park/chandler-museum-memorial-park-og-1200x630.jpg | 217 KB | 175 KB | 19% | 71 | 2.9 MB |
| assets/spotlights/bear-necessities/bear-necessities-brownsboro-og-1200x630.jpg | 187 KB | 150 KB | 20% | 175 | 6.6 MB |
| Steven James share tag: ...steven-james-wlbc-og-hq-2400x1260.jpg -> NEW ...steven-james-wlbc-og-v2-1200x630.jpg | 605 KB | 110 KB | 82% | 47 | 23.2 MB |
| Lake Palestine share tag: ...lake-palestine-state-park-og-hq-2400x1260.jpg -> NEW ...lake-palestine-state-park-og-v2-1200x630.jpg | 206 KB | 70 KB | 66% | 78 | 10.6 MB |
| **Total (changed files)** | **5.62 MB** | **3.09 MB** | **45%** | | **678 MB/week** |
The weekly figure uses Facebook's fetch counts from the last 7 days and counts the smaller files only. The cache header should cut the
number of fetches as well; my estimate is 70–90% fewer if Facebook honors it.

## Checks
- I compared before and after visually (KBB, Empower, Kayla text crop, Steven James red text zoom, both new v2 cards): no visible change.
- The local preview (`netlify dev --offline --dir public`) served all 152 same-site image references in the HTML pages. The one 404 was a parse false positive in a Normandy caption, not a real file.
- The local static server overrides cache-control, so the 7-day header can only be confirmed with `curl -sI` after a real deploy.

## Risks and notes
- **Same filenames, 7-day cache:** after this goes live, any image replaced under the same filename could show the old copy for up to 7 days. Always use a new filename (-v2, -v3).
- **Already-shared posts:** Facebook re-fetches the recompressed images under the same URLs, so nothing breaks. For Steven James and Lake Palestine (new og URLs), run Sharing Debugger "Scrape Again" on both pages after publishing.
- **Departs from the Oct. 2 og standard** (2400x1260 at q~94, 4:4:4):
  - The two v2 tags are 1200x630.
  - Kayla and Flag Retirement keep 2400x1260 but are now q82 4:2:0.
  - `node build.js` will WARN that the two pages are "not the HQ standard". That is expected.
  - Originals are in git history (commscheck-ad) if James wants them back.
- **Infra-only publish:** this does not need a push alert.

## Deploy later (only when James says "publish")
    cd /workspace/kickapoo-ops/bandwidth-fix-2026-12/site
    netlify deploy --prod --site kickapoo-kolache --no-build --dir public --functions netlify/functions
Before deploying, merge or rebase onto whatever is live at that time so nothing newer (such as the Holly Jolly or Trinity Thunder stories) gets overwritten.
After deploying, check that `curl -sI https://kickapookolache.com/assets/spotlights/kbb-mural-reveal/kbb-mural-reveal-og-1200x630.jpg` shows max-age=604800.
