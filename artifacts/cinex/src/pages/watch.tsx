import { useParams, useLocation } from "wouter";
import { ArrowLeft, Loader2, Play } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const IMA_SDK_URL = "https://imasdk.googleapis.com/js/sdkloader/ima3.js";
const GOOGLE_TEST_VAST_TAG = "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_ad_samples&sz=640x480&cust_params=sample_ct%3Dlinear&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&correlator=";

let imaSdkPromise: Promise<any> | null = null;

function loadImaSdk(): Promise<any> {
  const ima = (window as any).google?.ima;
  if (ima) return Promise.resolve(ima);
  if (!imaSdkPromise) {
    imaSdkPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(`script[src="${IMA_SDK_URL}"]`);
      const script = existing || document.createElement("script");
      const onLoad = () => {
        const sdk = (window as any).google?.ima;
        if (sdk) resolve(sdk);
        else reject(new Error("The video ad SDK did not initialize."));
      };
      if (!existing) {
        script.src = IMA_SDK_URL;
        script.async = true;
        script.onload = onLoad;
        script.onerror = () => reject(new Error("Could not load the video ad SDK."));
        document.head.appendChild(script);
      } else {
        script.addEventListener("load", onLoad, { once: true });
        if ((window as any).google?.ima) onLoad();
      }
    }).catch(error => {
      imaSdkPromise = null;
      throw error;
    });
  }
  return imaSdkPromise;
}

function getOrCreateGuestId(): string {
  const storageKey = "cinex:guest-id:v1";
  const existing = window.localStorage.getItem(storageKey);
  if (existing) return existing;
  const generated = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  window.localStorage.setItem(storageKey, generated);
  return generated;
}

function getUnlockKey(guestId: string, mediaType: string, movieId: string): string {
  return `cinex:movie-unlock:v1:${guestId}:${mediaType}:${movieId}`;
}

function getVastAdTag(runtimeMinutes: number): string {
  // Google sample inventory is used only for local integration testing.
  if (import.meta.env.DEV) return GOOGLE_TEST_VAST_TAG;
  const band = runtimeMinutes < 30 ? "SHORT" : runtimeMinutes < 60 ? "MEDIUM" : runtimeMinutes <= 120 ? "LONG" : "FEATURE";
  const tags = {
    SHORT: import.meta.env.VITE_CINEX_VAST_TAG_SHORT,
    MEDIUM: import.meta.env.VITE_CINEX_VAST_TAG_MEDIUM,
    LONG: import.meta.env.VITE_CINEX_VAST_TAG_LONG,
    FEATURE: import.meta.env.VITE_CINEX_VAST_TAG_FEATURE,
  };
  return tags[band] || import.meta.env.VITE_CINEX_VAST_TAG || "";
}

function formatRuntime(runtimeMinutes: number): string {
  const hours = Math.floor(runtimeMinutes / 60);
  const minutes = runtimeMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function logAdEvent(type: string) {
  fetch("/api/ad-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type }),
    keepalive: true,
  }).catch(() => undefined);
}

