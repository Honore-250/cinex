import { Layout } from "@/components/layout";
import { useDownloadStore } from "@/store/downloadStore";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Play, Pause, X, AlertCircle, CheckCircle2, Download as DownloadIcon, Film } from "lucide-react";
import { Link } from "wouter";

export default function Downloads() {
  const { downloads, pauseDownload, resumeDownload, cancelDownload, removeDownload } = useDownloadStore();

  return (
    <Layout>
      <div className="container mx-auto px-4 md:px-10 py-24 min-h-screen">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl md:text-4xl font-['Bebas_Neue'] tracking-wide">
            Downloads
          </h1>
        </div>

        {downloads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center bg-card/30 rounded-2xl border border-white/5">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
              <DownloadIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">No downloads yet</h2>
            <p className="text-muted-foreground max-w-md">
              Titles you download for offline viewing will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {downloads.map((item) => {
              const isAga = item.source === 'agasobanuye';
              const posterSrc = isAga
                ? item.posterUrl
                : item.posterPath ? `https://image.tmdb.org/t/p/w154${item.posterPath}` : null;
              const watchHref = isAga
                ? `/agasobanuye/${item.slug}`
                : `/watch/${item.mediaType}/${item.tmdbId}`;

              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-card border border-white/5 hover:border-white/10 transition-colors"
                >
                  <div className="w-24 shrink-0 aspect-[2/3] rounded-md overflow-hidden bg-muted relative">
                    {posterSrc ? (
                      <img src={posterSrc} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                        <Film className="w-6 h-6" />
                      </div>
                    )}
                    {isAga && (
                      <div className="absolute top-1 left-1">
                        <span className="bg-primary text-white text-[8px] font-bold px-1 py-0.5 rounded uppercase">KIN</span>
                      </div>
                    )}
                    {item.status === 'complete' && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <Link href={watchHref}>
                          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                            <Play className="w-5 h-5 text-white fill-current ml-0.5" />
                          </div>
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">{item.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          {isAga && <span className="text-xs text-primary font-medium">Kinyarwanda</span>}
                          {item.status === 'downloading' && (
                            <span className="text-xs font-medium text-primary animate-pulse flex items-center gap-1">
                              <DownloadIcon className="w-3 h-3" /> Downloading
                            </span>
                          )}
                          {item.status === 'paused' && (
                            <span className="text-xs font-medium text-amber-500">Paused</span>
                          )}
                          {item.status === 'queued' && (
                            <span className="text-xs font-medium text-muted-foreground">Queued</span>
                          )}
                          {item.status === 'complete' && (
                            <span className="text-xs font-medium text-green-500 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Downloaded
                            </span>
                          )}
                          {item.status === 'failed' && (
                            <span className="text-xs font-medium text-destructive flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" /> Failed
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {item.status === 'downloading' && (
                          <Button size="icon" variant="secondary" onClick={() => pauseDownload(item.id)} className="w-8 h-8">
                            <Pause className="w-4 h-4" />
                          </Button>
                        )}
                        {(item.status === 'paused' || item.status === 'failed' || item.status === 'queued') && (
                          <Button size="icon" variant="secondary" onClick={() => resumeDownload(item.id)} className="w-8 h-8">
                            <Play className="w-4 h-4" />
                          </Button>
                        )}
                        {item.status !== 'complete' ? (
                          <Button size="icon" variant="ghost" onClick={() => cancelDownload(item.id)} className="w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                            <X className="w-4 h-4" />
                          </Button>
                        ) : (
                          <Button size="sm" variant="ghost" onClick={() => removeDownload(item.id)} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                            Delete
                          </Button>
                        )}
                      </div>
                    </div>

                    {item.status !== 'complete' && (
                      <div className="space-y-2 mt-auto">
                        <div className="flex justify-between text-xs text-muted-foreground font-medium">
                          <span>{item.progress.toFixed(1)}%</span>
                          <div className="flex gap-3">
                            {item.speed && <span>{item.speed}</span>}
                            {item.eta && <span>{item.eta}</span>}
                          </div>
                        </div>
                        <Progress
                          value={item.progress}
                          className="h-2 bg-muted"
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
