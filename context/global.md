# Worklane: Global Context

Single source of truth for the overall project design.
Module details live in their own files in this folder.
Status tags: [DECIDED] / [PROPOSED] / [OPEN]

## 1. What is Worklane
A multi-tenant education management system. Each education institution is a tenant.
Each tenant gets its own landing page.

## 2. Project structure [DECIDED, do not change]
```
worklane-client/
  worklane-app/       React tenant UI (talks to core)
  worklane-console/   React platform admin UI (talks to hub)
worklane-server/
  worklane-core/      Main API
  worklane-hub/       Tenant creation + landing pages
context/              All context docs
```

## 3. Services [DECIDED]
Two separate services, so heavy core traffic never affects tenant creation or landing pages (and the reverse).

| Service | Responsibility |
|---|---|
| worklane-core | Users, roles, classes, students, attendance, fees/salary, academic years. Heavy authenticated traffic. |
| worklane-hub | Tenant creation, tenant settings, landing-page builder, serving public landing pages. |

Hub admins are platform staff (not school users). They log in separately with their own roles.

## 4. Landing pages and sync
- [DECIDED] A delay between an edit and the public page is acceptable.
- [PROPOSED] Admin edits a draft, then clicks Publish.
- [PROPOSED] Publish saves a versioned JSON snapshot (blocks + theme). Hub serves it from cache/CDN and clears the cache on publish.
- [DECIDED] Tenant admins must be able to change landing page content (notice, banner, header text, quote) themselves, with no dependency on the platform owner.
- [PROPOSED] Two tiers, one writer per piece of data. No two-way sync.
  - Structure and theme (layout, sections, colors): edited by platform staff in the console.
  - Content slots (notice, banner, header text, quote): edited by the tenant admin from worklane-app (permission `landing:content:edit`).
- [PROPOSED] Hub is the only store of the landing page JSON. Core forwards the admin's content edit to hub (tenant id from the token). Nothing is copied back. Core keeps at most a read-only copy of small branding fields (name, logo, colors), pushed hub -> core.
- [PROPOSED] A "daily quote" slot rotates automatically from a list kept in hub; nobody edits it daily.

## 5. Database and Prisma
- [DECIDED] Postgres with Prisma ORM.
- [DECIDED] Separate Prisma project per service: own `prisma/schema.prisma`, own generated client, own migrations. No Prisma multiSchema feature.
- [DECIDED] One Postgres server, two schemas: `hub` and `core`. Hub uses `?schema=hub`, core uses `?schema=core`.
- [DECIDED] Each service has its own DB user that can only touch its own schema. No cross-schema writes or joins.
- [DECIDED] Core needs no hub tables for data access. Tenant id comes from the JWT; public landing pages are resolved by hub.
- [DECIDED] Row-level security (RLS) is NOT in the initial build. Add later.
- [PROPOSED] Until RLS exists, a Prisma client extension in core adds the `tenant_id` filter to every query automatically, so isolation does not depend on each developer remembering it. RLS can then be added without rewriting queries.
- Schemas are separate so hub can move to its own database later cheaply.

## 6. Tenant and admin creation (hub -> core)
- [DECIDED] Only way into a new tenant is through an admin. Flow in hub console:
  1. Platform Owner creates an admin. Hub asks core to create the user (unassigned, no tenant).
  2. Platform Owner creates a tenant.
  3. Platform Owner assigns one unassigned admin to the tenant. Core creates the membership (user + tenant + Admin role).
- [DECIDED] One admin per tenant at assignment. That admin logs in to worklane-app and can create other users in core.
- [DECIDED] Hub -> core calls are queued in a Postgres table (outbox) in the hub schema. No third-party queue.
- [PROPOSED] Outbox table: id, type, payload, status, attempts, next_run_at, last_error. A worker polls with `SELECT ... FOR UPDATE SKIP LOCKED`, calls core, retries with backoff.
- [PROPOSED] Core endpoints used by hub are idempotent (idempotency key), so a retry never creates duplicates.
- [PROPOSED] Hub -> core calls use a service-to-service credential, separate from user tokens.
- [PROPOSED] Tenant stays `provisioning` until core confirms.

## 6a. Platform users (console login)
- [DECIDED] Console users live in the hub schema (`platform_user`), not in core. Login goes to hub only, so core downtime never blocks hub.
- [DECIDED] Role name: Platform Owner (to avoid clash with the tenant "Owner" role).
- [DECIDED] One Platform Owner (`super`) is created by an idempotent Prisma seed script (email/password from env, hashed, forced password change on first login).
- [DECIDED] Platform Owner can create other platform users with chosen permissions, e.g. `tenant:create`, `tenant:update`, `tenant:suspend`, `landing:edit`, `landing:publish`, `platform-user:manage`.
- [DECIDED] The `super` user's status and role cannot change and it cannot be deleted. Its password and other attributes can change.
- [DECIDED] No other user can update `super`. `super` can update others.
- [DECIDED] At least one `super` always exists.
- [DECIDED] Hub tokens have `aud=hub` and cannot call core.

