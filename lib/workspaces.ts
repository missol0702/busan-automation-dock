export type Workspace = { id: string; name: string; description: string; created_at: string };

export async function workspaceRequest(query: string, init?: RequestInit) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("프로젝트 저장소 연결을 준비 중입니다.");
  const response = await fetch(`${url}/rest/v1/collaboration_projects?${query}`, {
    ...init,
    headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=representation" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("프로젝트 저장소에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  return await response.json() as Workspace[];
}
