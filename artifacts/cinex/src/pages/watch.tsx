import { useParams, useLocation } from "wouter";
import { ArrowLeft, Loader2, Play } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const HILLTOP_VAST_TAG = "https://windy-imagination.com/djmWF_z.dLGzNRvaZwGOUr/eezmh9PuVZhUSlikjP/T/cp2/O/DjM/2CN-jxkYt_NAz/Y/4WM/zEYn3mMdwm";

let imaSdkPromise: Promise<any> | null = null;

function loadImaSdk(): Promise<any> {
  const ima = (window as any).google?.ima;
  if (ima) return Promise.resolve(ima);
  if (!imaSdkPromise) {
    imaSdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://imasdk.googleapis.com/js/sdkloader/ima3.js";
      script.async = true;
      script.onload = () => {
        const sdk = (window as any).google?.ima;
        if (sdk) resolve(sdk);
        else reject(new Error("The video ad SDK did not initialize."));
      };
      script.onerror = () => reject(new Error("Could not load the video ad SDK."));
      document.head.appendChild(script);
    }).catch(error => {
      imaSdkPromise = null;
      throw error;
    });
  }
  return imaSdkPromise;
}

export default function Watch() {
  const { mediaType, id } = useParams();
  const [, setLocation] = useLocation();
  const adContainerRef = useRef<HTMLDivElement>(null);
  const adVideoRef = useRef<HTMLVideoElement>(null);
  const adManagerRef = useRef<any>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [preRollComplete, setPreRollComplete] = useState(false);
  const [adLoading, setAdLoading] = useState(false);
  const [adError, setAdError] = useState("");

  useEffect(() => {
    setPreRollComplete(false);
    setIframeLoaded(false);
    setAdLoading(false);
    setAdError("");
  }, [mediaType, id]);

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

  useEffect(() => () => {
    try { adManagerRef.current?.destroy(); } catch {}
  }, []);

  const startRewardedAd = async () => {
    if (adLoading || preRollComplete) return;
    setAdLoading(true);
    setAdError("");
    try {
      const ima = await loadImaSdk();
      const video = adVideoRef.current;
      const container = adContainerRef.current;
      if (!video || !container) throw new Error("The advertisement player is not ready.");

      const displayContainer = new ima.AdDisplayContainer(container, video);
      displayContainer.initialize();
      const loader = new ima.AdsLoader(displayContainer);

      loader.addEventListener(ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED, (event: any) => {
        try {
          const manager = event.getAdsManager(video);
          adManagerRef.current = manager;
          manager.addEventListener(ima.AdEvent.Type.COMPLETE, () => {
            try { manager.destroy(); } catch {}
            adManagerRef.current = null;
            setAdLoading(false);
            setPreRollComplete(true);
          });
          manager.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, () => {
            try { manager.destroy(); } catch {}
            adManagerRef.current = null;
            setAdLoading(false);
            setAdError("No playable advertisement was returned. Please try again later.");
          });
          manager.init(container.clientWidth || 640, container.clientHeight || 360, ima.ViewMode.NORMAL);
          manager.start();
        } catch {
          setAdLoading(false);
          setAdError("The advertisement could not start. Please try again.");
        }
      }, false);

      loader.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, () => {
        setAdLoading(false);
        setAdError("No playable advertisement was returned. Please try again later.");
      }, false);

      const request = new ima.AdsRequest();
      request.adTagUrl = HILLTOP_VAST_TAG;
      request.linearAdSlotWidth = container.clientWidth || 640;
      request.linearAdSlotHeight = container.clientHeight || 360;
      request.nonLinearAdSlotWidth = container.clientWidth || 640;
      request.nonLinearAdSlotHeight = Math.round((container.clientHeight || 360) / 3);
      loader.requestAds(request);
    } catch (error) {
      setAdLoading(false);
      setAdError(error instanceof Error ? error.message : "The advertisement could not be loaded.");
    }
  };

  if (!mediaType || !id) return <div>Invalid URL</div>;

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden bg-black text-white">
      {!preRollComplete ? (
        <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-center bg-black">
          <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-7">
            <button onClick={() => setLocation(`/${mediaType}/${id}`)} aria-label="Back to movie details" className="rounded-full border border-white/15 bg-black/50 p-3 text-white backdrop-blur">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="text-5xl font-black leading-none tracking-tighter text-rose-600">S</div>
          </div>

          <div className="w-full max-w-6xl px-0 sm:px-6">
            <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
              <div>
                <p className="text-sm font-semibold tracking-wide text-white">Unlock this movie</p>
                <p className="mt-1 text-xs text-white/55">Watch an advertisement to continue</p>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/70">Rewarded video</span>
            </div>

            <div className="relative aspect-video w-full overflow-hidden bg-zinc-950 sm:rounded-xl">
              <video ref={adVideoRef} playsInline className="absolute inset-0 h-full w-full object-contain" aria-label="Advertisement video" />
              <div ref={adContainerRef} className="absolute inset-0 h-full w-full" />
              {!adLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/65 px-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white"><Play className="h-7 w-7 fill-current" /></div>
                  <p className="text-sm text-white/75">Press the button below when you're ready to watch.</p>
                </div>
              )}
              {adLoading && <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-2 text-sm text-white drop-shadow"><Loader2 className="h-4 w-4 animate-spin" />Loading advertisement...</div>}
            </div>

            {adError && <p role="alert" className="mt-3 text-center text-sm text-rose-300">{adError}</p>}
            <div className="mt-5 flex justify-center">
              <button onClick={startRewardedAd} disabled={adLoading} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-rose-500 disabled:cursor-wait disabled:opacity-60">
                {adLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
                {adLoading ? "Loading ad..." : adError ? "Try advertisement again" : "Watch Ad to Unlock"}
              </button>
            </div>
            <p className="px-4 pt-4 text-center text-xs text-white/45 sm:px-0">Your movie starts only after the advertisement finishes successfully.</p>
          </div>
        </div>
      ) : (
        <>
          {!iframeLoaded && <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black"><Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" /><p className="font-medium text-white/60">Connecting to movie stream...</p></div>}
          <AnimatePresence>
            {controlsVisible && (
              <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="absolute left-0 right-0 top-0 z-30 flex items-center justify-start bg-gradient-to-b from-black/80 to-transparent p-4 sm:p-6 pointer-events-none">
                <button onClick={() => setLocation(`/${mediaType}/${id}`)} aria-label="Back to movie details" className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white backdrop-blur-md"><ArrowLeft className="h-5 w-5" /></button>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="pointer-events-none absolute right-5 top-4 z-40 text-5xl font-black leading-none tracking-tighter text-rose-600 sm:right-7 sm:top-5">S</div>
          <iframe src={`https://vidsrc.me/embed/${mediaType}/${id}`} title="Movie player" className="absolute inset-0 z-10 h-full w-full border-0" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen onLoad={() => setIframeLoaded(true)} />
        </>
      )}
    </div>
  );
}
