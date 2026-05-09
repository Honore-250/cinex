import { Router, type IRouter } from "express";
import { getDb, watchlistTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  AddToWatchlistBody,
  RemoveFromWatchlistParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function dbOrThrow() {
  try {
    return getDb();
  } catch (err) {
    const message = err instanceof Error ? err.message : "DB not configured";
    // Route handlers rely on controlled failure, not process crash.
    throw new Error(message);
  }
}

router.get("/watchlist", async (_req, res): Promise<void> => {
  try {
    const db = dbOrThrow();
    const items = await db
      .select()
      .from(watchlistTable)
      .orderBy(watchlistTable.added_at);
    res.json(
      items.map(i => ({
        id: i.id,
        tmdb_id: i.tmdb_id,
        media_type: i.media_type,
        title: i.title,
        poster_path: i.poster_path,
        added_at: i.added_at.toISOString(),
      })),
    );
  } catch {
    res.status(500).json({ error: "Database not configured (DATABASE_URL missing)" });
  }
});

router.post("/watchlist", async (req, res): Promise<void> => {
  const parsed = AddToWatchlistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const db = dbOrThrow();
    const [item] = await db.insert(watchlistTable).values(parsed.data).returning();
    res.status(201).json({
      id: item.id,
      tmdb_id: item.tmdb_id,
      media_type: item.media_type,
      title: item.title,
      poster_path: item.poster_path,
      added_at: item.added_at.toISOString(),
    });
  } catch {
    res.status(500).json({ error: "Database not configured (DATABASE_URL missing)" });
  }
});

router.delete("/watchlist/:id", async (req, res): Promise<void> => {
  const params = RemoveFromWatchlistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  try {
    const db = dbOrThrow();
    const [deleted] = await db
      .delete(watchlistTable)
      .where(eq(watchlistTable.id, params.data.id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "Item not found" });
      return;
    }
    res.sendStatus(204);
  } catch {
    res.status(500).json({ error: "Database not configured (DATABASE_URL missing)" });
  }
});

export default router;

