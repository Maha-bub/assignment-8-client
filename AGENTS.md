# Repository instructions

## What this is

Next.js 16.5 App Router app (`assignment-8-client`) — a social/volunteer events platform.

- **JavaScript only.** No TypeScript, no `tsconfig.json`, no typecheck step. Don't add `.ts` files.
- App code lives in `src/`; alias `@/*` → `./src/*` (`jsconfig.json`).
- Package manager is **npm** (`package-lock.json` committed). Don't add yarn/pnpm/bun lockfiles.
- Key deps: Better Auth + MongoDB, HeroUI v3, Tailwind CSS v4, `next-themes`, `react-hot-toast`, `lucide-react`, `react-icons`; shadcn/Base UI primitives under `src/components/ui/`.

## Commands

- `npm.cmd run dev` · `npm.cmd run lint` · `npm.cmd run build` — on this machine PowerShell blocks `.ps1` shims, so plain `npm`/`npx` die with "running scripts is disabled".
- Verify with `npm.cmd run lint` **then** `npm.cmd run build`. There is no test/format/typecheck script and no CI.
- **`next build` does not run ESLint in Next 16** — lint errors won't fail a build, so run lint explicitly.
- **The lint baseline is red; the build passes.** Don't chase the 3 pre-existing `react-hooks/set-state-in-effect` errors in `src/(auth)/SignInForm.js`, `src/(auth)/SignUpForm.js`, and `src/app/components/Header.jsx`.
- A long-running dev server has served **stale API route code** while page edits hot-reloaded. Restart it if an edited route handler seems ignored.

## Routes and layout

- Pages: `/` (HeroBanner + Features + UpcomingEvents), `/events`, `/events/[id]`, `/create`, `/manage`, `/manage/[id]`, `/joined`, `/auth/{signin,signup}`.
- Components are `.jsx` in `src/app/components/`; auth UI is `.js` in `src/(auth)/` — an ordinary folder imported as `@/(auth)/...`, not a route group. Keep each file's existing extension.
- `src/lib/`: `auth.js` (Better Auth server), `auth-clients.js` (**plural** — browser client), `api-auth.js` (session-cookie or Bearer-JWT caller resolution), `db.js` (cached Mongo helper), `safe-next.js` (post-auth redirect / OAuth error helpers), `event-sort.js` (public-list filter/sort), `event-categories.js` (shared category list), `confirm-toast.jsx` (destructive confirmation).
- `src/proxy.js` is the route guard: `matcher: ["/create", "/manage", "/manage/:path*", "/joined"]` (inline literals — variables are ignored at build time), cookie pre-check then `auth.api.getSession()`, DB failure treated as logged out, redirect to `/auth/signin?next=<path>`.

## Two event data paths (easy to edit the wrong one)

- **Public lists and event creation call the external Express API at `http://localhost:5000`** (it must be running):
  - home + `/events` → `GET /event`
  - `/create` → `POST /event`
- `GET /event` returns unsorted insertion order; home + `/events` filter past events and sort soonest-first (date, then time) on the client via `src/lib/event-sort.js` (`upcomingEvents`). Undated/invalid-date events are dropped; home is capped at 6.
- **Details, join, joined-events, and edit use in-app routes + Mongo**:
  - `/events/[id]` server page reads Mongo directly for metadata/404, then client `EventDetails` refetches `GET /api/events/[id]`
  - `GET`/`POST`/`DELETE /api/events/[id]/join` — join status, join, leave; writes `event_registrations`
  - `/joined` → `GET /api/my-events` (registrations joined to events)
  - `/manage/[id]` → server page validates session + `event_registrations`; `UpdateEvent` saves via `PUT /api/events/[id]`
- **Known regression:** `/manage` (the list page) currently fetches the public Express list and renders `UpdateEvent` per event. The intended flow is `GET /api/my-events` + `ManageEventCard` (see `aed6f1f`; `ManageEventCard` is now unused). Don't extend the regressed version — restore the joined-only list.
- `GET /api/events` (6 upcoming) exists but **no page calls it**; changing it won't affect the home/events UI.
- Event creation is still owned by Express, but **edit/leave are in-app** because the Express `PUT`/`DELETE`/`/manage`/join handlers are broken (`eventsCollection` is undefined) and have no Better Auth session. Don't add more in-app event writes without the same session + joined-registration check.
- `src/app/manage/[id]/page.jsx` is a real server edit page; `UpdateEvent` is the full editor.

## Data contract

- Always target the **`social-events`** database explicitly (`client.db('social-events')` / `getDb("social-events")`). Never call bare `.db()` — the URI has no DB path, so it would resolve to the stale `test` database.
- `events.date` is a date-only ISO string (`"YYYY-MM-DD"`); string `$gte`/sort are chronological. If BSON `Date`s ever appear, switch the route's `$gte` to `new Date()`.
- `event_registrations`: `{ eventId: ObjectId, userId: string, userEmail, eventTitle, joinedAt }`; joining twice is a no-op, not an error.
- Manage authorization keys off this collection: `/api/my-events`, `/manage/[id]`, `PUT /api/events/[id]`, and `DELETE /api/events/[id]/join` all filter by `userId`.
- MongoDB is Atlas — no local `mongod` needed. `getDb(name)` caches the client on `globalThis` and fails fast (5s server selection).
- API routes serialize `_id` to a string before returning JSON.

