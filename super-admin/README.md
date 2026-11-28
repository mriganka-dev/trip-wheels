# Trip Wheels Super Admin

Internal operations and moderation console for the Trip Wheels marketplace. Built with Next.js (App Router), TypeScript, Tailwind CSS v4, and the Shadcn Dashboard template.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Ensure `.env` is present in `super-admin/` with the required server-only configuration (validated at startup in `lib/env.ts`). Never expose environment values to the browser or commit `.env`.
3. Start the backend API (`../backend`) and run the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev`: Start Next.js development server
- `npm run build`: Production build
- `npm run start`: Start production server
- `npm run lint`: Run ESLint
- `npm run typecheck`: Run TypeScript type checker
- `npm run check:style`: Enforce design and no-dummy-data rules
- `npm run check:env`: Enforce strict environment variable rules
- `npm test`: Run Vitest unit tests

## Architecture & Folder Structure

- `app/(dashboard-layout)/`: Authenticated admin console routes (`Today`, `Tasks`, `Verifications`, `Vehicles`, `Issues`, `Bookings`, `Users`, `Destinations`, `Analytics`, `Watchlists`, `Exports`, `Settings`, `Audit log`, `Notifications`, `Profile`)
- `app/login/`, `app/forgot-password/`, `app/reset-password/`: Authentication routes
- `components/ui/`: Shadcn Dashboard UI primitives (`@base-ui/react`)
- `components/common/`: Real-data wrappers (`DataTable`, `FilterBar`, `StatCard`, `StatusBadge`, `ConfirmDialog`, `DocumentViewer`, `ChartCard`, `ReviewLayout`, `MapView`)
- `lib/api/`: API client and domain services (all browser requests go through `/api/v1/...`, proxied by `next.config.ts`)
- `lib/nav.ts`: Single source of truth for sidebar groups, routes, and breadcrumbs
- `lib/env.ts`: Server-only (`import "server-only"`) environment validation

## Adding a Page or Nav Item

1. Add the route under `app/(dashboard-layout)/<route>/page.tsx`.
2. Register the item in `lib/nav.ts` under the appropriate group.
3. Run `npm test` to verify navigation coverage.

## Security Notes

- Admin-only role gate (`admin` role) enforced in `SessionGuard`.
- 30-minute idle sign-out with a 1-minute warning dialog.
- Security headers (`X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`) configured in `next.config.ts` and `app/robots.ts`.
- Private verification and vehicle documents load through short-lived signed links without caching.
- Destructive actions require confirmation and an audit note.

## Template & License Credit

UI components, layout shell, and OKLCH colour tokens (`app/globals.css`) are adapted from the **Shadcn Dashboard** template (https://shadcndashboard.dev/), MIT License. See `THIRD_PARTY_NOTICES.md`.
