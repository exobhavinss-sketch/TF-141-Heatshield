# HeatShield — Frontend, Backend & Database Integration Flow

**Project:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform  
**Team:** TF-141 | **Institution:** MIT Vishwaprayag University (MIT-VPU), Solapur  
**Author:** Bhavin Shankur (`SCFU425014`)

---

## 1. Verified Technology Stack (Inspected From Repository)

| Layer | Implemented Technology | Verification Source in Repository |
|---|---|---|
| **Frontend SPA** | React `18.3.1`, Vite `7.3.8`, React Router `v7.18.7`, Tailwind CSS `3.4.3`, Leaflet `1.9.4`, Recharts `2.12.7` | [`package.json`](../package.json), [`src/App.jsx`](../src/App.jsx) |
| **Backend Platform** | **Supabase** (`@supabase/supabase-js` `v2.118.0`): PostgREST auto-API, GoTrue Auth (PKCE), PostgreSQL Triggers, `SECURITY DEFINER` RPCs, and 2 Deno/TypeScript Edge Functions | [`src/services/supabaseClient.js`](../src/services/supabaseClient.js), [`supabase/functions/`](../supabase/functions/) |
| **Production Database** | **Supabase Cloud PostgreSQL 14+** (`public` schema: 7 tables + RLS + B-tree/partial indexes + triggers) | [`supabase/migrations/`](../supabase/migrations/) |
| **Academic RDBMS** | **MySQL 8.0+/9.x (InnoDB)** & **PostgreSQL 14+** (`heatshield_db`: 6 normalized tables + 1 staging table, 150,000 rows) | [`DBMS Presentation/schema.sql`](../DBMS%20Presentation/schema.sql), [`Datasets/database/`](../Datasets/database/) |
| **Static EDADV Layer** | Python EDA scripts exporting validated precomputed JSON (`src/data/edadvSummary.json`) | [`edadv/export_web_summary.py`](../edadv/export_web_summary.py) |
| **Static Hosting** | Render (`render.yaml`), Netlify (`netlify.toml`), Vercel (`vercel.json`) with strict CSP headers | Root deployment configs |

> [!IMPORTANT]
> **Implemented vs. Optional/Planned Backend Clarifications:**
> - **Implemented:** There is **no custom Flask or Express server** inside this repository. All live web application backend operations communicate directly over HTTPS with **Supabase** (`PostgREST` REST API `/rest/v1/*`, `GoTrue` Auth `/auth/v1/*`, `RPC` `/rest/v1/rpc/*`, and Edge Functions `/functions/v1/*`).
> - **Optional / Not Deployed in Repo:** [`src/services/heatmapService.js`](../src/services/heatmapService.js) checks an optional `VITE_API_BASE_URL` environment variable for external REST endpoints (`/health`, `/heatmap`, `/heatmap/metadata`, `/heatmap/dates`, `/dashboard/summary`). When `VITE_API_BASE_URL` is unset (as in `.env.example`), `Dashboard.jsx` and `IndiaHeatMap.jsx` explicitly report that no external live API is configured and display precomputed synthetic EDADV summaries instead.

---

## 2. Complete System Architecture Diagram

```mermaid
flowchart LR
    User["User Browser\n(React 18 + Vite SPA)"] -->|"HTTPS + JWT + Publishable Key"| SupaGW["Supabase API Gateway"]
    SupaGW -->|"/auth/v1/*"| Auth["Supabase GoTrue Auth\n(PKCE + Email Verification)"]
    SupaGW -->|"/rest/v1/*"| PostgREST["PostgREST API\n(Auto REST -> SQL)"]
    SupaGW -->|"/functions/v1/*"| Edge["Supabase Edge Functions\n(Deno: submit-contact, delete-account)"]

    PostgREST -->|"Enforces RLS & Column Grants"| PG[("Supabase PostgreSQL 14+\n7 Tables + Triggers + RPCs")]
    Edge -->|"service_role Admin Client"| PG
    Auth -->|"Trigger: on_auth_user_created"| PG

    ETL["Node.js / Python Batch Importers\n(scripts/importMasterDataset.js)"] -->|"service_role upsert"| PG
    EDADV["Python EDADV Pipeline\n(edadv/export_web_summary.py)"] -->|"Static JSON"| User
```

---

## 3. Database Connectivity & Environment Variables

### Frontend Configuration ([`src/services/supabaseClient.js`](../src/services/supabaseClient.js))
- Initializes a singleton client with `createClient(supabaseUrl, supabaseKey, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true } })`.
- **Client Environment Variable Names (`.env.example` / `.env`):**
  - `VITE_SUPABASE_URL` — Supabase project HTTPS endpoint.
  - `VITE_SUPABASE_PUBLISHABLE_KEY` (or optional fallback `VITE_SUPABASE_ANON_KEY`) — Public anon/publishable key safe for browser bundles because Row Level Security (RLS) restricts every table.
  - `VITE_API_BASE_URL` — Optional external analytics API base URL (blank by default).
  - `VITE_AUTH_REDIRECT_URL`, `VITE_SITE_URL` — Optional canonical origin for auth callbacks.
- **Server / CLI / Edge Function Variable Names (NEVER exposed to browser):**
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `ALLOWED_ORIGINS`.
- **Database Driver / ORM Note:**
  - The frontend uses `@supabase/supabase-js` (which translates fluent method chains like `.from('heatshield_master').select(...).eq(...).range(...)` into **PostgREST HTTP requests**, not raw TCP SQL).
  - There is **no traditional ORM** (like Prisma/SQLAlchemy/Sequelize) in the React app.
  - For the academic MySQL ETL (`DBMS Presentation/scripts/import_dataset.py`), Python uses **`pymysql`** with parameterized `executemany()` batch inserts and chunked `COMMIT`s; for local analytical verification (`test_queries.py`), Python uses **`duckdb`**.
  - **Connection Pooling:** Managed server-side by Supabase (Supavisor/PgBouncer pooler metadata tracked in `supabase/.temp/pooler-url`), since browser clients talk over stateless HTTPS to PostgREST.

