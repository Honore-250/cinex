import { Layout } from "@/components/layout";
import { MultiTagZones } from "@/components/hilltopads-multitag-zones";
import { MovieCarousel } from "@/components/movie-carousel";
import { Button } from "@/components/ui/button";
import { Play, Info } from "lucide-react";
import { Link } from "wouter";
import {
  useGetTrending,
  useGetPopularMovies,
  useGetTopRatedMovies,
  useGetNowPlayingMovies
} from "@workspace/api-client-react";
import { useEffect, useState, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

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


function ExoClickBanner() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const slot = document.createElement("ins");
    slot.className = "eas6a97888e2";
    slot.setAttribute("data-zoneid", "6119266");
    slot.setAttribute("data-keywords", "keywords");
    slot.setAttribute("data-sub", "123450000");
    slot.setAttribute("data-block-ad-types", "0");
    slot.setAttribute("data-ex-av", "name");
    container.appendChild(slot);

    let providerScript = document.querySelector<HTMLScriptElement>(
      'script[data-exoclick-banner-provider="true"]'
    );
    if (!providerScript) {
      providerScript = document.createElement("script");
      providerScript.async = true;
      providerScript.type = "application/javascript";
      providerScript.src = "https://a.magsrv.com/ad-provider.js";
      providerScript.dataset.exoclickBannerProvider = "true";
      document.body.appendChild(providerScript);
    }

    const providerWindow = window as Window & {
      AdProvider?: Array<{ serve: Record<string, never> }>;
    };
    (providerWindow.AdProvider = providerWindow.AdProvider || []).push({
      serve: {},
    });

    return () => {
      slot.remove();
    };
  }, []);

  return (
    <section className="relative z-30 mx-auto w-full max-w-6xl px-4 md:px-8" aria-label="Sponsored">
      <div ref={containerRef} className="flex min-h-[100px] w-full items-center justify-center overflow-hidden" />
    </section>
  );
}

export default function Home() {
  const { data: trending, isLoading: isLoadingTrending } = useGetTrending({ media_type: "all", time_window: "day" });
  const { data: popular, isLoading: isLoadingPopular } = useGetPopularMovies();
  const { data: topRated, isLoading: isLoadingTopRated } = useGetTopRatedMovies();
  const { data: nowPlaying, isLoading: isLoadingNowPlaying } = useGetNowPlayingMovies();

  const tmdbItems = trending?.results?.slice(0, 6) || [];
  const hasTmdb = tmdbItems.length > 0;
  return (
    <Layout>
      <MultiTagZones />
      {isLoadingTrending ? (
        <Skeleton className="w-full h-[80vh] min-h-[600px]" />
      ) : (
        <TmdbHeroBanner items={tmdbItems} />
      )}

      <ExoClickBanner />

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
      </div>
    </Layout>
  );
}
