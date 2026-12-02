export function formatRuntime(runtimeMinutes: number): string {
  const hours = Math.floor(runtimeMinutes / 60);
  const minutes = runtimeMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function getMovieUnlockKey(guestId: string, mediaType: string, movieId: string): string {
  return `cinex:movie-unlock:v1:${guestId}:${mediaType}:${movieId}`;
}
