# HeatShield — Detailed Frontend Architecture & Engineering Report

**Project:** HeatShield — Urban Heat Exposure Analysis and Cooling Intelligence Platform  
**Team:** TF-141 — MIT Vishwaprayag University (MIT-VPU), Solapur, Maharashtra, India  
**Course Track:** Semester III Integrated Capstone Project (FSD-1 + DBMS + EDADV)  
**Authoring / Ownership:** Frontend architecture & UI engineering (**Furqan Bagwan**, `SCFU425004`) · Project Leadership, integration, auth/security & motion engineering (**Bhavin Shankur**, `SCFU425014`)  
**Report Date:** December 3, 2026  

---

## 1. Executive Summary

The **HeatShield** frontend is a modern, code-split **React 18 Single-Page Application (SPA)** built with **Vite 7.3.8**, **React Router DOM 7.18.7**, and **Tailwind CSS 3.4.3**. Rather than relying on a custom Node/Express middle-tier server, the frontend operates on a **Backend-as-a-Service (BaaS)** model communicating directly with **Supabase Cloud (PostgreSQL + GoTrue Auth + PostgREST + Edge Functions)** while keeping validated research summaries bundled locally for resilient offline/academic viewing.

### Verified Technology Stack ([`package.json`](package.json))
| Category | Package / Tool | Version | Role in Frontend |
|---|---|---|---|
| **Core UI Framework** | `react`, `react-dom` | `^18.3.1` | Component tree, concurrent rendering, hooks state management |
| **Build Tool & Bundler** | `vite`, `@vitejs/plugin-react` | `^7.3.8`, `^4.3.0` | ES module dev server, production Rollup bundling & manual chunking |
| **Client Routing** | `react-router-dom` | `^7.18.7` | Client-side routing (`BrowserRouter`), lazy routes, protected route guards |
| **Styling System** | `tailwindcss`, `autoprefixer`, `postcss` | `^3.4.3`, `^10.4.19`, `^8.4.38` | Apple-inspired design tokens, utility styling, `class`-based Dark Mode |
| **Class Utilities** | `clsx`, `tailwind-merge`, `src/lib/utils.js` | `^2.1.1`, `^2.3.0` | Conditional class merging (`cn()`) without Tailwind conflicts |
| **Cloud Backend SDK** | `@supabase/supabase-js` | `^2.118.0` | PKCE authentication, PostgREST table queries, RPC calls, Edge Functions |
| **2D Geospatial GIS** | `leaflet`, `react-leaflet` | `^1.9.4`, `^4.2.1` | Interactive Solapur/India maps, custom markers, layers & popups |
| **Charting** | `recharts` | `^2.12.7` | Responsive SVG charts (monthly trends, zone comparisons, diurnal profiles) |
| **Motion & 3D** | `framer-motion`, `three`, `@react-three/fiber` | `^14.14.0`, `^0.187.0`, `^8.18.0` | Circuit-board diagram, `TextRepel` typography, 3D research archive shelf |
| **Iconography** | `lucide-react` + Google Material Symbols | `^0.378.0` | Lightweight vector UI icons alongside Material Symbols font glyphs |

---

## 2. Application Bootstrapping Lifecycle

When a user requests any HeatShield URL, static hosts (`Netlify`, `Vercel`, or `Render`) serve [`index.html`](index.html), executing the following startup sequence:

```mermaid
flowchart TD
    A["1. Browser loads index.html<br/>(Google Fonts + Material Symbols + metadata)"] --> B["2. Synchronous /theme-init.js<br/>Reads localStorage('heatshield-theme') & OS preference<br/>Applies .dark class before first paint"]
    B --> C["3. /src/main.jsx<br/>ReactDOM.createRoot(#root) mounts <App /> + index.css"]
    C --> D["4. Global Providers in src/App.jsx<br/>ErrorBoundary -> ThemeProvider -> AuthProvider -> BrowserRouter"]
    D --> E["5. Shared UI Shell: PageLayout.jsx<br/>Skip link -> Navbar -> Sidebar drawer -> <main> -> ProjectFooter"]
    E --> F["6. Suspense + React.lazy Page Mount<br/>Downloads & renders only the requested route chunk"]
```

