# CINEX movie ad-unlock flow

## Current implementation

Movie playback is gated by a single completed ad. Before showing the ad gate, the watch page requests the movie's catalogue runtime from `/api/proxy/tmdb/movies/:id`.

| Catalogue runtime | Required ad watch time |
| --- | ---: |
| Under 30 minutes | 10 seconds |
| 30 to under 60 minutes | 15 seconds |
| 60 to 120 minutes | 20 seconds |
| Over 120 minutes | 30 seconds |

The sample ad is played in a dedicated full-screen overlay before the movie iframe is mounted. The sample clip loops as needed. Only actual video playback time advances the progress; closing the page or a failed ad does not unlock the movie. On completion, the movie is unlocked and the unlock is saved in the current browser profile. Replays in that browser profile skip the ad.

## Testing

- In Vite development mode, the sample ad is enabled automatically.
- A production build can explicitly enable the sample only for a controlled test deployment with `VITE_CINEX_TEST_ADS=true`.
- The sample flower video is a test asset, not a paid advertisement and must not be used to claim advertising revenue.
- Ad starts, completions, requests, and errors are sent to the existing `/api/ad-events` analytics endpoint.

## Production integration still required

1. Replace the sample video with a real VAST/VMAP-capable ad provider/player SDK. A client-side timer or localStorage value is not proof of a billable ad impression.
2. Connect CINEX user authentication and persist unlocks server-side against the authenticated user ID and movie ID. The current app has no user-account identity in the watch flow, so this first version uses a browser-scoped guest ID in localStorage; it does not sync across devices and can be cleared by the user.
3. The current movie source is a third-party iframe. CINEX cannot inspect its underlying media element or read the stream's actual `HTMLMediaElement.duration`. The duration used here is the TMDB catalogue runtime. To meet strict media-metadata detection, migrate playback to a controlled HTML5/HLS player with authorized stream URLs and read the actual media duration from that player.
4. Configure the real ad provider and verify its server-side completion/reward callback before granting production unlocks.

TV playback remains unchanged; the duration-based gate currently applies to movies.
