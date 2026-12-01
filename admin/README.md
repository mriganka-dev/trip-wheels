# Trip Wheels Partner Dashboard (`admin/`)

Next.js App Router partner dashboard for Trip Wheels, built on the Shadcn Dashboard (`style-lyra`) template.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env` (validated in `src/lib/env.ts`; never commit `.env` or hardcode environment values in code, tests, or docs).
3. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` - start Next.js dev server on port 3001
- `npm run build` - production build
- `npm run start` - start production server
- `npm run lint` - run ESLint
- `npm run typecheck` - run TypeScript (`tsc --noEmit`)
- `npm run test` - run Vitest unit tests
- `npm run check:env` - verify no environment values or secrets appear in code/docs
- `npm run check:style` - verify style and label rules (`scripts/template-labels.txt`)
- `npm run generate:favicon` - regenerate favicon assets

## Folder Structure

- `src/app/` - App Router pages (`(auth)`, `(blank)`, `(dashboard)`)
- `src/components/` - UI primitives (`ui/`), shared components (`shared/`), and domain components (`bookings/`, `vehicles/`, etc.)
- `src/layouts/full/` - Sidebar, header, footer, and `FullLayout` shell
- `src/lib/` - API client, domain types, formatting helpers, access rules, PWA/push helpers, and `env.ts`
- `tests/` - Vitest unit tests
- `scripts/` - `check-env.mjs`, `check-style.mjs`, `template-labels.txt`, and `generate-favicon.mjs`

## API Proxy & Auth

All API requests go through `/api/*` using HTTP-only cookies and automatic token refresh in `src/lib/api/client.ts`. No tokens, cookies, or document links are stored in `localStorage` or `sessionStorage`, and `public/sw.js` never caches API responses.

## Adding a Page or Navigation Item

1. Create `src/app/(dashboard)/<route>/page.tsx`.
2. Add the item to `src/layouts/full/vertical/sidebar/sidebaritems.ts`.
3. Run `npm run test` to verify `tests/navigation.test.ts` passes.

## Template Attribution

Built on the Shadcn Dashboard template (`style-lyra`). See `THIRD_PARTY_NOTICES.md` and the footer attribution link.
