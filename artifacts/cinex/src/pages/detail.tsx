import { Layout } from "@/components/layout";
import { Link, useParams, useLocation } from "wouter";
import { 
  useGetMovieDetail, 
  useGetTVDetail, 
  useGetMovieRecommendations,
  getGetMovieDetailQueryKey,
  getGetTVDetailQueryKey,
  useGetWatchlist,
  useAddToWatchlist,
  useRemoveFromWatchlist
} from "@workspace/api-client-react";
import { Play, Plus, Check, Share2, Download, Clock, Star, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MovieCarousel } from "@/components/movie-carousel";
import { ShareModal } from "@/components/share-modal";
import { useState } from "react";
import { useDownloadStore } from "@/store/downloadStore";
import { useToast } from "@/hooks/use-toast";

export default function Detail() {
  const { id, type } = useParams();
  const [, setLocation] = useLocation();
  const mediaType = type === 'tv' ? 'tv' : 'movie';
  const contentId = parseInt(id || "0");
  
  const [shareOpen, setShareOpen] = useState(false);
  const { toast } = useToast();
  
  const isMovie = mediaType === 'movie';
  
  const { data: movieData, isLoading: movieLoading } = useGetMovieDetail(contentId, {
    query: { enabled: isMovie && !!contentId, queryKey: getGetMovieDetailQueryKey(contentId) }
  });
  
  const { data: tvData, isLoading: tvLoading } = useGetTVDetail(contentId, {
    query: { enabled: !isMovie && !!contentId, queryKey: getGetTVDetailQueryKey(contentId) }
  });

  const data = isMovie ? movieData : tvData;
  const isLoading = isMovie ? movieLoading : tvLoading;

  const { data: recs, isLoading: recsLoading } = useGetMovieRecommendations(contentId, {
    query: { enabled: isMovie && !!contentId }
  });

  const { data: watchlist } = useGetWatchlist();
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();
  
  const addDownload = useDownloadStore(state => state.addDownload);
  const downloads = useDownloadStore(state => state.downloads);

  const normalizedWatchlist = Array.isArray(watchlist) ? watchlist : [];
  const isWatchlisted = normalizedWatchlist.some(
    item => item.tmdb_id === contentId && item.media_type === mediaType
  );
  const downloadItem = downloads.find(d => d.id === `${mediaType}-${contentId}`);


  const handleWatchlist = () => {
    if (!data) return;
    
    if (isWatchlisted) {
      const item = watchlist?.find(i => i.tmdb_id === contentId && i.media_type === mediaType);
      if (item) {
        removeFromWatchlist.mutate({ id: item.id }, {
          onSuccess: () => toast({ title: "Removed from watchlist" })
        });
      }
    } else {
      addToWatchlist.mutate({
        data: {
          tmdb_id: contentId,
          media_type: mediaType,
          title: data.title || (data as any).name,
          poster_path: data.poster_path
        }
      }, {
        onSuccess: () => toast({ title: "Added to watchlist" })
      });
    }
  };

  const handleDownload = () => {
    if (!data || downloadItem) return;
    addDownload({
      id: `${mediaType}-${contentId}`,
      tmdbId: contentId,
      mediaType,
      title: data.title || (data as any).name,
      posterPath: data.poster_path || null,
    });
    toast({
      title: "Download Started",
      description: "Check the downloads page for progress."
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="h-[70vh] w-full relative">
          <Skeleton className="w-full h-full" />
        </div>
      </Layout>
    );
  }

  if (!data) {
    return (
      <Layout>
        <div className="py-32 text-center">Content not found.</div>
      </Layout>
    );
  }

  const title = data.title || (data as any).name;
  const releaseDate = data.release_date || (data as any).first_air_date;
  const year = releaseDate ? releaseDate.split('-')[0] : '';

  return (
    <Layout>
      {/* Hero Backdrop */}
      <div className="relative w-full pb-16 md:pb-24">
        <div className="absolute inset-0 h-[60vh] md:h-[80vh] w-full -z-10">
          <div className="absolute inset-0 bg-background/80 md:bg-background/40 backdrop-blur-3xl md:backdrop-blur-none z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent z-10" />
          {data.backdrop_path && (
            <img
              src={`https://image.tmdb.org/t/p/original${data.backdrop_path}`}
              alt=""
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="container mx-auto px-6 md:px-10 pt-24 md:pt-32">
          <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
            {/* Poster */}
            <div className="w-48 md:w-64 lg:w-80 shrink-0 mx-auto md:mx-0 -mt-12 md:mt-0 relative z-20">
              <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                {data.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${data.poster_path}`}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-card flex items-center justify-center text-muted-foreground">
                    No Poster
                  </div>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 flex flex-col justify-center relative z-20">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-['Bebas_Neue'] tracking-wide text-white drop-shadow-lg">
                {title}
              </h1>
              
              {data.tagline && (
                <p className="text-lg md:text-xl italic text-white/70 mt-2 mb-4">
                  "{data.tagline}"
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-white/80 mt-4 mb-6">
                <div className="flex items-center gap-1.5 bg-chart-3/20 text-chart-3 px-2 py-1 rounded-md">
                  <Star className="w-4 h-4 fill-current" />
                  {data.vote_average ? data.vote_average.toFixed(1) : "NR"}
                </div>
                {year && (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {year}
                  </div>
                )}
                {isMovie && data.runtime && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {Math.floor(data.runtime / 60)}h {data.runtime % 60}m
                  </div>
                )}
                {!isMovie && data.number_of_seasons && (
                  <div className="flex items-center gap-1.5">
                    {data.number_of_seasons} Season{data.number_of_seasons !== 1 ? 's' : ''}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {data.genres?.map(g => (
                  <span key={g.id} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-white/70">
                    {g.name}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 mb-10">
                <Link href={`/watch/${mediaType}/${contentId}`}>
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-medium px-8 h-12 rounded-full text-base">
                    <Play className="w-5 h-5 mr-2 fill-current" />
                    Watch Ads and Movie
                  </Button>
                </Link>
                
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={handleWatchlist}
                  disabled={addToWatchlist.isPending || removeFromWatchlist.isPending}
                  className={`border-white/20 font-medium px-6 h-12 rounded-full text-base backdrop-blur-sm ${
                    isWatchlisted ? 'bg-white text-black hover:bg-white/90' : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {isWatchlisted ? <Check className="w-5 h-5 mr-2" /> : <Plus className="w-5 h-5 mr-2" />}
                  {isWatchlisted ? 'Watchlisted' : 'Watchlist'}
                </Button>

                <Button 
                  size="icon" 
                  variant="outline" 
                  onClick={handleDownload}
                  disabled={!!downloadItem}
                  className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm"
                  title="Download for offline viewing"
                >
                  {downloadItem?.status === 'complete' ? <Check className="w-5 h-5 text-green-500" /> : <Download className="w-5 h-5" />}
                </Button>

                <Button 
                  size="icon" 
                  variant="outline" 
                  onClick={() => setShareOpen(true)}
                  className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm"
                  title="Share securely"
                >
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Overview</h3>
                <p className="text-white/80 leading-relaxed max-w-3xl">
                  {data.overview || "No overview available."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {data.cast && data.cast.length > 0 && (
        <div className="container mx-auto px-6 md:px-10 py-12">
          <h2 className="text-2xl font-semibold mb-6">Cast</h2>
          <div className="flex overflow-x-auto pb-6 -mx-6 px-6 md:mx-0 md:px-0 gap-4 no-scrollbar">
            {data.cast.slice(0, 15).map(person => (
              <div key={person.id} className="flex-none w-32 md:w-36 text-center">
                <div className="aspect-[2/3] rounded-lg overflow-hidden bg-muted mb-3 relative">
                  {person.profile_path ? (
                    <img 
                      src={`https://image.tmdb.org/t/p/w276_and_h350_face${person.profile_path}`}
                      alt={person.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground bg-card">
                      No Photo
                    </div>
                  )}
                </div>
                <h4 className="font-medium text-sm line-clamp-1">{person.name}</h4>
                <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{person.character}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {isMovie && recs?.results && recs.results.length > 0 && (
        <div className="pb-20">
          <MovieCarousel 
            title="More Like This" 
            items={recs.results} 
            isLoading={recsLoading} 
          />
        </div>
      )}

      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        contentId={contentId}
        mediaType={mediaType}
        title={title}
        posterPath={data.poster_path}
      />
    </Layout>
  );
}