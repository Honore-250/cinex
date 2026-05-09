import { Layout } from "@/components/layout";
import { useEffect, useState, useRef, useCallback } from "react";
import { useDiscoverContent, useGetGenres } from "@workspace/api-client-react";
import { MovieCard } from "@/components/movie-card";
import { MovieCardSkeleton } from "@/components/movie-card-skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { Loader2, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Browse() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const initialType = (searchParams.get("type") as "movie" | "tv") || "movie";
  const initialGenre = searchParams.get("genre") ? parseInt(searchParams.get("genre")!) : null;
  const initialSort = searchParams.get("sort") || "popularity.desc";
  const initialYear = searchParams.get("year") ? parseInt(searchParams.get("year")!) : null;

  const [type, setType] = useState<"movie" | "tv">(initialType);
  const [genre, setGenre] = useState<number | null>(initialGenre);
  const [sort, setSort] = useState<string>(initialSort);
  const [year, setYear] = useState<number | null>(initialYear);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<any[]>([]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (type !== "movie") params.set("type", type);
    if (genre) params.set("genre", genre.toString());
    if (sort !== "popularity.desc") params.set("sort", sort);
    if (year) params.set("year", year.toString());
    
    const newSearch = params.toString();
    setLocation(`/browse${newSearch ? `?${newSearch}` : ''}`, { replace: true });
  }, [type, genre, sort, year, setLocation]);

  const { data: genresData } = useGetGenres();

  const discoverParams = {
    media_type: type,
    sort_by: sort,
    page,
    ...(genre != null && { genre }),
    ...(year != null && { year }),
  };

  const { data, isLoading, isFetching } = useDiscoverContent(discoverParams);

  useEffect(() => {
    setPage(1);
    setItems([]);
  }, [type, genre, sort, year]);

  useEffect(() => {
    if (data?.results && page === data.page) {
      setItems(prev => {
        const newItems = data.results.filter(item => !prev.some(p => p.id === item.id));
        return [...prev, ...newItems];
      });
    }
  }, [data, page]);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback((node: HTMLDivElement) => {
    if (isLoading || isFetching) return;
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && data && page < data.total_pages) {
        setPage(p => p + 1);
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [isLoading, isFetching, data, page]);

  const years = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);

  const FiltersContent = () => (
    <div className="flex flex-col gap-4 w-full">
      <div className="space-y-2">
        <label className="text-sm font-medium text-white/70">Type</label>
        <Select value={type} onValueChange={(val: "movie"|"tv") => setType(val)}>
          <SelectTrigger className="bg-card border-white/10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="movie">Movies</SelectItem>
            <SelectItem value="tv">TV Shows</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-white/70">Genre</label>
        <Select value={genre?.toString() || "all"} onValueChange={(val) => setGenre(val === "all" ? null : parseInt(val))}>
          <SelectTrigger className="bg-card border-white/10">
            <SelectValue placeholder="All Genres" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genres</SelectItem>
            {genresData?.genres.map(g => (
              <SelectItem key={g.id} value={g.id.toString()}>{g.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-white/70">Sort By</label>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="bg-card border-white/10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popularity.desc">Most Popular</SelectItem>
            <SelectItem value="vote_average.desc">Highest Rated</SelectItem>
            <SelectItem value="primary_release_date.desc">Newest First</SelectItem>
            <SelectItem value="primary_release_date.asc">Oldest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-white/70">Year</label>
        <Select value={year?.toString() || "all"} onValueChange={(val) => setYear(val === "all" ? null : parseInt(val))}>
          <SelectTrigger className="bg-card border-white/10">
            <SelectValue placeholder="All Years" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {years.map(y => (
              <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 md:px-10 py-24 min-h-screen">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl md:text-4xl font-['Bebas_Neue'] tracking-wide">
            Browse {type === 'movie' ? 'Movies' : 'TV Shows'}
          </h1>
          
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

        <div className="flex flex-col md:flex-row gap-8">
          <div className="hidden md:block w-64 shrink-0">
            <div className="sticky top-24">
              <FiltersContent />
            </div>
          </div>

          <div className="flex-1">
            {items.length === 0 && !isLoading && (
              <div className="py-20 text-center text-muted-foreground">
                <p>No titles found matching your criteria.</p>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
              {items.map((item, index) => {
                const isLast = index === items.length - 1;
                return (
                  <div key={`${item.id}-${index}`} ref={isLast ? lastElementRef : null}>
                    <MovieCard
                      id={item.id}
                      title={item.title || item.name}
                      posterPath={item.poster_path}
                      voteAverage={item.vote_average}
                      year={item.release_date?.split('-')[0] || item.first_air_date?.split('-')[0]}
                      mediaType={type}
                    />
                  </div>
                );
              })}

              {(isLoading || isFetching) && Array.from({ length: 10 }).map((_, i) => (
                <MovieCardSkeleton key={`skel-${i}`} />
              ))}
            </div>

            {isFetching && items.length > 0 && (
              <div className="py-8 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}