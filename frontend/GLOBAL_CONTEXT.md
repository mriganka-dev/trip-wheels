# Trip Wheels Frontend: Part A - Global Context

## A1. What We Are Building

Trip Wheels (working name, stored in one constant so it is easy to change) is a marketplace where travelers find and request bikes and cars at travel destinations across India. Vehicles are listed by rental shops (agents) and individual owners. A traveler can request a vehicle at a destination before leaving home, so they do not waste time searching on arrival.

This frontend is for the traveler (customer) only. Agent, individual owner, and admin screens are not part of this scope and will be handled separately.

Key product rules the interface must respect:
- No online payment anywhere. There is no checkout, no card form, and no payment screen. The customer pays the agent or owner directly at pickup. Prices shown are informational and the interface states this clearly.
- Request-based booking. The customer sends a request. The owner accepts or rejects it within a time window. The customer sees the waiting state and alternative vehicles while waiting.
- Staged information. The backend only sends the owner phone number, the exact pickup point (for individual owners), and the vehicle chassis and registration numbers when the rules allow. The frontend shows whatever the API sends and shows a clear "will be shared later" message when a field is missing. It never attempts to work around this.
- Documents at pickup. The customer must carry a valid government ID and a valid driving license. The owner can refuse handover without them. The interface states this at every relevant step.
- Mobile first. Most travelers will use a phone, often on a slow mobile connection. The site is installable as a Progressive Web App (PWA).
- One visual language. The approved hero design (hero-section.webp) is the reference for every page.

## A2. Tech Stack and Existing Structure

Keep the project in TypeScript with the existing app router at the project root (no src folder).

| Purpose | Choice |
|---|---|
| Framework | Next.js 16 (App Router) with TypeScript in strict mode |
| Styling | Tailwind CSS, with design tokens defined once in app/globals.css |
| Server state | @tanstack/react-query |
| Forms | react-hook-form, zod, @hookform/resolvers |
| Dates | date-fns and built-in Intl APIs (locale en-IN) |
| Class names | clsx |
| Icons | lucide-react, used sparingly and never for sparkle, magic wand or AI style symbols |
| Accessible primitives | Radix UI primitives only where accessibility is hard (dialog, tabs, popover) |
| Maps | leaflet and react-leaflet with OpenStreetMap tiles (client only, wrapped in a single Map component) |
| Favicon and icon generation | sharp and png-to-ico as dev dependencies |
| Tests | vitest, @testing-library/react, @testing-library/jest-dom |

Do not add large UI kits, global state libraries such as Redux, animation libraries, or CSS-in-JS libraries.

## A3. Target Folder Structure

```
frontend/
  app/
    (public)/        home, search, destinations, vehicles, content pages
    (auth)/          login, register, verify-email, forgot-password, reset-password
    (customer)/      book, bookings, issues, notifications, profile
    layout.tsx  globals.css  manifest.ts  not-found.tsx  error.tsx
  components/
    ui/              button, input, select, dialog, tabs, badge, skeleton, toast, rating
    layout/          header, footer, mobile tab bar, container
    home/  search/  vehicle/  booking/  notifications/  maps/  common/
  lib/
    api/             client fetch wrapper, server fetch helper, one file per resource
    format.ts  constants.ts  query-keys.ts  push.ts  pwa.ts  env.ts
  hooks/
  types/
  public/            sw.js, icons, images (hero, destinations), offline page assets
  scripts/           check-style.mjs, generate-icons.mjs
  tests/
```

## A4. Conventions

API access:
- All browser requests go to /api/v1/... on the same origin. In next.config.ts, a rewrite proxies /api/v1/:path* to BACKEND_URL/api/v1/:path*. This keeps backend httpOnly cookies working without CORS issues.
- Public pages needing SEO (home, destinations, vehicle detail) fetch on the server using BACKEND_URL directly with revalidate settings. Customer pages fetch in the browser with React Query.
- Single fetch wrapper in lib/api/client.ts: sends credentials: "include", parses backend response shape, throws typed ApiError on failure. On a 401 response, calls /auth/refresh-token once (sharing one in-flight refresh across concurrent requests), retries the original request, and redirects to login if refresh fails.
- One file per resource in lib/api/ (auth.ts, vehicles.ts, bookings.ts, etc.) with typed models in types/. No any.
- Query keys live in lib/query-keys.ts.

Backend response shapes:
- Success: { statusCode, data, message, success: true }
- Error: { statusCode, message, errors: [], success: false }
- Lists: data contains { items, page, limit, totalItems, totalPages }

Rendering and data states:
- Every screen loading data provides three states: loading (skeleton matching layout, never a lone spinner), empty (plain explanation and next action), and error (plain message and retry button).
- Server components by default. Add "use client" only when components require state, effects, or browser APIs.

