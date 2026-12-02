import { useParams, useLocation } from "wouter";
import { ArrowLeft, Loader2, Play, X } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TEST_AD_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export default function Watch() {
  const { mediaType, id } = useParams();
  const [, setLocation] = useLocation();
  const [controlsVisible, setControlsVisible] = useState(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [watchAdsVisible, setWatchAdsVisible] = useState(false);
  const [testAdOpen, setTestAdOpen] = useState(false);
  const [testAdResult, setTestAdResult] = useState("");

  useEffect(() => {
    fetch("/api/ad-events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "movie-start" }) }).catch(() => {});
  }, [mediaType, id]);

  // Show the voluntary Watch Ads prompt two minutes after the movie iframe loads.
  useEffect(() => {
    if (!iframeLoaded) return;
    const timer = window.setTimeout(() => setWatchAdsVisible(true), 2 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, [iframeLoaded, mediaType, id]);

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

  const startAdInterruptionTest = () => {
    setTestAdResult("Sample test video starting. The current embedded movie player may continue playing underneath this overlay.");
    setTestAdOpen(true);
  };

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden flex flex-col">
      {!iframeLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-20">
          <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
          <p className="text-white/60 font-medium">Connecting to secure stream...</p>
        </div>
      )}

      <AnimatePresence>
        {controlsVisible && !testAdOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 left-0 right-0 p-6 z-30 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between pointer-events-none"
          >
            <button
              onClick={() => setLocation(`/${mediaType}/${id}`)}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-black/40 hover:bg-black/80 text-white backdrop-blur-md transition-colors pointer-events-auto border border-white/10"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="font-['Bebas_Neue'] text-2xl tracking-wider text-primary drop-shadow-md">CINEX</div>
          </motion.div>
        )}
      </AnimatePresence>

      {watchAdsVisible && !testAdOpen && (
        <button
          type="button"
          onClick={startAdInterruptionTest}
          className="absolute bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-black shadow-lg"
        >
          <Play className="h-4 w-4" /> Watch Ads
        </button>
      )}

      <iframe
        src={`https://vidsrc.me/embed/${mediaType}/${id}`}
        className="w-full h-full border-0 absolute inset-0 z-10"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        onLoad={() => setIframeLoaded(true)}
      />

      {testAdOpen && (
        <div className="fixed inset-0 z-[60] flex h-[100dvh] w-screen flex-col items-center justify-center overflow-hidden bg-black p-0">
          <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-4 pb-8 pt-4 text-white">
            <div>
              <p className="font-semibold">CINEX ad interruption test</p>
              <p className="text-xs text-white/60">Sample video only — not a paid advertisement.</p>
            </div>
            <button onClick={() => setTestAdOpen(false)} aria-label="Close test ad" className="rounded-full bg-white/10 p-2">
              <X className="h-5 w-5" />
            </button>
          </div>
          <video
            key="cinex-ad-interruption-test"
            src={TEST_AD_VIDEO}
            autoPlay
            playsInline
            controls
            onPlay={() => setTestAdResult("Test video is playing. Check whether the movie's sound continues behind it.")}
            onEnded={() => setTestAdResult("Test video ended. Close this panel to return to the movie.")}
            onError={() => setTestAdResult("The sample video could not load. Check the connection and try again.")}
            className="h-full w-full max-h-none max-w-none bg-black object-contain"
          />
          <div className="absolute bottom-0 left-0 right-0 z-10 flex flex-col items-center bg-gradient-to-t from-black/90 to-transparent px-4 pb-5 pt-10">
            <p className="max-w-3xl text-center text-sm text-white/80">{testAdResult}</p>
            <button onClick={() => setTestAdOpen(false)} className="mt-3 rounded-full bg-primary px-5 py-3 font-semibold text-black">
              Return to movie
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
