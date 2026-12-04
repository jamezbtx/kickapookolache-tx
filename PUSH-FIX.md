# Push alerts "keep dropping" fix (prepared Dec 1, 2026; NOT deployed)

Branch `push-resync-2026-12` off live `commscheck-ad` 8b00f50 (prod deploy 6b0ec763ca4665d865be4a94).

## Evidence (Dec 1, 2026)
- Alert history: Nov 7–20 every alert 7/7 or 8/8 sent, 0 removed. Nov 23: 8 subs, 6 sent, 2 removed (404/410).
  Dec 1 8:04 AM CT: 8 subs, 7 sent, 1 removed (404/410). failed=0 every time, VAPID key unchanged.
- Store now (8): fcm x4 (created Oct 26, Nov 4, Nov 18, Dec 1 8:06 AM CT), apple x2 (Oct 31), mozilla x2 (Nov 1, Nov 29).
  A new FCM (Chrome / Samsung Internet on Android or desktop Chrome) subscription was created 2 minutes after the
  Dec 1 alert pruned a dead one, i.e. a reader re-tapped the bell right after missing the alert.
- Server only deletes on 404/410 (push service says the subscription no longer exists): correct. Valid subs aren't pruned.
- The page never re-checked or re-sent a subscription after the first tap, had no `pushsubscriptionchange` handler,
  and one tap on "Alerts on" turned alerts off with no confirmation.
- sw.js is `no-cache`; push.js/pwa.js revalidate (max-age=0); not under the new 7-day /assets,/images rule.
  sw.js unchanged since Oct, scope "/", same URL; deploys don't re-register it.

## Changes
- `src/push.js` (+ `public/push.js`): on every visit with permission granted, quietly re-create a missing
  subscription, replace one made with a different key, and re-send it to the server (max ~1/day, localStorage
  `kk-push-sync`), passing `oldEndpoint` when the browser rotated it. Off now needs a confirm. Clear message when the
  browser itself reset the permission.
- `src/sw.js` (+ `public/sw.js`): `pushsubscriptionchange` handler re-subscribes and tells the server.
- `netlify/functions/push-subscribe.mjs`: upsert keeps `created`, adds `lastSeen` and coarse `browser` label
  (e.g. "Chrome/Android"); accepts `{subscription, oldEndpoint}` and the old raw body.
- `netlify/functions/push-send.mjs`: still prunes only 404/410; sends with `urgency: "high"` (prompt delivery on
  phones in battery saver/Doze); returns `byService` and `failCodes`; logs gone subs with browser/created/lastSeen.
- `netlify/functions/lib/push-common.mjs`: `browserLabel`, `serviceOf` helpers.

Tests (outside repo): /workspace/kickapoo-ops/push-fix-2026-12/tests (fn.test.mjs, client.test.mjs, sw.test.mjs).

## Deploy (ONLY after James says publish). Do NOT run `npm run build` (it rewrites committed pages/images).
    git fetch && git merge commscheck-ad   # pick up anything published since 8b00f50
    netlify deploy --prod --site kickapoo-kolache --no-build --dir public --functions netlify/functions
Verify: curl -sI https://kickapookolache.com/sw.js (no-cache), /push.js contains "kk-push-sync", GET /api/push-subscribe -> 405.
Rollback: netlify api restoreSiteDeploy --data '{"site_id":"c823c470-e6ae-4742-b257-6ea6c814131c","deploy_id":"6b0ec763ca4665d865be4a94"}'
No push alert for this deploy (not a story).
