# Kickapoo Kolache

Local digital newspaper homepage shell for Brownsboro and Chandler, Texas
(ZIPs 75756 / 75758). Scope: Brownsboro–Chandler only — not Tyler metro.

## Build

Install dependencies, then run the build script defined in package.json.
Output lands in the publish directory: public/

## Panels (order follows the nav · James, Oct. 11, 2026 · draft/homepage-shell)

Nav (every page): Home · Interviews · Columns · Local Jobs · Local Updates · Garage Sales · Ask the Kolache ·
Crossword · Word Search · Submit / Get listed · Contact · Rate card. Homepage blocks run in that same sequence:

1. Home: Essentials (almanac / joke / scripture / This Day in History), then Weather (75756 / 75758, Open-Meteo + NWS)
2. Interviews: Interviews & Stories (neighbor stories + interviews)
3. Columns: Neighbor Columns (Chritty's Bushcraft + Carlee's Creations)
4. Local Updates: Official City & School Notices, Bears Sports · MaxPreps, Local Resources (city/BISD, emergency/utilities, calendars), Local Updates link
5. Crossword / Word Search: Play today
6. Submit / Get listed: Business Spotlight (one featured partner), then Local Businesses directory
7. Contact: "Know a good neighbor?" callout (mailto editor)

Local Jobs, Garage Sales, Ask the Kolache and Rate card have no homepage block (nav links only).
If a homepage block is added or moved, keep it in nav order.

Also: Submit form, Rate card, Contact, Privacy, Garage Sales, Jobs, Ask the Kolache. (Obituaries and Police Blotter pages dropped Oct. 11, 2026; old URLs 301 to home.)

## Status

