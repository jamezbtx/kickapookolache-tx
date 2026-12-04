import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
export const subs = () => getStore({ name: "push-subs", consistency: "strong" });
export const keyFor = (endpoint) => createHash("sha256").update(String(endpoint)).digest("hex");
export const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export function validSub(s) {
  return s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000 &&
    s.keys && typeof s.keys.p256dh === "string" && typeof s.keys.auth === "string" && s.keys.p256dh.length < 200 && s.keys.auth.length < 100;
}
/** Coarse, non-identifying browser label for diagnostics only (e.g. "Chrome/Android"). */
export function browserLabel(ua) {
  ua = String(ua || "");
  const os = /android/i.test(ua) ? "Android" : /iphone|ipad|ipod/i.test(ua) ? "iOS" : /windows/i.test(ua) ? "Windows" : /mac os x/i.test(ua) ? "Mac" : /linux|cros/i.test(ua) ? "Linux" : "Other";
  const br = /SamsungBrowser/i.test(ua) ? "Samsung Internet" : /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Other";
  return br + "/" + os;
}
/** Push service family from an endpoint host, for counts only. */
export function serviceOf(endpoint) {
  try { const h = new URL(endpoint).host; return /apple/.test(h) ? "apple" : /googleapis|fcm/.test(h) ? "fcm" : /mozilla/.test(h) ? "mozilla" : /windows|notify/.test(h) ? "wns" : "other"; } catch { return "other"; }
}
