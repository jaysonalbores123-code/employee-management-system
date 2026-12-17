# Employee Management System (Template)
A starter template built with **React**, **TypeScript**, **Vite**, **Chakra UI v3**, **React Router DOM**, and **Supabase** (`@/*` path alias preconfigured).

## Members
- Jayson G. Albores
- Jessa Semillano
- Reosyl Aguilar
- Sam Duriga

## Available Paths

| Path | Page / Behavior | File |
| --- | --- | --- |
| `/login` | Login page (standalone) | `src/pages/Authentication/Login.tsx` |
| `/dashboard` | Dashboard page (with navbar) | `src/pages/Protected/Dashboard.tsx` |
| `/employees` | Employees list & CRUD (with navbar) | `src/pages/Protected/Employees.tsx` |
| `/users` | Users list & Add User (admin only) | `src/pages/Protected/Users.tsx` |
| `/` & `*` | Redirects to `/dashboard` | `src/routes/Router.tsx` |

## 1. Clone & Install

```bash
git clone <repository-url>
cd "Employee Management System"
npm install
```

Start the development server:

```bash
npm run dev
```

## 2. Set Up Supabase & Get Your API Keys

1. Go to [Supabase](https://supabase.com/) and create a new project.
2. In your project dashboard, open **Project Settings** (gear icon) -> **API**.
3. Copy the following values (you'll paste this on ".env" file):
   - **Project URL** -> used for `VITE_SUPABASE_URL`
   - **anon / public** API key -> used for `VITE_SUPABASE_ANON_KEY`

## 3. Configure `.env`

Create a `.env` file in the project root (never commit `.env` to GitHub - it is already listed in `.gitignore`):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
VITE_PHONE_SECRET=change-this-to-a-long-random-secret
```

`VITE_PHONE_SECRET` is used by the app to encrypt/decrypt the `phone` field before it is stored in Supabase.

### Create the `ems-employees` Table

Open the **SQL Editor** in Supabase and run:

```sql
create table if not exists public."ems-employees" (
    id uuid primary key default gen_random_uuid(),
    f_name text not null,
    m_name text default '',
    l_name text not null,
    ext_name text default '',
    email text not null,
    phone text not null,
    created_at timestamptz not null default now()
);

alter table public."ems-employees" enable row level security;

create policy "Allow public read on ems-employees"
    on public."ems-employees" for select
    to anon, authenticated
    using (true);

create policy "Allow public insert on ems-employees"
    on public."ems-employees" for insert
    to anon, authenticated
    with check (true);

create policy "Allow public update on ems-employees"
    on public."ems-employees" for update
    to anon, authenticated
    using (true)
    with check (true);

create policy "Allow public delete on ems-employees"
    on public."ems-employees" for delete
    to anon, authenticated
    using (true);

notify pgrst, 'reload schema';
```

### Create the `ems-users` Table

```sql
create table if not exists public."ems-users" (
    id uuid primary key default gen_random_uuid(),
    full_name text not null,
    email text not null unique,
    is_admin boolean not null default false,
    created_at timestamptz not null default now()
);

alter table public."ems-users" enable row level security;

create policy "Allow public read on ems-users"
    on public."ems-users" for select
    to anon, authenticated
    using (true);

create policy "Allow public insert on ems-users"
    on public."ems-users" for insert
    to anon, authenticated
    with check (true);

create policy "Allow public update on ems-users"
    on public."ems-users" for update
    to anon, authenticated
    using (true)
    with check (true);

create policy "Allow public delete on ems-users"
    on public."ems-users" for delete
    to anon, authenticated
    using (true);

notify pgrst, 'reload schema';
```

### Seed Sample Data (Optional)

```sql
insert into public."ems-employees" (f_name, m_name, l_name, ext_name, email, phone) values
    ('Jayson', 'Gare', 'Albores', 'Jr.', 'jaysonalbores123@gmail.com', '09171234567'),
    ('Jessa', 'Luna', 'Semillano', '', 'jessasemillano@gmail.com', '09182345678'),
    ('Sam', '', 'Duriga', '', 'samDuriga@gmail.com', '09193456789'),
    ('Reosyl', 'Villanueva', 'Aguilar', 'III', 'reosyl.aguilar@gamil.com', '09204567890'),
```

Add at least one admin user in `ems-users` so you can sign in and access the Users page:

```sql
insert into public."ems-users" (full_name, email, is_admin)
values ('Admin User', 'admin@company.com', true);
```

## 4. Push to Your Own GitHub Account

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## 5. Deploy on Render (Static Site)

1. Go to [Render](https://render.com/) and click **New +** -> **Static Site**.
2. Connect your GitHub repository.
3. Configure the build settings:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Open **Environment** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_PHONE_SECRET`
5. Add a Redirect/Rewrite rule (required for SPA routing):
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** `Rewrite`
6. Click **Deploy Static Site**.

## Notes
- Login checks the entered email against `ems-users` and creates a local session. For production, replace with Supabase Auth (real password/MFA) and enforce server-side RLS by authenticated role.
- See `RISK_ASSESSMENT.md` for the Qualitative Risk Assessment Plan (5A-5).
