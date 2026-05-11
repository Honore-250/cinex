import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Play, Download, ChevronLeft, ChevronRight, Film } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";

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

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="relative bg-gradient-to-br from-primary/20 via-background to-background py-16 px-6 mb-8">
          <div className="container mx-auto max-w-6xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-1 h-8 bg-primary rounded-full" />
              <span className="text-primary text-sm font-semibold uppercase tracking-widest">Kinyarwanda Dubbed</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-['Bebas_Neue'] tracking-wide text-white mb-3">
              Agasobanuye
            </h1>
            <p className="text-white/60 text-lg max-w-xl">
              {data?.total?.toLocaleString() ?? "2,400+"} movies dubbed in Kinyarwanda — watch or download directly in CINEX.
            </p>
          </div>
        </div>

        <div className="container mx-auto max-w-6xl px-6 pb-20">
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
