import { Router } from "express";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export type AgasobanuyeMovie = {
  slug: string;
  title: string;
  year: string;
  genre: string;
  interpreter: string;
  poster: string;
  downloadUrl: string;
};

let _movies: AgasobanuyeMovie[] | null = null;
function getMovies(): AgasobanuyeMovie[] {
  if (_movies) return _movies;
  const candidates = [
    join(process.cwd(), "src/data/agasobanuye-movies.json"),
    join(process.cwd(), "dist/data/agasobanuye-movies.json"),
    join(__dirname, "../data/agasobanuye-movies.json"),
    join(__dirname, "../../src/data/agasobanuye-movies.json"),
  ];
  for (const p of candidates) {
    try {
      const raw = readFileSync(p, "utf-8");
      _movies = JSON.parse(raw) as AgasobanuyeMovie[];
      return _movies;
    } catch { /* try next */ }
  }
  _movies = [];
  return _movies;
}

const router = Router();

router.get("/agasobanuye", (req, res) => {
  const movies = getMovies();
  const { page = "1", limit = "24", q, genre, interpreter } = req.query;

  let filtered = movies;
  if (q) {
    const query = String(q).toLowerCase();
    filtered = filtered.filter(
      (m) =>
        m.title.toLowerCase().includes(query) ||
        m.interpreter.toLowerCase().includes(query)
    );
  }
  if (genre && String(genre) !== "all") {
    const g = String(genre).toLowerCase();
    filtered = filtered.filter((m) => m.genre.toLowerCase() === g);
  }
  if (interpreter && String(interpreter) !== "all") {
    const i = String(interpreter).toLowerCase();
    filtered = filtered.filter((m) => m.interpreter.toLowerCase() === i);
  }

  const pageNum = Math.max(1, parseInt(String(page)));
  const limitNum = Math.min(96, Math.max(1, parseInt(String(limit))));
  const total = filtered.length;
  const totalPages = Math.ceil(total / limitNum);
  const start = (pageNum - 1) * limitNum;
  const results = filtered.slice(start, start + limitNum);

  const allMovies = getMovies();
  const genres = [...new Set(allMovies.map((m) => m.genre).filter(Boolean))].sort();
  const interpreters = [...new Set(allMovies.map((m) => m.interpreter).filter(Boolean))].sort();

  res.json({ movies: results, total, page: pageNum, totalPages, genres, interpreters });
});

router.get("/agasobanuye/meta", (req, res) => {
  const movies = getMovies();
  const genres = [...new Set(movies.map((m) => m.genre).filter(Boolean))].sort();
  const interpreters = [...new Set(movies.map((m) => m.interpreter).filter(Boolean))].sort();
  res.json({ total: movies.length, genres, interpreters });
});

router.get("/agasobanuye/:slug", (req, res) => {
  const movies = getMovies();
  const movie = movies.find((m) => m.slug === req.params.slug);
  if (!movie) return res.status(404).json({ error: "Movie not found" });

  const interpreterMovies = movies
    .filter((m) => m.interpreter === movie.interpreter && m.slug !== movie.slug)
    .slice(0, 8);

  res.json({ ...movie, more: interpreterMovies });
});

router.get("/proxy/agasobanuye/stream/:slug", async (req, res) => {
  const movies = getMovies();
  const movie = movies.find((m) => m.slug === req.params.slug);
  if (!movie) return res.status(404).json({ error: "Movie not found" });

  try {
    const proxyHeaders: Record<string, string> = {
      Origin: "https://agasobanuyenow.com",
      Referer: "https://agasobanuyenow.com/",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    };
    if (req.headers["range"]) proxyHeaders["Range"] = req.headers["range"] as string;

    const upstream = await fetch(movie.downloadUrl, { headers: proxyHeaders });

    res.status(upstream.status);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Expose-Headers", "Content-Range, Accept-Ranges, Content-Length, Content-Type");

    for (const h of [
      "content-type",
      "content-length",
      "content-range",
      "accept-ranges",
      "cache-control",
      "last-modified",
    ]) {
      const val = upstream.headers.get(h);
      if (val) res.setHeader(h, val);
    }

    if (!upstream.body) { res.end(); return; }
    const reader = (upstream.body as ReadableStream<Uint8Array>).getReader();
    const pump = (): Promise<void> =>
      reader.read().then(({ done, value }) => {
        if (done) { res.end(); return; }
        return new Promise<void>((ok) => {
          if (res.write(value)) { ok(pump()); } else {
            res.once("drain", () => ok(pump()));
          }
        });
      });
    await pump();
  } catch (err: any) {
    if (!res.headersSent) res.status(502).json({ error: "Upstream error", details: err.message });
  }
});

router.options("/proxy/agasobanuye/stream/:slug", (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Range, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  res.status(204).end();
});

router.get("/proxy/agasobanuye/download/:slug", async (req, res) => {
  const movies = getMovies();
  const movie = movies.find((m) => m.slug === req.params.slug);
  if (!movie) return res.status(404).json({ error: "Movie not found" });

  try {
    const upstream = await fetch(movie.downloadUrl, {
      headers: {
        Origin: "https://agasobanuyenow.com",
        Referer: "https://agasobanuyenow.com/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    res.status(upstream.status);
    const safeTitle = `${movie.title} - ${movie.interpreter}`.replace(/[^a-zA-Z0-9 \-_.]/g, "_");
    res.setHeader("Content-Disposition", `attachment; filename="${safeTitle}.mp4"`);
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Access-Control-Allow-Origin", "*");
    const cl = upstream.headers.get("content-length");
    if (cl) res.setHeader("Content-Length", cl);

    if (!upstream.body) { res.end(); return; }
    const reader = (upstream.body as ReadableStream<Uint8Array>).getReader();
    const pump = (): Promise<void> =>
      reader.read().then(({ done, value }) => {
        if (done) { res.end(); return; }
        return new Promise<void>((ok) => {
          if (res.write(value)) { ok(pump()); } else {
            res.once("drain", () => ok(pump()));
          }
        });
      });
    await pump();
  } catch (err: any) {
    if (!res.headersSent) res.status(502).json({ error: "Upstream error", details: err.message });
  }
});

export default router;
