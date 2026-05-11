import { Layout } from "@/components/layout";
import { MovieCarousel } from "@/components/movie-carousel";
import { Button } from "@/components/ui/button";
import { Play, Info, Film, ChevronRight, Download } from "lucide-react";
import { Link } from "wouter";
import {
  useGetTrending,
  useGetPopularMovies,
  useGetTopRatedMovies,
  useGetNowPlayingMovies
} from "@workspace/api-client-react";
import { useEffect, useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = `${BASE}/api`;

type AgaMovie = { slug: string; title: string; year: string; genre: string; interpreter: string; poster: string };

function AgaHeroBanner({ movies }: { movies: AgaMovie[] }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const featured = movies.slice(0, 6);

  const next = useCallback(() => setIdx(i => (i + 1) % featured.length), [featured.length]);
  const prev = useCallback(() => setIdx(i => (i - 1 + featured.length) % featured.length), [featured.length]);

  useEffect(() => {
    if (paused || featured.length === 0) return;
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [paused, featured.length, next]);

  if (featured.length === 0) return <div className="h-[80vh] min-h-[600px] bg-background" />;
  const movie = featured[idx];

  return (
    <div
      className="relative h-[80vh] min-h-[600px] w-full overflow-hidden bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {movie.poster && (
            <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover object-center" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 z-10 flex items-center">
        <div className="container mx-auto px-6 md:px-10 pt-20">
          <motion.div
            key={`c-${idx}`}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.75 }}
            className="max-w-xl"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-primary text-white text-xs font-bold px-2.5 py-1 rounded uppercase tracking-wider">KIN</span>
              {movie.genre && <span className="bg-white/10 text-white/80 text-xs px-2.5 py-1 rounded backdrop-blur-sm">{movie.genre}</span>}
            </div>
            <h1 className="text-5xl md:text-7xl font-['Bebas_Neue'] tracking-wide text-white drop-shadow-lg mb-3">
              {movie.title}
            </h1>
            <p className="text-white/70 text-base md:text-lg mb-8">
              Interpreted by <span className="text-primary font-medium">{movie.interpreter}</span>
              {movie.year && <span className="text-white/40 ml-2">· {movie.year}</span>}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/agasobanuye/${movie.slug}`}>
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-medium px-8 h-12 rounded-full text-base">
                  <Play className="w-5 h-5 mr-2 fill-current" />
                  Watch Now
                </Button>
              </Link>
              <a href={`${API}/proxy/agasobanuye/download/${movie.slug}`} download>
                <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20 text-white font-medium px-8 h-12 rounded-full text-base backdrop-blur-sm">
                  <Download className="w-5 h-5 mr-2" />
                  Download
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
      </button>
      <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {featured.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === idx ? "w-8 bg-primary" : "w-2 bg-white/30 hover:bg-white/60"}`}
          />
        ))}
      </div>
    </div>
  );
}

function TmdbHeroBanner({ items }: { items: any[] }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setIdx(i => (i + 1) % items.length), [items.length]);
  const prev = useCallback(() => setIdx(i => (i - 1 + items.length) % items.length), [items.length]);

  useEffect(() => {
    if (paused || items.length === 0) return;
    const t = setInterval(next, 8000);
    return () => clearInterval(t);
  }, [paused, items.length, next]);

  if (items.length === 0) return null;
  const item = items[idx];

  return (
    <div
      className="relative h-[80vh] min-h-[600px] w-full bg-background overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent z-10" />
          {item.backdrop_path && (
            <img
              src={`https://image.tmdb.org/t/p/original${item.backdrop_path}`}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          )}
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 z-20 flex items-center">
        <div className="container mx-auto px-6 md:px-10 pt-20">
          <div className="max-w-2xl">
            <motion.div
              key={`content-${idx}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-7xl font-['Bebas_Neue'] tracking-wide text-white drop-shadow-lg mb-4">
                {item.title || item.name}
              </h1>
              <p className="text-white/80 text-lg md:text-xl line-clamp-3 mb-8 drop-shadow-md">
                {item.overview}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href={`/watch/${item.media_type || 'movie'}/${item.id}`}>
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-medium px-8 h-12 rounded-full text-base">
                    <Play className="w-5 h-5 mr-2 fill-current" />
                    Watch Now
                  </Button>
                </Link>
                <Link href={`/${item.media_type || 'movie'}/${item.id}`}>
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20 text-white font-medium px-8 h-12 rounded-full text-base backdrop-blur-sm">
                    <Info className="w-5 h-5 mr-2" />
                    More Info
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
      </button>
      <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === idx ? "w-8 bg-primary" : "w-2 bg-white/30 hover:bg-white/60"}`}
          />
        ))}
      </div>
    </div>
  );
}

