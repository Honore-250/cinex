# CINEX IMA rewarded movie unlock

## Playback flow

1. CINEX loads the Google IMA HTML5 SDK before the user presses the unlock button.
2. For movies, CINEX fetches catalogue runtime from `/api/proxy/tmdb/movies/:id`.
3. Runtime selects one of four VAST tag configurations.
4. The user explicitly presses Watch Ad to Unlock. IMA's `AdDisplayContainer.initialize()` runs synchronously inside this click handler for mobile-browser compatibility.
5. The movie iframe is mounted only after IMA reports a completed creative and the ad pod ends.
6. The unlock is stored in localStorage for this guest browser profile and movie ID. Replays in the same profile skip the ad.

TV playback bypasses the movie ad gate.

## Runtime-aware VAST targeting

| Movie runtime | Frontend build environment variable |
| --- | --- |
| Under 30 minutes | `VITE_CINEX_VAST_TAG_SHORT` |
| 30 to under 60 minutes | `VITE_CINEX_VAST_TAG_MEDIUM` |
| 60 to 120 minutes | `VITE_CINEX_VAST_TAG_LONG` |
| Over 120 minutes | `VITE_CINEX_VAST_TAG_FEATURE` |

If a band-specific tag is absent, the app uses `VITE_CINEX_VAST_TAG`. Development uses Google's official IMA sample tag.

The app also sends `AdsRequest.contentDuration` using the movie runtime. This is content metadata for ad targeting; it does not force the ad server to return a specific creative duration. Configure the campaigns behind each VAST tag to return the desired ad lengths. CINEX must not cut off a VAST creative with an arbitrary client-side timer.

## The supplied provider URL

The supplied windy-imagination URL returned IMA error 1009 in the IMA Video Suite Inspector. Error 1009 indicates an empty VAST response; it does not contain a valid playable ad. It is intentionally not hard-coded as the production tag. Validate a replacement tag in the IMA Video Suite Inspector before adding it to deployment variables.

## Production limitations

- Runtime currently comes from TMDB catalogue metadata. The third-party movie iframe does not expose the underlying stream's `HTMLMediaElement.duration`.
- Unlocks are browser-local and can be cleared or modified. Production should verify reward completion server-side and persist unlocks against authenticated user and movie IDs.
- The sample tag is for integration testing only and does not generate publisher revenue.
- Build/typecheck and live IMA playback still need verification on Android Chrome and desktop before merging.
