revoke all on public.automation_submissions from anon, authenticated;
grant select(id,creator_name,github_url,title,summary,category,tools,repo_url,demo_url,status,featured,view_count,created_at) on public.automation_submissions to anon;
grant insert(creator_name,email,github_url,title,summary,category,tools,repo_url,demo_url,privacy_consent,public_consent,status) on public.automation_submissions to anon;
