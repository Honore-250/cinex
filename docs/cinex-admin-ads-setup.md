# Scholr Admin and Ad Configuration

## Required server environment variables

Set these on the API server's hosting provider (never in client code or commit them to Git):

- `CINEX_ADMIN_USERNAME` — administrator username (defaults to `admin`).
- `CINEX_ADMIN_PASSWORD` — long, unique password.
- `CINEX_ADMIN_SECRET` — random signing secret of at least 32 bytes.
- `CINEX_VAST_AD_TAG` — the provider's VAST tag URL after the publisher account and ad zone are activated.

Example: generate a signing secret locally with `openssl rand -hex 32`. Do not send secrets through chat or commit them.

## Hidden admin entry

Tap the Scholr wordmark six times within roughly 2.5 seconds on desktop navbar or mobile navigation to open `/admin`. The route is not a security boundary: server-side login is required. Login sessions are signed, HttpOnly, Secure, SameSite=Strict cookies and expire after eight hours. Failed login attempts are rate-limited per server-observed IP.

## Analytics

Movie-start events are collected from the current watch page. Ad-start, ad-complete, ad-request, and ad-error event types are prepared for the later VAST integration. Events are in-memory only and reset on API server restart; no persistent database is used for these metrics. Approximate country grouping uses the `CF-IPCountry` proxy header only; if the host does not supply it, country is reported as Unknown. This is event activity, not unique visitors.

## Player integration status

The current movie source is an external iframe embed, which the current external player cannot reliably pause, seek, or resume. The admin portal therefore reports VAST configuration status, but actual ad playback and ad event tracking still require a player integration that CINEX controls. A VAST tag should be configured as a server environment variable after the provider issues it.
