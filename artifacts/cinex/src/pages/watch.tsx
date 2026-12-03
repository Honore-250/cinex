import { useParams, useLocation } from "wouter";
import { ArrowLeft, Loader2, Play } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const IMA_SDK_URL = "https://imasdk.googleapis.com/js/sdkloader/ima3.js";
const GOOGLE_TEST_VAST_TAG = "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_ad_samples&sz=640x480&cust_params=sample_ct%3Dlinear&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&correlator=";
// ExoClick is the primary in-stream VAST provider for SCHOLR.
const EXOCLICK_VAST_TAG = "https://s.magsrv.com/v1/vast.php?idz=6119262";
// HilltopAds is the secondary provider; its backup tag is tried only if needed.
const HILLTOPADS_TEST_VAST_TAG = "https://windy-imagination.com/d/m/FlzGd.G/NlvRZpG/UG/Ve/mH9DurZtUgltksPtTkcq2nOiDdME2mNDjnkDtxNiz/Yr4/M/zQYI3RMiyrZwsyaqWo1np/dNDQ0exl";
const HILLTOPADS_BACKUP_VAST_TAG = "https://windy-imagination.com/d.mhFJzzd/GRNevsZ/GdUK/zeYmV9/uTZlU/ltkgP/T/cO2COJDxMg2iN/jmkqtbN/zqYA4/M_zGY/3sMKyeZAsEakWV1Rp/d/DA0mx";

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

function getVastAdTags(): string[] {
  // Google sample inventory is used only for local integration testing.
  if (import.meta.env.DEV) return [GOOGLE_TEST_VAST_TAG];
  return [
    import.meta.env.VITE_CINEX_VAST_TAG || EXOCLICK_VAST_TAG,
    HILLTOPADS_TEST_VAST_TAG,
    HILLTOPADS_BACKUP_VAST_TAG,
  ];
}

function logAdEvent(_type: string) {
  // The static frontend does not deploy the separate API server's /api/ad-events route.
  // Keep playback independent from optional analytics until a live endpoint is configured.
}

