# TODO

- [x] Update `start-dev.sh` to auto-select a free backend port (starting at 8080)
- [x] Ensure `PORT` is exported for `@workspace/api-server` before starting it
- [x] Ensure frontend uses `VITE_API_HOST` that matches the selected backend port
- [x] Improve shutdown logic to avoid killing unrelated processes
- [ ] Run `pnpm dev` and verify:
  - [ ] API server listens successfully
  - [ ] Frontend calls `/api/healthz` successfully

- [ ] Fix Render deploy crash when `DATABASE_URL` is missing by making DB initialization lazy
  - [ ] Update `lib/db/src/index.ts`
  - [ ] Update `artifacts/api-server/src/routes/watchlist.ts`
  - [ ] Update `artifacts/api-server/src/routes/share.ts`

