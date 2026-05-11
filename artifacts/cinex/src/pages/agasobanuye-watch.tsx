import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Download,
  Film,
  Mic,
  Calendar,
  Tag,
  Play,
  CheckCircle2,
} from "lucide-react";
import { Link, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useDownloadStore } from "@/store/downloadStore";

type MovieDetail = {
  slug: string;
  title: string;
  year: string;
  genre: string;
  interpreter: string;
  poster: string;
  downloadUrl: string;
  more: Array<{
    slug: string;
    title: string;
    poster: string;
    year: string;
    interpreter: string;
  }>;
};

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const API = `${BASE}/api`;

export default function AgasobanuyeWatchPage() {
  const [, params] = useRoute("/agasobanuye/:slug");
  const slug = params?.slug ?? "";
  const videoRef = useRef<HTMLVideoElement>(null);
  const [triggerDownload, setTriggerDownload] = useState(false);

  const { downloads, addDownload } = useDownloadStore();

  const { data: movie, isLoading, error } = useQuery<MovieDetail>({
    queryKey: ["agasobanuye-movie", slug],
    queryFn: () => fetch(`${API}/agasobanuye/${slug}`).then((r) => {
      if (!r.ok) throw new Error("Movie not found");
      return r.json();
    }),
    enabled: !!slug,
  });

  const streamUrl = `${API}/proxy/agasobanuye/stream/${slug}`;
  const downloadUrl = `${API}/proxy/agasobanuye/download/${slug}`;

  const existingDownload = downloads.find(d => d.id === `aga-${slug}`);
  const isDownloaded = existingDownload?.status === 'complete';
  const isDownloading = existingDownload && existingDownload.status !== 'complete';

  const handleDownload = () => {
    if (isDownloaded || isDownloading) return;

    addDownload({
      id: `aga-${slug}`,
      source: 'agasobanuye',
      slug,
      title: movie?.title ?? slug,
      posterPath: null,
      posterUrl: movie?.poster,
      downloadUrl,
    });

    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `${movie?.title ?? slug} - ${movie?.interpreter ?? ""}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTriggerDownload(true);
    setTimeout(() => setTriggerDownload(false), 3000);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-background">
          <div className="container mx-auto max-w-5xl px-6 pt-24 pb-20">
            <Skeleton className="w-full aspect-video rounded-xl mb-6" />
            <Skeleton className="h-8 w-64 mb-3" />
            <Skeleton className="h-5 w-48" />
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !movie) {
    return (
      <Layout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center text-white/60">
            <Film className="w-16 h-16 mx-auto mb-4" />
            <p className="text-xl mb-4">Movie not found</p>
            <Link href="/agasobanuye">
              <Button variant="outline" className="border-white/10 text-white hover:bg-white/10">
                Back to Agasobanuye
              </Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-5xl px-4 pt-20 pb-20">
          <Link href="/agasobanuye">
            <button className="flex items-center gap-2 text-white/60 hover:text-white mb-6 transition-colors text-sm">
              <ArrowLeft className="w-4 h-4" />
              Back to Agasobanuye
            </button>
          </Link>

          <div className="w-full rounded-xl overflow-hidden bg-black shadow-2xl mb-6">
            <video
              ref={videoRef}
              src={streamUrl}
              controls
              className="w-full aspect-video"
              poster={movie.poster}
              controlsList="nodownload"
              preload="metadata"
              playsInline
            >
              Your browser does not support the video tag.
            </video>
          </div>

          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      Kinyarwanda
                    </span>
                    {movie.genre && (
                      <span className="bg-white/10 text-white/70 text-xs px-2 py-0.5 rounded">
                        {movie.genre}
                      </span>
                    )}
                  </div>
                  <h1 className="text-3xl md:text-4xl font-['Bebas_Neue'] tracking-wide text-white">
                    {movie.title}
                  </h1>
                </div>

                <Button
                  onClick={handleDownload}
                  disabled={!!isDownloading}
                  className={`shrink-0 ${isDownloaded ? 'bg-green-600 hover:bg-green-700' : 'bg-primary hover:bg-primary/90'} text-white`}
                >
                  {isDownloaded ? (
                    <><CheckCircle2 className="w-4 h-4 mr-2" />Downloaded</>
                  ) : isDownloading ? (
                    <><Download className="w-4 h-4 mr-2 animate-bounce" />{Math.round(existingDownload!.progress)}%</>
                  ) : (
                    <><Download className="w-4 h-4 mr-2" />Download</>
                  )}
                </Button>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-white/60">
                {movie.interpreter && (
                  <div className="flex items-center gap-1.5">
                    <Mic className="w-4 h-4 text-primary" />
                    <span>Interpreted by <span className="text-primary">{movie.interpreter}</span></span>
                  </div>
                )}
                {movie.year && (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>{movie.year}</span>
                  </div>
                )}
                {movie.genre && (
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-4 h-4" />
                    <span>{movie.genre}</span>
                  </div>
                )}
              </div>

              {existingDownload && existingDownload.status !== 'complete' && (
                <div className="mt-4 bg-card rounded-lg p-3 border border-white/5">
                  <div className="flex justify-between text-xs text-white/60 mb-1.5">
                    <span>Downloading…</span>
                    <span>{Math.round(existingDownload.progress)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${existingDownload.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {movie.more && movie.more.length > 0 && (
            <div className="mt-10">
              <h2 className="text-xl font-['Bebas_Neue'] tracking-wide text-white mb-4">
                More by {movie.interpreter}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3">
                {movie.more.map((m) => (
                  <Link key={m.slug} href={`/agasobanuye/${m.slug}`}>
                    <div className="group cursor-pointer">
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
                            <Film className="w-6 h-6" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                          <Play className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 fill-white transition-opacity duration-300" />
                        </div>
                      </div>
                      <p className="text-white text-xs mt-1.5 line-clamp-1 font-medium">{m.title}</p>
                      {m.year && <p className="text-white/40 text-[10px]">{m.year}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
