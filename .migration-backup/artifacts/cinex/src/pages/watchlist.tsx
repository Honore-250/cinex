import { Layout } from "@/components/layout";
import { useGetWatchlist, useRemoveFromWatchlist } from "@workspace/api-client-react";
import { MovieCard } from "@/components/movie-card";
import { MovieCardSkeleton } from "@/components/movie-card-skeleton";
import { BookmarkMinus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function Watchlist() {
  const { data: watchlist, isLoading } = useGetWatchlist();
  const remove = useRemoveFromWatchlist();
  const { toast } = useToast();

  const handleRemove = (e: React.MouseEvent, id: number) => {
    e.preventDefault(); // Prevent navigating to detail page
    remove.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Removed from watchlist" });
      }
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 md:px-10 py-24 min-h-screen">
        <h1 className="text-3xl md:text-4xl font-['Bebas_Neue'] tracking-wide mb-8">
          My Watchlist
        </h1>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))}
          </div>
        ) : !watchlist || watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
              <BookmarkMinus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Your watchlist is empty</h2>
            <p className="text-muted-foreground max-w-md">
              Save movies and TV shows you want to watch later by tapping the bookmark icon on any title.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6 relative">
            {watchlist.map(item => (
              <div key={item.id} className="relative group">
                <MovieCard
                  id={item.tmdb_id}
                  title={item.title}
                  posterPath={item.poster_path}
                  voteAverage={0} // Watchlist API doesn't return this, handled gracefully
                  mediaType={item.media_type as 'movie'|'tv'}
                />
                <Button
                  size="icon"
                  variant="destructive"
                  className="absolute top-2 left-2 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md"
                  onClick={(e) => handleRemove(e, item.id)}
                  disabled={remove.isPending}
                >
                  {remove.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookmarkMinus className="w-4 h-4" />}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}