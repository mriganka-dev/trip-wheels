# Trip Wheels Frontend

Trip Wheels is a self-drive bike and car rental marketplace for travelers at destinations across India. This repository contains the Next.js 16 App Router customer-facing web application and Progressive Web App (PWA).

## Core Principles

- Visual Identity: Crisp white background (`#FFFFFF`, `--background`), soft grey card surfaces (`#F3F4F6`, `--surface`), bold ink text (`#111111`, `--ink`), and clean dividers (`#E4E6EB`, `--line`).
- Brand Palette: Vivid brand blue (`#1650E0`, `--brand`) with pressed state (`#1040B8`, `--brand-dark`) and quiet highlights (`#E7EEFD`, `--brand-tint`). Yellow accent (`#FFC800`, `--accent`) restricted strictly to the hero secondary button, pickup map dot, and review rating stars.
- Typography: Plus Jakarta Sans geometric sans-serif for headings and body text, with tight tracking and high contrast.
- Visual Language: Large rounded hero container (32 px radius), solid white search panels with soft elevation (24 px radius), and soft grey cards without borders or shadows. Clean opaque panels without gradients, translucent glassmorphism, or decorative glows.
- Payment Model: Offline only. All rental payments are settled directly between travelers and vehicle owners or agents at vehicle pickup. There is no online payment or checkout flow.
- Punctuation and Tone: Strict Indian English. No emojis and no em dashes or en dashes anywhere in user interface, code, comments, or documentation.

## Prerequisites

- Node.js 20 or higher
- npm 10 or higher
- Running Trip Wheels Backend (optional for local mock preview, required for live data)

## Google Login

The Continue with Google button is a plain link to the backend route (/api/v1/auth/google). No external Google script or SDK is loaded in the browser, and no new environment variables are added to the frontend. The button displays the official Google brand icon located at public/images/google-g.svg with an automatic text-only fallback if the file is missing. New Google customers are guided to the Complete your profile page (/complete-profile) to save their 10-digit mobile number before submitting booking requests.

## Getting Started

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```

2. Configure environment variables in `.env.local`:
   ```env
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   BACKEND_URL=http://localhost:8000
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev`: Starts the Next.js development server with Turbopack.
- `npm run build`: Compiles and bundles the production application.
- `npm run start`: Launches the compiled production application.
- `npm run lint`: Runs ESLint with Next.js rules.
- `npm run typecheck`: Runs `tsc --noEmit` to verify TypeScript types across all files.
- `npm test`: Runs the Vitest test suite across unit and component specs.
- `npm run check:style`: Validates the codebase against strict design guidelines (typography, punctuation standards, and visual tokens).
- `npm run generate:icons`: Generates PWA manifest icons, Apple touch icons, and favicons from the master brand SVG (`app/icon.svg`). If the brand mark is updated with a final logo, replace `app/icon.svg` and run this script again to refresh all icons in `public/icons/` and `public/apple-touch-icon.png`.

## Folder Structure

```
frontend/
├── app/                      # Next.js App Router structure
│   ├── (auth)/               # Auth routes (login, register, verify-email, forgot-password)
│   ├── (customer)/           # Authenticated customer views (bookings, issues, profile)
│   ├── (public)/             # Public pages (home, destinations, search, vehicles, terms)
│   ├── layout.tsx            # Global app layout
│   ├── globals.css           # Design tokens and base styles
│   ├── manifest.ts           # Dynamic Web App Manifest
│   ├── robots.ts             # Robots.txt crawler directives
│   └── sitemap.ts            # Dynamic XML sitemap generator
├── components/               # Domain-driven React components
│   ├── auth/                 # Authentication forms and OTP fields
│   ├── booking/              # Booking timeline, checklists, and summary cards
│   ├── layout/               # Header, mobile navigation drawer, and footer
│   ├── reviews/              # Star rating inputs and review submission cards
│   ├── search/               # Search bar, date range pickers, and filter drawer
│   ├── ui/                   # Reusable atomic primitives (buttons, inputs, modals)
│   └── vehicle/              # Detail tabs, specs, owner information, and pricing
├── lib/                      # Core logic and shared utilities
│   ├── api/                  # Typed API clients and endpoints
│   ├── constants.ts          # Central constants and business rules
│   ├── env.ts                # Environment variable reader and validator
│   ├── format.ts             # Currency, date, and string formatting helpers
│   ├── push.ts               # Web Push subscription management
│   └── query-keys.ts         # TanStack Query cache keys
├── public/                   # Static public assets
│   ├── icons/                # Generated PWA PNG icons
│   ├── images/               # Curated destination and fleet photography
│   └── sw.js                 # Custom service worker for offline caching and push
├── scripts/                  # Automated verification and asset scripts
├── tests/                    # Vitest test specifications
└── types/                    # Shared TypeScript interfaces and domain schemas
```

## How the API Proxy Works

Browser security prevents cross-origin requests and strict cookie forwarding when connecting to an independent backend host during local development.

To solve this cleanly:
- Client code calls relative paths such as `/api/v1/vehicles` or `/api/v1/auth/login`.
- Next.js rewrites defined in `next.config.ts` route these requests to `${BACKEND_URL}/api/v1/*`.
- Cookies, authorization headers, and session tokens are preserved without browser CORS interference.

## Testing Web Push Notifications Locally

1. Open the application at `http://localhost:3000` in Google Chrome, Microsoft Edge, or a Chromium browser.
2. Sign in to a customer account and navigate to Your profile (`/profile`).
3. Under Notification Preferences, toggle on the Browser Push Notifications switch. When prompted by the browser, click Allow.
4. Verify the subscription is registered with the backend by checking the network tab for `POST /api/v1/notifications/push-subscriptions`.
5. To simulate receiving an incoming push message in developer tools:
   - Open Chrome DevTools (`F12`) and select the Application panel.
   - Navigate to Service Workers in the left sidebar.
   - In the Push field, enter a sample JSON payload:
     ```json
     {"title": "Booking confirmed", "body": "Your vehicle booking has been accepted by the owner.", "link": "/bookings"}
     ```
   - Click the Push button.
   - Observe the system notification banner in your desktop notification tray. Clicking the notification focuses or opens the target booking page.

