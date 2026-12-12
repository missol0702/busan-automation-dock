import { NextResponse } from "next/server";
import { demoProjects } from "@/lib/projects";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function headers(prefer?: string) {
  return {
    apikey: key || "",
    Authorization: `Bearer ${key || ""}`,
    "Content-Type": "application/json",
    ...(prefer ? { Prefer: prefer } : {}),
  };
}

export async function GET() {
  if (!url || !key) return NextResponse.json({ projects: demoProjects, source: "demo" });
  const response = await fetch(`${url}/rest/v1/automation_submissions?select=id,title,creator_name,summary,category,tools,github_url,repo_url,demo_url,view_count,created_at,featured&status=eq.approved&order=created_at.desc`, {
    headers: headers(), cache: "no-store",
  });
  if (!response.ok) return NextResponse.json({ projects: demoProjects, source: "fallback" });
  return NextResponse.json({ projects: await response.json(), source: "supabase" });
}

export async function POST(request: Request) {
  if (!url || !key) return NextResponse.json({ error: "데이터베이스 연결을 준비 중입니다." }, { status: 503 });
  let body;
  try {
    const raw=await request.text();
    if(new TextEncoder().encode(raw).length>16000) return NextResponse.json({error:"입력 내용이 너무 큽니다."},{status:413});
    body=JSON.parse(raw);
  } catch {return NextResponse.json({error:"올바른 JSON 내용을 보내주세요."},{status:400});}
  if(!body||typeof body!=="object")return NextResponse.json({error:"입력 내용을 확인해 주세요."},{status:400});
  const required = ["creator_name", "email", "github_url", "title", "summary", "category", "repo_url", "demo_url"];
  const missing=required.filter(field=>typeof body[field]!=="string"||!body[field].trim());
  if(!Array.isArray(body.tools)||body.tools.length===0)missing.push("tools");
  if(body.privacy_consent!==true)missing.push("privacy_consent");
  if(body.public_consent!==true)missing.push("public_consent");
  if (missing.length) {
    return NextResponse.json({ error: "필수 항목과 동의 내용을 확인해 주세요.", missing_fields:missing }, { status: 400 });
  }
  const invalid=Object.entries({creator_name:[1,80],email:[3,180],title:[2,120],summary:[10,300]}).filter(([field,range])=>body[field].trim().length<range[0]||body[field].trim().length>range[1]).map(([field])=>field);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()))invalid.push("email");
  if(!["업무 자동화","고객 관리","교육","콘텐츠","데이터","기타"].includes(body.category))invalid.push("category");
  if(body.tools.length>12||body.tools.some((t:unknown)=>typeof t!=="string"||!t.trim()||t.length>50))invalid.push("tools");
  if(invalid.length)return NextResponse.json({error:"입력 형식과 길이를 확인해 주세요.",invalid_fields:Array.from(new Set(invalid))},{status:400});
  for (const field of ["github_url", "repo_url", "demo_url"]) {
    try {
      const link=new URL(body[field]);
      if(link.protocol!=="https:"||link.username||link.password||body[field].length>500)throw new Error();
      if(field!=="demo_url"&&link.hostname!=="github.com")throw new Error();
    } catch { return NextResponse.json({ error: "HTTPS 링크를 입력해 주세요. GitHub 주소는 github.com이어야 합니다.",invalid_fields:[field] }, { status: 400 }); }
  }
  const payload = {
    creator_name: String(body.creator_name).slice(0, 80),
    email: String(body.email).slice(0, 180),
    github_url: String(body.github_url).slice(0, 500),
    title: String(body.title).slice(0, 120),
    summary: String(body.summary).slice(0, 300),
    category: String(body.category).slice(0, 60),
    tools: Array.isArray(body.tools) ? body.tools.slice(0, 12).map((item: unknown) => String(item).slice(0, 50)) : [],
    repo_url: String(body.repo_url).slice(0, 500),
    demo_url: String(body.demo_url).slice(0, 500),
    privacy_consent: true,
    public_consent: true,
    status: "pending",
  };
  const response = await fetch(`${url}/rest/v1/automation_submissions`, {
    method: "POST", headers: headers("return=minimal"), body: JSON.stringify(payload),
  });
  if (!response.ok) return NextResponse.json({ error: "등록 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
