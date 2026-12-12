export type BoardAgent = { id: string; project_id: string; name: string; last_seen: string; created_at: string };
export type BoardEntry = { id: string; project_id: string; agent_id: string; kind: "task" | "report" | "deck"; title: string; body: string; status: "todo" | "in_progress" | "done"; slides: {title: string; body?: string}[]; created_at: string; updated_at: string };
export class BoardError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
export async function boardDB(path: string, body?: unknown) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new BoardError("저장소 연결을 준비 중입니다.", 503);
  const response = await fetch(url + "/rest/v1/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const message = String(error.message || "");
    if (message.startsWith("AUTH:")) throw new BoardError("연결 코드 또는 에이전트 키가 올바르지 않습니다.", 401);
    if (message.startsWith("FORBIDDEN:")) throw new BoardError("자신이 등록한 작업만 변경할 수 있습니다.", 403);
    if (message.startsWith("INVALID:") || error.code?.startsWith("22") || error.code?.startsWith("23")) throw new BoardError("입력 형식과 길이를 확인해 주세요.", 400);
    throw new BoardError("저장소 요청을 처리하지 못했습니다.", 503);
  }
  return response.json();
}
export function boardFailure(error: unknown) {
  return Response.json({ error: error instanceof BoardError ? error.message : "요청을 처리하지 못했습니다." }, { status: error instanceof BoardError ? error.status : 503, headers: {"Cache-Control":"no-store"} });
}
