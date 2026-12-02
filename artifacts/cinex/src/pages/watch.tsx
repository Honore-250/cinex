import { useParams, useLocation } from "wouter";
import { ArrowLeft, Loader2, Play, Volume2, VolumeX, ShieldCheck } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatRuntime, getMovieUnlockKey, getRequiredAdSeconds } from "@/lib/movie-ad-unlock";

const TEST_AD_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
const TEST_ADS_ENABLED = import.meta.env.DEV || import.meta.env.VITE_CINEX_TEST_ADS === "true";

function getOrCreateGuestId(): string {
  if (typeof window === "undefined") return "server";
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
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [runtimeMinutes, setRuntimeMinutes] = useState<number | null>(null);
  const [metadataError, setMetadataError] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [adOpen, setAdOpen] = useState(false);
  const [adPlaying, setAdPlaying] = useState(false);
  const [adMuted, setAdMuted] = useState(true);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [adError, setAdError] = useState("");
  const [providerUnavailable, setProviderUnavailable] = useState(false);
  const guestId = useRef<string>(getOrCreateGuestId()).current;
  const watchedRef = useRef(0);
  const lastAdTimeRef = useRef(0);
  const completedRef = useRef(false);

  const isMovie = mediaType === "movie";
  const requiredAdSeconds = runtimeMinutes ? getRequiredAdSeconds(runtimeMinutes) : 0;
  const unlockKey = id ? getMovieUnlockKey(guestId, mediaType || "movie", id) : "";

  useEffect(() => {
    if (!mediaType || !id || !isMovie) {
      setIsUnlocked(!isMovie);
      return;
    }
    const alreadyUnlocked = TEST_ADS_ENABLED && window.localStorage.getItem(unlockKey) === "unlocked";
    setIsUnlocked(alreadyUnlocked);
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

  useEffect(() => {
    if (!adOpen || !adPlaying || completedRef.current) return;
    const video = document.querySelector<HTMLVideoElement>("[data-cinex-test-ad]");
    if (!video) return;
    const handleTimeUpdate = () => {
      const current = video.currentTime;
      const previous = lastAdTimeRef.current;
      const delta = current >= previous ? current - previous : 0;
      lastAdTimeRef.current = current;
      if (delta <= 0) return;
      const next = Math.min(requiredAdSeconds, watchedRef.current + delta);
      watchedRef.current = next;
      setWatchedSeconds(next);
      if (next >= requiredAdSeconds) {
        completedRef.current = true;
        if (TEST_ADS_ENABLED) window.localStorage.setItem(unlockKey, "unlocked");
        logAdEvent("test-ad-complete");
        setIsUnlocked(true);
        setAdOpen(false);
        setAdPlaying(false);
      }
    };
    video.addEventListener("timeupdate", handleTimeUpdate);
    return () => video.removeEventListener("timeupdate", handleTimeUpdate);
  }, [adOpen, adPlaying, requiredAdSeconds, unlockKey]);

  if (!mediaType || !id) return <div>Invalid URL</div>;

  const startAd = () => {
    if (!TEST_ADS_ENABLED) {
      setProviderUnavailable(true);
      return;
    }
    watchedRef.current = 0;
    lastAdTimeRef.current = 0;
    completedRef.current = false;
    setWatchedSeconds(0);
    setAdError("");
    setAdOpen(true);
    logAdEvent("test-ad-request");
  };

  const startMovie = () => {
    logAdEvent("movie-start");
  };

  const handleAdEnded = (video: HTMLVideoElement) => {
    lastAdTimeRef.current = 0;
    video.currentTime = 0;
    if (adOpen && !completedRef.current) {
      video.play().catch(() => setAdError("Tap the video area to resume the sample advertisement."));
    }
  };

  const progress = requiredAdSeconds > 0 ? Math.min(100, (watchedSeconds / requiredAdSeconds) * 100) : 0;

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
              Complete one short advertisement to watch the full movie without interruptions.
            </p>

            {runtimeMinutes === null ? (
              <div className="mt-6 flex items-center justify-center gap-2 text-sm text-white/60">
                {metadataError ? null : <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{metadataError || "Loading movie runtime from catalogue…"}</span>
              </div>
            ) : (
              <div className="mt-5 rounded-xl bg-black/30 p-4">
                <div className="flex items-center justify-between text-sm text-white/60">
                  <span>Catalogue runtime</span><strong className="text-white">{formatRuntime(runtimeMinutes)}</strong>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm text-white/60">
                  <span>Ad required</span><strong className="text-primary">{requiredAdSeconds} seconds</strong>
                </div>
              </div>
            )}

            {metadataError && (
              <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-left text-sm text-red-300">
                Runtime detection failed. Playback stays locked so the wrong ad duration is not applied.
              </p>
            )}

            {providerUnavailable && (
              <p className="mt-4 rounded-lg bg-amber-500/10 p-3 text-left text-sm text-amber-200">
                No real ad provider is connected yet. Enable CINEX test ads in development to test this flow.
              </p>
            )}

            <button
              type="button"
              onClick={startAd}
              disabled={!runtimeMinutes || !!metadataError || adOpen}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-black transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play className="h-4 w-4 fill-current" />
              Watch {requiredAdSeconds || ""}s ad to unlock
            </button>
            <button onClick={() => setLocation(`/${mediaType}/${id}`)} className="mt-4 text-sm text-white/50 hover:text-white">
              Back to movie details
            </button>
            <p className="mt-5 text-[11px] leading-5 text-white/35">
              Unlock is saved on this browser profile. Account-wide syncing requires CINEX user accounts.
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
          onLoad={() => { setIframeLoaded(true); startMovie(); }}
          title="CINEX movie player"
        />
      )}

      {adOpen && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black p-4">
          <div className="mb-3 flex w-full max-w-3xl items-center justify-between text-white">
            <div>
              <p className="font-semibold">CINEX sample advertisement</p>
              <p className="text-xs text-white/60">Testing only — this is not a paid advertisement.</p>
            </div>
            <button onClick={() => setAdMuted(value => !value)} aria-label={adMuted ? "Unmute sample ad" : "Mute sample ad"} className="rounded-full bg-white/10 p-2">
              {adMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
          </div>
          <video
            data-cinex-test-ad
            src={TEST_AD_VIDEO}
            autoPlay
            muted={adMuted}
            playsInline
            controls={false}
            onPlay={() => { setAdPlaying(true); logAdEvent("test-ad-start"); }}
            onPause={() => setAdPlaying(false)}
            onEnded={event => handleAdEnded(event.currentTarget)}
            onError={() => { setAdPlaying(false); setAdError("The sample advertisement could not load. No unlock was granted."); logAdEvent("test-ad-error"); }}
            className="max-h-[65vh] w-full max-w-3xl bg-black"
          />
          <div className="mt-5 w-full max-w-3xl">
            <div className="mb-2 flex justify-between text-xs text-white/70">
              <span>Watch the complete ad</span>
              <span>{Math.floor(watchedSeconds)} / {requiredAdSeconds}s</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
            </div>
            {adError && <p className="mt-3 text-center text-sm text-red-300">{adError}</p>}
            <p className="mt-3 text-center text-xs text-white/40">The movie will unlock automatically when the required ad time has actually played.</p>
          </div>
        </div>
      )}
    </div>
  );
}
