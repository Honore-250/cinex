import { useParams, useLocation } from "wouter";
import { ArrowLeft, Loader2, Play, Volume2, VolumeX } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TEST_AD_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export default function Watch() {
  const { mediaType, id } = useParams();
  const [, setLocation] = useLocation();
  const [controlsVisible, setControlsVisible] = useState(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [preRollComplete, setPreRollComplete] = useState(false);
  const [adError, setAdError] = useState(false);
  const [adMuted, setAdMuted] = useState(true);

  useEffect(() => {
    if (!iframeLoaded) return;
    fetch("/api/ad-events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "movie-start" })
    }).catch(() => {});
  }, [iframeLoaded, mediaType, id]);

  useEffect(() => {
    if (!preRollComplete) return;
    let timeout: ReturnType<typeof setTimeout>;
    const handleMouseMove = () => {
      setControlsVisible(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setControlsVisible(false), 3000);
    };
    window.addEventListener("mousemove", handleMouseMove);
    timeout = setTimeout(() => setControlsVisible(false), 3000);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      clearTimeout(timeout);
    };
  }, [preRollComplete]);

  if (!mediaType || !id) return <div>Invalid URL</div>;

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden bg-black text-white">
      {!preRollComplete ? (
        <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-center bg-black">
          <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-7">
            <button
              onClick={() => setLocation(`/${mediaType}/${id}`)}
              aria-label="Back to movie details"
              className="rounded-full border border-white/15 bg-black/50 p-3 text-white backdrop-blur"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white text-2xl font-black text-zinc-950 shadow-lg">
              S<span className="text-rose-600">.</span>
            </div>
          </div>

          <div className="w-full max-w-6xl px-0 sm:px-6">
            <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
              <div>
                <p className="text-sm font-semibold tracking-wide text-white">Advertisement</p>
                <p className="mt-1 text-xs text-white/55">Sample creative for playback testing — not a paid ad</p>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/70">Ad first</span>
            </div>

            <div className="relative aspect-video w-full overflow-hidden bg-zinc-950 sm:rounded-xl">
              {!adError ? (
                <video
                  key={`scholr-preroll-${mediaType}-${id}`}
                  src={TEST_AD_VIDEO}
                  autoPlay
                  muted={adMuted}
                  playsInline
                  preload="auto"
                  onEnded={() => setPreRollComplete(true)}
                  onError={() => setAdError(true)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
                  <p className="text-sm text-white/70">The sample advertisement could not load.</p>
                  <button
                    onClick={() => setPreRollComplete(true)}
                    className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-black"
                  >
                    Continue to movie
                  </button>
                </div>
              )}
              {!adError && (
                <button
                  onClick={() => setAdMuted(value => !value)}
                  aria-label={adMuted ? "Unmute sample advertisement" : "Mute sample advertisement"}
                  className="absolute bottom-3 right-3 rounded-full bg-black/65 p-3 text-white"
                >
                  {adMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
              )}
            </div>
            <p className="px-4 pt-4 text-center text-sm text-white/55 sm:px-0">
              The movie will start automatically after the advertisement finishes.
            </p>
          </div>
        </div>
      ) : (
        <>
          {!iframeLoaded && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black">
              <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
              <p className="font-medium text-white/60">Connecting to movie stream...</p>
            </div>
          )}

          <AnimatePresence>
            {controlsVisible && (
              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                className="absolute left-0 right-0 top-0 z-30 flex items-center justify-start bg-gradient-to-b from-black/80 to-transparent p-4 sm:p-6 pointer-events-none"
              >
                <button
                  onClick={() => setLocation(`/${mediaType}/${id}`)}
                  aria-label="Back to movie details"
                  className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white backdrop-blur-md"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pointer-events-none absolute right-4 top-4 z-40 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white text-2xl font-black text-zinc-950 shadow-lg sm:right-6 sm:top-5">
            scholr<span className="text-primary">.</span>
          </div>

          <iframe
            src={`https://vidsrc.me/embed/${mediaType}/${id}`}
            title="Movie player"
            className="absolute inset-0 z-10 h-full w-full border-0"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            onLoad={() => setIframeLoaded(true)}
          />
        </>
      )}
    </div>
  );
}
