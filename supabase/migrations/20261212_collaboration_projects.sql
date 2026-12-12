create table public.collaboration_projects (
 id uuid primary key default gen_random_uuid(),
 name text not null check(char_length(name) between 2 and 100),
 description text not null check(char_length(description) between 10 and 2000),
 public_consent boolean not null check(public_consent),
 created_at timestamptz not null default now()
);
alter table public.collaboration_projects enable row level security;
revoke all on public.collaboration_projects from anon, authenticated;
grant select on public.collaboration_projects to anon;
grant insert(name, description, public_consent) on public.collaboration_projects to anon;
create policy "Read public collaboration projects" on public.collaboration_projects for select to anon using(true);
create policy "Create public collaboration projects" on public.collaboration_projects for insert to anon with check(public_consent = true);
create index collaboration_projects_created on public.collaboration_projects(created_at desc);
