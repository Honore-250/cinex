# CINEX IMA rewarded movie unlock

## Playback flow

1. CINEX loads the Google IMA HTML5 SDK before the user presses the unlock button.
2. Movies use one configured VAST tag, without fetching or depending on catalogue runtime.
3. The user explicitly presses Watch Ad to Unlock. IMA's `AdDisplayContainer.initialize()` runs synchronously inside this click handler for mobile-browser compatibility.
4. The movie iframe is mounted only after IMA reports a completed creative and the ad pod ends.
5. Every new movie watch session requires a newly completed ad.

TV playback bypasses the movie ad gate.

## VAST tag selection

Production uses `VITE_CINEX_VAST_TAG` when configured, otherwise it falls back to the currently verified HilltopAds test tag. The older tested tag remains a final fallback. Development uses Google's official IMA sample tag.

CINEX does not fetch TMDB runtime, select campaigns by runtime, or set `AdsRequest.contentDuration`. Any ad duration and campaign targeting are controlled by the VAST response/provider.

## Production limitations

- The third-party movie iframe does not expose the underlying stream's media duration; runtime is not needed for the current pre-roll unlock flow.
- Unlocks are held only in the current page session. Each new movie watch session requires a fresh completed ad.
- Client-side unlock is not server-side reward verification and can be bypassed by a determined user.
- Publisher impressions and revenue must be verified in the HilltopAds dashboard.
- Live IMA playback still needs verification on Android Chrome and desktop.
