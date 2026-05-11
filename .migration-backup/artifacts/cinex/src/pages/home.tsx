import { Layout } from "@/components/layout";
import { MovieCarousel } from "@/components/movie-carousel";
import { Button } from "@/components/ui/button";
import { Play, Plus, Info } from "lucide-react";
import { Link } from "wouter";
import {
  useGetTrending,
  useGetPopularMovies,
  useGetTopRatedMovies,
  useGetNowPlayingMovies
} from "@workspace/api-client-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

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
      </div>
    </Layout>
  );
}