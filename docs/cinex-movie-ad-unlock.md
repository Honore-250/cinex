# CINEX movie ad-unlock flow

## Current implementation

Movie playback is gated by one completed IMA pre-roll ad. The watch page reads the movie's catalogue runtime from `/api/proxy/tmdb/movies/:id`, then chooses a VAST tag configuration for that runtime band:

| Catalogue runtime | VAST tag environment variable |
| --- | --- |
| Under 30 minutes | `VITE_CINEX_VAST_TAG_SHORT` |
| 30 to under 60 minutes | `VITE_CINEX_VAST_TAG_MEDIUM` |
| 60 to 120 minutes | `VITE_CINEX_VAST_TAG_LONG` |
| Over 120 minutes | `VITE_CINEX_VAST_TAG_FEATURE` |

If a band-specific tag is not configured, CINEX falls back to `VITE_CINEX_VAST_TAG`. The actual ad creative and its duration are controlled by the ad provider's campaign and VAST response; the app must not truncate an ad at an arbitrary 10/15/20/30-second timer. Configure the campaigns behind the four tags to return suitable ad lengths for each runtime band.

In development, CINEX uses Google's official IMA sample VAST tag. The user's previously tested windy-imagination URL returned IMA error 1009 in the IMA Video Suite Inspector, so it is not configured as the app's tag.

The IMA SDK is loaded from Google's HTML5 SDK URL. The ad display container is initialized directly from the user's button click for mobile browser compatibility. CINEX unlocks only after IMA reports `ALL_ADS_COMPLETED`. Ad load/playback errors leave the movie locked. The movie iframe is mounted only after unlock.

## Testing

- Run the app in Vite development mode and open a movie. The Google IMA sample tag is used automatically.
- The sample tag is for integration testing only and does not generate publisher revenue.
- Test on Android Chrome as well as desktop; IMA initialization must happen from the user's click.
- Ad requests, starts, completions, and errors are sent to the existing `/api/ad-events` analytics endpoint.

## Production configuration

Set the real provider's VAST tags as deployment environment variables:

- `VITE_CINEX_VAST_TAG_SHORT`
- `VITE_CINEX_VAST_TAG_MEDIUM`
- `VITE_CINEX_VAST_TAG_LONG`
- `VITE_CINEX_VAST_TAG_FEATURE`

Optionally set `VITE_CINEX_VAST_TAG` as a fallback. Do not use a tag that returns an empty VAST response. Validate each tag in Google's IMA Video Suite Inspector before deploying.

## Important production limitations

1. The current movie source is a third-party iframe. CINEX cannot inspect the actual stream's `HTMLMediaElement.duration`; runtime detection currently uses TMDB catalogue metadata.
2. Unlocks are stored in the browser's localStorage under a guest ID. They persist in that browser profile but do not sync across devices and can be cleared or modified. Production-grade rewards should be verified and persisted server-side against authenticated user and movie IDs.
3. IMA completion is used for the client-side unlock flow. For revenue-grade reward validation, integrate the ad provider's server-side verification/postback where supported.
4. The current ad gate applies to movies; TV playback remains unchanged.
