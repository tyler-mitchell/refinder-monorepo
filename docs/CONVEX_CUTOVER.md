# Convex Cutover Guide

This repository currently runs a mock adapter (`VITE_USE_MOCK_CONVEX=true` default) and exposes the same contract as real Convex calls.

## Current integration surface

All frontend data access flows through:

- `apps/web/src/lib/apiClient.ts`
  - `getApi()` returns `@refinder/api-contract` `RefinderApi`.
  - Switch is driven by `VITE_USE_MOCK_CONVEX`.
- `apps/web/src/lib/apiClient.convex.ts`
  - Placeholder entry point for future Convex client implementation.

## Migration steps

1. Add Convex packages and config
   - Add `convex`, `react-query` if needed, and Convex SDK dependencies to `apps/web/package.json` and any other package using Convex APIs.
   - Provision `convex/_generated/api.ts` and generated types using `npx convex dev`.

2. Implement `createConvexApi`
   - Update `apps/web/src/lib/apiClient.convex.ts` with a concrete adapter implementing:
     - `query` for each `QueryName`
     - `mutation` for each `MutationName`
     - `subscribe` for `messages.listByConversation` and `listings.list`
   - Re-use `RefinderApi` types from `@refinder/api-contract`.

3. Replace mock-only utility logic
   - Keep existing domain validators (`packages/domain`) unchanged.
   - Keep contract types unchanged.
   - Ensure field names and filters exactly match legacy contract args (`listings.list`, `conversations.listForUser`, etc.).

4. Toggle runtime mode
   - Set `VITE_USE_MOCK_CONVEX=false`.
   - If needed, add a second env var for deployment-specific Convex URL / anonymous key and route through `createConvexApi`.

5. Validate behavior parity
   - Confirm all routes in matrix still open:
     - `/marketplace/materials/:listingId`
     - `/marketplace/selling/new`
     - `/marketplace/messages/buying`
     - `/marketplace/messages/selling`
   - Run a smoke pass for create/list/detail/messages flows.

## Contract mapping checklist

- `auth.getSession` must return `SessionUser | null`
- `listings.list` must honor `search`, `category`, `minPrice`, `maxPrice`, `ownerId`, `limit`, `offset`
- `listings.getById` must return `Listing | null`
- `listings.create/update/delete` must enforce owner rules
- `conversations.getOrCreateForListing` must preserve per-listing idempotency
- `messages.listByConversation` and `messages.send` must include created/updated ordering
- `favorites.toggle` + `favorites.listForUser` must remain per-user

## Operational notes

- Keep `apps/web/src/lib/apiClient.ts` as only selector in UI layer.
- Do not import mock internals directly into app pages.
- Keep this file updated when any query/mutation name or shape changes.
