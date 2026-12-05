# Social Events — Volunteer Event Platform

A social/volunteer events platform where people can discover upcoming community events, join them, create their own, and manage the events they have joined.

> Frontend repo: `assignment-8-client` · Companion API: [`Maha-bub/server`](https://github.com/Maha-bub/server)

## Project Description

Social Events is a full-stack web application built with **Next.js 16 (App Router)**, **Better Auth** (session cookies + JWTs), **MongoDB Atlas**, **HeroUI v3** and **Tailwind CSS v4**. Visitors can browse and join volunteer events, signed-in users can create events through the companion Express API, and every user gets a personal manage list containing only the events they joined — with full editing and a "leave event" action.

## Key Features

- 🔎 **Browse upcoming events** — the home section shows the next 6 upcoming events; `/events` lists all upcoming events, hiding past dates and sorting soonest-first (date, then time).
- 📅 **Event details** — image, category, date/time, location, description and volunteer count.
- ✅ **Join events** — one click, idempotent, stored per user in `event_registrations`.
- ➕ **Create events** — full form with validation (title, image URL, category, date, time, location, description, volunteers needed).
- 🛠️ **Manage joined events** — a personal list (`/manage`) showing only the signed-in user's joined events.
- ✏️ **Edit events** — prefilled editor for every create field; authorization is re-checked server-side against the user's registration.
- 🚪 **Leave events** — removes only the current user's registration; the event stays available for everyone else. Uses a styled hot-toast confirmation instead of `window.confirm`.
- 🔐 **Authentication** — email/password + Google OAuth via Better Auth; protected pages via `src/proxy.js`, and protected API routes accept a session cookie or a JWT Bearer token.
- 🔑 **JWT API auth** — Better Auth issues JWTs (`GET /api/auth/token`); protected API routes verify them against the plugin JWKS, so non-browser clients can authenticate without cookies.
- 🔔 **Toast feedback everywhere** — sign in/up/out, create, update, join, leave, validation and errors all use `react-hot-toast`.
- 📱 **Responsive UI** — dark, emerald-themed design with HeroUI + Tailwind CSS v4, plus skeletons and empty/error states.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack, Cache Components) |
| UI | React 19, HeroUI v3, Tailwind CSS v4, lucide-react, react-icons |
| Auth | Better Auth 1.7 (email/password + Google, JWT plugin), MongoDB adapter |
| Database | MongoDB Atlas (`social-events` database) |
| Notifications | react-hot-toast |
| Companion API | Express 5 + MongoDB (event listing and creation) |

## Project Structure

```
src/
├── (auth)/                 # Sign in / sign up forms + user menu
├── app/
│   ├── api/                # In-app route handlers (events, join, my-events, auth)
│   ├── auth/               # /auth/signin, /auth/signup pages
│   ├── components/         # Shared UI (EventCard, EventDetails, UpdateEvent, ...)
│   ├── create/             # Create event page
│   ├── events/             # Event list + details pages
│   ├── joined/             # Joined events page
│   ├── manage/             # Manage list + /manage/[id] edit page
│   └── layout.js           # Root layout + <Toaster>
├── lib/                    # auth, db, auth client, JWT API auth, helpers
└── proxy.js                # Route guard for protected pages
```

## Getting Started

### Prerequisites

- **Node.js 20.9+** (22 LTS recommended) and **npm**
- A **MongoDB Atlas** connection string (no local `mongod` needed)
- **Google OAuth credentials** (required only for Google sign-in)
- The **companion Express API** running on `http://localhost:5000`

### 1. Clone the repositories

```bash
# frontend
git clone https://github.com/Maha-bub/assignment-8-client.git
cd assignment-8-client

# companion API (separate terminal)
git clone https://github.com/Maha-bub/server.git
cd server
```

### 2. Install dependencies

```bash
# in assignment-8-client
npm install

# in server
npm install
```

### 3. Configure environment variables

Create `assignment-8-client/.env`:

```env
BETTER_AUTH_SECRET=your-random-secret
BETTER_AUTH_URL=http://localhost:3000
MONGODB_DATABASE_URI=mongodb+srv://<user>:<password>@<cluster>/...
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

Create `server/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/...
```

Generate a secret with `openssl rand -base64 32` (or any long random string).

In the [Google Cloud Console](https://console.cloud.google.com/apis/credentials), add this authorized redirect URI:

```
http://localhost:3000/api/auth/callback/google
```

### 4. Start the API

```bash
cd server
node index.js        # http://localhost:5000
```

### 5. Start the frontend

```bash
cd assignment-8-client
npm run dev          # http://localhost:3000
```

Open **http://localhost:3000**.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

> **Windows PowerShell:** if `npm` fails with "running scripts is disabled on this system", use `npm.cmd run dev` (or `npm.cmd install`).

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Hero, features, next 6 upcoming events |
| `/events` | Public | All upcoming events |
| `/events/[id]` | Public | Event details + join |
| `/create` | Signed in | Create an event (Express API) |
| `/manage` | Signed in | Events you joined |
| `/manage/[id]` | Signed in + joined | Edit an event |
| `/joined` | Signed in | Your joined events |
| `/auth/signin`, `/auth/signup` | Public | Authentication |

## Data Flow Notes

- Public lists (`/`, `/events`) and event creation call the Express API at `http://localhost:5000`.
- Details, join, joined-events, edit and leave use in-app Next.js API routes + MongoDB:
  - `GET /api/events/[id]` — event details
  - `GET`/`POST`/`DELETE /api/events/[id]/join` — join status, join, leave
  - `PUT /api/events/[id]` — edit (session or JWT + joined-registration check)
  - `GET /api/my-events` — the signed-in user's joined events
- Protected API routes authenticate with the session cookie or `Authorization: Bearer <jwt>`; see [API Authentication (JWT)](#api-authentication-jwt).
- All data lives in the **`social-events`** database; authorization always filters by `userId`.

## API Authentication (JWT)

Better Auth is configured with the **JWT plugin** (`src/lib/auth.js`), and the browser client registers `jwtClient()` (`src/lib/auth-clients.js`). Protected API routes accept either:

- the **session cookie** used by the browser app, or
- an **`Authorization: Bearer <jwt>`** header for API clients.

`getAuthUser()` in `src/lib/api-auth.js` resolves both. Bearer tokens are verified with `auth.api.verifyJWT()` against the plugin's JWKS — signature, expiry, issuer and audience are checked. The issuer/audience default to `BETTER_AUTH_URL`, so a token only verifies against the URL that issued it. An `Authorization` header is authoritative: if it is present but invalid, the request is treated as unauthenticated instead of falling back to the cookie.

Routes that use it:

| Route | Methods | Notes |
| --- | --- | --- |
| `/api/events/[id]` | `PUT` | Requires a joined registration (`403` otherwise) |
| `/api/events/[id]/join` | `GET`, `POST`, `DELETE` | `GET` returns `{ "joined": false }` when unauthenticated |
| `/api/my-events` | `GET` | `401` when unauthenticated |

`GET /api/events`, `GET /api/events/[id]`, and the public event lists do not require auth.

### Getting a token

`GET /api/auth/token` requires a signed-in session and returns `{ "token": "<jwt>" }`. The `/api/auth/get-session` response also carries the token in the `set-auth-jwt` header. Public keys are published at `GET /api/auth/jwks`.

```bash
# 1. Sign in and keep the session cookie
curl -c cookies.txt -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"your-password"}'

# 2. Exchange the session for a JWT
TOKEN=$(curl -s -b cookies.txt http://localhost:3000/api/auth/token | jq -r .token)

# 3. Call a protected route with the token
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/my-events
```

> `jwtClient()` only exposes the `jwks` client method — there is no `getToken()` helper. In the browser, call `/api/auth/token` or read `set-auth-jwt` from the `get-session` response.

### Token settings

The plugin defaults to an **EdDSA (Ed25519)** signing key stored in the `jwks` collection and a **15-minute** token lifetime. The session cookie cache is separate (7 days). No extra environment variables are needed — `BETTER_AUTH_URL` and `BETTER_AUTH_SECRET` are reused.

## Troubleshooting

- **No events on the home page** — make sure the Express API is running on port 5000.
- **Auth errors / cannot sign in** — verify `MONGODB_DATABASE_URI` is reachable and `BETTER_AUTH_URL` matches the URL you open.
- **API returns `401` with a token** — the JWT issuer/audience is `BETTER_AUTH_URL`, so tokens minted against a different URL won't verify. Also confirm the `jwks` collection is reachable and the token hasn't expired (15 minutes).
- **Google sign-in fails** — confirm the redirect URI above is registered and the client ID/secret match.
- **`/manage/[id]` shows 404** — you can only edit events you have joined.

## License

Educational project — no license specified.