Code branch: draft/homepage-shell
Draft banners and noindex removed on this branch (pre-publish polish).
main holds Coming soon only.
Published to kickapookolache.com Oct. 11, 2026 (James): production deploy 6acb8461fc7dc02f6ad5118a. Rollback target 6aca8943b35357f6475b7819.
Oct. 11, 2026 mobile width fix (grids use minmax(0, 1fr); panel h2 rules full width): production deploy 6acbbb9f1c6d685cecb9c1a1. Rollback target 6acb8461fc7dc02f6ad5118a.
Oct. 22, 2026 Lake Palestine state park story (Rodney Franklin) published 9:01 AM CT: production deploy 6ada179492ff80f5d3164e5b (commit 0f9d96b). Rollback target 6ad60f089344222be5d45987.
Oct. 27, 2026 Normandy / Norwegian cemetery story published 9:44 AM CT (branch normandy-2026-10-27): production deploy 6ae0b92eb5cb9bf2f77a016f. Rollback target 6adf4933ed525e54105d2fe8.
Dec. 1, 2026 Holly Jolly Christmas parade story (/holly-jolly-parade-2026) published together with the bandwidth fix (7-day image cache, recompressed og images, Steven James/Lake Palestine v2 og cards) at about 7:11 AM CT (James: "publish"): production deploy 6b0ec763ca4665d865be4a94 (branch bandwidth-fix-2026-12 @ ad3e1f5, merged into commscheck-ad). Rollback target 6b0d85b7fa019749411a19a7.
Dec. 4, 2026 Trinity Thunder story (/trinity-thunder-2026; Civil Air Patrol Tyler Composite Squadron cadets) published about 8:02 AM CT (James: "publish") together with the push re-sync fix (branch push-resync-2026-12 @ 6c95fa5, merged into commscheck-ad @ bac8a02): production deploy 6b12c7cc9764d7824b0a64ab. Rollback target 6b0ec763ca4665d865be4a94. No push alert or Facebook post at publish time.
Dec. 7, 2026 Word search week of Dec. 7 (Hometown Christmas, 14 words) published about 8:04 AM CT (James: "Publish"): production deploy 6b16bcf879a91ef2ea1003de (branch wordsearch-2026-12-07 @ cb6e24e, fast-forwarded into commscheck-ad). Only /data/wordsearch.json changed vs. the Dec. 4 deploy. Rollback target 6b12c7cc9764d7824b0a64ab. Note: src/ is behind public/ for the Holly Jolly/Trinity/Comms Check edits, so a full `node build.js` regresses pages; public/ was restored from git before deploying.
Dec. 8, 2026 Christmas Guide 2026 (/christmas-guide-2026; Brownsboro & Chandler, Dec. 8 through New Year's, plus Worth the Drive) published about 7:20 AM CT (James: "Publish"): production deploy 6b17f41005e33c23dd8d9b29 (branch christmas-guide-draft @ da9c610 fast-forwarded into commscheck-ad, publish commit be6b93b). Changed vs. Dec. 7 prod: index.html (guide newest; Comms Check ad directly under 2nd story Trinity Thunder; Empower dropped from top 4), interviews.html, sitemap.xml, news-sitemap.xml; new: christmas-guide-2026.html + 2 og images. Rollback target 6b16bcf879a91ef2ea1003de.
Note: Blobs store `essentials` is site-wide, so draft/branch deploys read the same `/api/essentials` blob that production's
scheduled `daily-essentials` writes. Branch deploys never run the schedule; a history entry added on a draft only appears
after production runs the new code (or a manual re-run).

## Forms

Netlify form kickapoo-submit → editor@kickapookolache.com.

## Calendars

Official outbound calendars only (Chandler, Brownsboro, BISD). Chandler CivicPlus calendar RSS often returns zero items — we link calendar pages rather than a Kickapoo-hosted live event feed.


## Essentials (daily)

Build runs `scripts/fetch-essentials.js` (soft-fail) and writes
`public/data/essentials.json` with shape:
`{ generatedAt, source: "fallback"|"ai", items: [{ type, title, body, badge }] }`.

Homepage `essentials.js` loads that JSON into `#essentials-root` (
HTML remains as fallback). Types: almanac · joke · scripture · history.

In production the scheduled Netlify function `netlify/functions/daily-essentials.mjs`
(renamed from `weekly-essentials` on 2026-10-09; it already ran daily) regenerates essentials
every day at `0 10 * * *` UTC (5:00am CDT / 4:00am CST), 15 minutes before `daily-feeds`
(`15 10 * * *`). It writes Blobs store `essentials`, key `weekly` (legacy key name, kept so
`/api/essentials` keeps reading it).

## Shared partials (src/partials/)

`<!--INCLUDE:name-->` in a source page is replaced at build time with `src/partials/name.html`.
`good-neighbor.html` is the "Know a good neighbor?" callout (mailto editor@kickapookolache.com, subject "Good neighbor tip").
It is placed explicitly on the homepage, About, Contact and Submit pages. **Every story page gets it automatically**: any page with
`<article class="... column-article ...">` and no explicit marker has it inserted before `</main>` by `build.js`. New interviews/columns need no extra step.

## Comms Check ad placement (James, Nov. 23, 2026) — standing rule
The Comms Check ad always sits **directly after the newest/main story**: on the homepage right below the lead (first) story card in
`#stories-interviews`; on every story page right after the article body (before "Know a good neighbor?"). It is injected by
`build.js` via `scripts/comms-ad.js` from `src/partials/comms-check-ad.html`, so new stories need no hand edit: put the new story card
first in `#stories-interviews` and use `<article class="... column-article ...">` for the page. Idempotent (skips pages that already
have `class="cc-ad "`). Because `public/` holds hand-maintained pages, do not run a full `node build.js` onto it blindly; to apply to
a new page in place run `node scripts/comms-ad.js public`. Styles: `.cc-ad` in styles.css (src and public). The footer "Website built
and maintained by Comms Check LLC" badge is a credit, not an ad card. The old Local Businesses directory card and the "Sponsored" card between stories 2 and 3 were removed Nov. 23, 2026 so the ad appears exactly once.

### Story publish checklist (add to every publish)
- [ ] Page uses `column-article`; new teaser is the FIRST card in `#stories-interviews` (homepage lead).
- [ ] `node scripts/comms-ad.js public` run; confirm ad directly under lead story (home) and after article body (story page).
- [ ] 2400x1260 og card (or 1200x630 per current practice), push alert, Facebook Scrape Again, Page + group posts.

## Story og image standard (James approved Oct. 2, 2026)

Every story/interview page uses a **2400x1260 JPEG** share card (1.91:1, quality ~94, 4:4:4), named `<slug>-og-hq-2400x1260.jpg`,
stored in the story's `assets/spotlights/<slug>/` folder, with `og:image` + `twitter:image` pointing at it and
`og:image:width=2400`, `og:image:height=1260`. Render it at device scale factor 2 from the template in
`/workspace/kickapoo-ops/editorial/templates/og/` (see its README). `node build.js` prints a WARN for any story page that is not on this standard.
(Pastor Heath and the two column pages predate it.)

**Bandwidth note (prepared Nov. 30, 2026; see BANDWIDTH-FIX.md):** images under /assets and /images are served with a 7-day cache, so a replaced image needs a NEW filename. Steven James and Lake Palestine use 1200x630 `-og-v2-1200x630.jpg` cards to cut Facebook re-fetch bandwidth; build.js will WARN for those two, which is expected.
