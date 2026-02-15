# Refinder Legacy Parity Matrix

This matrix locks behaviors copied from the legacy `/Users/tylermitchell/Projects/refinder` app and maps each behavior to the v2 implementation in `refinder-monorepo`.

## Baseline Coverage

| Legacy journey | Legacy source (file) | v2 implementation (file) | Acceptance checks |
|---|---|---|---|
| App landing | `src/views/LandingPage` | `apps/web/src/pages/LandingPage.tsx` | User lands on marketing/home entry, can jump to sign-up/login, and marketplace entry is visible when authenticated state changes. |
| Login form + error handling | `src/views/OnboardView/LoginForm.js`, `LoginView.js` | `apps/web/src/pages/auth/LoginPage.tsx`, `apps/web/src/state/AuthContext.tsx` | Login submits email/password, shows error text, persists session in mock backend, redirects to prior route on success. |
| Signup form + profile creation | `src/views/OnboardView/SignupView.js` | `apps/web/src/pages/auth/SignupPage.tsx` | Signup creates account record in mock store, signs in immediately, stores display name, and routes user into app. |
| Marketplace shell + filters/search | `src/views/MarketplaceView/MarketplaceView.js` + `src/views/ProductLogView` | `apps/web/src/pages/marketplace/MarketplacePage.tsx` | Browse listing cards, search by keyword, filter category and price range, cards remain responsive and paginated by request args. |
| Map/listing synchronization | `src/components/Map` + `src/views/MarketplaceView` routes | `apps/web/src/components/ListingMap.tsx` + `apps/web/src/pages/marketplace/MarketplacePage.tsx` | Map updates when card selection changes; card navigation can be triggered from marker selection; focused listing detail available from map. |
| Listing detail with media and seller context | `src/views/ProductView/ProductView.js` | `apps/web/src/pages/marketplace/ListingDetailPage.tsx` | Detail view renders image gallery, metadata, price, address, seller/listing id context, start conversation entry, and back-link behavior. |
| Seller inventory dashboard | `src/views/SellerDashboardView/SellerDashboard.js` | `apps/web/src/pages/seller/SellerDashboardPage.tsx` | Authenticated users can view their own listings and open create flow. |
| Create listing wizard | `src/views/CreateProductView/CreateProductView.js` and step views | `apps/web/src/pages/seller/CreateListingPage.tsx` | Multi-step flow validates and collects details, photos, location (mock geocode), and publishes persisted listing immediately visible in marketplace and seller dashboard. |
| Buying/Selling message inbox split | `src/views/MessagesView/MessagesView.js`, `BuySellView.js` | `apps/web/src/pages/messages/MessageInboxPage.tsx` | Separate routes for `/marketplace/messages/buying*` and `/marketplace/messages/selling*`; each renders relevant thread set for current session user role context. |
| Conversation thread view | `src/components/Chat/ChatWindow.js`, `MessagesView/BuySellView` | `apps/web/src/pages/messages/MessageThreadPage.tsx` | Thread list and message pane render with sender ownership styling, send path, and optimistic input behavior with message refresh from subscription. |
| Message deep-link from listing | `src/views/ProductChatView/ProductChatView.js` | `apps/web/src/pages/marketplace/ListingDetailPage.tsx` → `/marketplace/messages/buying/:conversationId` | Viewing a listing and starting discussion creates/loads conversation and deep-links to thread route. |
| Favorites/save behavior | Legacy favorite icon in product cards | `apps/web/src/components/ListingCard.tsx` + `apps/web/src/pages/marketplace/MarketplacePage.tsx` + `apps/web/src/pages/marketplace/ListingDetailPage.tsx` | User can save/unsave active listing and favorites rehydrate from mock backend with persisted session. |

## Acceptance flags

- [ ] Route contract implemented for all required paths.
- [ ] Auth session persists across browser refreshes via token persistence.
- [ ] Seller actions are route-protected and show authentication gating.
- [ ] Marketplace listing and map remain synchronized.
- [ ] Conversations are idempotent per listing+buyer pair.
- [ ] Favorite state remains stable on list refresh and after sign-in.

