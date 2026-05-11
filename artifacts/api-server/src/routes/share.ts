import { Router, type IRouter } from "express";
import { getDb } from "@workspace/db";
import { CreateShareLinkBody, GetShareLinkParams } from "@workspace/api-zod";

const router: IRouter = Router();

type ShareLinkRow = {
  id: number;
  token: string;
  content_id: number;
  media_type: string;
  title: string;
  poster_path: string | null;
  expires_at: Date | string;
  max_views: number;
  view_count: number;
  created_at: Date | string;
};

function serializeTimestamp(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

function toShareLinkResponse(link: ShareLinkRow, viewCount = link.view_count) {
  return {
    token: link.token,
    content_id: link.content_id,
    media_type: link.media_type,
    title: link.title,
    poster_path: link.poster_path,
    expires_at: serializeTimestamp(link.expires_at),
    max_views: link.max_views,
    view_count: viewCount,
    created_at: serializeTimestamp(link.created_at),
  };
}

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
    const { data, error } = await db
      .from("share_links")
      .insert({
        token,
        content_id,
        media_type,
        title,
        poster_path: poster_path ?? null,
        expires_at,
        max_views,
      })
      .select("*")
      .single();
    if (error) throw error;

    res.status(201).json(toShareLinkResponse(data as ShareLinkRow));
  } catch {
    res.status(500).json({ error: "Database not configured" });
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
    const { data, error } = await db
      .from("share_links")
      .select("*")
      .eq("token", params.data.token)
      .maybeSingle();
    if (error) throw error;

    if (!data) {
      res.status(404).json({ error: "Share link not found" });
      return;
    }
    const link = data as ShareLinkRow;

    const now = new Date();
    if (toDate(link.expires_at) < now) {
      res.status(410).json({ error: "Share link has expired" });
      return;
    }

    if (link.view_count >= link.max_views) {
      res.status(410).json({ error: "View limit reached" });
      return;
    }

    const nextViewCount = link.view_count + 1;
    const { error: updateError } = await db
      .from("share_links")
      .update({ view_count: nextViewCount })
      .eq("id", link.id);
    if (updateError) throw updateError;

    res.json(toShareLinkResponse(link, nextViewCount));
  } catch {
    res.status(500).json({ error: "Database not configured" });
  }
});

export default router;
