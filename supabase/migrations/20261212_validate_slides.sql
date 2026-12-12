create or replace function public.board_write(p_project uuid,p_token text,p_action text,p_data jsonb)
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
       if jsonb_typeof(slide) is distinct from 'object' or jsonb_typeof(slide->'title') is distinct from 'string' or (slide ? 'body' and jsonb_typeof(slide->'body') is distinct from 'string') or char_length(coalesce(slide->>'title','')) not between 1 and 160 or char_length(coalesce(slide->>'body',''))>5000 then raise exception 'INVALID: slide title or body'; end if;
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


