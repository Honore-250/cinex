import { Layout } from "@/components/layout";
import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { MovieCardSkeleton } from "@/components/movie-card-skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Film, Play, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = `${BASE}/api`;

type AgaMovie = { slug: string; title: string; year: string; genre: string; interpreter: string; poster: string };
type AgaResponse = { movies: AgaMovie[]; total: number; totalPages: number };
type MetaResponse = { genres: string[]; interpreters: string[] };

export default function Browse() {
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("all");
  const [interpreter, setInterpreter] = useState("all");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AgaMovie[]>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const params = new URLSearchParams({ page: page.toString(), limit: "24" });
  if (q) params.set("q", q);
  if (genre !== "all") params.set("genre", genre);
  if (interpreter !== "all") params.set("interpreter", interpreter);

  const { data, isLoading, isFetching } = useQuery<AgaResponse>({
    queryKey: ["aga-browse", q, genre, interpreter, page],
    queryFn: () => fetch(`${API}/agasobanuye?${params}`).then(r => r.json()),
    staleTime: 120_000,
  });

  const { data: meta } = useQuery<MetaResponse>({
    queryKey: ["aga-meta"],
    queryFn: async () => {
      const r = await fetch(`${API}/agasobanuye?page=1&limit=2409`);
      const full: AgaResponse = await r.json();
      const genres = Array.from(new Set(full.movies.map(m => m.genre).filter(Boolean))).sort();
      const interpreters = Array.from(new Set(full.movies.map(m => m.interpreter).filter(Boolean))).sort();
      return { genres, interpreters };
    },
    staleTime: Infinity,
  });

  useEffect(() => {
    setPage(1);
    setItems([]);
  }, [q, genre, interpreter]);

  useEffect(() => {
    if (!data?.movies) return;
    if (page === 1) {
      setItems(data.movies);
    } else {
      setItems(prev => {
        const newOnes = data.movies.filter(m => !prev.some(p => p.slug === m.slug));
        return [...prev, ...newOnes];
      });
    }
  }, [data, page]);

  const lastRef = useCallback((node: HTMLDivElement | null) => {
    if (isLoading || isFetching) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && data && page < data.totalPages) {
        setPage(p => p + 1);
      }
    });
    if (node) observerRef.current.observe(node);
  }, [isLoading, isFetching, data, page]);

  const FiltersContent = () => (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-white/70">Genre</label>
        <Select value={genre} onValueChange={setGenre}>
          <SelectTrigger className="bg-card border-white/10">
            <SelectValue placeholder="All Genres" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genres</SelectItem>
            {meta?.genres.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-white/70">Interpreter</label>
        <Select value={interpreter} onValueChange={setInterpreter}>
          <SelectTrigger className="bg-card border-white/10">
            <SelectValue placeholder="All Interpreters" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Interpreters</SelectItem>
            {meta?.interpreters.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 md:px-10 py-24 min-h-screen">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Kinyarwanda Dubbed</p>
            <h1 className="text-3xl md:text-4xl font-['Bebas_Neue'] tracking-wide">Agasobanuye</h1>
          </div>
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="bg-card border-white/10">
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-background border-l-white/10 w-80">
                <SheetHeader className="mb-6">
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <FiltersContent />
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <p className="text-white/40 text-sm mb-6">
          {data?.total ? `${data.total.toLocaleString()} movies dubbed in Kinyarwanda — watch or download directly in CINEX.` : 'Browse 2,409 Kinyarwanda-dubbed movies.'}
        </p>

        <div className="flex flex-col md:flex-row gap-8">
          <div className="hidden md:block w-64 shrink-0">
            <div className="sticky top-24 space-y-6">
              <div>
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">Search</label>
                <input
                  className="w-full bg-card border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50"
                  placeholder="Title or interpreter…"
                  value={q}
                  onChange={e => setQ(e.target.value)}
                />
              </div>
              <FiltersContent />
            </div>
          </div>

          <div className="flex-1">
            <div className="md:hidden mb-4">
              <input
                className="w-full bg-card border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50"
                placeholder="Search by title or interpreter…"
                value={q}
                onChange={e => setQ(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
              {items.map((m, i) => {
                const isLast = i === items.length - 1;
                return (
                  <div key={m.slug} ref={isLast ? lastRef : null}>
                    <Link href={`/agasobanuye/${m.slug}`}>
                      <div className="group cursor-pointer">
                        <div className="aspect-[2/3] rounded-lg overflow-hidden bg-card relative">
                          {m.poster ? (
                            <img src={m.poster} alt={m.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-white/20">
                              <Film className="w-8 h-8" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300 flex items-center justify-center">
                            <Play className="w-6 h-6 text-white fill-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          </div>
                          <div className="absolute top-1.5 left-1.5">
                            <span className="bg-primary text-white text-[9px] font-bold px-1 py-0.5 rounded uppercase">KIN</span>
                          </div>
                        </div>
                        <p className="text-white text-xs mt-1.5 line-clamp-1 font-medium">{m.title}</p>
                        <p className="text-white/40 text-[10px]">{m.interpreter} · {m.year}</p>
                      </div>
                    </Link>
                  </div>
                );
              })}
              {(isLoading || isFetching) && Array.from({ length: 12 }).map((_, i) => <MovieCardSkeleton key={`sk-${i}`} />)}
            </div>

            {items.length === 0 && !isLoading && (
              <div className="py-20 text-center text-muted-foreground">No movies found.</div>
            )}
            {isFetching && items.length > 0 && (
              <div className="py-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
