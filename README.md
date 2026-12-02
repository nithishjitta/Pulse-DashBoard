# Pulse — Personalized Content Dashboard

Next.js 14 (App Router) · TypeScript · Redux Toolkit · Tailwind · Framer Motion · Vitest · Playwright

## Run
```bash
npm install
cp .env.example .env.local   # optional: add NEWS_API_KEY / TMDB_API_KEY
npm run dev                  # http://localhost:3000
npm test                     # unit + component tests
npx playwright install chromium && npm run e2e
```
No keys needed: without them the API route serves a deterministic mock dataset.

## User flow
Pick interests → unified feed (news + picks + social) → search with `/` → save favorites → drag or ↑/↓ to reorder → toggle dark mode. Interests, favorites and theme persist in localStorage.

## Design decisions
- **Secure keys**: third-party calls happen in `app/api/feed/route.ts` (server only); the browser never sees a key.
- **Graceful fallback**: live API failure or missing key falls back to mock data. Social is mocked (as the brief allows).
- **Redux Toolkit**: `prefs`, `favs`, `feed` slices; `fetchFeed` thunk with abort so a stale search can never overwrite a newer one.
- **Performance**: 400 ms debounced search, IntersectionObserver infinite scroll, lazy images, ID de-duplication across pages.
- **Accessibility**: keyboard-reorder buttons (drag-and-drop alternative), `aria-pressed` toggles, `role=alert` errors, visible focus, reduced-motion support.
- **Card stripe** colour encodes source: blue news, yellow picks, pink social.

## Not included
Auth, SSE real-time feed and i18n (optional bonuses).