Formatting (lib/format.ts):
- Currency: INR with Indian digit grouping (e.g. ₹1,299).
- Dates and times: en-IN in user local time zone (e.g. 20 Nov 2026, 9:00 am). Convert date inputs to ISO UTC before sending to API.
- Phone numbers: formatted as +91 98765 43210 with tel: links.
- Duration: hours when under a day, otherwise days and hours.

Forms:
- react-hook-form with zod schema per form. Visible labels, inline errors under fields, disabled submit button while sending, and clear status feedback.

Accessibility and responsiveness:
- Semantic HTML, visible focus ring, labels on every control, WCAG AA contrast, keyboard-operable dialogs and tabs, prefers-reduced-motion respected.
- Responsive design starting at 360 px width. Tested at 360, 768, and 1280 px.
- URLs carry state for search filters, sort order, and pagination.

## A5. Environment Variables

Defined in .env.example:
- BACKEND_URL: backend base URL used by rewrites and server fetches (e.g. http://localhost:8000).
- NEXT_PUBLIC_APP_URL: public URL of this frontend site (e.g. http://localhost:3000).

Accessed exclusively through lib/env.ts helper that validates required variables.

## A6. Backend Contract Verification

All customer-facing routes verified directly in backend/src/routes/:

| Area | Endpoints |
|---|---|
| Auth | POST /auth/register, POST /auth/verify-email, POST /auth/resend-otp, POST /auth/login, POST /auth/refresh-token, POST /auth/logout, POST /auth/forgot-password, POST /auth/reset-password, POST /auth/change-password, POST /auth/complete-profile, GET /auth/google (direct browser navigation link, never fetched) |
| User | GET /users/me, PATCH /users/me, PATCH /users/me/avatar (multipart), PATCH /users/me/notification-preferences, POST /users/anonymize |
| Browse | GET /destinations, GET /vehicles/search, GET /vehicles/:id, GET /vehicles/:id/availability, GET /vehicles/:id/reviews |
| Bookings | POST /bookings, GET /bookings/mine, GET /bookings/:id, PATCH /bookings/:id/cancel, GET /bookings/:id/backups, PATCH /bookings/:id/mark-picked-up, PATCH /bookings/:id/complete, POST /bookings/:id/modification-requests |
| Trust | POST /bookings/:id/reviews, POST /bookings/:id/issues (multipart with evidence), GET /issues/mine, GET /issues/:id, POST /issues/:id/respond |
| Notifications | GET /notifications, PATCH /notifications/:id/read, PATCH /notifications/read-all, GET /notifications/vapid-public-key, POST /notifications/push-subscriptions, DELETE /notifications/push-subscriptions |

Search parameters:
- destination, from, to, type, minPrice, maxPrice, transmission, fuelType, ownerType, nearLandmark, maxDistanceKm, sort (price_asc, price_desc, rating, distance, reliability), page, limit.

Booking statuses and UI labels:

| Status | Label shown | Tone |
|---|---|---|
| requested | Waiting for the owner | neutral |
| confirmed | Confirmed | positive |
| rejected | Not accepted | negative |
| expired | No response from the owner | negative |
| cancelled_by_customer | Cancelled by you | neutral |
| cancelled_by_publisher | Cancelled by the owner | negative |
| vehicle_unavailable | Vehicle not available | negative |
| handover_declined | Handover declined | negative |
| no_show | Marked as no show | negative |
| ongoing | On trip | positive |
| completed | Completed | neutral |

Fields relied on by booking views:
- bookingCode, status, statusHistory, startAt, endAt, responseDeadlineAt, vehicle summary (photo, brand, model, type), publisher summary (fullName, phone only after confirmation), pickup (mode, address, landmark, location, approximateArea), vehicleConfirmation (chassisNumber, registrationNumber, color, notes, confirmedAt, missedAt), pricingSnapshot, cancellation, hasOpenIssue, isOverdue, modificationRequests.

## A7. Design Direction and Visual Language

The approved hero design (hero-section.webp) defines the visual language of the entire application. The home page matches it, and every other page follows the identical colors, typography, rounded geometry, buttons, tabs, fields, and cards.

Visual tokens sampled from hero-section.webp:

| Token | Value | Purpose |
|---|---|---|
| --background | #FFFFFF | Flat clean page background |
| --surface | #F3F4F6 | Soft grey cards, inactive fields, and placeholders |
| --panel | #FFFFFF | Search panel, booking panel, dialogs (with soft shadow) |
| --ink | #111111 | Headings, body text, active black pill tab |
| --ink-soft | #5F6672 | Secondary text and hints |
| --line | #E4E6EB | Dividers and field borders |
| --brand | #1650E0 | Primary buttons, sign in pill, links, active selections |
| --brand-dark | #1040B8 | Hover and pressed state of brand |
| --brand-tint | #E7EEFD | Selected rows and quiet highlights |
| --accent | #FFC800 | Yellow accent, strictly allowed in three places only |
| --on-accent | #111111 | Text on the yellow accent |
| --warning | #B45309 | Status messages only |
| --negative | #C62828 | Status messages only |

Strict accent rule:
The yellow accent (--accent: #FFC800) is permitted in exactly three places:
1. Secondary button in the hero section ("How it works" / action CTA)
2. The pickup dot icon in the search panel
3. Real review rating stars
It is prohibited everywhere else.

Shape and elevation tokens:
- --radius-hero: 32px
- --radius-card: 24px
- --radius-button: 14px
- --radius-control: 12px
- Pills: fully round (height 44 px for action pills)
- Elevation: --shadow-panel: 0 16px 48px rgba(17, 17, 17, 0.08) (panels and dialogs only; cards have no shadow)

Typography:
- Family: Plus Jakarta Sans for headings and body text (weights 400, 500, 600, 700, 800) loaded via next/font with display: swap.
- Headings: weight 700 to 800, tight tracking (-0.02em), line height 1.05 to 1.15. Hero heading 64 px desktop and 34 px mobile. Section heading 48 px desktop and 30 px mobile. Card and panel titles 24 px desktop and 20 px mobile.
- Body: 16 px with line height 1.5. Hero subtext 22 px desktop and 18 px mobile. Field titles 16 px semi-bold, hints 14 px in --ink-soft.
- Banned fonts: Inter, Roboto, Arial, Helvetica, system-ui stack, Poppins, Montserrat, Space Grotesk.

Strict visual constraints:
- No purple or colored gradients. Sky in the hero is part of the photograph. Buttons, panels, headers, and overlays are flat.
- No glowing blobs, blurred colored shapes, or halos.
- No glass cards or backdrop-blur. Search panel and modals are solid white. The presentation border from mockups is not built.
- One brand blue with the yellow accent restricted to the three permitted locations.
- No row of three equal cards everywhere. Regular, equal card grids without bento box mosaics.
- No sparkle, starburst, magic wand, or AI symbols.
- No emoji anywhere in UI, code, comments, or documentation.
- No em dashes and no en dashes anywhere. Use a colon, comma, period, or "to".
- No hype copy, exclamation marks, or rhetorical headings. Concrete Indian English facts.
- Real testimonials only (from API reviews). No fabricated testimonial cards.
- Flat white page background (#FFFFFF).
- Real photography only (public/images/hero/hero.jpg). Flat --brand panel fallback when hero image is missing. Never use illustrations or AI generated imagery.

## A8. Component Specifications

- Primary button: --brand background, white text, radius 14 px, height 56 px (64 px in hero and search panel). Forward actions have label on left and arrow icon on right.
- Pill button: fully round, height 44 px (used for Sign in and compact actions).
- Accent button: yellow button in hero section only.
- Secondary button: white background, 1 px --line border, --ink text, radius 14 px (used for Continue with Google and secondary actions).
- Quiet and danger: quiet is text only. Danger uses --negative outline followed by confirmation modal.
- Pill tabs: active black pill (--ink background, white text, radius 12 px, height 48 px, 28 px horizontal padding) with plain inactive tabs.
- Form fields: label above in 14 px semi-bold. White input with 1 px --line border, radius 12 px, height 52 px, brand focus ring. Errors in --negative under field.
- Search panel fields: borderless cells with icon, bold title, and hint line.
- Cards: --surface fill (#F3F4F6), radius 24 px, padding 16 to 24 px, no border, no shadow. Images inside have radius 16 px.
- Panels: solid white, radius 24 px, --shadow-panel.
- Header: over-hero variant (transparent, white text) and solid variant (white, 1 px bottom border, --ink text).
- Footer: solid white with 1 px top line, wordmark, navigation links, and legal copy.
- Mobile tab bar: solid white, 1 px top line, icon above label, active item in --brand.

## A9. Code Style Standards

- Plain, readable TypeScript and React. Clear function components with early returns.
- No over-engineering: no HOC stacks, generic factory wrappers, or single-use custom hooks.
- Small components (under 150 lines where practical). Split when a component has two distinct jobs.
- Clear naming: PascalCase for components, camelCase for variables and functions. No cryptic abbreviations.
- Strict formatting: INR currency with Indian grouping (₹1,299), en-IN dates.
- Comments explain why, not what. No banner comments, divider lines, or narration comments.
- No dead code, unused imports, or leftover commented blocks.

## A10. Out of Scope

Do not build:
- Online payment screens, checkout flows, or payment gateways.
- Agent, individual owner, or admin portal screens.
- In-app chat, WhatsApp links, or wa.me buttons.
- Native mobile wrappers.
- Dark mode theme.
- Multi-language localization.
- Social authentication other than Google OAuth.
- Fabricated testimonials or promotional statistics.

## A11. Working Protocol

- The assistant never commits changes. All git commits, tags, merges, and pushes are performed manually by the developer.
- Inspect real backend code before implementing API integrations.
- Always include loading, empty, and error states for data-driven views.
- Validate design compliance against rules in A7 and A8, running npm run check:style.
- Keep all modifications uncommitted in the working tree and provide suggested commit message and tag in the final report.
