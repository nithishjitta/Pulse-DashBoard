# Pulse: Personalized Content Dashboard

A responsive dashboard that merges news, movie recommendations and social posts from live APIs into one personalized, reorderable feed.

- **Live demo:** TODO_LIVE_LINK
- **Demo video:** TODO_VIDEO_LINK
- **Repository:** https://github.com/nithishjitta/pulse-content-dashboard

## Tech stack
Next.js 14 (App Router) · TypeScript · Redux Toolkit · Tailwind CSS · Framer Motion · Vitest + React Testing Library · Playwright

## Features
- **Personalized feed:** choose interests (technology, sports, finance, science, entertainment); the feed refetches and the choice is saved.
- **Three live sources:** News, movie picks and social posts in one feed.
- **Sections:** My feed, Trending (ranked by score) and Favorites.
- **Cards:** image, headline, description and a call to action (Read More / Play Now / View Post).
- **Search:** debounced (400 ms) across all sources, press `/` to focus.
- **Infinite scroll** using IntersectionObserver.
- **Drag-and-drop reordering** (Framer Motion) with ↑/↓ buttons as a keyboard alternative.
- **Dark mode** with CSS custom properties and Tailwind.
- **Persistence:** interests, favorites and theme are saved in localStorage.
- **Responsive:** sidebar on desktop, bottom navigation on mobile.
- **Live source status** in the sidebar shows which APIs responded.

## Data sources
| Content | Default (no key) | With optional key |
|---|---|---|
| News | Hacker News, Spaceflight News | NewsAPI |
| Picks | iTunes Search API | TMDB |
| Social | Mastodon public hashtag timelines | (same) |

All API calls run in `app/api/feed/route.ts` on the server, so keys are never sent to the browser. If one source fails, the others still load. If all fail, the UI shows an error with a Retry button.

## Getting started
```bash
git clone https://github.com/nithishjitta/pulse-content-dashboard.git
cd pulse-content-dashboard
npm install
cp .env.example .env.local   # optional: add NEWS_API_KEY and TMDB_API_KEY
npm run dev                  # http://localhost:3000
```

## Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm test` | Unit and component tests (Vitest) |
| `npm run e2e` | End-to-end tests (Playwright) |

For E2E, run `npx playwright install chromium` once first.

## User flow
1. Open the app and see the lead story and feed.
2. Open **Interests** and pick categories.
3. Search, or filter by news, picks or social.
4. Save items with ♡ and review them in **Favorites**.
5. Click **Arrange cards**, then drag cards or use ↑/↓ to reorder.
6. Switch dark or light mode. Everything persists after a reload.

## Architecture
- `store/index.ts`: Redux Toolkit slices (`prefs`, `favs`, `feed`) and the `fetchFeed` async thunk. Stale requests are aborted so an old search never overwrites a newer one.
- `app/api/feed/route.ts`: aggregates and interleaves all sources.
- `components/Card.tsx`: tile, hero and row card variants.
- `app/page.tsx`: layout, search, sections and drag-and-drop.

## Testing
- **Unit:** Redux reducers and thunk (loading, de-duplication, errors).
- **Component:** card rendering and favorite state.
- **E2E:** search, favorites persistence and reordering.

## Accessibility
Keyboard-reorder buttons, `aria-pressed` toggles, `role="alert"` errors, visible focus rings and reduced-motion support.
