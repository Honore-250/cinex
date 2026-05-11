import { Router, type IRouter } from "express";
import { db, watchlistTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import {
  AddToWatchlistBody,
  RemoveFromWatchlistParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeTimestamp(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function toWatchlistResponse(item: typeof watchlistTable.$inferSelect) {
  return {
    id: item.id,
    tmdb_id: item.tmdb_id,
    media_type: item.media_type,
    title: item.title,
    poster_path: item.poster_path,
    added_at: serializeTimestamp(item.added_at),
  };
}

router.get("/watchlist", async (_req, res): Promise<void> => {
  try {
    const items = await db.select().from(watchlistTable).orderBy(asc(watchlistTable.added_at));
    res.json(items.map(toWatchlistResponse));
  } catch {
    res.status(500).json({ error: "Database not configured" });
  }
});

router.post("/watchlist", async (req, res): Promise<void> => {
  const parsed = AddToWatchlistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const [item] = await db.insert(watchlistTable).values(parsed.data).returning();
    res.status(201).json(toWatchlistResponse(item));
  } catch {
    res.status(500).json({ error: "Database not configured" });
  }
});

router.delete("/watchlist/:id", async (req, res): Promise<void> => {
  const params = RemoveFromWatchlistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  try {
    const deleted = await db.delete(watchlistTable).where(eq(watchlistTable.id, params.data.id)).returning({ id: watchlistTable.id });
    if (!deleted.length) {
      res.status(404).json({ error: "Item not found" });
      return;
    }
    res.sendStatus(204);
  } catch {
    res.status(500).json({ error: "Database not configured" });
  }
});

export default router;
