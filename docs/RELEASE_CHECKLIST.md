# Refinder Monorepo Release Checklist

## Pre-flight

- [ ] Confirm `pnpm install` completed at repo root.
- [ ] Confirm required env defaults:
  - `VITE_USE_MOCK_CONVEX` set to `true` for local mock.
  - `Map` styles/assets load (MapLibre CSS + style URL).
- [ ] Confirm seed/demo data loads in fresh browser profile.

## Feature parity acceptance

- [ ] `LEGACY_PARITY_MATRIX.md` checks are all marked complete.
- [ ] Route contract implemented:
  - `/`, `/login`, `/signup`
  - `/marketplace`, `/marketplace/materials/:listingId`
  - `/marketplace/selling`, `/marketplace/selling/new`
  - `/marketplace/messages/buying`
  - `/marketplace/messages/buying/:conversationId`
  - `/marketplace/messages/selling`
  - `/marketplace/messages/selling/:conversationId`
- [ ] Auth route protection blocks protected routes until sign-in.
- [ ] Listing create/update/delete and conversation/message flows work end-to-end.

## Data + API checks

- [ ] `packages/mock-convex` persists users/listings/conversations/messages.
- [ ] Session tokens persist and restore user across page refresh.
- [ ] Favorites persist per session and update optimistically.
- [ ] Listing subscription updates reflect adds/updates/deletes in both dashboard and marketplace.
- [ ] Message subscription updates reflect send/receive stream ordering.

## Quality checks

- [ ] `pnpm lint` passes in monorepo graph.
- [ ] `pnpm typecheck` passes in monorepo graph.
- [ ] `pnpm test` run status captured.
- [ ] `pnpm test:e2e` run status captured.
- [ ] No direct usage of legacy Firebase modules in `apps/web` and `packages` logic.
- [ ] All network data access in web UI goes through `RefinderApi`.
