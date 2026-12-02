import { useParams, useLocation } from "wouter";
import { ArrowLeft, Loader2, Play, ShieldCheck } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatRuntime, getMovieUnlockKey } from "@/lib/movie-ad-unlock";

const IMA_SDK_URL = "https://imasdk.googleapis.com/js/sdkloader/ima3.js";
const GOOGLE_TEST_VAST_TAG = "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_ad_samples&sz=640x480&cust_params=sample_ct%3Dlinear&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&correlator=";
function getVastAdTag(runtimeMinutes: number): string {
  if (import.meta.env.DEV) return GOOGLE_TEST_VAST_TAG;
  const band = runtimeMinutes < 30 ? "SHORT" : runtimeMinutes < 60 ? "MEDIUM" : runtimeMinutes <= 120 ? "LONG" : "FEATURE";
  return import.meta.env["VITE_CINEX_VAST_TAG_" + band] || import.meta.env.VITE_CINEX_VAST_TAG || "";
}

declare global {
  interface Window {
    google?: { ima?: any };
  }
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
  const [controlsVisible, setControlsVisible] = useState(true);
  const [runtimeMinutes, setRuntimeMinutes] = useState<number | null>(null);
  const [metadataError, setMetadataError] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [adOpen, setAdOpen] = useState(false);
  const [imaReady, setImaReady] = useState(false);
  const [adError, setAdError] = useState("");
  const [adLoading, setAdLoading] = useState(false);
  const guestId = useRef<string>(getOrCreateGuestId()).current;
  const adContainerRef = useRef<HTMLDivElement>(null);
  const adVideoRef = useRef<HTMLVideoElement>(null);
  const imaManagerRef = useRef<any>(null);
  const imaLoaderRef = useRef<any>(null);
  const imaDisplayContainerRef = useRef<any>(null);
  const hasCompletedAdRef = useRef(false);

  const isMovie = mediaType === "movie";
  const unlockKey = id ? getMovieUnlockKey(guestId, mediaType || "movie", id) : "";

  useEffect(() => {
    if (window.google?.ima) {
      setImaReady(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>('script[src="' + IMA_SDK_URL + '"]');
    const script = existing || document.createElement("script");
    const onLoad = () => setImaReady(!!window.google?.ima);
    const onError = () => setAdError("Google IMA SDK could not load. Check the connection and try again.");
    if (!existing) {
      script.src = IMA_SDK_URL;
      script.async = true;
      script.onload = onLoad;
      script.onerror = onError;
      document.head.appendChild(script);
    } else {
      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", onError, { once: true });
    }
    return () => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
    };
  }, []);

  useEffect(() => {
    if (!mediaType || !id || !isMovie) {
      setIsUnlocked(!isMovie);
      return;
    }
    setIsUnlocked(window.localStorage.getItem(unlockKey) === "unlocked");
    setRuntimeMinutes(null);
    setMetadataError("");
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

  useEffect(() => () => {
    try { imaManagerRef.current?.destroy(); } catch { /* SDK may already be disposed */ }
    try { imaLoaderRef.current?.destroy(); } catch { /* SDK may already be disposed */ }
  }, []);

  if (!mediaType || !id) return <div>Invalid URL</div>;

  const unlockMovie = () => {
    window.localStorage.setItem(unlockKey, "unlocked");
    logAdEvent("ad-complete");
    setIsUnlocked(true);
    setAdOpen(false);
    setAdLoading(false);
    try { imaManagerRef.current?.destroy(); } catch { /* already completed */ }
    imaManagerRef.current = null;
  };

  const startAd = () => {
    if (!window.google?.ima || !imaReady) {
      setAdError("The IMA player is still loading. Please try again in a moment.");
      return;
    }
    const vastAdTag = runtimeMinutes ? getVastAdTag(runtimeMinutes) : "";
    if (!vastAdTag) {
      setAdError("No VAST ad tag is configured. Add VITE_CINEX_VAST_TAG to the CINEX deployment environment.");
      return;
    }
    if (!adContainerRef.current || !adVideoRef.current) {
      setAdError("The advertisement player is not ready. Please try again.");
      return;
    }

    setAdError("");
    hasCompletedAdRef.current = false;
    setAdLoading(true);
    setAdOpen(true);
    logAdEvent("ad-request");

    try {
      const ima = window.google.ima;
      adVideoRef.current.load();
      const displayContainer = new ima.AdDisplayContainer(adContainerRef.current, adVideoRef.current);
      imaDisplayContainerRef.current = displayContainer;
      // Must be initialized directly from the user's click for mobile browser playback.
      displayContainer.initialize();

      const loader = new ima.AdsLoader(displayContainer);
      imaLoaderRef.current = loader;
      const width = Math.max(320, adContainerRef.current.clientWidth || window.innerWidth);
      const height = Math.max(180, adContainerRef.current.clientHeight || window.innerHeight);

      loader.addEventListener(ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED, (event: any) => {
        try {
          const manager = event.getAdsManager(adVideoRef.current);
          imaManagerRef.current = manager;

          // Only unlock after at least one creative completed and the ad pod ended.
          manager.addEventListener(ima.AdEvent.Type.COMPLETE, () => {
            hasCompletedAdRef.current = true;
          });
          manager.addEventListener(ima.AdEvent.Type.ALL_ADS_COMPLETED, () => {
            if (hasCompletedAdRef.current) {
              unlockMovie();
            } else {
              setAdLoading(false);
              setAdOpen(false);
              setAdError("No advertisement was completed. The movie remains locked.");
            }
          });
          manager.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, (errorEvent: any) => {
            try { manager.destroy(); } catch { /* ignore cleanup error */ }
            imaManagerRef.current = null;
            setAdLoading(false);
            setAdOpen(false);
            setAdError(errorEvent.getError?.()?.getMessage?.() || "The ad provider returned an error. No movie unlock was granted.");
            logAdEvent("ad-error");
          });

          manager.init(width, height, ima.ViewMode.NORMAL);
          manager.start();
          setAdLoading(false);
          logAdEvent("ad-start");
        } catch (error) {
          setAdLoading(false);
          setAdOpen(false);
          setAdError(error instanceof Error ? error.message : "Could not start the advertisement.");
          logAdEvent("ad-error");
        }
      }, false);

      loader.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, (event: any) => {
        setAdLoading(false);
        setAdOpen(false);
        setAdError(event.getError?.()?.getMessage?.() || "No advertisement was returned. Please try again later.");
        logAdEvent("ad-error");
      }, false);

      const request = new ima.AdsRequest();
      request.adTagUrl = vastAdTag.includes("correlator=")
        ? vastAdTag + Date.now()
        : vastAdTag;
      request.contentDuration = (runtimeMinutes || 0) * 60;
      request.linearAdSlotWidth = width;
      request.linearAdSlotHeight = height;
      request.nonLinearAdSlotWidth = width;
      request.nonLinearAdSlotHeight = Math.round(height / 3);
      request.setAdWillAutoPlay(false);
      request.setAdWillPlayMuted(false);
      loader.requestAds(request);
    } catch (error) {
      setAdLoading(false);
      setAdOpen(false);
      setAdError(error instanceof Error ? error.message : "Could not initialize Google IMA.");
      logAdEvent("ad-error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden flex flex-col">
      {!isUnlocked && isMovie && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-zinc-950 px-5 py-10">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900 p-6 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">CINEX access</p>
            <h1 className="mt-2 text-2xl font-bold text-white">Watch an ad to unlock this movie</h1>
            <p className="mt-2 text-sm leading-6 text-white/60">
              Complete the advertisement to watch the full movie without interruptions.
            </p>

            {runtimeMinutes === null ? (
              <div className="mt-6 flex items-center justify-center gap-2 text-sm text-white/60">
                {metadataError ? null : <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{metadataError || "Loading movie runtime…"}</span>
              </div>
            ) : (
              <div className="mt-5 rounded-xl bg-black/30 p-4">
                <div className="flex items-center justify-between text-sm text-white/60">
                  <span>Movie runtime</span><strong className="text-white">{formatRuntime(runtimeMinutes)}</strong>
                </div>
                <div className="mt-2 text-left text-xs leading-5 text-white/45">
                  The ad tag is selected using this movie's runtime. The ad provider controls the actual creative length; CINEX unlocks only after IMA reports completion.
                </div>
              </div>
            )}

            {metadataError && (
              <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-left text-sm text-red-300">
                Runtime detection failed. Movie playback remains locked.
              </p>
            )}
            {adError && (
              <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-left text-sm text-red-300">{adError}</p>
            )}

            <button
              type="button"
              onClick={startAd}
              disabled={!runtimeMinutes || !!metadataError || !imaReady || adLoading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-black transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              {imaReady ? <Play className="h-4 w-4 fill-current" /> : <Loader2 className="h-4 w-4 animate-spin" />}
              {adLoading ? "Loading advertisement…" : imaReady ? "Watch ad to unlock movie" : "Loading ad player…"}
            </button>
            <button onClick={() => setLocation(`/${mediaType}/${id}`)} className="mt-4 text-sm text-white/50 hover:text-white">
              Back to movie details
            </button>
            <p className="mt-5 text-[11px] leading-5 text-white/35">
              This browser remembers the unlock for this movie. Account-wide syncing requires CINEX user accounts.
            </p>
          </div>
        </div>
      )}

      <AnimatePresence>
        {controlsVisible && !adOpen && isUnlocked && (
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

      {isUnlocked && (
        <iframe
          src={`https://vidsrc.me/embed/${mediaType}/${id}`}
          className="w-full h-full border-0 absolute inset-0 z-10"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title="CINEX movie player"
        />
      )}

      <div
        className="absolute inset-0 z-[60] bg-black"
        style={{ visibility: adOpen ? "visible" : "hidden", pointerEvents: adOpen ? "auto" : "none" }}
      >
        <video ref={adVideoRef} className="absolute inset-0 h-full w-full object-contain" playsInline />
        <div ref={adContainerRef} className="absolute inset-0" />
        {import.meta.env.DEV && (
          <div className="pointer-events-none absolute left-4 top-4 z-[61] rounded bg-black/70 px-3 py-2 text-xs text-white">
            Google IMA test advertisement
          </div>
        )}
      </div>
    </div>
  );
}