## 7. Multi-tenancy
- [DECIDED] Shared tables, `tenant_id` on every tenant-owned row in core.
- [DECIDED] Start with subdomains (`{slug}.<domain>`). Custom domains later.
- [PROPOSED] Slugs are unique and a reserved list (www, api, admin, console, app...) is blocked.

## 8. Tech stack [DECIDED]
- Backend: Node.js (TypeScript), both services
- Frontend: React (two apps: app, console)
- Database: Postgres (`pg`) with Prisma ORM (one Prisma project per service)
- Auth: Bearer tokens, no OAuth

## 9. Auth and RBAC
- [DECIDED] Signed JWTs carrying role and permissions.
- [DECIDED] Short-lived access token + revocable refresh token (stored in db).
- [DECIDED] `aud` claim per service (hub / core). A token for one cannot call the other.
- [DECIDED] One global user. Roles: Owner, Admin/Principal, Incharge, Teacher, Student, Staff (worker).
- [DECIDED] User = identity/login. Membership = user + tenant + role.
- [DECIDED] Every role has default permissions. The tenant admin can edit them. Checks use both the role and the permissions.
- [PROPOSED] Per-tenant role -> permission mapping, seeded with defaults. Endpoints require a permission. Role is used for dashboard routing and to lock things (e.g. admin cannot edit the Admin role or grant permissions outside the catalog).
- [OPEN] Parent role. All roles and their permissions must be listed first (identity-rbac.md).
- [OPEN] Access token expiry length (suggest 15 minutes).

### Immediate permission and tenant status changes
Pure stateless JWT cannot react instantly, so core adds one cheap check per request:
- [DECIDED] When a tenant's status changes, an SSE event is triggered so further requests for that tenant are restricted.
- [PROPOSED] SSE alone can miss events (restart, dropped connection), so the reliable carrier is the hub outbox. Hub -> core delivery updates `tenant_status` and an in-memory cache immediately. If hub streams SSE directly to core, core must fetch the full status list on every (re)connect and resume with `Last-Event-ID`.
- [PROPOSED] Core also pushes an SSE event to that tenant's open browsers (worklane-app), so users are signed out right away.
- [DECIDED] A middleware checks tenant status on each request (from the in-memory cache). If the tenant is not active, the request is rejected right away.
- [DECIDED] A small table tracks user changes. If a user's role/permissions changed, the old token is no longer accepted.
- [PROPOSED] Token carries `ver` (user auth version). Middleware compares it with the stored version (primary-key lookup, in-memory cache with a few seconds TTL). Mismatch -> 401 `TOKEN_STALE` -> client silently refreshes the token and retries, so the user is not logged out. Logout only if the user is disabled.
- [PROPOSED] Tenant status lives in a small `tenant_status` table in core, updated by hub through the outbox. Core never reads hub tables.
- The JWT still carries identity, role and permissions; the check is a lookup by key, not a full query.

## 10. Modules in core (summary)
| Module | Scope |
|---|---|
| Student management | Student records, CRUD by role |
| Class management | Subject, class, teacher, class teacher, students in class |
| Attendance | Students, teachers/employees |
| Fees / salary | One fee plan per student per academic year; salary per teacher/staff |
| Academic year | Scopes all entities; history is kept |

## 11. Academic year (core rule)
- [DECIDED] Every year-bound entity belongs to one academic year.
- [DECIDED] Exactly one active year per tenant. Old years are kept as history.
- [PROPOSED] Closed years are read-only. Promotion creates new records; old ones stay unchanged.

## 12. Dashboards
- [DECIDED] Each role has its own dashboard.
- [OPEN] Dashboard contents per role.

## 13. Open questions
- Confirm the two-tier landing page split and the SSE design (sections 4 and 9)
- Roles and their permissions, including parent (next step)
- Access token expiry
- Notifications, reports, payment gateway: in scope?

## 14. Module files (to add in this folder, only when needed)
tenancy.md, identity-rbac.md, academic-year.md, classes.md, students.md, attendance.md, finance.md, landing-pages.md

