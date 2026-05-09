import { Router, type IRouter } from "express";
import { getDb } from "@workspace/db";
import {
  AddToWatchlistBody,
  RemoveFromWatchlistParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

type WatchlistRow = {
  id: number;
  tmdb_id: number;
  media_type: string;
  title: string;
  poster_path: string | null;
  added_at: Date | string;
};

function serializeTimestamp(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function toWatchlistResponse(item: WatchlistRow) {
  return {
    id: item.id,
    tmdb_id: item.tmdb_id,
    media_type: item.media_type,
    title: item.title,
    poster_path: item.poster_path,
    added_at: serializeTimestamp(item.added_at),
  };
}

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
    const { data, error } = await db
      .from("watchlist")
      .select("*")
      .order("added_at", { ascending: true });
    if (error) throw error;

    const items = (data ?? []) as WatchlistRow[];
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
    const db = dbOrThrow();
    const { data, error } = await db
      .from("watchlist")
      .insert(parsed.data)
      .select("*")
      .single();
    if (error) throw error;

    res.status(201).json(toWatchlistResponse(data as WatchlistRow));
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
    const db = dbOrThrow();
    const { data, error } = await db
      .from("watchlist")
      .delete()
      .eq("id", params.data.id)
      .select("id");
    if (error) throw error;
    if (!data?.length) {
      res.status(404).json({ error: "Item not found" });
      return;
    }
    res.sendStatus(204);
  } catch {
    res.status(500).json({ error: "Database not configured" });
  }
});

export default router;
