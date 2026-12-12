create extension if not exists pgcrypto;

create table if not exists public.automation_submissions (
  id uuid primary key default gen_random_uuid(),
  creator_name text not null check (char_length(creator_name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 180),
  github_url text not null,
  title text not null check (char_length(title) between 2 and 120),
  summary text not null check (char_length(summary) between 10 and 300),
  category text not null,
  tools text[] not null default '{}',
  repo_url text not null,
  demo_url text not null,
  privacy_consent boolean not null default false,
  public_consent boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  featured boolean not null default false,
  view_count integer not null default 0 check (view_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.automation_submissions enable row level security;

drop policy if exists "Public reads approved submissions" on public.automation_submissions;
create policy "Public reads approved submissions"
on public.automation_submissions for select
to anon
using (status = 'approved');

drop policy if exists "Anyone may submit pending programs" on public.automation_submissions;
create policy "Anyone may submit pending programs"
on public.automation_submissions for insert
to anon
with check (
  status = 'pending'
  and privacy_consent = true
  and public_consent = true
  and view_count = 0
  and featured = false
);

revoke update, delete on public.automation_submissions from anon;
grant select, insert on public.automation_submissions to anon;

create index if not exists automation_submissions_public_idx
on public.automation_submissions (status, created_at desc);