## 15. Hub auth module (implemented)
- [DECIDED] Endpoints (hub): `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/forget-password`, `PATCH /auth/update-password` (auth), `GET /auth/me` (auth).
- [DECIDED] Login takes username + password. Tokens are sent only in httpOnly cookies: `wl_access` (path `/`, 10 min) and `wl_refresh` (path `/auth`, 6 hours). Lifetimes come from env (`ACCESS_TOKEN_TTL_MINUTES`, `REFRESH_TOKEN_TTL_HOURS`).
- [DECIDED] Refresh token is a random string, stored only as a SHA-256 hash in `refresh_tokens`. Each login creates a row with a new `deviceId`, so devices have separate sessions.
- [DECIDED] Access token (JWT, HS256, `aud=worklane-hub`) carries the id of that refresh-token row (`sid`), plus `did`, role, permissions and `ver`. Each authenticated request checks that the row still exists, is not expired, the user is active and `ver` matches `tokenVersion`.
- [DECIDED] Refresh rotates: delete the old row, then create the new row (same `deviceId`) in one transaction. A token that was already rotated is rejected.
- [DECIDED] Update-password needs the current password, then logs out all other devices and keeps the current one.
- [DECIDED] Forget-password creates a generic `approval_requests` row (type `PASSWORD_RESET`, status PENDING, expires in 24h). Same response whether or not the user exists. The `SUPER` user is skipped (recovered by server command only). Other request types can reuse the table later.
- [OPEN] Approve and reset-with-code endpoints (next step).
- [OPEN] Login rate limiting and CORS for the console.
- Passwords: bcrypt (12 rounds), 8 to 72 characters.
- Seed: `npm run db:seed` creates the SUPER user from `SEED_SUPER_USERNAME` / `SEED_SUPER_PASSWORD` (only if missing, must change password on first login).

## 16. Console (worklane-client/worklane-console) (implemented)
- [DECIDED] React + TypeScript + Vite, Tailwind CSS v4, react-router-dom, react-icons, axios. Tests: Vitest + Testing Library.
- [DECIDED] Theme: one source, `src/constants/theme.ts` (light and dark colors, font, font sizes). `applyTheme(mode)` writes them as CSS variables and `index.css` maps them into Tailwind, so utilities like `bg-primary` use the constants.
- [DECIDED] Palette: #EAEFEF (light background), #BFC9D1 (borders, dark-mode muted text), #25343F (text in light mode, surface in dark mode and text on orange), #FF9B51 (primary). Shades not in the palette are derived (darker background in dark mode, hover, muted text, danger). Contrast of text pairs is checked by tests (4.5:1).
- [DECIDED] Dark mode: toggle button on every page. First visit follows the system setting; the choice is saved in localStorage (`wl-theme`).
- [DECIDED] Font: Inter (`@fontsource-variable/inter`).
- [DECIDED] Logo: mint tile (#7BE0C3) with three horizontal dark bars (react-icons `LuAlignLeft`, stroke 3) and the lowercase wordmark "worklane". The favicon uses the same mark.
- [DECIDED] Login page: split layout. Left: logo, theme toggle, "Sign in" form (username, password with show/hide). Right (hidden below 1024px): dark brand panel (`AuthShowcase`) with a feature card and headline. Panel colors are theme tokens (`panel*`) with light and dark values. No social login or sign-up (not part of the product).
- [DECIDED] Structure: `src/components`, `src/pages`, `src/routes`, `src/services`, `src/context`, `src/hooks`, `src/constants`, `src/types`, `src/utils`. Every component/page has its own CSS file.
- [DECIDED] Services: `services/api.ts` is the axios instance (`withCredentials`). On a 401 it calls `/auth/refresh` once (shared between parallel requests), retries the request, and signs the user out if refresh fails. `services/auth.service.ts` has one function per hub auth endpoint.
- [DECIDED] Auth state: `AuthProvider` loads `/auth/me` on start. Routes: `/login` (public only), `/` (signed-in only).
- [DECIDED] Hub allows the console origin through CORS with credentials (`CORS_ORIGIN`, default `http://localhost:5173`).
- [OPEN] Pages not built yet: forgot password, change password (needed when `mustChangePassword` is true), tenants, landing builder.

## 17. Tenants and Owners (hub + console)
- Terms: Owners = console users (hub `platform_users`, Super badge for SUPER). Admin = the tenant's first core user (role Admin, signs in to worklane-app).
- Status labels: Active = ACTIVE, Pending = PROVISIONING, Inactive = SUSPENDED. Pending tenants cannot be activated or deactivated by hand.
- Create tenant writes the tenant (PROVISIONING) and an outbox row `ADMIN_PROVISION` (key `provision-admin:<tenantId>`) in one transaction. Core is not built yet, so tenants stay Pending.
- Workspace URL (slug) is set on create and never edited. Reserved slugs and length rules live in `utils/constants/tenant.ts`.
- Hub endpoints (all need login + permission, SUPER bypasses): `GET/POST /tenants`, `PATCH /tenants/:id`, `PATCH /tenants/:id/status`, `GET/POST /platform-users`, `PATCH /platform-users/:id`, `PATCH /platform-users/:id/status`.
- Owners: only SUPER can edit SUPER (itself); SUPER status and permissions never change. Permission changes and deactivation bump `tokenVersion`; deactivation also deletes refresh tokens.
- Console: sidebar + topbar shell, Tenants page (tabs, search, pagination, drawer, confirm dialog), Owners page. Nav items are hidden without the permission.
- Skipped for now: tenant delete, Dashboard, member counts, Industry field, invite email, Studio pages.
