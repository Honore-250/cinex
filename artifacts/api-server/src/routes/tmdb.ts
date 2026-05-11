import { Router, type IRouter, type Request, type Response } from "express";

const router: IRouter = Router();

const TMDB_BASE = "https://api.themoviedb.org/3";

function tmdbHeaders() {
  return {
    Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN ?? ""}`,
    Accept: "application/json",
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function tmdbFetch(path: string, params: Record<string, string> = {}): Promise<any> {
  if (!process.env.TMDB_ACCESS_TOKEN) {
    throw Object.assign(new Error("TMDB_ACCESS_TOKEN not configured"), { status: 503 });
  }
  const url = new URL(`${TMDB_BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  }
  const res = await fetch(url.toString(), { headers: tmdbHeaders() });
  if (!res.ok) {
    const err = Object.assign(new Error(`TMDB error ${res.status}: ${path}`), { status: res.status >= 500 ? 502 : res.status });
    throw err;
  }
  return res.json() as Promise<unknown>;
}

function normalizeItem(item: Record<string, unknown>, mediaType?: string) {
  const mt = (item.media_type as string) || mediaType || "movie";
  return {
    id: item.id,
    title: (item.title as string) || (item.name as string) || "",
    media_type: mt,
    poster_path: item.poster_path || null,
    backdrop_path: item.backdrop_path || null,
    vote_average: item.vote_average || 0,
    release_date: (item.release_date as string) || (item.first_air_date as string) || null,
    overview: item.overview || null,
    genre_ids: item.genre_ids || [],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function handleError(res: Response, err: any): void {
  const status = err?.status ?? 500;
  res.status(status).json({ error: err?.message ?? "Internal server error" });
}

const emptyList = { results: [], total_pages: 0, total_results: 0, page: 1 };

router.get("/proxy/tmdb/trending", async (req: Request, res: Response): Promise<void> => {
  try {
    const media_type = (req.query.media_type as string) || "all";
    const time_window = (req.query.time_window as string) || "week";
    const page = (req.query.page as string) || "1";
    const data = await tmdbFetch(`/trending/${media_type}/${time_window}`, { page });
    res.json({
      results: (data.results || []).map((i: Record<string, unknown>) => normalizeItem(i)),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || 0,
      page: data.page || 1,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/search", async (req: Request, res: Response): Promise<void> => {
  try {
    const q = req.query.q as string;
    const page = (req.query.page as string) || "1";
    if (!q) { res.status(400).json({ error: "q is required" }); return; }
    const data = await tmdbFetch("/search/multi", { query: q, page });
    res.json({
      results: (data.results || []).map((i: Record<string, unknown>) => normalizeItem(i)),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || 0,
      page: data.page || 1,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/movies/popular", async (req: Request, res: Response): Promise<void> => {
  try {
    const page = (req.query.page as string) || "1";
    const data = await tmdbFetch("/movie/popular", { page });
    res.json({
      results: (data.results || []).map((i: Record<string, unknown>) => normalizeItem(i, "movie")),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || 0,
      page: data.page || 1,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/movies/top-rated", async (req: Request, res: Response): Promise<void> => {
  try {
    const page = (req.query.page as string) || "1";
    const data = await tmdbFetch("/movie/top_rated", { page });
    res.json({
      results: (data.results || []).map((i: Record<string, unknown>) => normalizeItem(i, "movie")),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || 0,
      page: data.page || 1,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/movies/now-playing", async (req: Request, res: Response): Promise<void> => {
  try {
    const page = (req.query.page as string) || "1";
    const data = await tmdbFetch("/movie/now_playing", { page });
    res.json({
      results: (data.results || []).map((i: Record<string, unknown>) => normalizeItem(i, "movie")),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || 0,
      page: data.page || 1,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/tv/popular", async (req: Request, res: Response): Promise<void> => {
  try {
    const page = (req.query.page as string) || "1";
    const data = await tmdbFetch("/tv/popular", { page });
    res.json({
      results: (data.results || []).map((i: Record<string, unknown>) => normalizeItem(i, "tv")),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || 0,
      page: data.page || 1,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/movies/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = parseInt(raw, 10);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [detail, credits] = await Promise.all([
      tmdbFetch(`/movie/${id}`),
      tmdbFetch(`/movie/${id}/credits`),
    ]);
    res.json({
      id: detail.id,
      title: detail.title || "",
      tagline: detail.tagline || null,
      overview: detail.overview || null,
      media_type: "movie",
      poster_path: detail.poster_path || null,
      backdrop_path: detail.backdrop_path || null,
      vote_average: detail.vote_average || 0,
      release_date: detail.release_date || null,
      runtime: detail.runtime || null,
      genres: detail.genres || [],
      cast: (credits.cast || []).slice(0, 20).map((c: Record<string, unknown>) => ({
        id: c.id,
        name: c.name,
        character: c.character || null,
        profile_path: c.profile_path || null,
      })),
      number_of_seasons: null,
      number_of_episodes: null,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/tv/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = parseInt(raw, 10);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [detail, credits] = await Promise.all([
      tmdbFetch(`/tv/${id}`),
      tmdbFetch(`/tv/${id}/credits`),
    ]);
    res.json({
      id: detail.id,
      title: detail.name || "",
      tagline: detail.tagline || null,
      overview: detail.overview || null,
      media_type: "tv",
      poster_path: detail.poster_path || null,
      backdrop_path: detail.backdrop_path || null,
      vote_average: detail.vote_average || 0,
      release_date: detail.first_air_date || null,
      runtime: detail.episode_run_time?.[0] || null,
      genres: detail.genres || [],
      cast: (credits.cast || []).slice(0, 20).map((c: Record<string, unknown>) => ({
        id: c.id,
        name: c.name,
        character: c.character || null,
        profile_path: c.profile_path || null,
      })),
      number_of_seasons: detail.number_of_seasons || null,
      number_of_episodes: detail.number_of_episodes || null,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/movies/:id/recommendations", async (req: Request, res: Response): Promise<void> => {
  try {
    const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = parseInt(raw, 10);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const data = await tmdbFetch(`/movie/${id}/recommendations`);
    res.json({
      results: (data.results || []).map((i: Record<string, unknown>) => normalizeItem(i, "movie")),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || 0,
      page: data.page || 1,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/genres", async (_req: Request, res: Response): Promise<void> => {
  try {
    const [movies, tv] = await Promise.all([
      tmdbFetch("/genre/movie/list"),
      tmdbFetch("/genre/tv/list"),
    ]);
    const seen = new Set<number>();
    const genres: { id: number; name: string }[] = [];
    for (const g of [...(movies.genres || []), ...(tv.genres || [])]) {
      if (!seen.has(g.id)) { seen.add(g.id); genres.push(g); }
    }
    res.json({ genres });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/tmdb/discover", async (req: Request, res: Response): Promise<void> => {
  try {
    const media_type = (req.query.media_type as string) || "movie";
    const page = (req.query.page as string) || "1";
    const genre = req.query.genre as string;
    const year = req.query.year as string;
    const sort_by = (req.query.sort_by as string) || "popularity.desc";
    const min_rating = req.query.min_rating as string;

    const params: Record<string, string> = { page, sort_by };
    if (genre) params.with_genres = genre;
    if (year) params[media_type === "tv" ? "first_air_date_year" : "primary_release_year"] = year;
    if (min_rating) params["vote_average.gte"] = min_rating;

    const data = await tmdbFetch(`/discover/${media_type}`, params);
    res.json({
      results: (data.results || []).map((i: Record<string, unknown>) => normalizeItem(i, media_type)),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || 0,
      page: data.page || 1,
    });
  } catch (err) { handleError(res, err); }
});

router.get("/proxy/stream", (req: Request, res: Response): void => {
  const content_id = req.query.content_id as string;
  const media_type = (req.query.media_type as string) || "movie";
  if (!content_id) { res.status(400).json({ error: "content_id is required" }); return; }
  const embedUrl = `https://vidsrc.me/embed/${media_type}/${content_id}`;
  res.json({ embedUrl, available: true, qualities: ["Auto"] });
});

export default router;