### Key Boot Mechanisms
1. **CSP-Safe Zero-Flicker Theme Initialization ([`public/theme-init.js`](public/theme-init.js)):**
   - Executed from `<head>` as an external file (`<script src="/theme-init.js"></script>`) rather than an inline `<script>`, allowing hosting platforms to enforce `script-src 'self'` in Content Security Policy with zero `'unsafe-inline'`.
   - Reads `localStorage.getItem('heatshield-theme')`, checks `window.matchMedia('(prefers-color-scheme: dark)')` when unset or set to `'system'`, toggles `document.documentElement.classList` (`dark`), sets `colorScheme`, and updates `<meta name="theme-color">` (`#101114` vs `#fafafc`) before React hydrates.
2. **React Root Entry ([`src/main.jsx`](src/main.jsx)):**
   - Mounts `<App />` inside `<React.StrictMode>` and loads [`src/index.css`](src/index.css).
3. **Top-Level Provider Stack ([`src/App.jsx`](src/App.jsx)):**
   - **`ErrorBoundary`** ([`src/components/common/ErrorBoundary.jsx`](src/components/common/ErrorBoundary.jsx)): Catches unhandled JavaScript render crashes cleanly and hides raw error stack strings in production (`import.meta.env.DEV` gated).
   - **`ThemeProvider`** ([`src/context/ThemeContext.jsx`](src/context/ThemeContext.jsx)): Exposes `theme`, `resolvedTheme`, `isDark`, `setTheme`, and `toggleTheme` (`light` -> `dark` -> `system`).
   - **`AuthProvider`** ([`src/context/AuthContext.jsx`](src/context/AuthContext.jsx)): Manages live Supabase auth sessions, user `profiles`, `user_settings`, password recovery flags, and automatic inactivity sign-out.

---

## 3. Routing Architecture & Access Control

[`src/App.jsx`](src/App.jsx) declares **16 `<Route>` definitions** covering **15 unique page components** (plus `/settings` aliasing `<Profile />` and a `*` catch-all redirecting to `/`). All pages use `React.lazy(() => import(...))` inside `<Suspense fallback={<PageFallback />}>` so heavy modules (`three`, `leaflet`, `recharts`) never bloat initial landing-page startup.

