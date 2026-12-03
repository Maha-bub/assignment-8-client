# Repository instructions

## What this is

Next.js 16.5 App Router app (`assignment-8-client`).

- **JavaScript only.** No TypeScript, no `tsconfig.json`, no typechecking step. Don't introduce `.ts` files.
- App code lives in `src/` (App Router: `src/app/`). Path alias `@/*` → `./src/*` (from `jsconfig.json`).
- Package manager is **npm** (`package-lock.json` committed). Don't add yarn/pnpm/bun lockfiles.
- Key deps: Better Auth + MongoDB, HeroUI v3, Tailwind CSS v4, `lucide-react`, `react-icons`.

## Commands

- `npm run dev` — dev server (Turbopack) · `npm run lint` — ESLint 10 + `eslint-config-next/core-web-vitals` · `npm run build` — production build.
- Verify changes with `npm run lint` **then** `npm run build`. There is no test/format/typecheck script (none should be invented), and no CI (`.github/` absent).
- **`next build` does not run ESLint in Next 16** — lint errors won't fail a build, so always run `npm run lint` explicitly.
- On this machine PowerShell blocks `npm.ps1`: use **`npm.cmd run ...`** (plain `npm run ...` dies with a "running scripts is disabled" error).

## Where things live

- `src/app/page.js` is the home page (renders `HeroBanner` + `Features`); `src/app/layout.js` renders `Header` → `children` → `Footer`.
- Components live in `src/app/components/` with **mixed extensions** (`Header.js`, `HeroBanner.js`, `Features.jsx`, `Footer.jsx`) — keep each file's existing extension.
- Auth UI is split: client components in `src/auth/` (`SignInForm`, `SignUpForm`, `UserMenu`); thin server pages in `src/app/auth/{signin,signup}/page.js` (metadata only + prop passing).
- Shared code in `src/lib/` (`auth.js` server instance, `auth-clients.js` browser client).
- Forms follow the project's **FormData pattern**: `new FormData(e.currentTarget)` synchronously (before any `await`) → `Object.fromEntries(formData.entries())` → validate by iterating `formData.entries()` → pass the values to `authClient` methods.

## Config quirks (read before editing)

- `next.config.mjs`: `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`, `experimental.agentFeedback: true`, and `images.remotePatterns` allows **any https host** (`hostname: "**"`) — `next/image` works with arbitrary remote URLs.
- **Cache Components**: runtime data must not sit in the static shell — this bit us before, pick the right escape hatch:
  - page-level `await searchParams`: wrap the consumer in `<Suspense>`, or set `export const instant = false` for a blocking route (pattern used by `src/app/auth/signin/page.js`);
  - client `useSearchParams()`: nearest parent needs a `<Suspense>` boundary, otherwise the served static HTML contains only the fallback;
  - `cookies()`/`headers()` need a `<Suspense>` boundary too; `export const dynamic = 'force-static'` is unsupported in route handlers.
- **Tailwind CSS v4, CSS-first.** There is no `tailwind.config.*` or `postcss.config.*` and none should be added — the loader is a Turbopack rule in `next.config.mjs` (`*.css` → `@tailwindcss/turbopack`). `src/app/globals.css` starts `@import "tailwindcss"` then `@import "@heroui/styles"` — keep that order.
- **HeroUI v3** (`@heroui/react` + `@heroui/styles`): no provider needed, but components are client-side only. Conventions in use: `TextField > Label + Input` (put `name`/`isRequired` on `TextField`, `type`/`placeholder`/`onChange` on `Input`), `Button` with `isPending`/`isDisabled`/`fullWidth`, `Alert status="danger"` composed as `Alert.Indicator` + `Alert.Content > Alert.Description`.
- **Next 16 middleware convention is `src/proxy.js`, not `middleware.js`** (middleware is deprecated): export a `function proxy` plus `config.matcher`. Auth redirects go there.
- Local Next.js docs are the source of truth for this version: `node_modules/next/dist/docs/`, with everything useful nested under `node_modules/next/dist/docs/app/` (e.g. `getting-started/route-handlers.md`, `guides/authentication-with-cache-components.md`, `api-reference/file-conventions/proxy.md`). Prefer these over training-data knowledge.
- `.env` lives at the repo root and **every `.env*` file is gitignored** (even `.env.example` stays untracked). Current keys: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `MONGODB_DATABASE_URI`. Referenced but **unset**: `NEXT_PUBLIC_APP_URL` (client falls back to same-origin), `GITHUB_CLIENT_ID/SECRET`, `GOOGLE_CLIENT_ID/SECRET` — the missing OAuth creds only produce warnings during `next build`.

## Better Auth (wired — state verified against the code)

- Server instance `src/lib/auth.js`: `betterAuth({ emailAndPassword: { enabled: true, autoSignIn: false }, socialProviders: {github, google}, database: mongodbAdapter(db) })`. The Mongo URI comes from `process.env.MONGODB_DATABASE_URI` — **a reachable MongoDB is required for every auth call** (nothing listened on `localhost:27017` at last check).
- Browser client `src/lib/auth-clients.js` — note the **plural filename**. A **single** `createAuthClient()` instance: `authClient` and the destructured `{ signIn, signUp, useSession, signOut, updateUser }` come from the same instance, so session state stays shared.
- Auth endpoints: `src/app/api/auth/[...all]/route.js` with `export const { GET, POST } = toNextJsHandler(auth)` from `better-auth/next-js`.
- Still missing: `src/proxy.js` route guard (use `getSessionCookie(request)` from `better-auth/cookies` for cheap optimistic redirects there, then always re-validate with `auth.api.getSession({ headers: await headers() })` inside pages/actions) and OAuth credentials for the social buttons.
- Call client methods only from Client Components, never on the server. If Server Actions need to set auth cookies, add `nextCookies()` from `better-auth/next-js` as the **last** entry in `plugins`.
- `npx auth@latest migrate` only works with the built-in SQL/Kysely adapters — it does **not** apply to this MongoDB setup.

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
