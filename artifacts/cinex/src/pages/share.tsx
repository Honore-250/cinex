import { useParams, useLocation } from "wouter";
import { Loader2, Play, AlertCircle, Calendar, Users, Clock } from "lucide-react";
import { useGetShareLink } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";

export default function ShareRecipient() {
  const { token } = useParams();
  const [, setLocation] = useLocation();

  const { data, isLoading, error } = useGetShareLink(token || "");

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
        <p className="text-white/60">Verifying secure link...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mb-6">
          <AlertCircle className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Link Invalid or Expired</h1>
        <p className="text-muted-foreground max-w-md mb-8">
          This secure screening link has either expired or reached its maximum view limit. Please request a new link from the sender.
        </p>
        <Button onClick={() => setLocation("/")} variant="outline" className="bg-card">
          Go to Homepage
        </Button>
      </div>
    );
  }

  const viewsRemaining = data.max_views - data.view_count;
  const expiresAt = new Date(data.expires_at);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col relative overflow-hidden">
      {/* Cinematic Blur Background */}
      <div className="absolute inset-0 z-0 opacity-20 blur-3xl scale-110 pointer-events-none">
        {data.poster_path && (
          <img 
            src={`https://image.tmdb.org/t/p/w500${data.poster_path}`} 
            alt="" 
            className="w-full h-full object-cover"
          />
        )}
      </div>

      <header className="h-20 flex items-center px-6 md:px-10 relative z-10">
        <div className="font-['Bebas_Neue'] text-3xl tracking-wider text-primary">
          SCHOLR
        </div>
        <div className="ml-4 pl-4 border-l border-white/20 text-sm font-medium text-white/60">
          Private Screening
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-4xl grid md:grid-cols-[1fr_2fr] gap-8 lg:gap-12 items-center">
          
          <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10 w-48 md:w-full mx-auto">
            {data.poster_path ? (
              <img
                src={`https://image.tmdb.org/t/p/w500${data.poster_path}`}
                alt={data.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-card flex items-center justify-center text-muted-foreground">
                No Image
              </div>
            )}
          </div>

          <div className="flex flex-col text-center md:text-left">
            <div className="inline-flex items-center justify-center md:justify-start gap-2 mb-4 text-xs font-medium text-primary">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              SECURE STREAM READY
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-['Bebas_Neue'] tracking-wide text-white mb-6">
              {data.title}
            </h1>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-card/50 backdrop-blur-sm border border-white/5 rounded-lg p-4 flex flex-col items-center md:items-start">
                <div className="flex items-center text-muted-foreground text-xs mb-1 uppercase tracking-wider font-semibold">
                  <Users className="w-3 h-3 mr-1.5" /> Views Remaining
                </div>
                <div className="text-2xl font-bold text-white">
                  {viewsRemaining} <span className="text-sm font-normal text-muted-foreground">of {data.max_views}</span>
                </div>
              </div>

              <div className="bg-card/50 backdrop-blur-sm border border-white/5 rounded-lg p-4 flex flex-col items-center md:items-start">
                <div className="flex items-center text-muted-foreground text-xs mb-1 uppercase tracking-wider font-semibold">
                  <Clock className="w-3 h-3 mr-1.5" /> Expires In
                </div>
                <div className="text-lg font-bold text-white mt-1">
                  {formatDistanceToNow(expiresAt)}
                </div>
              </div>
            </div>

            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-white font-medium h-14 rounded-full text-lg w-full md:w-auto md:px-12 shadow-[0_0_40px_-10px_rgba(229,9,20,0.5)]"
              onClick={() => setLocation(`/watch/${data.media_type}/${data.content_id}`)}
            >
              <Play className="w-6 h-6 mr-2 fill-current" />
              Enter Screening Room
            </Button>
            
            <p className="text-xs text-muted-foreground mt-4 md:max-w-md">
              This is a private link. Starting playback will consume one view. Downloads and screen recording are disabled for secure links.
            </p>
          </div>

        </div>
      </main>
    </div>
  );
}