# CINEX

Premium movie streaming platform — privacy-first, ad-free, with real TMDB data, an in-app player, download manager, and share links.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/cinex run dev` — run the frontend (port 24977, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `TMDB_API_KEY`, `TMDB_ACCESS_TOKEN`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite + Tailwind CSS + Zustand + Framer Motion
- API: Express 5 (server-side TMDB proxy, stream proxy, share links, watchlist)
- DB: PostgreSQL + Drizzle ORM (watchlist, share_links tables)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- Frontend: `artifacts/cinex/src/`
- API server: `artifacts/api-server/src/routes/` (tmdb.ts, watchlist.ts, share.ts)
- DB schema: `lib/db/src/schema/` (watchlist.ts, share_links.ts)
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- Generated hooks: `lib/api-client-react/src/generated/`
- Generated Zod schemas: `lib/api-zod/src/generated/`
- Download store (Zustand): `artifacts/cinex/src/store/downloadStore.ts`

## Architecture decisions

- All TMDB and stream requests proxied server-side — no third-party domains exposed to the client browser except `image.tmdb.org` for posters
- Video player uses `vidsrc.me` embed via server-resolved URL — source never exposed in DOM
- Share links stored in PostgreSQL with per-IP rate limiting (5/day, in-memory) and view/expiry enforcement
- Watchlist is server-side (PostgreSQL) for persistence across devices — no login required
- Zustand used for download queue state (client-side only); downloads UI is functional UI backed by mock state

## Product

- **Home** — full-viewport hero cycling trending titles + content carousels (Trending, Popular, Top Rated, Now Playing)
- **Browse** — infinite scroll grid with genre/year/type/sort filters, URL-synced
- **Detail** — movie/TV detail page with backdrop, cast, recommendations, Watch/Download/Share/Watchlist actions
- **Watch** — full-screen immersive in-app player (vidsrc embed) with auto-hiding controls
- **Watchlist** — saved movies/shows grid with remove
- **Downloads** — download queue manager UI with progress/pause/resume/cancel
- **Share** — generate expiring share links (1–5 views, 1h–7d lifetime) recipients watch in-app

## User preferences

_Populate as needed._

## Gotchas

- Always run codegen after changing `lib/api-spec/openapi.yaml`
- TMDB_ACCESS_TOKEN (Bearer JWT) is used for all TMDB requests — not the legacy API key
- The stream endpoint returns a `vidsrc.me` embed URL; this is the player source
- Rate limiting for share links is in-memory (resets on server restart) — suitable for Phase 1

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