| Access Tier | Route Path(s) | Page Component | Key Functionality |
|---|---|---|---|
| **Public Research** | `/` | [`Home.jsx`](src/pages/Home.jsx) | Editorial hero (`TextRepel`), Solapur observatory stats, capability pathways, provenance banner |
| **Public Analytics** | `/dashboard` | [`Dashboard.jsx`](src/pages/Dashboard.jsx) | Validated static EDADV research charts (`EDADVResearchSection`) + isolated optional live API panel |
| **Public GIS** | `/heat-map` | [`IndiaHeatMap.jsx`](src/pages/IndiaHeatMap.jsx) | Interactive Leaflet GIS map (`HeatMap` / `HeatShieldMap`), metric switchers & station popups |
| **Public Explorer** | `/explore-data` | [`ExploreData.jsx`](src/pages/ExploreData.jsx) | Server-paginated `heatshield_master` explorer, zone/risk filters, saved queries & CSV export |
| **Public Science** | `/methodology` | [`Methodology.jsx`](src/pages/Methodology.jsx) | UHI/LST formulas, data integrity notes, deferred 3D `NewsletterBookshelf`, BibTeX citation |
| **Public Architecture** | `/system-architecture` | [`SystemArchitecture.jsx`](src/pages/SystemArchitecture.jsx) | Interactive `CircuitBoard` explorer grounded in `architectureData.js` |
| **Public Team** | `/team` | [`Team.jsx`](src/pages/Team.jsx) | `TeamMemberCards` (`HoverTransition`), Bhavin Shankur leadership showcase, 5-stage data flow |
| **Public Contact** | `/contact` | [`Contact.jsx`](src/pages/Contact.jsx) | Academic inquiry form with honeypot, Edge Function / fallback submission & cooldown |
| **Authentication** | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback` | [`Login.jsx`](src/pages/Login.jsx), [`Register.jsx`](src/pages/Register.jsx), [`ForgotPassword.jsx`](src/pages/ForgotPassword.jsx), [`ResetPassword.jsx`](src/pages/ResetPassword.jsx), [`AuthCallback.jsx`](src/pages/AuthCallback.jsx) | PKCE sign-in, Google OAuth callback, strong password policy, cooldowns & recovery flow |
| **Protected (Verified Email)** | `/submit-reading` | [`SubmitReading.jsx`](src/pages/SubmitReading.jsx) | Interactive coordinate picker & thermodynamic validation submitting to `heat_readings` |
| **Protected (Signed In)** | `/profile`, `/settings` | [`Profile.jsx`](src/pages/Profile.jsx) | Profile & settings updates, Sign Out All Devices, Export Data RPC, Delete Account action |

### Protected Route Gate ([`src/components/auth/ProtectedRoute.jsx`](src/components/auth/ProtectedRoute.jsx))
Every protected route passes through a 4-step deterministic guard:
1. **Session Check (`loading`):** Displays a loading spinner (`Verifying Research Credentials...`).
2. **Backend Check (`!isConfigured`):** Shows setup guidance (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) instead of crashing when env vars are missing.
3. **Authentication Check (`!user`):** Redirects to `/login` with `state={{ from: location }}` so the user returns cleanly after signing in.
4. **Email Verification Check (`requireVerifiedEmail && !user.email_confirmed_at`):** Blocks `/submit-reading` until the user verifies their email, linking them back to `/profile`.

---

## 4. UI Shell, Navigation & Design System

### 4.1 Global Shell ([`PageLayout.jsx`](src/components/layout/PageLayout.jsx))
Every route renders inside a flex column shell (`min-h-screen flex flex-col`):
- **Accessibility Skip Link:** `<a href="#main-content" className="sr-only focus:not-sr-only ...">Skip to main content</a>` jumps keyboard/screen-reader users directly past navigation.
- **Fixed Top Header ([`Navbar.jsx`](src/components/layout/Navbar.jsx)):** `52px` frosted glass header (`backdrop-blur-xl`), brand link (`/`), 7 desktop routes (`NAV_LINKS`), simulation & origin pills, `ThemeToggle`, auth/profile trigger, and mobile drawer toggle.
- **Mobile Drawer ([`Sidebar.jsx`](src/components/layout/Sidebar.jsx)):** Slide-over menu on viewports `< xl` with dimmed backdrop, 10 quick links, and `Escape` key closing listener (`window.addEventListener('keydown', ...)`).
- **Main Container & Footer:** `<main id="main-content" className="w-full pt-[52px] flex-1 ...">` wraps `{children}`, followed by [`ProjectFooter.jsx`](src/components/branding/ProjectFooter.jsx).

### 4.2 Design System (`tailwind.config.js` & `src/index.css`)
- **Color Palette:** `#ffffff` / `#fafafc` light surfaces paired with `#101114` / `#191b20` dark surfaces, `#0071e3` / `#2997ff` Apple System Blue interactive accents, and a 4-tier thermal scale (`#059669` Low, `#d97706` Moderate, `#ea580c` High, `#dc2626` Very High).
- **Typography:** `Inter` (UI & display headings), `Manrope` (editorial accents), and `JetBrains Mono` (telemetry figures, coordinates, PRNs, metadata).
- **Global Reduced Motion:** `src/index.css` includes `@media (prefers-reduced-motion: reduce)` CSS rules, complemented by JavaScript hooks in interactive motion components.

---

## 5. Interactive Motion & Component Architecture (`src/components/`)

Beyond basic layout and form widgets (`src/components/common/`, `src/components/branding/`, `src/components/submitReading/`), the frontend implements four specialized interactive modules—all tuned to degrade gracefully on touch devices and reduced-motion settings:

| Component | Location | Engine / Technique | Behavior & Safeguards |
|---|---|---|---|
| **`MagneticNav` / `MagneticNavLink`** | [`src/components/layout/MagneticNav.jsx`](src/components/layout/MagneticNav.jsx) | `requestAnimationFrame` + direct DOM `transform` | Computes smoothstep pointer influence (`MAGNETIC_RADIUS = 110px`, `MAX_SCALE = 1.12`, `MAX_SHIFT = 5px`, `MAX_LIFT = 2.5px`) with spring physics (`SPRING_STIFFNESS = 260`, `SPRING_DAMPING = 24`). **Zero React re-renders** during cursor movement; stops rAF once settled; disabled unless `(hover: hover) and (pointer: fine)` and reduced motion is off. |
| **`TextRepel`** | [`src/components/ui/TextRepel.jsx`](src/components/ui/TextRepel.jsx) | `framer-motion` (`useMotionValue`, `useSpring`, `useTransform`) | JSX port of `@componentry/text-repel` selectively applied to key hero headlines (`Home`, `Team`, `SystemArchitecture`, `Methodology`), Capabilities `<h2>`, Team CTA `<h2>`, and Footer brand. Groups letters inside `whitespace-nowrap` word wrappers so mobile wrapping never breaks words; exposes a single `.sr-only` text node (`aria-hidden="true"` on glyphs); drops to plain static text (`[data-text-repel-static]`) on touch pointers or `prefers-reduced-motion`. |
| **`HoverTransition` & `TeamMemberCard`** | [`src/components/team/HoverTransition.jsx`](src/components/team/HoverTransition.jsx), [`TeamMemberCards.jsx`](src/components/team/TeamMemberCards.jsx) | CSS grid stacking (`grid-area: 1 / 1`) + [`usePrefersReducedMotion.js`](src/components/team/usePrefersReducedMotion.js) | Stacks default and detail card layers in the same grid cell so hover reveals never cause height shifts across sibling team cards; supports touch tap toggles and `Enter`/`Space` keyboard activation. |
| **`CircuitBoard` & `NewsletterBookshelf`** | [`src/components/sections/CircuitBoard.jsx`](src/components/sections/CircuitBoard.jsx), [`NewsletterBookshelf.jsx`](src/components/sections/NewsletterBookshelf.jsx) | Framer Motion SVG traces / Three.js + `@react-three/fiber` | Interactive system architecture explorer (`/system-architecture`) and deferred-mount 3D research bookshelf (`/methodology`, only initializes WebGL when scrolled into view via `IntersectionObserver`). |

