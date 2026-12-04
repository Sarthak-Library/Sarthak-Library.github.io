-- Sarthak Library v12 feedback inbox. Review and run in Supabase SQL editor.
create table if not exists public.library_feedback (
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 category text not null check(category in ('Suggestion','Facility issue','Complaint','Website issue')),
 message text not null check(length(message) between 8 and 1200),
 contact text check(contact is null or length(contact)<=15),
 status text not null default 'New' check(status in ('New','Reviewed','Resolved'))
);
alter table public.library_feedback enable row level security;
revoke all on public.library_feedback from anon, authenticated;
grant insert on public.library_feedback to anon;
grant select, update on public.library_feedback to authenticated;
create policy "public can submit feedback" on public.library_feedback for insert to anon with check (
 category in ('Suggestion','Facility issue','Complaint','Website issue') and length(message) between 8 and 1200 and (contact is null or length(contact)<=15) and status='New'
);
create policy "allowlisted admin reads feedback" on public.library_feedback for select to authenticated using ((auth.jwt()->>'email')='REPLACE_WITH_ADMIN_EMAIL');
create policy "allowlisted admin updates feedback" on public.library_feedback for update to authenticated using ((auth.jwt()->>'email')='REPLACE_WITH_ADMIN_EMAIL') with check ((auth.jwt()->>'email')='REPLACE_WITH_ADMIN_EMAIL');
-- Anonymous users can submit, but cannot read, edit, or delete feedback.
