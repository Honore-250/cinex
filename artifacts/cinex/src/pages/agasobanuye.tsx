import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Play, Download, ChevronLeft, ChevronRight, Film } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Movie = {
  slug: string;
  title: string;
  year: string;
  genre: string;
  interpreter: string;
  poster: string;
  downloadUrl: string;
};

type MoviesResponse = {
  movies: Movie[];
  total: number;
  page: number;
  totalPages: number;
  genres: string[];
  interpreters: string[];
};

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = `${BASE}/api`;

function HeroBanner({ movies }: { movies: Movie[] }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const featured = movies.slice(0, 7);

  const next = useCallback(() => setIdx(i => (i + 1) % featured.length), [featured.length]);
  const prev = useCallback(() => setIdx(i => (i - 1 + featured.length) % featured.length), [featured.length]);

  useEffect(() => {
    if (paused || featured.length === 0) return;
    const t = setInterval(next, 5500);
    return () => clearInterval(t);
  }, [paused, featured.length, next]);

  if (featured.length === 0) return null;
  const movie = featured[idx];

  return (
    <div
      className="relative w-full h-[70vh] min-h-[480px] overflow-hidden bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {movie.poster && (
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 z-10 flex items-end pb-16 md:items-center md:pb-0">
        <div className="container mx-auto px-6 md:px-10 pt-20">
          <motion.div
            key={`text-${idx}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.7 }}
            className="max-w-xl"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-primary text-white text-xs font-bold px-2.5 py-1 rounded uppercase tracking-wider">KIN</span>
              {movie.genre && (
                <span className="bg-white/10 text-white/80 text-xs px-2.5 py-1 rounded backdrop-blur-sm">{movie.genre}</span>
              )}
            </div>
            <h2 className="text-4xl md:text-6xl font-['Bebas_Neue'] tracking-wide text-white drop-shadow-lg mb-2">
              {movie.title}
            </h2>
            <p className="text-white/60 text-sm md:text-base mb-6">
              Interpreted by <span className="text-primary font-medium">{movie.interpreter}</span>
              {movie.year && <span className="ml-2 text-white/40">· {movie.year}</span>}
            </p>
            <div className="flex gap-3">
              <Link href={`/agasobanuye/${movie.slug}`}>
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-7 h-11 rounded-full">
                  <Play className="w-4 h-4 mr-2 fill-current" />
                  Watch Now
                </Button>
              </Link>
              <a
                href={`${API}/proxy/agasobanuye/download/${movie.slug}`}
                download={`${movie.title} - ${movie.interpreter}.mp4`}
              >
                <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20 text-white px-7 h-11 rounded-full backdrop-blur-sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {featured.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === idx ? "w-8 bg-primary" : "w-2 bg-white/30 hover:bg-white/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function AgasobanuyePage() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [genre, setGenre] = useState("all");
  const [interpreter, setInterpreter] = useState("all");

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedQ(q); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [q]);

  const { data: heroData } = useQuery<MoviesResponse>({
    queryKey: ["agasobanuye-hero"],
    queryFn: () => fetch(`${API}/agasobanuye?page=1&limit=7`).then(r => r.json()),
    staleTime: 300_000,
  });

  const { data, isLoading } = useQuery<MoviesResponse>({
    queryKey: ["agasobanuye", page, debouncedQ, genre, interpreter],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), limit: "24" });
      if (debouncedQ) params.set("q", debouncedQ);
      if (genre !== "all") params.set("genre", genre);
      if (interpreter !== "all") params.set("interpreter", interpreter);
      return fetch(`${API}/agasobanuye?${params}`).then((r) => r.json());
    },
    staleTime: 60_000,
  });

  const movies = data?.movies ?? [];
  const totalPages = data?.totalPages ?? 1;
  const genres = data?.genres ?? [];
  const interpreters = data?.interpreters ?? [];

  const handleGenreChange = (g: string) => { setGenre(g); setPage(1); };
  const handleInterpreterChange = (i: string) => { setInterpreter(i); setPage(1); };

  const isFiltered = debouncedQ || genre !== "all" || interpreter !== "all";

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {!isFiltered && <HeroBanner movies={heroData?.movies ?? []} />}

        {isFiltered && (
          <div className="relative bg-gradient-to-br from-primary/20 via-background to-background py-16 px-6 mb-8 pt-24">
            <div className="container mx-auto max-w-6xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-1 h-8 bg-primary rounded-full" />
                <span className="text-primary text-sm font-semibold uppercase tracking-widest">Kinyarwanda Dubbed</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-['Bebas_Neue'] tracking-wide text-white mb-3">
                Agasobanuye
              </h1>
              <p className="text-white/60 text-lg max-w-xl">
                {data?.total?.toLocaleString() ?? "2,400+"} movies dubbed in Kinyarwanda
              </p>
            </div>
          </div>
        )}

        <div className={`container mx-auto max-w-6xl px-6 pb-20 ${!isFiltered ? "pt-10" : ""}`}>
          {!isFiltered && (
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs text-primary font-bold uppercase tracking-widest mb-1">Kinyarwanda Dubbed</p>
                <h2 className="text-3xl md:text-4xl font-['Bebas_Neue'] tracking-wide text-white">
                  All Movies <span className="text-white/30 text-2xl">{data?.total ? `(${data.total.toLocaleString()})` : ""}</span>
                </h2>
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by title or interpreter…"
                className="pl-9 bg-card border-white/10 text-white placeholder:text-white/40"
              />
            </div>

            <select
              value={genre}
              onChange={(e) => handleGenreChange(e.target.value)}
              className="bg-card border border-white/10 text-white rounded-md px-3 py-2 text-sm min-w-[140px]"
            >
              <option value="all">All Genres</option>
              {genres.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>

            <select
              value={interpreter}
              onChange={(e) => handleInterpreterChange(e.target.value)}
              className="bg-card border border-white/10 text-white rounded-md px-3 py-2 text-sm min-w-[160px]"
            >
              <option value="all">All Interpreters</option>
              {interpreters.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="aspect-[2/3] rounded-lg" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : movies.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-white/40">
              <Film className="w-16 h-16 mb-4" />
              <p className="text-lg">No movies found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {movies.map((movie) => (
                <AgasobanuyeCard key={movie.slug} movie={movie} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-10">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="border-white/10 text-white hover:bg-white/10"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </Button>
              <span className="text-white/60 text-sm">
                Page {page} of {totalPages} — {data?.total?.toLocaleString()} movies
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="border-white/10 text-white hover:bg-white/10"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function AgasobanuyeCard({ movie }: { movie: Movie }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group relative">
      <Link href={`/agasobanuye/${movie.slug}`}>
        <div className="aspect-[2/3] relative overflow-hidden rounded-lg bg-card cursor-pointer">
          {!imgError ? (
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImgError(true)}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-card text-white/30 p-2 text-center">
              <Film className="w-8 h-8 mb-2" />
              <span className="text-xs leading-tight">{movie.title}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-2">
              <div className="bg-primary rounded-full p-2.5">
                <Play className="w-4 h-4 text-white fill-white" />
              </div>
            </div>
          </div>
          <div className="absolute top-2 left-2">
            <span className="bg-primary/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
              KIN
            </span>
          </div>
        </div>
      </Link>
      <div className="mt-2 space-y-0.5 px-0.5">
        <h3 className="text-white font-medium text-sm line-clamp-1">{movie.title}</h3>
        <div className="flex items-center gap-1.5 text-xs text-white/50">
          {movie.year && <span>{movie.year}</span>}
          {movie.year && movie.genre && <span>•</span>}
          {movie.genre && <span>{movie.genre}</span>}
        </div>
        <p className="text-xs text-primary/80 line-clamp-1">{movie.interpreter}</p>
      </div>
    </div>
  );
}
