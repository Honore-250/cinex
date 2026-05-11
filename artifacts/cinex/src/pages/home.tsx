import { Layout } from "@/components/layout";
import { MovieCarousel } from "@/components/movie-carousel";
import { Button } from "@/components/ui/button";
import { Play, Plus, Info, Film, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import {
  useGetTrending,
  useGetPopularMovies,
  useGetTopRatedMovies,
  useGetNowPlayingMovies
} from "@workspace/api-client-react";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = `${BASE}/api`;

type AgaMovie = { slug: string; title: string; year: string; genre: string; interpreter: string; poster: string };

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

  const heroItems = trending?.results?.slice(0, 5) || [];
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  useEffect(() => {
    if (heroItems.length === 0) return;
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroItems.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [heroItems.length]);

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative h-[80vh] min-h-[600px] w-full bg-background overflow-hidden">
        {isLoadingTrending ? (
          <Skeleton className="w-full h-full" />
        ) : heroItems.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHeroIndex}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              className="absolute inset-0"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent z-10" />
              <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent z-10" />
              {heroItems[currentHeroIndex].backdrop_path && (
                <img
                  src={`https://image.tmdb.org/t/p/original${heroItems[currentHeroIndex].backdrop_path}`}
                  alt={heroItems[currentHeroIndex].title}
                  className="w-full h-full object-cover"
                />
              )}
            </motion.div>
          </AnimatePresence>
        ) : null}

        <div className="absolute inset-0 z-20 flex items-center">
          <div className="container mx-auto px-6 md:px-10 pt-20">
            <div className="max-w-2xl">
              {heroItems[currentHeroIndex] && (
                <motion.div
                  key={`content-${currentHeroIndex}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.8 }}
                >
                  <h1 className="text-5xl md:text-7xl font-['Bebas_Neue'] tracking-wide text-white drop-shadow-lg mb-4">
                    {heroItems[currentHeroIndex].title}
                  </h1>
                  <p className="text-white/80 text-lg md:text-xl line-clamp-3 mb-8 drop-shadow-md">
                    {heroItems[currentHeroIndex].overview}
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <Link href={`/watch/${heroItems[currentHeroIndex].media_type || 'movie'}/${heroItems[currentHeroIndex].id}`}>
                      <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-medium px-8 h-12 rounded-full text-base">
                        <Play className="w-5 h-5 mr-2 fill-current" />
                        Watch Now
                      </Button>
                    </Link>
                    <Link href={`/${heroItems[currentHeroIndex].media_type || 'movie'}/${heroItems[currentHeroIndex].id}`}>
                      <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20 text-white font-medium px-8 h-12 rounded-full text-base backdrop-blur-sm">
                        <Info className="w-5 h-5 mr-2" />
                        More Info
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-30 -mt-32 pb-20 space-y-6">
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
        <AgasobanuyeSection />
      </div>
    </Layout>
  );
}