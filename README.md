# Campus Care

**School Asset Condition Observation and Damage Evaluation** — Mabini Colleges, Inc., Daet, Camarines Norte.

Full-stack web application: React + Tailwind CSS front end, Java Spring Boot API,
Supabase (PostgreSQL) database.

---

## What is in this repository

```
.
├── index.html                 Vite entry
├── public/images/
│   ├── school-building-night.jpg  night-building photo for the Sign-In screen
│   ├── sacode-logo.png            Campus Care / Mabini Colleges seal
│   └── photos/                damage photos shown in Report Details
├── src/
│   ├── components/            Sidebar, PageHeader, Seal, badges, StatCard, thumb
│   ├── data/mock.ts           shared types and the app's (empty) data arrays
│   ├── layouts/AppLayout.tsx  sidebar + content shell
│   └── pages/
│       ├── Login.tsx            Sign-In screen
│       ├── InstructorDashboard.tsx Instructor Dashboard
│       ├── ReportDamage.tsx     Report Damaged Equipment form
│       ├── MyReports.tsx        My Reports list + tabs + search
│       ├── ReportDetails.tsx    Report Details + photo carousel + history
│       ├── AdminDashboard.tsx   Admin Dashboard + donut/bar charts
│       ├── Analytics.tsx        Reports & Analytics
│       └── Placeholder.tsx      sidebar routes not covered by the mockups
├── supabase/schema.sql        users, equipment, reports, report_history, announcements
└── backend/                   Java Spring Boot REST API (see backend/README.md)
```

## Run the front end

```bash
npm install
npm run dev          # http://localhost:3000
```

### Run in VS Code (localhost)

Open this folder in VS Code and press **F5**. The launch config
`.vscode/launch.json` starts the Vite dev server and opens
`http://localhost:3000` in Chrome (a second config uses Edge).

The same servers are also menu items under **Terminal → Run Task**:

| Task | What it starts |
| --- | --- |
| `Front end: dev (localhost:3000)` | Vite only. No Java, Maven or database needed. |
| `API: Spring Boot (localhost:8080)` | The API on the local PostgreSQL database `sacode` (profile `dev`). |
| `Local: front end + API` | Both, in parallel. |

Without the API the front end still works: it keeps its records in the browser
storage of `localhost:3000` and probes `/api` only, so nothing is written to
the published site.

The hosted site is a separate build and is not changed by local runs. It stays
at <https://s-a-c-o-d-e-campus-care-8wp291.freebuff.site> and
<https://hacking336.github.io/S.A.C.O.D.E/>.

### One click (Windows)

```
start.bat           local demo  -> API on the PostgreSQL on this machine
start.bat online    API against the Supabase project in backend\.env
```

`start.bat` installs the front-end dependencies the first time, creates the
local `sacode` database and loads `supabase/schema.sql` into it, starts the API
on `http://localhost:8080` (profile `dev`) and the front end on
`http://localhost:3000`. If JDK 17+/Maven are not installed it skips the API and
still runs the front end, which starts empty (`src/data/mock.ts` holds no sample
records) until reports are filed. No Supabase password is needed locally.

Optional, when your local `postgres` user has a password other than `postgres`:

```
set LOCAL_DB_PASSWORD=your-local-password
set LOCAL_DB_NAME=sacode
```

The Sign-In button bypasses authentication and routes straight to the
Instructor Dashboard. Use the profile chip in the top bar to switch between the
Instructor and Admin views.

### Login images (exact paths)

The Sign-In page uses only your two files — no drawn illustrations, no
placeholder artwork:

```
public/images/school-building-night.jpg   background (cover, center) + black/50 overlay
public/images/sacode-logo.png             header logo, centered above the wordmark
```

Both files are in the repository and referenced directly from
`src/pages/Login.tsx`. If one is ever removed, the background falls back to a
solid navy colour and the drawn seal stands in for the logo.

## Database

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
It creates `users`, `equipment`, `reports`, `report_history`, `announcements`
with foreign-key indexes, `updated_at` triggers and row-level security. It
inserts no sample rows, so the tables start empty and everything you see is
created through the app.

## Backend

See [`backend/README.md`](backend/README.md) for configuration, endpoints and
the location of each data structure.

**Where the DSA is implemented**

| DSA | File | Purpose |
| --- | --- | --- |
| Priority Queue (max heap) | `backend/.../dsa/ReportPriorityQueue.java` | Sorts reports Critical → High → Medium → Low for the Admin dashboard |
| HashMap | `backend/.../dsa/EquipmentIndex.java` | O(1) equipment lookup by id / code / serial / room |
| Trie | `backend/.../dsa/Trie.java` | Prefix autocomplete for the report and equipment search bars |

The admin report lists use the same max-heap on the front end today
(`src/lib/reportPriorityQueue.ts`), so the mock screens already render in
urgency order — Critical → High → Medium → Low, newest first on ties.

## Verification run

```bash
npm run build                                  # front end compiles
cd backend && mvn test                         # 5 DSA tests, all green
```
