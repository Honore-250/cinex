import { Router, type IRouter } from "express";
import { getDb, shareLinksTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateShareLinkBody, GetShareLinkParams } from "@workspace/api-zod";

const router: IRouter = Router();

function generateToken(length = 8): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

const shareCreationLog: Map<string, { count: number; resetAt: number }> = new Map();
const MAX_PER_DAY = 5;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = shareCreationLog.get(ip);
  if (!entry || entry.resetAt < now) {
    shareCreationLog.set(ip, { count: 1, resetAt: now + 86400000 });
    return true;
  }
  if (entry.count >= MAX_PER_DAY) return false;
  entry.count++;
  return true;
}

router.post("/share", async (req, res): Promise<void> => {
  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0] ||
    req.socket.remoteAddress ||
    "unknown";
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: "Rate limit: max 5 share links per day" });
    return;
  }

  const parsed = CreateShareLinkBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { content_id, media_type, title, poster_path, expires_in_hours, max_views } = parsed.data;
  const token = generateToken(8);
  const expires_at = new Date(Date.now() + expires_in_hours * 3600000);

  try {
    const db = getDb();
    const [link] = await db
      .insert(shareLinksTable)
      .values({
        token,
        content_id,
        media_type,
        title,
        poster_path: poster_path ?? null,
        expires_at,
        max_views,
      })
      .returning();

    res.status(201).json({
      token: link.token,
      content_id: link.content_id,
      media_type: link.media_type,
      title: link.title,
      poster_path: link.poster_path,
      expires_at: link.expires_at.toISOString(),
      max_views: link.max_views,
      view_count: link.view_count,
      created_at: link.created_at.toISOString(),
    });
  } catch {
    res.status(500).json({ error: "Database not configured (DATABASE_URL missing)" });
  }
});

router.get("/share/:token", async (req, res): Promise<void> => {
  const params = GetShareLinkParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  try {
    const db = getDb();
    const [link] = await db
      .select()
      .from(shareLinksTable)
      .where(eq(shareLinksTable.token, params.data.token));

    if (!link) {
      res.status(404).json({ error: "Share link not found" });
      return;
    }

    const now = new Date();
    if (link.expires_at < now) {
      res.status(410).json({ error: "Share link has expired" });
      return;
    }

    if (link.view_count >= link.max_views) {
      res.status(410).json({ error: "View limit reached" });
      return;
    }

    await db
      .update(shareLinksTable)
      .set({ view_count: link.view_count + 1 })
      .where(eq(shareLinksTable.id, link.id));

    res.json({
      token: link.token,
      content_id: link.content_id,
      media_type: link.media_type,
      title: link.title,
      poster_path: link.poster_path,
      expires_at: link.expires_at.toISOString(),
      max_views: link.max_views,
      view_count: link.view_count + 1,
      created_at: link.created_at.toISOString(),
    });
  } catch {
    res.status(500).json({ error: "Database not configured (DATABASE_URL missing)" });
  }
});

export default router;

