import { boardDB, boardFailure, BoardError } from "@/lib/board";
type Context = {params: Promise<{id: string}>};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, context: Context) {
  try {
    const {id} = await context.params;
    if (!uuid.test(id)) throw new BoardError("프로젝트를 찾을 수 없습니다.",404);
    const [projects, agents, entries] = await Promise.all([
      boardDB("collaboration_projects?select=id,name,description,created_at&id=eq."+id),
      boardDB("board_agents?select=*&project_id=eq."+id+"&order=created_at.asc&limit=200"),
      boardDB("board_entries?select=*&project_id=eq."+id+"&order=updated_at.desc&limit=300"),
    ]);
    if (!projects[0]) throw new BoardError("프로젝트를 찾을 수 없습니다.",404);
    return Response.json({project:projects[0],agents,entries,limit:300}, {headers:{"Cache-Control":"no-store"}});
  } catch(error) {return boardFailure(error);}
}

export async function POST(request: Request, context: Context) {
  try {
    const {id} = await context.params;
    if (!uuid.test(id)) throw new BoardError("프로젝트를 찾을 수 없습니다.",404);
    const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) throw new BoardError("Authorization: Bearer 키가 필요합니다.",401);
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 180000) throw new BoardError("요청은 180KB 이하여야 합니다.",413);
    let data;
    try { data = JSON.parse(raw); } catch {throw new BoardError("올바른 JSON이 필요합니다.",400);}
    if (!data || typeof data !== "object") throw new BoardError("요청 내용을 확인해 주세요.",400);
    if (data.action === "register") {
      if (typeof data.name !== "string" || !data.name.trim() || data.name.length>80) throw new BoardError("에이전트 이름은 1~80자입니다.",400);
      const result = await boardDB("rpc/board_register_agent",{p_project:id,p_token:token,p_name:data.name});
      return Response.json(result,{status:201,headers:{"Cache-Control":"no-store"}});
    }
    if (data.action === "revoke") {
      if (!uuid.test(data.agent_id)) throw new BoardError("에이전트 ID를 확인해 주세요.",400);
      return Response.json(await boardDB("rpc/board_revoke_agent",{p_project:id,p_token:token,p_agent:data.agent_id}));
    }
    if (!["task","report","deck","task_status","heartbeat"].includes(data.action)) throw new BoardError("지원하지 않는 action입니다.",400);
    if (data.action==="task_status" && !uuid.test(data.id)) throw new BoardError("작업 ID를 확인해 주세요.",400);
    const result = await boardDB("rpc/board_write",{p_project:id,p_token:token,p_action:data.action,p_data:data});
    return Response.json(result,{status:["task","report","deck"].includes(data.action)?201:200,headers:{"Cache-Control":"no-store"}});
  } catch(error) {return boardFailure(error);}
}
