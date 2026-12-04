-- Sarthak Library v8 attendance hardening and check-out support.
-- Review/edit the admin email allowlist before running.
-- This migration intentionally does NOT create anon read/write attendance access.

alter table public.attendance add column if not exists checked_out_at timestamptz;

-- Remove the unsafe broad policies present in the older migration.
drop policy if exists "admin full access" on public.attendance;
drop policy if exists "anon can check in" on public.attendance;
drop policy if exists "anon can read own" on public.attendance;

-- Replace the placeholder with the exact admin email used in Supabase Auth.
-- Restrict admin attendance reads and writes to this email.
drop policy if exists "attendance admin allowlist" on public.attendance;
create policy "attendance admin allowlist" on public.attendance
for all to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = lower('REPLACE_WITH_ADMIN_EMAIL'))
with check (lower(coalesce(auth.jwt()->>'email','')) = lower('REPLACE_WITH_ADMIN_EMAIL'));

-- Admin-only policy for expenses (remove prior broad authenticated policy).
drop policy if exists "admin full access" on public.expenses;
drop policy if exists "expenses admin allowlist" on public.expenses;
create policy "expenses admin allowlist" on public.expenses
for all to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = lower('REPLACE_WITH_ADMIN_EMAIL'))
with check (lower(coalesce(auth.jwt()->>'email','')) = lower('REPLACE_WITH_ADMIN_EMAIL'));

-- Verify: no anonymous attendance table grants remain. Table grants are separate from RLS.
revoke all on public.attendance from anon;
revoke all on public.expenses from anon;

-- Apply the allowlist policy to bookings only after reviewing existing policies,
-- as bookings has multiple workflows (public booking, student portal, admin).
-- Do not blindly replace those policies with a single admin policy.