---

## 4. Exact User Input Storage Flow (`SubmitReading.jsx` → `public.heat_readings`)

```mermaid
sequenceDiagram
    actor U as Verified Researcher
    participant FE as SubmitReading.jsx (React)
    participant Auth as ProtectedRoute & AuthContext
    participant API as Supabase PostgREST (/rest/v1/heat_readings)
    participant RLS as PostgreSQL RLS & Column Grants
    participant TRG as trg_heat_readings_guard (Trigger)
    participant DB as public.heat_readings & security_audit_logs

    U->>FE: Opens /submit-reading
    FE->>Auth: ProtectedRoute checks user != null AND email_confirmed_at != null
    U->>FE: Enters temp, humidity, surface_temp, station, substrate, notes
    FE->>FE: Client validation (-10..75 C, 0..100 pct RH, coords, notes <= 2000)
    FE->>API: POST /rest/v1/heat_readings (JWT + JSON payload)
    API->>RLS: Checks GRANT INSERT columns & RLS WITH CHECK (auth.uid() = user_id AND status = 'pending')
    RLS->>TRG: BEFORE INSERT fires enforce_heat_readings_guard()
    TRG->>TRG: Locks created_at/updated_at/status='pending'; checks email_confirmed_at & < 20/hr rate limit
    TRG->>DB: Logs 'reading_submitted' in security_audit_logs + inserts into heat_readings
    DB-->>API: Returns { id, status, created_at }
    API-->>FE: HTTP 201 Created JSON
    FE-->>U: Displays success toast with Record ID & pending validation status
```

### Step-by-Step Verification Against Code
1. **Route Guard ([`src/components/auth/ProtectedRoute.jsx`](../src/components/auth/ProtectedRoute.jsx)):** `<ProtectedRoute requireVerifiedEmail>` checks `user` and `user.email_confirmed_at`.
2. **Form Input & Client Validation ([`src/pages/SubmitReading.jsx`](../src/pages/SubmitReading.jsx)):** Validates `temperature_c` (`-10` to `75`), `humidity_percent` (`0` to `100`), `surface_temp_c` (`-10` to `95`), coordinates (`-90..90`, `-180..180`), valid timestamp, `instrument_spec <= 128`, `notes <= 2000`. Computes `heat_index_c` client-side.
3. **API Request:** Calls `supabase.from('heat_readings').insert([readingRecord]).select('id, status, created_at').single()`.
4. **PostgreSQL Column Grants & RLS ([`20261201000001_security_hardening.sql`](../supabase/migrations/20261201000001_security_hardening.sql)):** `authenticated` role can only `INSERT` specific columns (cannot supply `id`, `created_at`, `updated_at`), and RLS policy `heat_readings_insert_own` enforces `auth.uid() = user_id AND status = 'pending'`.
5. **Trigger Guard (`enforce_heat_readings_guard`):** Server-side verifies `auth.users.email_confirmed_at IS NOT NULL`, enforces max **20 submissions/hour/user**, forces `status := 'pending'`, sets server timestamps, and inserts an audit entry into `public.security_audit_logs`.
6. **Offline/Unauthenticated Sandbox Mode:** If Supabase is not configured or the user is not signed in (e.g., testing locally), `SubmitReading.jsx` states that the reading is buffered only in transient client-side memory.

---

## 5. All Implemented Frontend ↔ Supabase Database Touchpoints

| Page / Service | Table / RPC / Edge Function | HTTP / SDK Operation | Purpose |
|---|---|---|---|
| `AuthContext.jsx` | `auth.users` (GoTrue) + `public.profiles`, `public.user_settings` | `signUp`, `signInWithPassword`, `SELECT`, `UPDATE` | Auth lifecycle + loading/updating researcher profile & UI settings |
| `AuthContext.jsx` | `export_my_account_data()` | `supabase.rpc('export_my_account_data')` | Privacy JSON export of all user rows across 5 tables |
| `AuthContext.jsx` | Edge Function `delete-account` / `purge_my_account_data()` | `functions.invoke('delete-account')` or `rpc('purge_my_account_data')` | Full account deletion (`auth.admin.deleteUser`) or public data purge |
| `SubmitReading.jsx` | `public.heat_readings` | `INSERT` + `SELECT` | Submit validated in-situ temperature reading |
| `Profile.jsx` | `public.heat_readings`, `public.saved_analyses`, `public.profiles`, `public.user_settings` | `SELECT`, `UPDATE`, `DELETE` | View/withdraw own pending readings, view/delete saved analyses, edit profile/settings |
| `ExploreData.jsx` + `masterDataService.js` | `public.heatshield_master` | `SELECT` (filtered, sorted, `.range()` paginated) | Query 150,000-row research dataset by zone, risk, or prefix (`SOL-LOC-` / `HS-`) |
| `ExploreData.jsx` | `public.saved_analyses` | `INSERT` | Save filter query & count snapshot to researcher account |
| `heatmapService.js` | `public.heat_readings`, `public.heatshield_master` | `SELECT` | Fetch user telemetry & station data for Solapur map markers |
| `Contact.jsx` | `public.contact_messages` | `INSERT` (write-only RLS) | Log contact inquiry (or Edge Function `submit-contact` with Turnstile CAPTCHA) |
