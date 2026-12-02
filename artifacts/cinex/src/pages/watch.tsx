import { useParams, useLocation } from "wouter";
import { ArrowLeft, Loader2, Play, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Temporary house-ad creative for testing. Replace with the publisher's VAST
// creative/player integration when CINEX receives an active VAST tag.
const TEST_AD_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export default function Watch() {
  const { mediaType, id } = useParams();
  const [, setLocation] = useLocation();
  const [controlsVisible, setControlsVisible] = useState(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [adFinished, setAdFinished] = useState(false);
  const [adError, setAdError] = useState(false);
  const [adAttempt, setAdAttempt] = useState(0);

  useEffect(() => {
    // The movie iframe is deliberately not mounted until the ad completes.
    if (!adFinished) {
      fetch("/api/ad-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "ad-start" }),
      }).catch(() => {});
    }
  }, [adFinished, adAttempt]);

  useEffect(() => {
    if (!adFinished || !iframeLoaded) return;
    fetch("/api/ad-events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "movie-start" }),
    }).catch(() => {});
  }, [adFinished, iframeLoaded, mediaType, id]);

  useEffect(() => {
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
  }, []);

  if (!mediaType || !id) return <div>Invalid URL</div>;

  const completeAd = () => {
    setAdError(false);
    setAdFinished(true);
    fetch("/api/ad-events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "ad-complete" }),
    }).catch(() => {});
  };

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden flex flex-col">
      {!adFinished && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black p-5">
          <div className="mb-4 flex w-full max-w-3xl items-center justify-between text-white">
            <div>
              <p className="font-semibold">CINEX advertisement</p>
              <p className="text-xs text-white/60">Sample ad for playback testing</p>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">Ad first</span>
          </div>

          {!adError ? (
            <video
              key={adAttempt}
              src={TEST_AD_VIDEO}
              autoPlay
              playsInline
              onEnded={completeAd}
              onError={() => setAdError(true)}
              className="max-h-[70vh] w-full max-w-3xl bg-black"
            />
          ) : (
            <div className="flex min-h-56 w-full max-w-3xl flex-col items-center justify-center gap-4 rounded-xl border border-white/10 bg-white/5 p-6 text-center text-white">
              <p className="font-semibold">The advertisement could not be loaded.</p>
              <p className="text-sm text-white/60">The movie has not been unlocked. Check your connection and try again.</p>
              <button
                onClick={() => {
                  setAdError(false);
                  setAdAttempt((attempt) => attempt + 1);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-black"
              >
                <RotateCcw className="h-4 w-4" /> Retry advertisement
              </button>
            </div>
          )}

          <p className="mt-4 max-w-3xl text-center text-xs text-white/50">
            The movie will start automatically after the advertisement finishes.
          </p>
        </div>
      )}

      {!iframeLoaded && adFinished && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-20">
          <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
          <p className="text-white/60 font-medium">Starting your movie...</p>
        </div>
      )}

      <AnimatePresence>
        {controlsVisible && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 left-0 right-0 p-6 z-30 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between pointer-events-none"
          >
            <button
              onClick={() => setLocation(`/${mediaType}/${id}`)}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-black/40 hover:bg-black/80 text-white backdrop-blur-md transition-colors pointer-events-auto border border-white/10"
              aria-label="Back to movie details"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="font-['Bebas_Neue'] text-2xl tracking-wider text-primary drop-shadow-md">CINEX</div>
          </motion.div>
        )}
      </AnimatePresence>

      {adFinished && (
        <iframe
          src={`https://vidsrc.me/embed/${mediaType}/${id}`}
          className="w-full h-full border-0 absolute inset-0 z-10"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          onLoad={() => setIframeLoaded(true)}
          title="CINEX movie player"
        />
      )}
    </div>
  );
}