export default function Watch() {
  const { mediaType, id } = useParams();
  const [, setLocation] = useLocation();
  const adContainerRef = useRef<HTMLDivElement>(null);
  const adVideoRef = useRef<HTMLVideoElement>(null);
  const adManagerRef = useRef<any>(null);
  const adLoaderRef = useRef<any>(null);
  const completedAdsRef = useRef(0);
  const adsCompletedAtRequestRef = useRef(0);
  const providerIndexRef = useRef(0);
  const [completedAds, setCompletedAds] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [preRollComplete, setPreRollComplete] = useState(false);
  const [adLoading, setAdLoading] = useState(false);
  const [adStarted, setAdStarted] = useState(false);
  const [imaReady, setImaReady] = useState(false);
  const [adError, setAdError] = useState("");

  const isMovie = mediaType === "movie";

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
    completedAdsRef.current = 0;
    setCompletedAds(0);
    try { adManagerRef.current?.destroy(); } catch { /* ignore cleanup error */ }
    adManagerRef.current = null;
    adLoaderRef.current = null;
    if (!isMovie || !id) {
      setPreRollComplete(true);
      return;
    }

    // Require a fresh completed ad whenever a movie watch session starts.
    setPreRollComplete(false);
  }, [mediaType, id, isMovie]);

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
    setAdLoading(false);
    setAdStarted(false);
    setPreRollComplete(true);
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => undefined);
    }
    logAdEvent("ad-unlock");
    try { adManagerRef.current?.destroy(); } catch { /* ad already completed */ }
    adManagerRef.current = null;
  };

  const requestNextAd = (providerIndex = 0) => {
    const loader = adLoaderRef.current;
    if (!loader) {
      setAdLoading(false);
      setAdError("The ad player is not ready. Please try again.");
      return;
    }
    setAdLoading(true);
    setAdStarted(false);
    setAdError("");
    adsCompletedAtRequestRef.current = completedAdsRef.current;
    providerIndexRef.current = providerIndex;
    logAdEvent("ad-request");
    try {
      const ima = (window as any).google.ima;
      const request = new ima.AdsRequest();
      const adTags = getVastAdTags();
      const adTag = adTags[providerIndex];
      if (!adTag) throw new Error("No more configured ad providers are available.");
      // Give every VAST request a unique cache-buster so a previous response is not reused.
      const cacheBuster = `${Date.now()}-${completedAdsRef.current}-${Math.random().toString(36).slice(2)}`;
      request.adTagUrl = `${adTag}${adTag.includes("?") ? "&" : "?"}cb=${encodeURIComponent(cacheBuster)}`;
      request.setAdWillAutoPlay(true);
      request.setAdWillPlayMuted(false);
      const container = adContainerRef.current;
      const width = Math.max(320, container?.clientWidth || 640);
      const height = Math.max(180, container?.clientHeight || 360);
      request.linearAdSlotWidth = width;
      request.linearAdSlotHeight = height;
      request.nonLinearAdSlotWidth = width;
      request.nonLinearAdSlotHeight = Math.round(height / 3);
      loader.requestAds(request);
    } catch (error) {
      setAdLoading(false);
      setAdError(error instanceof Error ? error.message : "The advertisement could not be requested.");
      logAdEvent("ad-error");
    }
  };

  const startRewardedAd = () => {
    if (adLoading || preRollComplete) return;
    const ima = (window as any).google?.ima;
    if (!imaReady || !ima) {
      setAdError("The IMA player is still loading. Please try again in a moment.");
      return;
    }
    const adTags = getVastAdTags();
    if (!adTags.length || !adTags[0]) {
      setAdError("No valid VAST tag is configured. Add VITE_CINEX_VAST_TAG.");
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

    try {
      // Request immersive fullscreen directly from the viewer's tap. CSS still fills the viewport
      // on browsers that do not grant the Fullscreen API request.
      const fullscreenTarget = video.parentElement;
      if (!document.fullscreenElement && fullscreenTarget?.requestFullscreen) {
        fullscreenTarget.requestFullscreen().catch(() => undefined);
      }
      // Initialize IMA synchronously inside the viewer's click for mobile browser policy.
      if (!adLoaderRef.current) {
        video.load();
        const displayContainer = new ima.AdDisplayContainer(container, video);
        displayContainer.initialize();
        const loader = new ima.AdsLoader(displayContainer);
        adLoaderRef.current = loader;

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
              completedAdsRef.current += 1;
              const total = completedAdsRef.current;
              setCompletedAds(total);
              logAdEvent("ad-complete");
              if (total >= 2) completeUnlock();
            });
            manager.addEventListener(ima.AdEvent.Type.ALL_ADS_COMPLETED, () => {
              if (completedAdsRef.current < 2) {
                try { manager.destroy(); } catch { /* manager has finished */ }
                if (adManagerRef.current === manager) adManagerRef.current = null;
                if (completedAdsRef.current > adsCompletedAtRequestRef.current) {
                  // A creative completed; start the next required ad from the primary provider.
                  requestNextAd(0);
                } else if (providerIndexRef.current < getVastAdTags().length - 1) {
                  // Empty VAST response: quietly try the next provider, without counting an ad.
                  requestNextAd(providerIndexRef.current + 1);
                } else {
                  setAdLoading(false);
                  setAdStarted(false);
                  setAdError("No advertisement was available from the configured providers. Please try again.");
                }
              }
            });
            manager.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, (errorEvent: any) => {
              try { manager.destroy(); } catch { /* ignore cleanup error */ }
              if (adManagerRef.current === manager) adManagerRef.current = null;
              if (completedAdsRef.current === adsCompletedAtRequestRef.current && providerIndexRef.current < getVastAdTags().length - 1) {
                requestNextAd(providerIndexRef.current + 1);
              } else {
                setAdLoading(false);
                setAdStarted(false);
                setAdError(errorEvent.getError?.()?.getMessage?.() || "The ad failed. The movie remains locked.");
              }
              logAdEvent("ad-error");
            });
            const width = Math.max(320, window.innerWidth || container.clientWidth || 640);
            const height = Math.max(180, window.innerHeight || container.clientHeight || 360);
            manager.init(width, height, document.fullscreenElement ? ima.ViewMode.FULLSCREEN : ima.ViewMode.NORMAL);
            manager.start();
          } catch (error) {
            setAdLoading(false);
            setAdError(error instanceof Error ? error.message : "The advertisement could not start.");
            logAdEvent("ad-error");
          }
        }, false);

        loader.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, (event: any) => {
          if (completedAdsRef.current === adsCompletedAtRequestRef.current && providerIndexRef.current < getVastAdTags().length - 1) {
            requestNextAd(providerIndexRef.current + 1);
          } else {
            setAdLoading(false);
            setAdStarted(false);
            setAdError(event.getError?.()?.getMessage?.() || "No playable advertisement was returned.");
          }
          logAdEvent("ad-error");
        }, false);
      }
      requestNextAd();
    } catch (error) {
      setAdLoading(false);
      setAdError(error instanceof Error ? error.message : "The advertisement could not be loaded.");
      logAdEvent("ad-error");
    }
  };

  if (!mediaType || !id) return <div>Invalid URL</div>;

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] w-screen overflow-y-auto bg-[#07070a] text-white">
      {!preRollComplete ? (
        <div className={`relative flex min-h-full w-full flex-col items-center bg-[radial-gradient(ellipse_at_50%_0%,rgba(225,29,72,0.18),transparent_42%),linear-gradient(180deg,#101015_0%,#07070a_58%)] px-4 pb-10 pt-5 sm:justify-center sm:px-6 sm:py-10 ${adLoading || adStarted ? "overflow-hidden" : ""}`}>
          <div className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-rose-500/70 to-transparent ${adLoading || adStarted ? "hidden" : ""}`} />
          <header className={adLoading || adStarted ? "hidden" : "relative z-10 flex w-full max-w-5xl items-center justify-between"}>
            <button onClick={() => setLocation(`/${mediaType}/${id}`)} aria-label="Back to movie details" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/85 transition hover:border-white/25 hover:bg-white/10">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-4xl font-black leading-none tracking-tighter text-rose-600">S</span>
              <span className="text-xs font-bold tracking-[0.28em] text-white/75">SCHOLR</span>
            </div>
          </header>

          <main className="relative z-10 mt-12 w-full max-w-4xl sm:mt-14">
            <div className="mb-6 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-300">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.9)]" />
                Two quick ads unlock your movie
              </div>
              <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Your movie is waiting.</h1>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-white/55 sm:text-base">Complete two short advertisements to unlock your movie. Your viewing will then continue without ad interruptions.</p>
            </div>

            <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-600/15 text-rose-300"><Play className="h-3.5 w-3.5 fill-current" /></span>
                  <span className="text-xs font-semibold tracking-wide text-white/85">SPONSORED VIDEO</span>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-white/50">REWARDED AD</span>
              </div>

              <div className={`relative aspect-video w-full overflow-hidden bg-black ${adLoading || adStarted ? "fixed inset-0 z-[70] h-[100dvh] w-screen max-w-none aspect-auto rounded-none" : ""}`}>
                <video ref={adVideoRef} playsInline webkit-playsinline="true" className="absolute inset-0 h-full w-full object-contain" aria-label="Advertisement video" />
                <div ref={adContainerRef} className="absolute inset-0 h-full w-full" />
                {!adLoading && !adStarted && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/35 px-6 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-rose-400/30 bg-rose-600/15 text-rose-300 shadow-[0_0_45px_rgba(225,29,72,0.2)] sm:h-16 sm:w-16">
                      <Play className="ml-1 h-6 w-6 fill-current sm:h-7 sm:w-7" />
                    </div>
                    <p className="text-xs font-medium text-white/65 sm:text-sm">Advertisement {Math.min(completedAds + 1, 2)} of 2 will play here</p>
                  </div>
                )}
                {adLoading && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-black/80 to-transparent px-4 pb-4 pt-10 text-xs font-medium text-white/85 sm:text-sm">
                    <Loader2 className="h-4 w-4 animate-spin" /> Preparing your advertisement…
                  </div>
                )}
              </div>

              <div className="p-5 sm:p-7">
                <div className="mx-auto max-w-md text-center">
                  <button onClick={startRewardedAd} disabled={adLoading || !imaReady} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-rose-700 via-rose-600 to-red-600 px-6 py-4 text-sm font-extrabold tracking-wide text-white shadow-[0_10px_30px_rgba(225,29,72,0.22)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base">
                    {adLoading || !imaReady ? <Loader2 className="h-5 w-5 animate-spin" /> : <Play className="h-5 w-5 fill-current" />}
                    {adLoading ? "Preparing advertisement…" : !imaReady ? "Preparing video player…" : adError ? (completedAds > 0 ? "Retry second ad" : "Try again") : completedAds === 0 ? "Watch ad 1 of 2" : "Watch ad 2 of 2"}
                  </button>
                  <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-white/45 sm:text-xs">
                    <span className="h-1 w-1 rounded-full bg-emerald-400" />
                    {completedAds} of 2 ads completed · Movie unlocks after both finish
                  </div>
                  {adError && <p role="alert" className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2.5 text-left text-xs leading-5 text-rose-200 sm:text-sm">{adError}</p>}
                </div>
              </div>
            </section>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] text-white/35 sm:text-xs">
              <span className="inline-flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-white/35" />Ad-supported viewing</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-white/35" />No payment required</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-white/35" />Movie starts after completion</span>
            </div>
          </main>
          <footer className={`relative z-10 mt-auto pt-10 text-center text-[10px] tracking-wide text-white/25 ${adLoading || adStarted ? "hidden" : ""}`}>SCHOLR · ENTERTAINMENT STARTS HERE</footer>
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
