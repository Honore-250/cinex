import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";
import { MovieCard } from "./movie-card";
import { MovieCardSkeleton } from "./movie-card-skeleton";
import { useCallback, useEffect, useState } from "react";
import { ContentItem } from "@workspace/api-client-react";

interface MovieCarouselProps {
  title: string;
  items?: ContentItem[];
  isLoading?: boolean;
}

export function MovieCarousel({ title, items, isLoading }: MovieCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true
  });

  const [prevBtnEnabled, setPrevBtnEnabled] = useState(false);
  const [nextBtnEnabled, setNextBtnEnabled] = useState(true);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setPrevBtnEnabled(emblaApi.canScrollPrev());
    setNextBtnEnabled(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  if (!isLoading && (!items || items.length === 0)) {
    return null;
  }

  return (
    <div className="py-6">
      <div className="flex items-center justify-between px-6 md:px-10 mb-4">
        <h2 className="text-xl md:text-2xl font-semibold">{title}</h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            className="w-8 h-8 rounded-full bg-background/50 border-white/10 hover:bg-white/10 text-white"
            onClick={scrollPrev}
            disabled={!prevBtnEnabled}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="w-8 h-8 rounded-full bg-background/50 border-white/10 hover:bg-white/10 text-white"
            onClick={scrollNext}
            disabled={!nextBtnEnabled}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="overflow-hidden px-6 md:px-10" ref={emblaRef}>
        <div className="flex gap-4 -ml-4">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex-[0_0_140px] md:flex-[0_0_180px] lg:flex-[0_0_220px] pl-4">
                  <MovieCardSkeleton />
                </div>
              ))
            : items?.map((item) => (
                <div key={item.id} className="flex-[0_0_140px] md:flex-[0_0_180px] lg:flex-[0_0_220px] pl-4">
                  <MovieCard
                    id={item.id}
                    title={item.title}
                    posterPath={item.poster_path}
                    voteAverage={item.vote_average}
                    year={item.release_date ? item.release_date.split('-')[0] : undefined}
                    mediaType={(item.media_type as any) || "movie"}
                  />
                </div>
              ))}
        </div>
      </div>
    </div>
  );
}