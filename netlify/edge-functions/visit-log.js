// Records visits to business concept pages in Netlify Blobs (store "visits").
// Runs on Netlify's servers, so ad blockers and disabled JavaScript don't stop it.
// Each entry's name is the log line: date/time (Eastern), business, source, device.
// No IP addresses or visitor identifiers are kept.
// To leave your own visits out: open https://keukadigital.com/start/?me=1 once per device.
import { getStore } from "https://esm.sh/@netlify/blobs@10";

const BOTS = /bot|crawl|spider|slurp|preview|scan|monitor|headless|curl|wget|python|facebookexternalhit/i;

export default async (request, context) => {
  const url = new URL(request.url);

  if (url.searchParams.get("me") === "1") {
    context.cookies.set({ name: "kd_me", value: "1", path: "/", maxAge: 31536000, secure: true, sameSite: "Lax" });
    return;
  }

  const match = url.pathname.match(/^\/([a-z0-9-]+)\/(index\.html)?$/);
  if (!match || match[1] === "start" || match[1] === "thanks" || match[1] === "privacy" || match[1] === "accessibility") return;

  const agent = request.headers.get("user-agent") || "";
  if (!agent || BOTS.test(agent) || context.cookies.get("kd_me")) return;

  const response = await context.next();
  if (response.status !== 200) return response;

  const when = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/New_York", dateStyle: "short", timeStyle: "medium",
  }).format(new Date()).replace(" ", " at ").replaceAll(":", ".");
  const tag = url.searchParams.get("s");
  const source = tag === "qr" ? "QR letter" : tag === "email" ? "email link" : "no tag";
  const device = /mobi|iphone|android/i.test(agent) ? "phone" : "computer";
  const key = `${when} | ${match[1]} | ${source} | ${device}`;

  context.waitUntil(
    getStore("visits").set(key, "").catch((e) => console.error("visit log failed:", key, e)),
  );
  return response;
};

export const config = {
  method: "GET",
  path: "/*",
  excludedPath: ["/img/*", "/*.js", "/*.css", "/*.xml", "/*.txt", "/*.ico", "/.netlify/*"],
  onError: "bypass",
};
