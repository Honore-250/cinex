import { Router, type Request, type Response } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";

const router = Router();
const COOKIE = "cinex_admin_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const events: Array<{ type: string; country: string; at: number }> = [];
const MAX_EVENTS = 5000;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function safeEqual(a: string, b: string) {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}
function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}
function sessionCookie(req: Request) {
  const value = req.headers.cookie?.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
  if (!value) return null;
  const [payload, signature] = value.split(".");
  const secret = process.env.CINEX_ADMIN_SECRET;
  if (!payload || !signature || !secret || !safeEqual(signature, sign(payload, secret))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch { return null; }
}
function requireAdmin(req: Request, res: Response, next: () => void) {
  if (!sessionCookie(req)) return res.status(401).json({ error: "Unauthorized" });
  next();
}
router.post("/admin/login", (req, res) => {
  const username = String(req.body?.username ?? "");
  const password = String(req.body?.password ?? "");
  const expectedUser = process.env.CINEX_ADMIN_USERNAME || "admin";
  const expectedPassword = process.env.CINEX_ADMIN_PASSWORD;
  const secret = process.env.CINEX_ADMIN_SECRET;
  if (!expectedPassword || !secret) return res.status(503).json({ error: "Admin credentials are not configured on the server." });
  const ip = req.ip || "unknown";
  const now = Date.now();
  const attempt = loginAttempts.get(ip);
  if (attempt && attempt.resetAt > now && attempt.count >= 8) return res.status(429).json({ error: "Too many attempts. Try again later." });
  if (!safeEqual(username, expectedUser) || !safeEqual(password, expectedPassword)) {
    const current = attempt && attempt.resetAt > now ? attempt : { count: 0, resetAt: now + 15 * 60 * 1000 };
    current.count += 1;
    loginAttempts.set(ip, current);
    return res.status(401).json({ error: "Invalid credentials." });
  }
  loginAttempts.delete(ip);
  const payload = Buffer.from(JSON.stringify({ exp: now + SESSION_TTL_MS })).toString("base64url");
  const token = payload + "." + sign(payload, secret);
  res.setHeader("Set-Cookie", `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`);
  res.json({ ok: true });
});
router.post("/admin/logout", (_req, res) => {
  res.setHeader("Set-Cookie", `${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`);
  res.json({ ok: true });
});
router.get("/admin/stats", requireAdmin, (_req, res) => {
  const now = Date.now();
  const recent = events.filter(e => e.at > now - 24 * 60 * 60 * 1000);
  const countries: Record<string, number> = {};
  for (const e of recent) countries[e.country] = (countries[e.country] || 0) + 1;
  res.json({
    totalEvents: events.length,
    movieStarts: events.filter(e => e.type === "movie-start").length,\n    adStarts: events.filter(e => e.type === "ad-start").length,\n    adCompletions: events.filter(e => e.type === "ad-complete").length,
    last24Hours: recent.length,
    countries: Object.entries(countries).sort((a, b) => b[1] - a[1]).map(([country, count]) => ({ country, count })),
    events: recent.slice(-100).reverse().map(e => ({ type: e.type, country: e.country, at: e.at })),
    adTagConfigured: Boolean(process.env.CINEX_VAST_AD_TAG || process.env.VITE_CINEX_VAST_TAG || process.env.VITE_CINEX_VAST_TAG_SHORT || process.env.VITE_CINEX_VAST_TAG_MEDIUM || process.env.VITE_CINEX_VAST_TAG_LONG || process.env.VITE_CINEX_VAST_TAG_FEATURE),
    note: "Analytics are held in server memory and reset on server restart. Country is approximate and only available when your hosting proxy supplies CF-IPCountry. Ad completion events are recorded from the IMA player."
  });
});
router.post("/ad-events", (req, res) => {
  const type = String(req.body?.type || "");
  if (!["movie-start", "ad-request", "ad-start", "ad-complete", "ad-error"].includes(type)) return res.status(400).json({ error: "Invalid event type" });
  const countryHeader = String(req.headers["cf-ipcountry"] || "").toUpperCase();
  const country = /^[A-Z]{2}$/.test(countryHeader) ? countryHeader : "Unknown";
  events.push({ type, country, at: Date.now() });
  if (events.length > MAX_EVENTS) events.splice(0, events.length - MAX_EVENTS);
  res.status(202).json({ accepted: true });
});
export default router;
