# The Dungeon Traders (Deriv Bot fork)

## Overview

The Dungeon Traders is a rebranded fork of the Deriv Bot platform — a web-based automated trading platform that allows users to create trading bots visually with Blockly. On top of the original Deriv platform we've added:

- A custom dark/red **landing page** (`/`) with live ticker, hero chart card, stats, testimonials and CTAs.
- A redesigned **Free Bots vault** (`/free-bots`) presenting 28+ bots categorised by strategy (Even/Odd, Over/Under, Rise/Fall, Digit Match, AI Strategy, Speed Trading, Accumulators) with a 98%-win-rate Panther Premium row.
- A **30-day Profit Calculator** (`/calculator`) — pure-client risk planner with stake / SL / TP / daily-target recommendations and a 30-day compounding calendar.
- A frontend-only **Admin Console** (`/admin`) gated by `admin@digitalpanthers.com` / `Mulloh1998.` to manage premium bots, members (locally cached Deriv accounts), additional admin accounts, and site settings.
- A panther-shield **DT logo** used across the landing, admin and calculator pages.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Framework
- **React 18** with TypeScript as the primary UI framework
- **MobX** for state management across the application
- Stores are organized in `src/stores/` with a root store pattern that aggregates domain-specific stores (client, dashboard, chart, run-panel, etc.)

### Build System
- **Rsbuild** as the primary build tool (modern, fast bundler)
- Webpack configuration available as fallback
- Babel for transpilation with support for decorators and class properties

### Visual Programming
- **Blockly** library for the drag-and-drop bot building interface
- Custom blocks and toolbox configurations for trading-specific operations
- Workspace serialization for saving/loading bot strategies

### Trading Integration
- **@deriv/deriv-api** for WebSocket-based communication with Deriv trading servers
- Real-time market data streaming and order execution
- Support for multiple account types (demo, real, wallet-based)

### Authentication
- OAuth2-based authentication flow with OIDC support
- Token Management Backend (TMB) integration for enhanced session handling
- Multi-account support with account switching capabilities

### Charting
- **@deriv/deriv-charts** for displaying market data and trade visualizations
- Real-time chart updates during bot execution

### PWA Support
- Service worker for offline capabilities
- Installable as a Progressive Web App on mobile devices
- Offline fallback page

### Internationalization
- **@deriv-com/translations** for multi-language support
- CDN-based translation loading with Crowdin integration

### Analytics & Monitoring
- **RudderStack** for event tracking and analytics
- **Datadog** for session replay and performance monitoring
- **TrackJS** for error tracking in production

## External Dependencies

### Deriv Ecosystem Packages
- `@deriv-com/auth-client` - Authentication client
- `@deriv-com/analytics` - Analytics integration
- `@deriv-com/quill-ui` / `@deriv-com/quill-ui-next` - UI component library
- `@deriv-com/translations` - Internationalization
- `@deriv/deriv-api` - Trading API client
- `@deriv/deriv-charts` - Charting library

### Cloud Services
- **Cloudflare Pages** - Deployment platform
- **Google Drive API** - Bot strategy storage and sync
- **LiveChat** - Customer support integration
- **Intercom** - In-app messaging (feature-flagged)
- **GrowthBook** - Feature flag management
- **Survicate** - User surveys

### Third-Party Libraries
- `blockly` - Visual programming blocks
- `mobx` / `mobx-react-lite` - State management
- `react-router-dom` - Client-side routing
- `formik` - Form handling
- `@tanstack/react-query` - Server state management
- `js-cookie` - Cookie management
- `localforage` - Client-side storage
- `lz-string` / `pako` - Compression utilities

## Recent Changes

### "The Dungeon Traders" Landing Page (April 2026)
- Added a standalone, dungeon/RPG-themed landing page at `/` with live updates
- Live price ticker (simulated random-walk on BTC, ETH, XAU, FX, synthetics)
- Animated particle background, glowing crystal orb hero, live battle feed,
    leaderboard, and counter cards (warriors online, trades cast, gold mined,
    win-rate)
- "Enter The Dungeon" / "Log In" buttons trigger the existing Deriv OIDC flow
    (`requestOidcAuthentication` + OAuth fallback). "Become a Warrior" opens
    the Deriv signup flow.
- Routing changes (`src/app/App.tsx`):
    - `/` now serves the landing page (no app chrome)
    - The original bot dashboard moved to `/dashboard`
    - Existing routes (`/free-bots`, `/analysis-tool`, `/callback`,
      `/endpoint`) continue to work and stay wrapped in `Layout`
- `standalone_routes.bot` updated to `${origin}/dashboard` so the header logo
    and mobile menu point at the dashboard, not the landing page
- OAuth callback now redirects users to `/dashboard?account=...` after a
    successful login (was a broken `bot/?account=...` path)
- Files: `src/pages/landing/index.tsx`, `src/pages/landing/landing.scss`

### Free Bots Feature (December 2025)
- Added Free Bots page with 12 pre-built trading bot templates
- Bot cards display with category filtering (Speed Trading, AI Trading, Pattern Analysis, etc.)
- Click-to-load functionality that imports bot XML into Bot Builder
- Responsive card design with hover effects and loading states
- Bot XML files stored in `/public/bots/` directory
- Files: `src/pages/free-bots/index.tsx`, `src/pages/free-bots/free-bots.scss`
## Dungeon Traders additions (2026-04)

### Routes
- `/` — Landing page (standalone, no Deriv login)
- `/free-bots` — Bot vault (in Layout, optional Deriv login)
- `/calculator` — 30-day Profit Calculator (standalone)
- `/admin` — Admin Console (standalone, localStorage auth)
- `/dashboard` — Original Deriv Bot Builder (Layout + OIDC)

### Bot loading flow (Free Bots → Bot Builder)
- Each bot card calls `loadBot(bot)` which fetches the XML from `/public/bots/`.
- If the Blockly workspace is already mounted, `load()` is called directly and the dashboard tab switches to Bot Builder.
- If not (user came straight to /free-bots), the XML is stashed in `sessionStorage["dt_pending_bot_v1"]` and the page navigates to `/dashboard#bot_builder`. `usePendingBotAutoLoad` in `src/app/app-root.tsx` polls `window.Blockly.derivWorkspace` and loads the stashed bot once available.

### Premium bot system
- Static premium bots: `PREMIUM_HOUSE_BOTS` in `src/pages/free-bots/bots-catalog.ts` — one per category, 98% win-rate badge.
- Custom premium bots: admins upload an XML via the Premium Bots tab (`src/pages/admin/index.tsx`). Stored as `localStorage["dt_premium_bots_v1"]`. The Free Bots page listens for the `dt-bots-updated` window event to refresh.

### Admin auth (frontend-only)
- `src/utils/admin-auth.ts` manages a localStorage session (`dt_admin_session_v1`) and admin account list (`dt_admin_accounts_v1`).
- Default super-admin is always restored if missing: `admin@digitalpanthers.com` / `Mulloh1998.`.
- **Important caveat**: this gate is client-side only and does NOT secure server resources. To support real platform-wide member management or secured premium content, a backend (e.g. PostgreSQL + an auth provider) would be required.

### Bot files
All XML strategies live under `public/bots/` and are referenced by `fileName` in `src/pages/free-bots/bots-catalog.ts`. To add a static bot: drop the XML into `public/bots/`, add an entry to `STATIC_BOTS` (or `PREMIUM_HOUSE_BOTS`), pick the right category and you're done.