export default function Watch() {
  const { mediaType, id } = useParams();
  const [, setLocation] = useLocation();
  const adContainerRef = useRef<HTMLDivElement>(null);
  const adVideoRef = useRef<HTMLVideoElement>(null);
  const adManagerRef = useRef<any>(null);
  const guestId = useRef<string>(getOrCreateGuestId()).current;
  const hasCompletedAdRef = useRef(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [preRollComplete, setPreRollComplete] = useState(false);
  const [adLoading, setAdLoading] = useState(false);
  const [adStarted, setAdStarted] = useState(false);
  const [imaReady, setImaReady] = useState(false);
  const [runtimeMinutes, setRuntimeMinutes] = useState<number | null>(null);
  const [metadataError, setMetadataError] = useState("");
  const [adError, setAdError] = useState("");

  const isMovie = mediaType === "movie";
  const unlockKey = id ? getUnlockKey(guestId, mediaType || "movie", id) : "";

  useEffect(() => {
    let active = true;
    loadImaSdk()
      .then(() => { if (active) setImaReady(true); })
      .catch(error => { if (active) setAdError(error instanceof Error ? error.message : "Could not load the ad player."); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setIframeLoaded(false);
    setAdLoading(false);
    setAdStarted(false);
    setAdError("");
    setMetadataError("");
    setRuntimeMinutes(null);

    if (!isMovie || !id) {
      setPreRollComplete(true);
      return;
    }

    setPreRollComplete(window.localStorage.getItem(unlockKey) === "unlocked");
    fetch(`/api/proxy/tmdb/movies/${encodeURIComponent(id)}`)
      .then(async response => {
        if (!response.ok) throw new Error("Movie runtime could not be loaded.");
        return response.json();
      })
      .then(data => {
        const runtime = Number(data.runtime);
        if (!Number.isFinite(runtime) || runtime <= 0) {
          throw new Error("This movie does not have a valid runtime in the catalogue.");
        }
        setRuntimeMinutes(runtime);
      })
      .catch(error => setMetadataError(error instanceof Error ? error.message : "Could not load movie runtime."));
  }, [mediaType, id, isMovie, unlockKey]);

  useEffect(() => {
    if (!iframeLoaded) return;
    logAdEvent("movie-start");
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
    try { adManagerRef.current?.destroy(); } catch { /* SDK may already be disposed */ }
  }, []);

  const completeUnlock = () => {
    window.localStorage.setItem(unlockKey, "unlocked");
    logAdEvent("ad-complete");
    setAdLoading(false);
    setAdStarted(false);
    setPreRollComplete(true);
    try { adManagerRef.current?.destroy(); } catch { /* ad already completed */ }
    adManagerRef.current = null;
  };

  const startRewardedAd = () => {
    if (adLoading || preRollComplete) return;
    const ima = (window as any).google?.ima;
    if (!imaReady || !ima) {
      setAdError("The IMA player is still loading. Please try again in a moment.");
      return;
    }
    if (runtimeMinutes === null) {
      setAdError("CINEX must detect the movie runtime before requesting an advertisement.");
      return;
    }
    const adTag = getVastAdTag(runtimeMinutes);
    if (!adTag) {
      setAdError("No valid VAST tag is configured for this movie length. Add the appropriate VITE_CINEX_VAST_TAG environment variable.");
      return;
    }

    const video = adVideoRef.current;
    const container = adContainerRef.current;
    if (!video || !container) {
      setAdError("The advertisement player is not ready.");
      return;
    }

    setAdLoading(true);
    setAdStarted(false);
    setAdError("");
    hasCompletedAdRef.current = false;
    logAdEvent("ad-request");

    try {
      // IMA initialization is synchronous inside the button click for mobile browsers.
      video.load();
      const displayContainer = new ima.AdDisplayContainer(container, video);
      displayContainer.initialize();
      const loader = new ima.AdsLoader(displayContainer);
      const width = Math.max(320, container.clientWidth || 640);
      const height = Math.max(180, container.clientHeight || 360);

      loader.addEventListener(ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED, (event: any) => {
        try {
          const manager = event.getAdsManager(video);
          adManagerRef.current = manager;
          manager.addEventListener(ima.AdEvent.Type.STARTED, () => {
            setAdStarted(true);
            setAdLoading(false);
            logAdEvent("ad-start");
          });
          manager.addEventListener(ima.AdEvent.Type.COMPLETE, () => {
            hasCompletedAdRef.current = true;
          });
          manager.addEventListener(ima.AdEvent.Type.ALL_ADS_COMPLETED, () => {
            if (hasCompletedAdRef.current) {
              completeUnlock();
            } else {
              setAdLoading(false);
              setAdError("No advertisement was completed. The movie remains locked.");
            }
          });
          manager.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, (errorEvent: any) => {
            try { manager.destroy(); } catch { /* ignore cleanup error */ }
            adManagerRef.current = null;
            setAdLoading(false);
            setAdStarted(false);
            setAdError(errorEvent.getError?.()?.getMessage?.() || "The ad failed. The movie remains locked.");
            logAdEvent("ad-error");
          });
          manager.init(width, height, ima.ViewMode.NORMAL);
          manager.start();
        } catch (error) {
          setAdLoading(false);
          setAdError(error instanceof Error ? error.message : "The advertisement could not start.");
          logAdEvent("ad-error");
        }
      }, false);

      loader.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, (event: any) => {
        setAdLoading(false);
        setAdError(event.getError?.()?.getMessage?.() || "No playable advertisement was returned.");
        logAdEvent("ad-error");
      }, false);

      const request = new ima.AdsRequest();
      request.adTagUrl = adTag.includes("correlator=") ? adTag + Date.now() : adTag;
      request.contentDuration = runtimeMinutes * 60;
      request.setAdWillAutoPlay(false);
      request.setAdWillPlayMuted(false);
      request.linearAdSlotWidth = width;
      request.linearAdSlotHeight = height;
      request.nonLinearAdSlotWidth = width;
      request.nonLinearAdSlotHeight = Math.round(height / 3);
      loader.requestAds(request);
    } catch (error) {
      setAdLoading(false);
      setAdError(error instanceof Error ? error.message : "The advertisement could not be loaded.");
      logAdEvent("ad-error");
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

            {runtimeMinutes === null ? (
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-zinc-950 sm:rounded-xl">
                {metadataError ? <p className="px-6 text-center text-sm text-rose-300">{metadataError}</p> : <><Loader2 className="h-8 w-8 animate-spin text-white/60" /><p className="text-sm text-white/60">Detecting movie runtime…</p></>}
              </div>
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between rounded-lg bg-white/5 px-4 py-3 text-sm">
                  <span className="text-white/60">Movie runtime</span>
                  <strong className="text-white">{formatRuntime(runtimeMinutes)}</strong>
                </div>
                <div className="relative aspect-video w-full overflow-hidden bg-zinc-950 sm:rounded-xl">
                  <video ref={adVideoRef} playsInline className="absolute inset-0 h-full w-full object-contain" aria-label="Advertisement video" />
                  <div ref={adContainerRef} className="absolute inset-0 h-full w-full" />
                  {!adLoading && !adStarted && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/65 px-6 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white"><Play className="h-7 w-7 fill-current" /></div>
                      <p className="text-sm text-white/75">Press the button below when you're ready to watch.</p>
                    </div>
                  )}
                  {adLoading && <div className="pointer-events-none absolute bottom-4 left-0 right-0 flex items-center justify-center gap-2 text-sm text-white drop-shadow"><Loader2 className="h-4 w-4 animate-spin" />Loading advertisement...</div>}
                </div>
                <p className="mt-3 text-center text-xs text-white/45">CINEX selects an ad campaign based on movie length. The ad must finish successfully before the movie unlocks.</p>
              </>
            )}

            {adError && <p role="alert" className="mt-3 text-center text-sm text-rose-300">{adError}</p>}
            <div className="mt-5 flex justify-center">
              <button onClick={startRewardedAd} disabled={adLoading || !imaReady || runtimeMinutes === null || !!metadataError} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60">
                {adLoading || !imaReady ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
                {adLoading ? "Loading ad..." : !imaReady ? "Loading ad player…" : adError ? "Try advertisement again" : "Watch Ad to Unlock"}
              </button>
            </div>
            <p className="px-4 pt-4 text-center text-xs text-white/45 sm:px-0">Your movie starts only after the advertisement finishes successfully. Your unlock is remembered on this browser.</p>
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
