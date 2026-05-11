import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DownloadPicker, Quality } from "@/components/download-picker";
import {
  ArrowLeft,
  Download,
  Film,
  Mic,
  Calendar,
  Tag,
  Play,
  CheckCircle2,
  Share2,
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
  const [pickerOpen, setPickerOpen] = useState(false);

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

  const handleDownloadConfirm = (quality: Quality) => {
    if (isDownloaded || isDownloading) return;
    addDownload({
      id: `aga-${slug}`,
      source: 'agasobanuye',
      slug,
      title: movie?.title ?? slug,
      posterPath: null,
      posterUrl: movie?.poster,
      downloadUrl: `${downloadUrl}?q=${quality}`,
    });
    const a = document.createElement("a");
    a.href = `${downloadUrl}?q=${quality}`;
    a.download = `${movie?.title ?? slug} - ${movie?.interpreter ?? ""} [${quality}].mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleWhatsAppShare = () => {
    const text = `Watch "${movie?.title}" (Kinyarwanda dubbed by ${movie?.interpreter}) on CINEX: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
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

                <div className="flex gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleWhatsAppShare}
                    className="border-white/10 text-white/70 hover:text-white hover:bg-white/10 gap-1.5"
                  >
                    <Share2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Share</span>
                  </Button>

                  <Button
                    onClick={() => { if (!isDownloaded && !isDownloading) setPickerOpen(true); }}
                    disabled={!!isDownloading}
                    className={`${isDownloaded ? 'bg-green-600 hover:bg-green-700' : 'bg-primary hover:bg-primary/90'} text-white`}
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
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-white/60">
                {movie.interpreter && (
                  <Link href={`/izisobanuye/${movie.interpreter.toLowerCase().replace(/\s+/g, '-')}`}>
                    <div className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer">
                      <Mic className="w-4 h-4 text-primary" />
                      <span>Interpreted by <span className="text-primary">{movie.interpreter}</span></span>
                    </div>
                  </Link>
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

              <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-xl">
                <p className="text-white/40 text-xs uppercase tracking-widest mb-2 font-semibold">Share on WhatsApp</p>
                <button
                  onClick={handleWhatsAppShare}
                  className="flex items-center gap-3 w-full text-left hover:bg-white/5 rounded-lg p-2 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-full bg-[#25D366]/20 border border-[#25D366]/30 flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#25D366]">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium group-hover:text-[#25D366] transition-colors">
                      Share "{movie.title}" on WhatsApp
                    </p>
                    <p className="text-white/40 text-xs">Rwanda's #1 sharing channel</p>
                  </div>
                </button>
              </div>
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

      <DownloadPicker
        open={pickerOpen}
        title={movie.title}
        onClose={() => setPickerOpen(false)}
        onConfirm={handleDownloadConfirm}
      />
    </Layout>
  );
}
