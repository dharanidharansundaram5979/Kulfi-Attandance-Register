-- ============================================================
-- Namma Ooru Kulfi — Staff Attendance
-- Supabase schema: staff, attendance, free kulfi claims
-- Run this whole file in Supabase SQL Editor (Project -> SQL Editor -> New query)
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. STAFF
-- ------------------------------------------------------------
create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. ATTENDANCE
-- ------------------------------------------------------------
create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references staff(id) on delete cascade,
  attendance_date date not null,
  day text not null,
  month text not null,
  year int not null,
  time_in timestamptz,
  time_out timestamptz,
  working_hours numeric(5,2),
  status text not null default 'Not Marked'
    check (status in ('Not Marked', 'Working', 'Completed')),
  created_at timestamptz not null default now(),

  -- one attendance record per staff member per day
  constraint uniq_staff_per_day unique (staff_id, attendance_date),

  -- time out can never be before time in
  constraint time_out_after_time_in
    check (time_out is null or time_in is null or time_out >= time_in)
);

create index if not exists idx_attendance_staff on attendance(staff_id);
create index if not exists idx_attendance_date on attendance(attendance_date);
create index if not exists idx_attendance_month_year on attendance(month, year);

-- ------------------------------------------------------------
-- 3. FREE KULFI CLAIMS (10 free sticks / staff / month)
-- ------------------------------------------------------------
create table if not exists free_kulfi_claims (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references staff(id) on delete cascade,
  month int not null check (month between 1 and 12),
  year int not null,
  claims_used int not null default 0 check (claims_used >= 0 and claims_used <= 10),
  updated_at timestamptz not null default now(),

  constraint uniq_staff_month_year unique (staff_id, month, year)
);

create index if not exists idx_kulfi_claims_staff on free_kulfi_claims(staff_id);
create index if not exists idx_kulfi_claims_month_year on free_kulfi_claims(month, year);

-- ------------------------------------------------------------
-- 4. Row Level Security
-- This is a small single-shop internal tool used with the public
-- anon key, so we allow full read/write for now. If you later add
-- Supabase Auth for the owner, tighten these policies to
-- `using (auth.role() = 'authenticated')`.
-- ------------------------------------------------------------
alter table staff enable row level security;
alter table attendance enable row level security;
alter table free_kulfi_claims enable row level security;

drop policy if exists "staff_all" on staff;
create policy "staff_all" on staff for all using (true) with check (true);

drop policy if exists "attendance_all" on attendance;
create policy "attendance_all" on attendance for all using (true) with check (true);

drop policy if exists "kulfi_claims_all" on free_kulfi_claims;
create policy "kulfi_claims_all" on free_kulfi_claims for all using (true) with check (true);

-- ------------------------------------------------------------
-- Done. Tables created: staff, attendance, free_kulfi_claims
-- ------------------------------------------------------------
