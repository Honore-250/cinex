export type MovieAdTier = {
  minMinutes: number;
  maxMinutes: number | null;
  adSeconds: number;
};

export const MOVIE_AD_TIERS: MovieAdTier[] = [
  { minMinutes: 0, maxMinutes: 30, adSeconds: 10 },
  { minMinutes: 30, maxMinutes: 60, adSeconds: 15 },
  { minMinutes: 60, maxMinutes: 120, adSeconds: 20 },
  { minMinutes: 120, maxMinutes: null, adSeconds: 30 },
];

/** Maps a catalogue runtime in minutes to the agreed ad-unlock duration. */
export function getRequiredAdSeconds(runtimeMinutes: number): number {
  if (!Number.isFinite(runtimeMinutes) || runtimeMinutes <= 0) {
    throw new Error("A valid movie runtime is required before an ad can unlock playback.");
  }
  if (runtimeMinutes < 30) return 10;
  if (runtimeMinutes < 60) return 15;
  if (runtimeMinutes <= 120) return 20;
  return 30;
}

export function formatRuntime(runtimeMinutes: number): string {
  const hours = Math.floor(runtimeMinutes / 60);
  const minutes = runtimeMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function getMovieUnlockKey(guestId: string, mediaType: string, movieId: string): string {
  return `cinex:movie-unlock:v1:${guestId}:${mediaType}:${movieId}`;
}