function AgasobanuyeSection() {
  const { data, isLoading } = useQuery<{ movies: AgaMovie[]; total: number }>({
    queryKey: ["agasobanuye-home"],
    queryFn: () => fetch(`${API}/agasobanuye?page=1&limit=12`).then((r) => r.json()),
    staleTime: 120_000,
  });

  return (
    <div className="px-6 md:px-10 py-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <h2 className="text-xl md:text-2xl font-['Bebas_Neue'] tracking-wide text-white">
            Agasobanuye — Kinyarwanda Dubbed
          </h2>
          {data?.total && (
            <span className="text-xs text-white/40 hidden md:inline">{data.total.toLocaleString()} movies</span>
          )}
        </div>
        <Link href="/agasobanuye">
          <button className="flex items-center gap-1 text-primary text-sm hover:text-primary/80 transition-colors">
            See All <ChevronRight className="w-4 h-4" />
          </button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="shrink-0 w-28 md:w-36">
              <Skeleton className="aspect-[2/3] rounded-lg" />
              <Skeleton className="h-3 w-3/4 mt-2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
          {(data?.movies ?? []).map((m) => (
            <Link key={m.slug} href={`/agasobanuye/${m.slug}`}>
              <div className="group shrink-0 w-28 md:w-36 cursor-pointer">
                <div className="aspect-[2/3] rounded-lg overflow-hidden bg-card relative">
                  {m.poster ? (
                    <img
                      src={m.poster}
                      alt={m.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20">
                      <Film className="w-8 h-8" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300 flex items-center justify-center">
                    <Play className="w-5 h-5 text-white fill-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="absolute top-1.5 left-1.5">
                    <span className="bg-primary text-white text-[9px] font-bold px-1 py-0.5 rounded uppercase">KIN</span>
                  </div>
                </div>
                <p className="text-white text-xs mt-1.5 line-clamp-1 font-medium">{m.title}</p>
                <p className="text-white/40 text-[10px]">{m.interpreter}</p>
              </div>
            </Link>
          ))}
          <Link href="/agasobanuye">
            <div className="shrink-0 w-28 md:w-36 h-full flex flex-col items-center justify-center cursor-pointer group">
              <div className="aspect-[2/3] rounded-lg border border-white/10 flex flex-col items-center justify-center gap-2 group-hover:border-primary/50 transition-colors bg-white/5">
                <ChevronRight className="w-6 h-6 text-white/40 group-hover:text-primary transition-colors" />
                <span className="text-white/40 text-xs group-hover:text-primary transition-colors text-center px-2">View All</span>
              </div>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { data: trending, isLoading: isLoadingTrending } = useGetTrending({ media_type: "all", time_window: "day" });
  const { data: popular, isLoading: isLoadingPopular } = useGetPopularMovies();
  const { data: topRated, isLoading: isLoadingTopRated } = useGetTopRatedMovies();
  const { data: nowPlaying, isLoading: isLoadingNowPlaying } = useGetNowPlayingMovies();

  const { data: agaHeroData } = useQuery<{ movies: AgaMovie[] }>({
    queryKey: ["agasobanuye-hero-home"],
    queryFn: () => fetch(`${API}/agasobanuye?page=1&limit=6`).then(r => r.json()),
    staleTime: 300_000,
  });

  const tmdbItems = trending?.results?.slice(0, 6) || [];
  const hasTmdb = tmdbItems.length > 0;
  const agaHeroMovies = agaHeroData?.movies ?? [];

  return (
    <Layout>
      {isLoadingTrending ? (
        <Skeleton className="w-full h-[80vh] min-h-[600px]" />
      ) : hasTmdb ? (
        <TmdbHeroBanner items={tmdbItems} />
      ) : (
        <AgaHeroBanner movies={agaHeroMovies} />
      )}

      <div className="relative z-30 -mt-32 pb-20 space-y-6">
        {hasTmdb && (
          <>
            <MovieCarousel
              title="Trending Now"
              items={trending?.results}
              isLoading={isLoadingTrending}
            />
            <MovieCarousel
              title="Popular Movies"
              items={popular?.results}
              isLoading={isLoadingPopular}
            />
            <MovieCarousel
              title="Top Rated"
              items={topRated?.results}
              isLoading={isLoadingTopRated}
            />
            <MovieCarousel
              title="Now Playing"
              items={nowPlaying?.results}
              isLoading={isLoadingNowPlaying}
            />
          </>
        )}
        <AgasobanuyeSection />
      </div>
    </Layout>
  );
}
