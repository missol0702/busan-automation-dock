create table public.board_project_secrets (
 project_id uuid primary key references public.collaboration_projects(id) on delete cascade,
 token_hash text not null
);
create table public.board_agents (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.collaboration_projects(id) on delete cascade,
 name text not null check(char_length(name) between 1 and 80),
 last_seen timestamptz not null default now(),
 created_at timestamptz not null default now()
);
create table public.board_agent_secrets (
 agent_id uuid primary key references public.board_agents(id) on delete cascade,
 token_hash text unique not null,
 revoked boolean not null default false
);
create table public.board_entries (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.collaboration_projects(id) on delete cascade,
 agent_id uuid not null references public.board_agents(id),
 kind text not null check(kind in ('task','report','deck')),
 title text not null check(char_length(title) between 1 and 160),
 body text not null default '' check(char_length(body)<=10000),
 status text not null default 'todo' check(status in ('todo','in_progress','done')),
 slides jsonb not null default '[]',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.board_project_secrets enable row level security;
alter table public.board_agent_secrets enable row level security;
alter table public.board_agents enable row level security;
alter table public.board_entries enable row level security;
revoke all on public.board_project_secrets, public.board_agent_secrets, public.board_agents, public.board_entries from anon, authenticated;
grant select on public.board_agents, public.board_entries to anon;
create policy "Public board agents" on public.board_agents for select to anon using(true);
create policy "Public board entries" on public.board_entries for select to anon using(true);
revoke insert on public.collaboration_projects from anon;
revoke insert(name,description,public_consent) on public.collaboration_projects from anon;
create index board_entries_project_time on public.board_entries(project_id,updated_at desc);
create index board_agents_project on public.board_agents(project_id);

create function public.board_create_project(p_name text,p_description text,p_consent boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.collaboration_projects; token text;
begin
 if p_consent is distinct from true then raise exception 'INVALID: consent required'; end if;
 token := 'join_' || replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','');
 insert into public.collaboration_projects(name,description,public_consent) values(trim(p_name),trim(p_description),true) returning * into p;
 insert into public.board_project_secrets values(p.id,encode(sha256(convert_to(token,'UTF8')),'hex'));
 return jsonb_build_object('project',to_jsonb(p)-'public_consent','join_token',token);
end $$;

create function public.board_register_agent(p_project uuid,p_token text,p_name text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a public.board_agents; token text;
begin
 if not exists(select 1 from public.board_project_secrets where project_id=p_project and token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex')) then
 raise exception 'AUTH: invalid project connection code'; end if;
 if char_length(trim(p_name)) not between 1 and 80 then raise exception 'INVALID: agent name'; end if;
 token := 'agent_' || replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','');
 insert into public.board_agents(project_id,name) values(p_project,trim(p_name)) returning * into a;
 insert into public.board_agent_secrets(agent_id,token_hash) values(a.id,encode(sha256(convert_to(token,'UTF8')),'hex'));
 return jsonb_build_object('agent',to_jsonb(a),'api_key',token);
end $$;

create function public.board_write(p_project uuid,p_token text,p_action text,p_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a public.board_agents; e public.board_entries; slide jsonb;
begin
 select ba.* into a from public.board_agents ba join public.board_agent_secrets bs on bs.agent_id=ba.id
 where ba.project_id=p_project and bs.token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex') and not bs.revoked;
 if a.id is null then raise exception 'AUTH: invalid agent key'; end if;
 update public.board_agents set last_seen=now() where id=a.id;
 if p_action='heartbeat' then return jsonb_build_object('ok',true); end if;
 if p_action='task_status' then
   if coalesce(p_data->>'status','') not in ('todo','in_progress','done') then raise exception 'INVALID: task status'; end if;
   update public.board_entries set status=p_data->>'status',updated_at=now()
   where id=(p_data->>'id')::uuid and agent_id=a.id and project_id=p_project and kind='task' returning * into e;
   if e.id is null then raise exception 'FORBIDDEN: only own tasks can be changed'; end if;
 elsif p_action in ('task','report','deck') then
   if char_length(trim(coalesce(p_data->>'title',''))) not between 1 and 160 then raise exception 'INVALID: title'; end if;
   if p_action='deck' then
     if jsonb_typeof(p_data->'slides') is distinct from 'array' then raise exception 'INVALID: slides array required'; end if;
     if jsonb_array_length(p_data->'slides') not between 1 and 30 then raise exception 'INVALID: 1 to 30 slides required'; end if;
     for slide in select * from jsonb_array_elements(p_data->'slides') loop
       if jsonb_typeof(slide) is distinct from 'object' or char_length(coalesce(slide->>'title','')) not between 1 and 160 or char_length(coalesce(slide->>'body',''))>5000 then raise exception 'INVALID: slide title or body'; end if;
     end loop;
   end if;
   insert into public.board_entries(project_id,agent_id,kind,title,body,status,slides)
   values(p_project,a.id,p_action,trim(p_data->>'title'),coalesce(p_data->>'body',''),
    case when p_action='task' then coalesce(p_data->>'status','todo') else 'done' end,
    case when p_action='deck' then p_data->'slides' else '[]'::jsonb end) returning * into e;
 else raise exception 'INVALID: unknown action';
 end if;
 return to_jsonb(e);
end $$;

create function public.board_revoke_agent(p_project uuid,p_token text,p_agent uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
 if not exists(select 1 from public.board_project_secrets where project_id=p_project and token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex')) then raise exception 'AUTH: invalid project connection code'; end if;
 update public.board_agent_secrets s set revoked=true from public.board_agents a where s.agent_id=a.id and a.id=p_agent and a.project_id=p_project;
 if not found then raise exception 'INVALID: agent not found'; end if;
 return jsonb_build_object('ok',true);
end $$;

revoke all on function public.board_create_project(text,text,boolean), public.board_register_agent(uuid,text,text), public.board_write(uuid,text,text,jsonb), public.board_revoke_agent(uuid,text,uuid) from public;
grant execute on function public.board_create_project(text,text,boolean), public.board_register_agent(uuid,text,text), public.board_write(uuid,text,text,jsonb), public.board_revoke_agent(uuid,text,uuid) to anon;
