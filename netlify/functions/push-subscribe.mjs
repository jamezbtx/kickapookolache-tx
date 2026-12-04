/** POST /api/push-subscribe: store (upsert) a browser push subscription (Blobs 'push-subs', key = sha256(endpoint)).
 *  Body: the PushSubscription JSON, or {subscription, oldEndpoint}. Called when a reader turns alerts on AND
 *  silently on later visits (at most about once a day per browser) so a subscription the server lost is restored.
 *  If oldEndpoint is given (browser rotated its subscription), the old record is removed.
 *  Keeps the original "created" date; records "lastSeen" and a coarse browser label for troubleshooting. */
import { subs, keyFor, json, validSub, browserLabel } from "./lib/push-common.mjs";
export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b; try { b = JSON.parse((await req.text()).slice(0, 5000)); } catch { return json({ error: "bad json" }, 400); }
  const s = b && b.subscription ? b.subscription : b;
  if (!validSub(s)) return json({ error: "bad subscription" }, 400);
  const store = subs(), key = keyFor(s.endpoint), now = new Date().toISOString();
  let prev = null; try { prev = await store.get(key, { type: "json" }); } catch {}
  await store.setJSON(key, {
    endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth },
    created: (prev && prev.created) || now, lastSeen: now, browser: browserLabel(req.headers.get("user-agent"))
  });
  if (b && typeof b.oldEndpoint === "string" && b.oldEndpoint !== s.endpoint) { try { await store.delete(keyFor(b.oldEndpoint)); } catch {} }
  return json({ ok: true, restored: !prev });
};
export const config = { path: "/api/push-subscribe" };
