# Qualitative Risk Assessment Plan (5A-5)

## 1. Context & Asset Identification
**System:** Employee Management System (React + Vite SPA, Supabase REST API, `ems-employees` / `ems-users` tables).

| Asset | Description | Sensitivity |
| --- | --- | --- |
| `ems-employees` table | Employee records (names, contact info) | High |
| `email` (SPI/PII field) | Employee email address in `ems-employees` | High (PII) |
| `phone` (SPI/PII field) | Employee phone number in `ems-employees` | High (PII) |
| `ems-users` table | App user records (`full_name`, `email`, `is_admin`) | High |
| Login / Authentication flow | Client-side session gate + user lookup via Supabase | High |
| Supabase REST API / anon key | Public API endpoint used by the SPA | High |
| `.env` / deployment secrets | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PHONE_SECRET` | Medium-High |

*Note:* No custom columns were added to `ems-employees`; if added (e.g., `salary`, `address`), they must be treated as SPI and added to this matrix.

## 2. Threat & Vulnerability Analysis (with 5A-5 Scoring)

**Scale:** Likelihood 1 (Rare)–5 (Almost Certain). Impact 1 (Negligible)–5 (Severe). Score = L x I.  
**Rating & Action:** Low 1-4 (Monitor), Medium 5-9 (Plan/mitigate), High 10-15 (Fix within 30 days), Critical 16-25 (Immediate).

| Asset & Threat Scenario | Vulnerability | L | I | Score | Rating & Action | Existing/Planned Control | Justification / Rationale |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `phone` (SPI) — plaintext phone exposed via DB/API/browser | Phone stored or transmitted unencrypted; visible to non-admin UI | 4 | 4 | 16 | Critical — Immediate | AES-GCM phone encryption before insert/update (`src/utils/crypto.ts`); decrypt only for display; hide `phone` column for non-admin (`EmployeeTable.tsx`) | Phone numbers are direct PII; exposure enables harassment/fraud and privacy breach. High likelihood because the API/key is client-accessible in this template. |
| `email` (SPI) — unauthorized disclosure to non-admin users | UI/API returns email to all authenticated users | 3 | 4 | 12 | High — Fix within 30 days | Role-based column hiding for non-admin; admin-only Users page/route guard | Email is PII used for phishing/social engineering; impact is major but lower than mass leak. Likelihood reduced by RBAC but still possible via direct API use. |
| Login/Authentication — unauthorized access to protected pages | No real session check; routes/pages accessible without login | 4 | 4 | 16 | Critical — Immediate | Auth session check, protected route guard (`ProtectedLayout.tsx`), login/logout flow, redirect to `/login` | Without auth, any user can view/modify data. Very likely in a deployed SPA; impact is major due to data exposure and tampering. |
| `ems-users` / role data — privilege escalation (non-admin accesses Users/admin data) | Missing role enforcement on route/UI | 3 | 4 | 12 | High — Fix within 30 days | `AdminRoute` guard, nav filtering, admin-only Users access | Privilege escalation exposes user roster and admin flags; moderate likelihood if URL is guessed, major integrity/confidentiality impact. |
| `ems-employees` — unvalidated/malicious input (bad data, injection-shaped payloads) | Weak client validation; direct REST insert/update | 3 | 3 | 9 | Medium — Plan/mitigate | Form validation (required/trim/email/phone/length), no-submit on invalid (`EmployeeFormDialog.tsx`); recommend server-side constraints/RLS | Bad input degrades integrity and can enable abuse; Supabase/PostgREST reduces SQLi risk but malformed data and abuse remain possible. |
| Supabase REST API / anon key — unauthorized direct API calls & data scraping | Anon key exposed in client; permissive RLS policies (`to anon` using true) | 4 | 5 | 20 | Critical — Immediate | Least-privilege RLS (planned), require authenticated Supabase JWT, server-side proxy/edge functions for sensitive ops, rate limiting | Client-exposed anon key + permissive policies allow anyone with the key to read/write. Highest impact (mass PII disclosure/tampering). |
| `ems-employees` — unauthorized modification/deletion | Public insert/update/delete policies | 3 | 4 | 12 | High — Fix within 30 days | Auth gate + RBAC in app; recommend strict Supabase RLS by authenticated role, audit logging | Tampering harms integrity/availability; app guard helps but API-level enforcement is required for real security. |
| `.env` / secrets — secret leakage (phone key/keys committed) | Secrets placed in repo or exposed build env | 2 | 4 | 8 | Medium — Plan/mitigate | `.env` in `.gitignore`; use Render env vars; rotate keys if leaked; do not commit secrets | Leakage is less likely with gitignore but impactful; `VITE_*` values are public in frontend bundles by design, so true secrets must stay server-side. |
| Login flow — brute force / credential stuffing / no real password verification | Demo auth checks user existence by email only (no Supabase Auth password) | 3 | 4 | 12 | High — Fix within 30 days | For production: use Supabase Auth (hashed passwords/MFA), rate limiting, lockout, audit logs; current demo: session + protected routes | Current template lacks real credential verification; easy to abuse if deployed as-is. Marked High because it is a known gap. |
| Availability — API outage / misconfiguration breaks app | Missing env vars or Supabase downtime | 2 | 3 | 6 | Medium — Plan/mitigate | Graceful error toasts, env validation, deployment checklist, Supabase monitoring | Operational issue; moderate business impact, limited security impact. |

## 3. 5A-5 Risk Scoring & Prioritization Summary
| Rating | Scores | Count | Action |
| --- | --- | --- | --- |
| Critical | 16-25 | 3 | Immediate (API/RLS exposure, auth bypass, plaintext phone) |
| High | 10-15 | 4 | Fix within 30 days (RBAC gaps, tampering, weak auth verification) |
| Medium | 5-9 | 3 | Plan/mitigate (validation, secrets handling, availability) |
| Low | 1-4 | 0 | Monitor |

**Priority order:** (1) Lock down Supabase RLS/auth (Score 20), (2) enforce real authentication/password auth (16/12), (3) keep phone encrypted + minimize exposure (16), (4) enforce RBAC server-side (12), (5) harden validation/logging/rate limits (9-6).

## 4. Justification & Defense (Why this plan / Why these ratings)
- **Why this plan:** The system handles employee PII (`email`, `phone`) and role-controlled access. The highest-risk failures are confidentiality/integrity breaches through the public Supabase anon API and missing authentication, so the plan prioritizes identity, access control, and data protection first.
- **Why `phone` is Critical (L4 x I4 = 16):** Phone is SPI and was previously stored/displayed in plaintext. In this architecture the anon key is client-visible, so disclosure likelihood is high unless encrypted and access-controlled. Encryption reduces impact of DB exposure; RBAC reduces casual UI exposure.
- **Why API/RLS is highest (L4 x I5 = 20):** Permissive `anon` policies mean a direct REST call can bypass UI controls. Impact is severe (bulk read/write/delete of PII), so server-side RLS and real Supabase Auth are the primary defenses.
- **Why auth bypass is Critical (L4 x I4 = 16):** The original app navigated to dashboard without verifying identity; deployed SPAs are easily discoverable. Adding a route guard + session check closes the immediate UI bypass; production must use Supabase Auth/JWT.
- **Why validation is Medium (L3 x I3 = 9):** Client-side validation prevents common bad input and improves integrity, but it is bypassable; therefore it is necessary but not sufficient (server constraints/RLS still needed).
- **Defense summary:** I scored by realistic exploitability in *this* deployment model (public SPA + anon Supabase key). Controls are layered: UI RBAC/guards for usability, encryption for PII-at-rest exposure reduction, and recommended Supabase Auth + strict RLS/rate limits as the enforceable security boundary.
