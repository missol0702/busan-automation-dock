import { workspaceRequest } from "@/lib/workspaces";

export async function GET() {
  try {
    const projects = await workspaceRequest("select=id,name,description,created_at&order=created_at.desc&limit=100");
    return Response.json({ projects });
  } catch {
    return Response.json({ error: "프로젝트 목록을 불러오지 못했습니다." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  let body;
  try {
    if (new TextEncoder().encode(await request.clone().text()).length > 12000) return Response.json({ error: "입력 내용이 너무 큽니다." }, { status: 413 });
    body = await request.json();
  } catch {
    return Response.json({ error: "올바른 JSON 내용을 보내주세요." }, { status: 400 });
  }
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  if (name.length < 2 || name.length > 100 || description.length < 10 || description.length > 2000 || body?.public_consent !== true) {
    return Response.json({ error: "이름 2~100자, 설명 10~2,000자와 공개 동의를 확인해 주세요." }, { status: 400 });
  }
  try {
    const [project] = await workspaceRequest("select=id,name,description,created_at", {
      method: "POST", body: JSON.stringify({ name, description, public_consent: true }),
    });
    return Response.json({ project }, { status: 201 });
  } catch {
    return Response.json({ error: "저장하지 못했습니다. 입력 내용은 유지됩니다. 다시 시도해 주세요." }, { status: 503 });
  }
}
