# Doctor Tracker — Web

> Secure admin portal for managing doctors, their patients and clinic analytics.
> **This repository is the Next.js frontend.** The REST API lives in
> [doctor-tracker-api](https://github.com/Tuhin440273/doctor-tracker-api).

|                |                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------- |
| **Live app**   | _added after deployment_                                                                       |
| **API**        | _added after deployment_                                                                       |
| **Demo login** | provided with the submission (admins are created by a seed script; there is no public sign-up) |

---

## Description

Doctor Tracker is an administrative web application that lets authenticated clinic staff manage
doctors and the patients assigned to them, and understand the practice at a glance. Admins sign in
with a secure session, browse doctors and patients with server-side search, filtering and
pagination, add patients directly under a doctor, reassign or remove them safely, and follow a live
analytics dashboard built from real MongoDB aggregations: totals, patients per doctor, registration
trends and population breakdowns. It works equally well on desktop and phone.

## Features

| Area               | What you can do                                                                                                                                                                                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Authentication** | Email + password sign-in, httpOnly session cookie, protected routes, sign-out, automatic return to the login page when a session expires (with a "return to where you were" redirect)                                                                                                                            |
| **Dashboard**      | Total doctors, total patients, average patients per doctor, new patients this month vs last month, monthly and daily registration trends, patients per doctor (top 10), doctors by specialization, most common conditions, age distribution, gender split. Every chart has hover tooltips and a data-table view. |
| **Doctors**        | List with search, specialization, hospital and joined-date filters, sortable columns, server-side pagination, patient counts; create and edit (duplicate emails are flagged on the field); delete with confirmation; doctors who still have patients cannot be deleted                                           |
| **Doctor details** | Profile and contact information, the doctor's patients with search, condition and date filters, **add a patient with the doctor pre-selected and locked**, remove a patient from the doctor's list                                                                                                               |
| **Patients**       | Dedicated page with search and filters for condition, assigned doctor (searchable), gender, age range and registration date; sorting; pagination; create, edit (including reassigning to another doctor) and delete with confirmation                                                                            |
| **UX**             | Responsive layout (sidebar on desktop, slide-out menu on mobile, tables become cards on phones), filters kept in the URL so views can be shared and the back button works, loading skeletons, empty and error states, toasts, keyboard-accessible dialogs                                                        |

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · TanStack Query · React Hook Form · Zod ·
Recharts · Lucide React · Sonner. Backend: Node.js · Express 5 · Mongoose · MongoDB.

---

## Setup guide

### Prerequisites

- Node.js **20.19+** and npm
- The API running locally (see the
  [API setup guide](https://github.com/Tuhin440273/doctor-tracker-api#setup-guide)), which needs
  MongoDB (local, Docker or Atlas)

### 1. Start the API first

```bash
git clone https://github.com/Tuhin440273/doctor-tracker-api.git
cd doctor-tracker-api
npm install
cp .env.example .env          # then set JWT_SECRET and ADMIN_PASSWORD (see that README)
npm run seed:admin            # creates the admin account from .env
npm run seed:data             # optional: 40 demo doctors + 600 demo patients
npm run dev                   # http://localhost:5000
```

No MongoDB installed? `docker run -d --name dt-mongo -p 27017:27017 -v dt-mongo-data:/data/db mongo:8`

### 2. Start the web app

```bash
git clone https://github.com/Tuhin440273/doctor-tracker-web.git
cd doctor-tracker-web
npm install
cp .env.example .env.local    # defaults work for local development
npm run dev                   # http://localhost:3000
```

Open <http://localhost:3000> and sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you put in the
API's `.env`.

### Environment variables (`.env.example`)

| Variable  | Default                 | Purpose                                                                                                                                                             |
| --------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `API_URL` | `http://localhost:5000` | Base URL of the API. **Server-side only**: used by the `/api/*` rewrite in `next.config.ts`; never shipped to the browser. In production, set it to the Render URL. |

### Scripts

| Command                           | What it does                                         |
| --------------------------------- | ---------------------------------------------------- |
| `npm run dev`                     | Development server                                   |
| `npm run build` / `npm start`     | Production build / serve it                          |
| `npm run typecheck`               | Generates Next route types, then runs `tsc --noEmit` |
| `npm run lint` · `npm run format` | ESLint · Prettier (with Tailwind class sorting)      |

---

## System architecture

```mermaid
flowchart LR
    subgraph Browser
        UI["React UI<br/>(pages, forms, charts)"]
        RQ["TanStack Query<br/>server-state cache"]
    end

    subgraph Vercel["Next.js — Vercel"]
        PX["proxy.ts<br/>route guard"]
        RW["/api/* rewrite"]
        PG["App Router pages<br/>(prerendered shells)"]
    end

    subgraph Render["Express API — Render"]
        MW["helmet · CORS · rate limits<br/>authenticate (JWT)"]
        VAL["Zod validation"]
        SVC["Services"]
    end

    DB[("MongoDB Atlas<br/>indexed collections")]

    UI --> RQ
    UI -- "page navigation" --> PX --> PG
    RQ -- "fetch /api/v1/... (same origin, httpOnly cookie)" --> RW
    RW -- "server-to-server proxy" --> MW --> VAL --> SVC
    SVC -- "find / countDocuments / aggregate" --> DB
```

**How a request flows**

1. **Navigation.** `src/proxy.ts` runs before every page. Without a session cookie, the visitor is
   redirected to `/login?next=…`. This check is only an optimisation: the API verifies the token
   on every call.
2. **Data.** Pages are client components. They read filters from the URL, and TanStack Query calls
   `/api/v1/...` on the **same origin**. `next.config.ts` rewrites those calls to the Express API,
   so the browser treats the API as first-party and sends the httpOnly cookie automatically.
3. **API.** Express applies security headers, CORS, rate limiting and JWT authentication, validates
   every body, query and URL parameter with Zod, then a service layer runs indexed Mongoose
   queries. Analytics are MongoDB aggregation pipelines.
4. **Responses.** Every response has the same shape (`{ success, message, data, meta }` or
   `{ success: false, message, errors[] }`). The typed API client maps each status code to UI
   behaviour: field errors on 400, sign-in on 401, inline explanations on 409, and a clear message
   on 429.
5. **Mutations.** Create, edit and delete actions invalidate only the affected caches (doctors,
   patients, dashboard), so counts and charts stay consistent without reloading the page.

**Project structure**

```
src/
├── app/                      # routes only (thin)
│   ├── (auth)/login/         # public
│   └── (dashboard)/          # protected shell: /, /doctors, /doctors/[id], /patients
├── components/
│   ├── ui/                   # design-system primitives (Button, Dialog, FormField, …)
│   ├── data-table/           # responsive table, pagination, search, filters
│   ├── charts/               # chart card + table view, Recharts wrappers, stat tile
│   ├── layout/               # app shell, sidebar, mobile drawer
│   └── doctors/ patients/ dashboard/ auth/   # feature components
├── hooks/                    # useListParams (URL state), React Query hooks per resource
├── lib/                      # api-client, query keys, Zod schemas, formatters
├── services/                 # one typed function per API endpoint
├── types/                    # API contract types
└── proxy.ts                  # route protection
```

---

## Technical decisions

### 1. A same-origin API proxy with an httpOnly cookie, not a token in `localStorage`

**Problem.** The frontend (Vercel) and API (Render) are on different domains. The common shortcuts
are a JWT in `localStorage` with a `Bearer` header, or a cross-site cookie with `SameSite=None`.
The first exposes the token to any injected script (XSS means account takeover). The second is
increasingly blocked by browsers' third-party-cookie protections (Safari ITP, Chrome's
third-party-cookie changes), so login can silently fail for some users.

**Decision.** The browser only ever talks to its own origin. `next.config.ts` rewrites
`/api/:path*` to the API on the server side, so the API's `Set-Cookie` lands on the frontend's own
domain. The session is a JWT in an **httpOnly, Secure, `SameSite=Lax`** cookie (with the
`__Host-` prefix in production) that JavaScript cannot read.

**Consequences.**

- No token handling exists in client code, so the browser never stores or reads it.
- CSRF is covered by `SameSite=Lax` plus JSON-only bodies, so no separate CSRF token is needed.
- CORS is a second line of defence rather than a requirement.
- `proxy.ts` can make an instant redirect decision from the cookie's presence, and the API remains
  the real authority: it checks the signature, algorithm, issuer, audience, expiry, and a
  per-admin session version that logout increments, so a copied token stops working after logout.
- Trade-off: every API call takes one extra hop through Vercel's edge. For an admin tool this costs
  a few milliseconds in exchange for a much simpler and safer authentication model.

### 2. Server state in TanStack Query and UI state in the URL, instead of Redux or Context

**Problem.** Almost all of this app's state is a copy of server data: lists, details and analytics.
Keeping that in Redux or a Context store means hand-writing loading and error flags, caching,
de-duplication, invalidation after edits, and race handling. Context also re-renders every
consumer on each change.

**Decision.** There is no global client store.

- **Server state** lives in TanStack Query, with hierarchical query keys
  (`['doctors','list',params]`, `['doctors','detail',id,'patients',params]`). After a mutation
  the app invalidates whole prefixes, so one edit refreshes every list, count and chart that
  depends on it. `keepPreviousData` keeps the current page visible while the next one loads,
  avoiding flicker.
- **View state** (search, filters, sort, page) lives in the URL query string through
  `useListParams`. Views can be shared and bookmarked, survive a refresh, and the back button
  restores them. Rapid successive filter changes are merged into one update rather than
  overwriting each other.
- **Form state** stays local in React Hook Form (uncontrolled inputs, so typing doesn't re-render
  the page), validated by Zod schemas that mirror the API's rules field for field. Server-side
  field errors from the API are mapped onto the same inputs.

**Consequences.** Little state code; the only "global" values are the URL and the query cache.
Table rows are memoised against stable column definitions, so typing in a filter doesn't re-render
every row (a performance criterion in the spec). Trade-off: the backend is the source of truth for
lists, so the app shows nothing useful offline. That's acceptable for a live admin tool.

---

## Deployment (Vercel)

1. Deploy the API first ([API deployment guide](https://github.com/Tuhin440273/doctor-tracker-api#deployment-render--mongodb-atlas)).
2. On Vercel, import this repository (framework preset: Next.js) and set **`API_URL`** to the Render
   URL, e.g. `https://doctor-tracker-api.onrender.com` (no trailing slash). The rewrite is fixed at
   build time, so redeploy after changing it.
3. Add the Vercel URL to the API's `CORS_ORIGINS` on Render.
4. Because requests are proxied, the session cookie belongs to the Vercel domain. No cross-site
   cookie settings are needed.

---

## Visual evidence

Screenshots of the production build, using the seeded demo data (fictional people).

### Desktop

| Dashboard                                                                       | Doctors                                                                                    |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ![Dashboard with stat tiles and charts](docs/screenshots/desktop-dashboard.png) | ![Doctors list with filters, sorting and pagination](docs/screenshots/desktop-doctors.png) |

| Doctor details                                                                        | Patients                                                                      |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| ![Doctor profile with assigned patients](docs/screenshots/desktop-doctor-details.png) | ![Patients list filtered by condition](docs/screenshots/desktop-patients.png) |

| Edit patient (reassignment)                                                                 | Sign in                                           |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| ![Edit patient dialog with doctor picker](docs/screenshots/desktop-patient-edit-dialog.png) | ![Login page](docs/screenshots/desktop-login.png) |

### Mobile

| Dashboard                                                  | Doctors                                                      | Patient filters                                                         | Navigation                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Mobile dashboard](docs/screenshots/mobile-dashboard.png) | ![Mobile doctors cards](docs/screenshots/mobile-doctors.png) | ![Mobile patient filters](docs/screenshots/mobile-patients-filters.png) | ![Mobile navigation drawer](docs/screenshots/mobile-navigation.png) |

---

## Quality and verification

- `npm run typecheck`, `npm run lint` and `npm run build` pass with no errors or warnings.
- The full admin journey was checked end to end in a real browser against the API and a seeded
  database: sign-in, every create/edit/delete flow, duplicate-email and delete-conflict errors,
  every filter, sorting, pagination, doctor reassignment, session expiry, and phone-width layouts.
- Accessibility: semantic tables with `aria-sort`, labelled controls, keyboard-operable dialogs and
  a searchable combobox, focus returned after dialogs close, a skip link, and table views for every
  chart. Colours come from a palette validated for colour-vision deficiency, and values are never
  conveyed by colour alone.