---

## 6. Data Flow, Services & Map Visualization

### 6.1 Supabase Client & Environment Safety ([`src/services/supabaseClient.js`](src/services/supabaseClient.js))
- Reads only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (falling back to `VITE_SUPABASE_ANON_KEY`) from `import.meta.env`, stripping stray quotes/whitespace via `cleanString()`.
- Never bundles or imports `SUPABASE_SERVICE_ROLE_KEY`.
- Configures `createClient()` with `flowType: 'pkce'`, `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: true`, and `storageKey: 'heatshield-auth-token'`.

### 6.2 Master Dataset Query Pipeline ([`src/services/masterDataService.js`](src/services/masterDataService.js) & [`src/pages/ExploreData.jsx`](src/pages/ExploreData.jsx))
- **`checkMasterTablePopulated()`:** Runs a `HEAD` count query on `heatshield_master`, caches positive results for `30` seconds, and intentionally clears cache on errors so transient outages can recover on retry.
- **Bounded Column Projection (`MASTER_EXPLORE_COLUMNS`):** Selects only 8 display columns (`record_id`, `location_id`, `zone_type`, `observation_date`, `air_temperature_c`, `relative_humidity_pct`, `land_surface_temperature_c`, `heat_risk_category`) with `MASTER_EXPLORE_SORT_FIELDS` allowlisting.
- **Filter Sanitization & Safe CSV Export (`ExploreData.jsx`):** Escapes `\`, `%`, `_` in `ilike` prefix queries; neutralizes spreadsheet formula injection (`=`, `+`, `-`, `@`, `|`, tabs/CR) via `csvCell()` during visible-row CSV export; classifies HTTP/Postgres errors via `describeMasterQueryError()`.

### 6.3 Telemetry & GIS Mapping Engine
- **[`heatmapService.js`](src/services/heatmapService.js):** Keeps precomputed academic summaries (`edadvSummary.json`, `dashboardData.js`, `solapurLocations.js`, `indiaGridData.js`) cleanly separated from live API endpoints (`VITE_API_BASE_URL` must return `is_live_backend: true` to populate the live summary panel on [`Dashboard.jsx`](src/pages/Dashboard.jsx)).
- **[`HeatMap.jsx`](src/components/map/HeatMap.jsx) -> [`HeatShieldMap.jsx`](src/components/map/HeatShieldMap.jsx) -> [`HeatMapMarkers.jsx`](src/components/map/HeatMapMarkers.jsx):**
  - `HeatMap.jsx` wraps `HeatShieldMap` with backward-compatible props (`geoData`, `region`, `markers`).
  - `MapViewController` inside `HeatShieldMap` calls `map.flyTo()` on coordinate updates and attaches a `ResizeObserver` + window `resize` listener calling `map.invalidateSize()` to prevent gray tile artifacts.
  - `HeatMapMarkers.jsx` validates every coordinate (`isValidCoord`, rejecting `NaN` or out-of-range lat/lng), unifies GeoJSON `Feature` objects and plain database records via `normalizeMarker()`, and filters by risk category inside `useMemo` before rendering React-Leaflet `<CircleMarker>` + `<Popup>` pairs.
  - [`LocationFields.jsx`](src/components/submitReading/LocationFields.jsx) bundles Leaflet marker assets locally rather than loading external `unpkg.com` scripts.

---

## 7. Authentication, Security & Privacy Flows

[`src/context/AuthContext.jsx`](src/context/AuthContext.jsx) and [`src/utils/`](src/utils/) coordinate all client-side account lifecycle and security protections:

1. **Session & Profile Synchronization (`AuthContext.jsx`):**
   - Subscribes to `supabase.auth.onAuthStateChange()` (`INITIAL_SESSION`, `SIGNED_IN`, `USER_UPDATED`, `PASSWORD_RECOVERY`, `SIGNED_OUT`).
   - Fetches `profiles` and `user_settings` in parallel (`Promise.all`) inside `loadUserData()`, with a `60-minute` (`IDLE_TIMEOUT_MS`) inactivity auto-signout timer listening to pointer, keyboard, touch, and scroll events.
2. **Brute-Force, Enumeration & Redirect Hardening:**
   - **Password Strength (`validateStrongPassword()` in [`authErrors.js`](src/utils/authErrors.js)):** Enforces `8–128` characters with lowercase, uppercase, and digit rules and rejects common weak passwords.
   - **Neutral Errors & Cooldowns ([`Login.jsx`](src/pages/Login.jsx), [`Register.jsx`](src/pages/Register.jsx)):** Progressive client-side exponential cooldown (`5s` up to `60s`) after failed login attempts; neutral signup/login error messages prevent account enumeration.
   - **Safe Internal Redirects ([`authRedirect.js`](src/utils/authRedirect.js)):** `sanitizeInternalRedirect()` strips/blocks `//`, `/\`, and external URLs in auth callbacks.
   - **Recovery Gate ([`ResetPassword.jsx`](src/pages/ResetPassword.jsx)):** Requires `PASSWORD_RECOVERY` session state and revokes all sessions globally (`signOut('global')`) upon password change.
