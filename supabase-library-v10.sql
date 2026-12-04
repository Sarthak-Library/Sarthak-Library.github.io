-- Sarthak Library v10 migration: CRM and booking audit log
-- Execute in Supabase SQL editor. Restrict access to authenticated admin accounts.
create table if not exists public.library_leads (
 id uuid primary key default gen_random_uuid(), name text not null, phone text, source text not null default 'Website',
 status text not null default 'New' check(status in ('New','Contacted','Visit scheduled','Visited','Converted','Lost')),
 follow_up date, notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists library_leads_follow_up_idx on public.library_leads(follow_up);
create index if not exists library_leads_created_idx on public.library_leads(created_at desc);
alter table public.library_leads enable row level security;
-- This assumes admin users sign in using Supabase Auth. Never use anon access for lead data.
create policy "authenticated staff manage leads" on public.library_leads for all to authenticated using ((auth.jwt()->>'email') = 'REPLACE_WITH_ADMIN_EMAIL') with check ((auth.jwt()->>'email') = 'REPLACE_WITH_ADMIN_EMAIL');

create table if not exists public.library_activity_log (
 id bigint generated always as identity primary key, created_at timestamptz not null default now(),
 action text not null, record_type text not null, record_id text, details jsonb not null default '{}'::jsonb
);
alter table public.library_activity_log enable row level security;
create policy "authenticated staff read activity" on public.library_activity_log for select to authenticated using ((auth.jwt()->>'email') = 'REPLACE_WITH_ADMIN_EMAIL');
create policy "authenticated staff insert activity" on public.library_activity_log for insert to authenticated with check ((auth.jwt()->>'email') = 'REPLACE_WITH_ADMIN_EMAIL');

create or replace function public.log_booking_change() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if TG_OP='INSERT' then insert into public.library_activity_log(action,record_type,record_id,details) values('insert','booking',new.id::text,jsonb_build_object('status',new.status,'member_id',new.member_id)); return new;
 elsif TG_OP='UPDATE' then insert into public.library_activity_log(action,record_type,record_id,details) values('update','booking',new.id::text,jsonb_build_object('old_status',old.status,'new_status',new.status,'member_id',new.member_id)); return new;
 elsif TG_OP='DELETE' then insert into public.library_activity_log(action,record_type,record_id,details) values('delete','booking',old.id::text,jsonb_build_object('status',old.status,'member_id',old.member_id)); return old; end if;
 return null;
end $$;
drop trigger if exists bookings_activity_log on public.bookings;
create trigger bookings_activity_log after insert or update or delete on public.bookings for each row execute function public.log_booking_change();

-- IMPORTANT: Replace REPLACE_WITH_ADMIN_EMAIL in all policies with the actual owner/admin Supabase Auth email before executing.
-- Verify grants: revoke anon access, grant authenticated staff via Supabase Auth.
revoke all on public.library_leads from anon; revoke all on public.library_activity_log from anon;
grant select,insert,update,delete on public.library_leads to authenticated; grant select,insert on public.library_activity_log to authenticated;
