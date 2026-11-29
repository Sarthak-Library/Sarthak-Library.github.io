-- Run once in Supabase > SQL Editor > New query > Run.
-- Safe to re-run: every statement uses IF NOT EXISTS.

-- Safety net: the booking form already sends "referred_by" to submit_booking.
-- This makes sure the column exists even if it was missed earlier.
alter table public.bookings add column if not exists referred_by text;

-- Attendance: one row per student per day they check in.
create table if not exists public.attendance (
  id bigint generated always as identity primary key,
  member_id text not null,
  checked_in_at date not null default (now() at time zone 'Asia/Kolkata')::date,
  created_at timestamptz not null default now(),
  unique(member_id, checked_in_at)
);
alter table public.attendance enable row level security;
drop policy if exists "admin full access" on public.attendance;
create policy "admin full access" on public.attendance for all to authenticated using (true) with check (true);
drop policy if exists "anon can check in" on public.attendance;
create policy "anon can check in" on public.attendance for insert to anon with check (true);
drop policy if exists "anon can read own" on public.attendance;
create policy "anon can read own" on public.attendance for select to anon using (true);

-- Expenses: admin-only, for the dashboard's net-income figure.
create table if not exists public.expenses (
  id bigint generated always as identity primary key,
  spent_on date not null default (now() at time zone 'Asia/Kolkata')::date,
  category text not null,
  amount numeric not null check (amount > 0),
  note text,
  created_at timestamptz not null default now()
);
alter table public.expenses enable row level security;
drop policy if exists "admin full access" on public.expenses;
create policy "admin full access" on public.expenses for all to authenticated using (true) with check (true);