3. **Privacy Controls ([`Profile.jsx`](src/pages/Profile.jsx)):**
   - Exposes **Sign Out All Devices** (`scope: 'global'`), **Export Account Data** (`export_my_account_data` RPC), and **Delete Account** (`delete-account` Edge Function with `purge_my_account_data` RPC fallback).

---

## 8. Build Optimization, Verification & Hosting

### 8.1 Rollup Bundle Splitting ([`vite.config.js`](vite.config.js))
Vite targets `es2020`, disables production source maps (`sourcemap: false`), enables `cssCodeSplit: true`, and splits `node_modules` into 5 long-term cacheable vendor bundles:
- `vendor-framework` (`react`, `react-dom`, `react-router-dom`)
- `vendor-charts` (`recharts`, `d3-*`)
- `vendor-three` (`three`, `@react-three`)
- `vendor-maps` (`leaflet`, `react-leaflet`)
- `vendor-supabase` (`@supabase/*`)

### 8.2 Hosting & CI Configuration
- **Static Hosts:** [`netlify.toml`](netlify.toml) (+ [`public/_redirects`](public/_redirects)), [`vercel.json`](vercel.json), and [`render.yaml`](render.yaml) all route SPA paths cleanly to `/index.html`, set `Cache-Control: public, max-age=31536000, immutable` on `/assets/*`, and enforce HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and strict CSP (`script-src 'self'`).
- **Continuous Integration ([`.github/workflows/frontend-ci.yml`](.github/workflows/frontend-ci.yml)):** Runs `npm ci`, `npm audit --audit-level=high`, and `npm run build` on Node `22`.

### 8.3 Observed Verification Summary
| Check | Scope | Observed Result |
|---|---|---|
| `npm run build` | Full `vite build` (`7.3.8`) after final UI/security updates | Passed (`0` exit code, `2728` modules transformed, `19.89s`) |
| `npm audit --audit-level=high` | Installed npm dependency tree | Passed (`0` vulnerabilities) |
| Headless Playwright Runtime Check | `/`, `/team`, `/system-architecture`, `/methodology` (`http://localhost:4173/`) | `0` console errors, `0` warnings, verified `TextRepel` transforms, `prefers-reduced-motion` static fallback, dark mode, and `390x844` mobile layout (`scrollWidth: 382 <= 390`) |

---

## 9. Summary

The HeatShield frontend cleanly separates **routing**, **global contexts**, **reusable UI/motion primitives**, **map/chart visualization engines**, and **Supabase BaaS services** into modular ES/JSX layers. Combining lazy-loaded code splitting, vendor chunk caching, strict CSP/PKCE security hardening, and accessible pointer/reduced-motion fallbacks yields a fast, maintainable, production-hardened web platform ready for FSD evaluation and static cloud deployment.
