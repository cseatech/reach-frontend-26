# Sync '26 — Frontend Architecture & Module Documentation

This document provides a comprehensive, production-grade technical specification of the **Sync '26** frontend application (`sync-frontend-26`). It covers frontend architecture, client-side routing, global state management, interactive canvas graphics, audio synthesis, module-by-module breakdown, and API integration.

---

## Table of Contents

1. [System Architecture & Overview](#1-system-architecture--overview)
2. [Environment Configuration & Deployment](#2-environment-configuration--deployment)
3. [Client-Side Routing & Page Topology (`App.tsx`)](#3-client-side-routing--page-topology-apptsx)
4. [Module 1: Global State & Authentication Engine (`AuthContext.tsx`)](#4-module-1-global-state--authentication-engine-authcontexttsx)
5. [Module 2: Network Client & API Layer (`src/services/`)](#5-module-2-network-client--api-layer-srcservices)
6. [Module 3: Visual & Audio Immersion Engine](#6-module-3-visual--audio-immersion-engine)
7. [Module 4: Student Portal & Profile Dashboard (`ProfilePage.tsx`)](#7-module-4-student-portal--profile-dashboard-profilepagetsx)
8. [Module 5: Event Desk Administration (`AdminEventView.tsx` & `QrScannerModal.tsx`)](#8-module-5-event-desk-administration-admineventviewtsx--qrscannermodaltsx)
9. [Module 6: Superadmin Operations & Analytics (`SuperAdminEventView.tsx` & `SuperAdminStatsView.tsx`)](#9-module-6-superadmin-operations--analytics-superadmineventviewtsx--superadminstatsviewtsx)
10. [Module 7: Certificate Administration Desk (`CertAdminPage.tsx`)](#10-module-7-certificate-administration-desk-certadminpagetsx)
11. [Module 8: Landing Page & Public Showcase Sections](#11-module-8-landing-page--public-showcase-sections)
12. [Module 9: Styling Architecture & Design Tokens](#12-module-9-styling-architecture--design-tokens)
13. [Module 10: Static Data Assets & Helpers](#13-module-10-static-data-assets--helpers)

---

## 1. System Architecture & Overview

### 1.1 Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Core Framework** | React (TypeScript) | 19.2.8 | Declarative component UI and reactive state tree |
| **Build Tooling** | Vite | 8.2.2 | Fast HMR development server and optimized rollup bundling |
| **Routing** | React Router DOM | 7.18.3 | Declarative SPA routing, history navigation, query param parsing |
| **CSS Framework** | Tailwind CSS | 4.3.3 | Utility-first CSS styling via `@tailwindcss/vite` |
| **Animation Engine** | Framer Motion | 13.1.1 | Page transitions, spring physics, and animated dialogs |
| **HTTP Client** | Axios | 1.20.0 | Promise-based HTTP client configured with cookie credentials |
| **QR Code Scanner** | `html5-qrcode` | 2.3.8 | Real-time browser camera QR code decoding for event check-in |
| **QR Code Renderer** | `qrcode.react` | 4.2.0 | Dynamic SVG rendering of student CSEA registration codes |
| **Iconography** | Lucide React | 1.41.0 | Vector SVG icons |
| **Audio Synthesis** | Web Audio API | Native Browser | Pure programmatic oceanic ambient audio and sonar pings |
| **Interactive Canvas**| HTML5 2D Canvas | Native Browser | High-performance particle physics, bubbles, and jellyfish |

### 1.2 Architectural Topology

```
                       ┌─────────────────────────────────────────────────────┐
                       │                   index.html                        │
                       │     Google Fonts (Outfit, Inter, Jakarta, Syne)    │
                       └──────────────────────────┬──────────────────────────┘
                                                  │
                                                  ▼
                       ┌─────────────────────────────────────────────────────┐
                       │                   src/main.tsx                      │
                       │           Mounts <App /> into #root                 │
                       └──────────────────────────┬──────────────────────────┘
                                                  │
                                                  ▼
                       ┌─────────────────────────────────────────────────────┐
                       │              <AuthProvider> (Context)               │
                       │    - Current User State & JWT Role Resolution       │
                       │    - Auto-Authentication Bootstrap on Mount         │
                       │    - Login / Register / OTP / Password Hooks        │
                       └──────────────────────────┬──────────────────────────┘
                                                  │
                                                  ▼
                       ┌─────────────────────────────────────────────────────┐
                       │               <BrowserRouter> (Router)              │
                       └──────────────────────────┬──────────────────────────┘
                                                  │
                                                  ▼
                                       ┌───────────────────────┐
                                       │     <MainLayout>      │
                                       └──────────┬────────────┘
                                                  │
         ┌────────────────────────────────────────┼────────────────────────────────────────┐
         ▼                                        ▼                                        ▼
┌─────────────────────────┐            ┌─────────────────────────┐            ┌─────────────────────────┐
│     <OceanCanvas />     │            │       <Navbar />        │            │   <AnimatePresence />   │
│  2D Animated Canvas     │            │  Sticky Glass Header    │            │  Framer Motion Routes   │
│  Bubbles, Jellyfish,    │            │  Scroll-Spy & Auth Nav  │            │  Page Transition Shell  │
│  Bioluminescent Trails  │            └─────────────────────────┘            └───────────┬─────────────┘
└─────────────────────────┘                                                               │
                                                                                          ▼
       ┌──────────────────────┬──────────────────────┬──────────────────────┬─────────────┴────────┐
       ▼                      ▼                      ▼                      ▼                      ▼
┌──────────────┐       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│  Home View   │       │  Event Views │       │  Auth Views  │       │ Student Hub  │       │  Admin Desks │
│  - Hero      │       │  - Public    │       │  - Login     │       │  <ProfilePage>│      │  - Desk Admin│
│  - About     │       │  - Admin     │       │  - Register  │       │  - Info Edit │       │  - SuperAdmin│
│  - Highlights│       │  - Superadmin│       │  - Forgot PW │       │  - QR Ticket │       │  - CertAdmin │
│  - Sponsors  │       │  - Details   │       │  - AdminLogin│       │  - Certs PDF │       │  - Scanners  │
│  - Developers│       └──────────────┘       └──────────────┘       │  - Events Reg│       └──────────────┘
└──────────────┘                                                     └──────────────┘
```

---

## 2. Environment Configuration & Deployment

### 2.1 Configuration File (`src/config/env.ts`)

Environment variables are exposed to the client by Vite via the `import.meta.env` namespace.

| Variable | Type | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | String | `"/api/v1"` | Base URL prefix for the Express backend API. |
| `VITE_APP_NAME` | String | `"CSEA Authentication"` | Application brand name used in document titles and toasts. |
| `VITE_OTP_TIMER_SECONDS` | Number | `300` | Registration OTP expiration countdown duration (5 minutes). |
| `VITE_OTP_TIMER_MINUTES` | Number | `5` | Fallback parameter for OTP timeout in minutes. |
| `VITE_API_BASE_URL` | String | Falls back to `VITE_API_URL` | Used by standalone fetch modules (e.g., Certificate Admin). |

### 2.2 SPA Rewrites & Deployment (`vercel.json`)

To enable HTML5 pushState routing with React Router on Vercel or modern static hosts, all client requests must rewrite to `/index.html`:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/"
    }
  ]
}
```

---

## 3. Client-Side Routing & Page Topology (`App.tsx`)

### 3.1 Route Hierarchy

The application router uses `react-router-dom` with `<AnimatePresence mode="wait">` to provide smooth page exit and entry transitions.

| Route Path | Component | Protection | Description |
|---|---|---|---|
| `/` | `Home` | Public | Main landing page featuring interactive 3D hero, about sections, sponsors, and developer carousel. |
| `/events` | `EventsRoute` -> `EventsPage` | Dynamic | Master event catalog that switches layout (Public, Admin, Superadmin) based on the user's role. |
| `/events/:event_id` | `EventDetailRoute` -> `EventDetailPage` | Public | Deep event view with rules, round schedules, venues, prizes, and coordinator contacts. |
| `/login` | `LoginPage` | `PublicRoute` | User sign-in page. Redirects to `/` if already authenticated. |
| `/register` | `RegisterPage` | `PublicRoute` | Two-step registration page with live form validation and OTP countdown. |
| `/forgot-password` | `ForgotPasswordPage` | `PublicRoute` | Three-step password recovery flow (Request OTP -> Verify OTP -> Reset Password). |
| `/admin/login` | `AdminLoginPage` | `PublicRoute` | Dedicated login gate for symposium administrators. |
| `/profile` | `ProfilePage` | `ProtectedRoute` | Authenticated student portal: QR pass, details editor, enrolled events, and certificate downloads. |
| `/admin/certificates` | `CertAdminPage` | Token Isolated | Dedicated certificate administration dashboard and winner entry portal. |
| `/admin/certificate` | `CertAdminPage` | Token Isolated | Alias route for certificate administration. |
| `*` | `<Navigate to="/" replace />`| Public | Catch-all redirect returning unmapped paths back to the home page. |

### 3.2 Route Guards

#### 1. `ProtectedRoute.tsx`
Guards routes requiring active authentication (e.g., `/profile`):
- Waits until `auth.isInitialized === true` to prevent false redirects during initial JWT verification.
- If `!auth.isAuthenticated || !auth.user`, redirects the client to `/` with `replace: true`.

#### 2. `PublicRoute.tsx`
Guards guest-only routes (e.g., `/login`, `/register`, `/admin/login`):
- Waits until `auth.isInitialized === true`.
- If `auth.isAuthenticated && auth.user`, automatically bounces the user to `/`.

### 3.3 Smooth Scroll Restoration & Section Tracking

Browser scroll restoration is locked to manual:
```typescript
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}
```
- **`scrollToSection(sectionId, smooth)`**: Calculates the target element's absolute Y-offset minus `80px` for the fixed navbar, then triggers `window.scrollTo`.
- Cross-page navigation with state: Navigation from subpages back to home sections passes `{ state: { scrollTo: 'about' } }`, which `Home` intercepts and smooth-scrolls to after DOM mount.

---

## 4. Module 1: Global State & Authentication Engine (`AuthContext.tsx`)

Global user identity and session persistence are managed centrally via React Context in `src/context/AuthContext.tsx`.

### 4.1 Role Normalization & Resolution

The backend supports multiple roles and admin privileges. The frontend translates these into three unified role categories:

```typescript
export type UserRole = "public" | "admin" | "superadmin";

function normalizeRole(role?: string, privileged?: boolean): UserRole {
  if (role === "superadmin" || (role === "admin" && privileged)) {
    return "superadmin";
  }
  if (role === "admin") {
    return "admin";
  }
  return "public";
}
```

- **`parseJwt(token)`**: Browser-safe Base64URL decoder that parses JWT claims directly in memory without third-party dependencies.
- **`getRoleFromToken(token)`**: Inspects `decoded.role` and `decoded.privileged` to resolve effective permissions.

### 4.2 Auto-Authentication Bootstrap Lifecycle

```
[Application Mounts]
        │
        ▼
[AuthContext: useEffect] ──► fetchCurrentUser()
                                     │
                                     ├─► (1) Try authAPI.getCurrentUser() [/api/v1/auth/me]
                                     │       ├─ Success: user found
                                     │       │           setUser(userData)
                                     │       │           setRole(normalizeRole(userData))
                                     │       └─ Failure: not a standard user
                                     │
                                     ├─► (2) Try adminAPI.getCurrentAdmin() [/api/v1/admin/me]
                                     │       ├─ Success: admin found
                                     │       │           setUser(adminData)
                                     │       │           setRole(normalizeRole(adminData))
                                     │       └─ Failure: not an admin
                                     │
                                     └─► (3) Session Unauthenticated
                                             setUser(null)
                                             setRole("public")
                                             setIsInitialized(true)
```

### 4.3 Context Actions Reference

| Action | Parameters | Description |
|---|---|---|
| `registerUser` | `data: Record<string, unknown>` | Calls `/register/initiate` to validate inputs and request an OTP. |
| `verifyRegisterUser`| `email, otp` | Calls `/register/verify` to verify the OTP and create the account. |
| `loginUser` | `email, password` | Authenticates standard users, stores `user` object in state, and sets HTTP-only cookie. |
| `loginAdmin` | `email, password` | Authenticates symposium administrators. Resolves `privileged` flag. |
| `logout` | None | Dispatches `/auth/logout` or `/admin/logout` to clear cookies, then resets local state. |
| `getOTP` | `email` | Requests a forgot-password OTP. |
| `verifyOTP` | `email, otp` | Verifies the recovery OTP and stores the temporary `resetToken`. |
| `resetPassword` | `newPassword` | Submits the `resetToken` and new password to finalize recovery. |
| `changePasswordUser`| `oldPassword, newPassword` | Changes an authenticated user's password. |
| `getProfile` | `cseaCode` | Fetches complete profile by CSEA code. |
| `updateProfile` | `data` | Updates editable user profile fields. |

---

## 5. Module 2: Network Client & API Layer (`src/services/`)

The application organizes network communication into three specialized service files.

### 5.1 Main Core API (`src/services/api.ts`)

Configured with `withCredentials: true` to send and receive HTTP-only JWT cookies across API requests.

```typescript
const axiosInstance = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});
```

#### Blob Error Interceptor
When requesting binary data (such as PDF certificates) via `responseType: "blob"`, Axios wraps error payloads in a `Blob`. The response interceptor converts error blobs into readable text to extract server error messages:

```typescript
if (error.response?.data instanceof Blob) {
  const text = await error.response.data.text();
  const json = JSON.parse(text);
  message = json.message || message;
}
```

### 5.2 Events Management API (`src/services/eventsApi.ts`)

Encapsulates all endpoints for competition discovery, roster administration, and analytical aggregation.

#### 1. Public API
- `fetchAllEvents()`: `GET /events`
- `fetchEventDetails(eventId)`: `GET /events/:event_id`
- `fetchParticipantEvents(cseaCode)`: `GET /events/participant/:csea_code`

#### 2. Desk Admin API
- `fetchParticipantProfile(cseaCode)`: `GET /admin/participant/:csea_code`
- `fetchAdminAssignedEvents()`: `GET /admin/events`
- `fetchEventParticipants(eventId)`: `GET /admin/events/:event_id/participants`
- `addEventParticipants(eventId, cseaCodes)`: `POST /admin/events/:event_id/participants`
- `removeEventParticipant(eventId, cseaCode)`: `DELETE /admin/events/:event_id/participant`
- `removeEventTeam(eventId, teamNo)`: `DELETE /admin/events/:event_id/team/:team_no`
- `fetchEventMarks(eventId)`: `GET /admin/events/:event_id/marks`
- `upsertTeamMarks(eventId, teamNo, marks)`: `PUT /admin/events/:event_id/team/:team_no/marks`

#### 3. Superadmin API
- `fetchAllSystemAdmins()`: `GET /superadmin/admins`
- `fetchEventAdmins(eventId)`: `GET /superadmin/events/:event_id/admins`
- `assignEventAdmin(eventId, adminId)`: `POST /superadmin/events/:event_id/admin`
- `removeEventAdmin(eventId, adminId)`: `DELETE /superadmin/events/:event_id/admin`
- `fetchSuperAdminStats()`: `GET /superadmin/stats`

### 5.3 Certificate Admin API (`src/services/certAdminApi.ts`)

A standalone fetch client that uses `Bearer <token>` authentication with tokens saved in `localStorage('cert_admin_token')`.
- `certificateLogin(username, password)`: `POST /admin/certificate/login`
- `fetchEvents()`: `GET /events`
- `insertWinner(token, payload)`: `POST /admin/certificate/winners`
- `fetchWinners(token)`: `GET /admin/certificate/winners`
- `adminDownloadCertificate(token, csea_code, event_id)`: `GET /admin/certificate/download`

---

## 6. Module 3: Visual & Audio Immersion Engine

The frontend incorporates an interactive underwater atmosphere using canvas-based particles and synthesized audio.

### 6.1 Interactive 2D Ocean Canvas (`OceanCanvas.tsx`)

Rendered on an HTML5 `<canvas>` pinned behind the application (`z-index: 0`). Features include:
1. **Particulate Fields**: Up to 120 floating orbs, sparkles, and dust motes that float upwards with randomized speeds and sinusoidal swaying.
2. **Interactive Cursor Trails**: Moving the mouse generates glowing, bioluminescent particles that slowly dissipate.
3. **Bioluminescent Jellyfish**: Animated jellyfish with floating bell bodies and undulating, physics-simulated tentacles that drift through the scene.
4. **Water Ripples**: Clicking or tapping triggers expanding radial ripples that deform surrounding light.
5. **Rising Ocean Bubbles**: Multi-layered bubbles that wobble and rise at varying depths.

### 6.2 Cinematic Opening Animation (`OpeningAnimation.tsx`)

Shown on a visitor's first session visit (`sessionStorage.getItem('hasSeenOpening')`):
- Displays a progressive descent sequence from surface level to `3,850m` depth.
- Plays ambient underwater audio via `oceanAudio.startOceanAmbient()`.
- Includes an "Enter Sync" button that triggers a sonar sound effect and smoothly fades out the overlay.

### 6.3 Programmatic Audio Synthesizer (`audioSynth.ts`)

Built using the browser's native **Web Audio API** without loading external MP3/WAV files:
- **`startOceanAmbient()`**:
  - Generates a 5-second buffer of white noise.
  - Passes the noise through a lowpass `BiquadFilterNode` tuned to `280Hz` (`Q: 4`) to emulate underwater muffling.
  - Connects an `OscillatorNode` LFO running at `0.12Hz` to modulate filter frequency, mimicking gentle wave movement.
- **`playSonarPing()`**:
  - Creates a pure sine wave oscillator that sweeps from `880Hz` to `440Hz`.
  - Applies an exponential decay envelope to simulate a classic submarine sonar echo.

### 6.4 Telemetry Depth Meter HUD (`DepthMeterHUD.tsx`)

A desktop-only sidebar indicator that tracks scroll position:
- Maps scroll depth from `0m` to `10,994m` (representing Challenger Deep).
- Dynamically updates active zone labels:
  - `0m – 500m`: **Epipelagic Zone**
  - `500m – 2000m`: **Mesopelagic Zone**
  - `2000m – 5000m`: **Bathypelagic Zone**
  - `5000m – 8500m`: **Abyssopelagic Zone**
  - `8500m – 10994m`: **Hadopelagic Zone**
- Features interactive checkpoint dots to jump between sections.

---

## 7. Module 4: Student Portal & Profile Dashboard (`ProfilePage.tsx`)

The personal hub for registered attendees, accessible at `/profile`.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        STUDENT PROFILE HUB                             │
├───────────────────────────────────┬────────────────────────────────────┤
│         IDENTITY CARD             │          QUICK ACTIONS             │
│  - Full Name, CSEA Code, Roll No  │  - Edit Profile Toggle             │
│  - Department, College, Year      │  - Change Password Modal Toggle    │
│  - Email, Phone, Gender           │  - Logout Action                   │
├───────────────────────────────────┴────────────────────────────────────┤
│                       DIGITAL SYMPOSIUM PASS                           │
│  - High-Contrast SVG QR Code (encoded with CSEA Code)                  │
│  - Quick-Scan instructions for on-ground venue admission               │
├────────────────────────────────────────────────────────────────────────┤
│                       ENROLLED COMPETITIONS                            │
│  - List of registered events                                           │
│  - Assigned Team Number (#14) & Registration Timestamp                 │
├────────────────────────────────────────────────────────────────────────┤
│                       VERIFIED CERTIFICATES                            │
│  - Certificate of Appreciation (Winners: 1st, 2nd, 3rd)                │
│  - Certificate of Participation (Event attendees)                      │
│  - Single-Click PDF Download (Streams in-memory vector PDF)            │
├────────────────────────────────────────────────────────────────────────┤
│                       SUPPORT & ASSISTANCE                             │
│  - Emergency student coordinator hotlines & direct email support       │
└────────────────────────────────────────────────────────────────────────┘
```

### 7.1 Key Features

1. **Digital Pass with QR Code**:
   - Renders an inline SVG QR code using `qrcode.react` based on the student's unique `csea_code`.
   - Used by event coordinators for scanning and attendance verification during check-in.
2. **Profile Management**:
   - Read-only fields: `csea_code`, `register_number`, and `email` (immutable after registration).
   - Editable fields: `full_name`, `phone`, `college`, `department`, `year`, and `gender`.
3. **Password Management**:
   - Inline form with dynamic validation checks: 8+ characters, uppercase letter, number, and special character.
4. **Certificate Downloads**:
   - Displays all issued certificates for the student.
   - Triggers `authAPI.downloadCertificateBlob(cseaCode, eventId, type)` to fetch and save the generated PDF.
5. **Contact Support**:
   - Lists contact information for student coordinators, including phone numbers and email links.

---

## 8. Module 5: Event Desk Administration (`AdminEventView.tsx` & `QrScannerModal.tsx`)

Equips on-ground event desk coordinators to manage participant rosters, register teams, and record competition scores.

### 8.1 Key Features & Operational Flow

```
                           ┌──────────────────────────────┐
                           │      AdminEventView.tsx      │
                           └──────────────┬───────────────┘
                                          │
                   ┌──────────────────────┴──────────────────────┐
                   ▼                                             ▼
       ┌───────────────────────┐                     ┌───────────────────────┐
       │   ROSTER MANAGEMENT   │                     │    TEAM-UP DESK       │
       │  - 4 Search Filters   │                     │  - Search Candidate   │
       │  - Team Grouping      │                     │  - Verify Identity    │
       │  - Marks Evaluation   │                     │  - Select Checklist   │
       │  - CSV Data Export    │                     │  - Enroll Team        │
       │  - QR Scanner Trigger │                     │  - QR Scanner Trigger │
       └───────────────────────┘                     └───────────────────────┘
```

#### 1. Multi-Field Roster Filtering
Four simultaneous, real-time search filters:
- **CSEA Code Search**: Matches `CS1042`.
- **Roll Number Search**: Matches student college roll numbers (`2024103001`).
- **Name Search**: Case-insensitive substring matching on student names.
- **Team Number Filter**: Filters participants by specific group team numbers.

#### 2. Candidate Team-Up Flow
- Enter candidate CSEA code manually or scan via camera.
- Displays candidate profile details (`Name`, `Department`, `Year`, `Roll Number`) for verification.
- Add candidate to a temporary checklist (constrained by `event.max_team_size`).
- Submits `addEventParticipants(eventId, selectedCodes)` to create a new team with an auto-assigned team number.

#### 3. Real-Time Camera QR Scanner (`QrScannerModal.tsx`)
- Uses `html5-qrcode` to access device webcams or mobile cameras.
- Features camera switching (front/back), live scan targeting reticles, and auto-population of candidate CSEA codes into inputs upon scan detection.

#### 4. Team Scoring & Evaluation
- Coordinators can enter and update numeric scores (`marks`) per team.
- Updates are saved via `upsertTeamMarks(eventId, teamNo, marks)`.
- Includes a toggle to sort the roster by score to view current competition standings.

#### 5. CSV Export Engine (`csvExport.ts`)
- Exports the active participant roster to an RFC-4180 compliant CSV.
- Includes a UTF-8 Byte Order Mark (`\uFEFF`) for compatibility with Microsoft Excel and Google Sheets.
- Sanitizes formula injection characters (`=`, `+`, `-`, `@`) to protect against spreadsheet vulnerabilities.
- Supports exporting either the full roster or only shortlisted teams.

---

## 9. Module 6: Superadmin Operations & Analytics (`SuperAdminEventView.tsx` & `SuperAdminStatsView.tsx`)

Provides governance tools, admin delegation controls, and high-level analytical dashboards.

### 9.1 Operational Modes

The superadmin interface supports three modes via a top navigation bar:

#### Mode 1: Analytics & Metrics Dashboard (`admin-stats`)
Rendered by `SuperAdminStatsView.tsx`:
- **Summary Cards**: Displays key metrics including Total Event Enrollments, Unique Participants, Total Registered Users, Total Teams Formed, Total Competitions, and Total Scheduled Rounds.
- **Category Split**: Compares participation metrics between Technical and Non-Technical events.
- **Round & Venue Distribution**: Summarizes round counts and lists room utilization across campus labs and halls.
- **Event-Wise Breakdown Table**: Searchable, sortable overview of every event showing participant counts, team counts, round totals, assigned admins, and winners.
- **System-Wide CSV Export**: Generates an analytical report combining platform summary metrics and event-by-event data.

#### Mode 2: Desk Operations (`admin-features`)
Embeds `AdminEventView` directly, allowing superadmins to manage rosters, form teams, and input scores for any event without needing manual assignment.

#### Mode 3: Admin Delegation Desk (`admin-assignment`)
- View all system administrators and their assigned events.
- Assign new administrators to an event using their `admin_id`.
- Revoke event permissions from administrators with instant confirmation.

---

## 10. Module 7: Certificate Administration Desk (`CertAdminPage.tsx`)

An isolated portal for recording event winners and generating digital certificates.

### 10.1 Token Isolation
To prevent cross-context token misuse, the certificate module uses a separate authorization flow:
- Validates credentials against `CERT_ADMIN` / `CERT_ADMIN_PW` via `POST /api/v1/admin/certificate/login`.
- Stores the resulting JWT in `localStorage('cert_admin_token')` rather than sharing application cookies.

### 10.2 Features (`CertAdminDashboard.tsx`)
1. **Winner Recording**:
   - Select event from dropdown.
   - Input winner's CSEA code and position (1st, 2nd, or 3rd).
   - Validates student existence and ensures positions 1–3 are assigned before inserting into the `winners` table.
2. **Records Verification Table**:
   - Searchable table of all recorded winners, showing event name, winner name, position, CSEA code, and award timestamp.
   - Includes direct download buttons to fetch and review the generated certificate PDF for any winner.

---

## 11. Module 8: Landing Page & Public Showcase Sections

The public homepage at `/` includes several showcase sections:

### 11.1 Section Breakdown

- **`HeroSection.tsx`**:
  - Displays the primary symposium title with glowing animated typography.
  - Event dates banner: `25th & 26th September 2026`.
  - Dynamic call-to-action buttons: shows "REGISTER NOW" for guests and "EXPLORE EVENTS" for signed-in users.
  - Floating depth telemetry badge (`BATHYPELAGIC ZONE`).
- **`AboutSection.tsx`**:
  - Detailed background on the SYNC symposium and CSEA association history.
  - Two-column layout with glowing card containers and accent images.
- **`EventHighlightsSection.tsx`**:
  - Interactive grid spotlighting flagship technical competitions, hackathons, and non-technical events.
  - Category badges, team size indicators, and direct links to `/events`.
- **`SponsorsFaqSection.tsx`**:
  - Displays logos and links for corporate partners and sponsors.
- **`DevelopersSection.tsx`**:
  - Circular 3D carousel that automatically rotates every 3.5 seconds.
  - Profiles the student developers behind the project, with avatars, roles, and links to GitHub and LinkedIn.
- **`Navbar.tsx`**:
  - Fixed glassmorphism navigation header with scroll-spy tracking across sections (`#hero`, `#about`, `#sponsors`).
  - Slide-out navigation drawer on mobile viewports.
  - Profile shortcut avatar and one-click logout for authenticated users.
- **`Footer.tsx`**:
  - Copyright notices, departmental contact email, and social links (Instagram, LinkedIn).

---

## 12. Module 9: Styling Architecture & Design Tokens

### 12.1 Design Philosophy: Deep-Ocean Glassmorphism

The frontend uses an underwater deep-ocean theme with custom typography, bioluminescent cyan glows, and semi-transparent glass cards.

### 12.2 Design Tokens (`src/index.css`)

```css
/* Custom Aquatic Containers */
.aquatic-card {
  background: rgba(5, 20, 42, 0.6);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(0, 240, 255, 0.18);
  box-shadow: 0 8px 32px 0 rgba(0, 10, 30, 0.5);
}

.aquatic-card-hover:hover {
  background: rgba(7, 30, 62, 0.85);
  border-color: rgba(0, 240, 255, 0.45);
  transform: translateY(-4px);
  box-shadow: 0 12px 35px -6px rgba(0, 240, 255, 0.25), 0 0 18px rgba(0, 240, 255, 0.15);
}

/* Bioluminescent Glow Text */
.aquatic-glow-text {
  text-shadow: 0 0 20px rgba(0, 240, 255, 0.7), 0 0 40px rgba(0, 240, 255, 0.3);
}

/* Pill Button Styles */
.btn-pill-glow {
  background: linear-gradient(135deg, rgba(0, 240, 255, 0.2) 0%, rgba(0, 119, 190, 0.3) 100%);
  border: 1px solid rgba(0, 240, 255, 0.6);
  color: #ffffff;
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.35), inset 0 0 15px rgba(0, 240, 255, 0.2);
}

.btn-pill-outline {
  background: rgba(5, 20, 42, 0.5);
  border: 1px solid rgba(0, 240, 255, 0.35);
  color: #c8f5ff;
}
```

### 12.3 Typography Stack

Configured via Google Fonts imports in `index.html`:
- **Outfit (`font-outfit`)**: Used for titles, hero headers, section headlines, and major badges.
- **Inter (`font-inter`)**: Used for body copy, admin tables, data grids, and form inputs.
- **Plus Jakarta Sans (`font-jakarta`)**: Used for subheadings and informational text.
- **Syne (`font-syne`)**: Used for accent labels.

---

## 13. Module 10: Static Data Assets & Helpers

Static JSON data files in `src/data/` supply content for static sections:

- **`contacts.json`**: Student coordinator contact information with phone numbers and roles.
- **`sponsors.json`**: Partner companies, category labels, logos, and website URLs.
- **`developers.json`**: Profiles of student developers with GitHub and LinkedIn links.
- **`preEvents.json`**: Catalog of preliminary workshops and pre-symposium challenges.
- **`syncData.ts`**: Centralized event descriptions, rules, schedules, and depth zone mappings.
- **`eventImage.ts`**: Maps event names to their corresponding illustration paths in `/public/events_images/`.