## Auth

- `src/lib/auth.js`: email/password enabled, `autoSignIn: false`, **Google only** (no GitHub), JWT plugin + JWT cookie cache, DB `client.db('social-events')`. Every auth call needs a reachable Mongo.
- One `createAuthClient()` instance in `auth-clients.js`; call client methods only from Client Components, never on the server. Server `jwt()` pairs with browser `jwtClient()` — add both if you change plugins.
- Protected API routes resolve the caller with `getAuthUser()` from `src/lib/api-auth.js`: session cookie, or `Authorization: Bearer <jwt>` verified by `auth.api.verifyJWT()` against the plugin's JWKS (needs a reachable Mongo). An `Authorization` header is authoritative — if present but invalid, the request is unauthenticated instead of falling back to the cookie.
- JWTs come from `GET /api/auth/token` (requires a session); `jwtClient()` only exposes `jwks`, not a `getToken()` client method. `/get-session` also returns the token in the `set-auth-jwt` response header.
- Sign-up does not auto-login — it redirects to `/auth/signin?registered=1`.
- `safeNext()` and `providerError()` in `src/lib/safe-next.js` read `window.location.search` deliberately; `useSearchParams()` would require a Suspense boundary under Cache Components.
- If Server Actions ever need to set auth cookies, add `nextCookies()` from `better-auth/next-js` as the **last** entry in `plugins`.
- `npx auth@latest migrate` only works with the built-in SQL/Kysely adapters — it does **not** apply to this MongoDB setup.

## Theme and UI

- `src/app/layout.js` wraps the app in `next-themes` `ThemeProvider` with `attribute={["class", "data-theme"]}`, `defaultTheme="dark"`, `enableSystem`. Keep both attributes: Tailwind's `dark:` variant keys off `.dark`, HeroUI keys off `data-theme`.
- `src/app/components/ThemeToggler.jsx` (in the header) sets Light/Dark/System. `globals.css` defines `:root` (light) and `.dark` tokens plus `@custom-variant dark (&:is(.dark *))`.
- Use tokens (`bg-background`, `bg-card`, `bg-muted`, `border-border`, `text-foreground`, `text-muted-foreground`, `text-emerald-600 dark:text-emerald-400`) instead of hardcoded `#071a16`/`bg-white/[0.035]`/`text-white` on page surfaces. White is only for text on gradients/image overlays.
- Shadcn/Base UI primitives live in `src/components/ui/` (`components.json`, style `base-nova`, `tsx: false`); `src/lib/utils.js` re-exports `cn` from the `cn` package. Base UI uses `render`, **not** `asChild`; `DropdownMenuTrigger` already renders a `<button>`, so don't nest another button in it.
- HeroUI v3 needs no provider but is client-only. Patterns in use: `TextField > Label + Input` (`name`/`isRequired` on `TextField`), `Button` with `isPending`/`isDisabled`/`fullWidth`, `Alert status="danger"` with `Alert.Indicator` + `Alert.Content > Alert.Description`.

## Cache Components and config quirks

- `next.config.mjs`: `cacheComponents`, `partialPrefetching`, `reactCompiler`, `experimental.agentFeedback`; `next/image` allows any https host.
- `export const instant = false` is used on `/auth/signin` (awaits `searchParams`), `/events/[id]` (direct Mongo read), and `/manage/[id]` (session + joined check).
- `src/app/api/my-events/route.js` must rethrow errors containing `"bail out of prerendering"`. Swallowing that signal can bake a static error response.
- Client `useSearchParams()` needs a `<Suspense>` boundary; `export const dynamic = 'force-static'` is unsupported in route handlers.
- Tailwind CSS v4 is CSS-first: no `tailwind.config.*`/`postcss.config.*`; the loader is a Turbopack rule in `next.config.mjs`. Keep `@import "tailwindcss"` before `@import "@heroui/styles"`; `tw-animate-css` and `shadcn/tailwind.css` follow.
- `.env` is gitignored. Current keys: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `MONGODB_DATABASE_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `NEXT_PUBLIC_APP_URL` is referenced but unset (client falls back to same-origin).
- Local Next 16 docs are the source of truth: `node_modules/next/dist/docs/` (most under `app/`). Prefer them over training-data knowledge.

## Conventions

- FormData pattern: capture `const form = e.currentTarget` and `new FormData(form)` synchronously before any `await` → `Object.fromEntries(...)` → validate → submit → `form.reset()` after the await.
- Create/auth forms use that FormData pattern; the manage edit form (`UpdateEvent`) uses controlled state so it can prefill existing values.
- Create and edit validate separately (`src/app/create/page.jsx` vs `PUT /api/events/[id]`). Create rejects past dates; edit allows them for existing events. Keep field rules in sync and reuse `src/lib/event-categories.js`.
- `<Toaster>` is already mounted in `src/app/layout.js`; use `react-hot-toast`, don't add another toast/portal system. Auth and every mutation (create/update/join/leave/sign-out) show `toast.success`/`toast.error`; destructive "Leave Event" confirmations use `confirmAction` from `src/lib/confirm-toast.jsx` (a custom toast) instead of `window.confirm`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
