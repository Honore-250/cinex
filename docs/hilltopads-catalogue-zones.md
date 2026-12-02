# Optional HilltopAds catalogue zones

CINEX has two optional HilltopAds MultiTag loaders on the catalogue page only:

- `VITE_CINEX_ENABLE_HILLTOPADS_BANNER=true` enables the supplied MultiTag Banner zone.
- `VITE_CINEX_ENABLE_HILLTOPADS_INPAGE=true` enables the supplied MultiTag In-Page Push zone.

Both are disabled when the variables are unset or set to anything other than `true`. The existing Google IMA / Video VAST movie-unlock flow is unchanged.

## Safe testing

1. Keep both variables unset initially.
2. Enable only one zone at a time in the Vercel project's environment variables.
3. Redeploy, then test on the catalogue page on mobile and desktop.
4. Check for popups, popunders, redirects, intrusive overlays, and unexpected tabs.
5. If the experience is not acceptable, set that zone's variable to `false` or remove it and redeploy.

Do not enable both MultiTag zones simultaneously until each has been tested independently and the provider's behaviour is understood. MultiTag formats may include popup behaviour configured by the provider; client-side placement cannot guarantee that such behaviour is suppressed.

These scripts are loaded only by the home/catalogue page component, not by the movie player route. Removing the loader script on route unmount cannot guarantee cleanup of any UI or windows already created by the third-party provider.

## Notes

- The banner zone's supplied script is used as the banner loader; the code does not force a 300x100 or 300x250 creative size. HilltopAds controls the actual format and creative dimensions.
- The In-Page Push zone's supplied script is used as the in-page loader.
- This is client-side ad placement, not server-side impression verification.
