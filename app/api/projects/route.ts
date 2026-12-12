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
  const body = await request.json();
  const required = ["creator_name", "email", "github_url", "title", "summary", "category", "repo_url", "demo_url"];
  if (required.some((field) => !String(body[field] || "").trim()) || !body.privacy_consent || !body.public_consent) {
    return NextResponse.json({ error: "필수 항목과 동의 내용을 확인해 주세요." }, { status: 400 });
  }
  for (const field of ["github_url", "repo_url", "demo_url"]) {
    try { new URL(body[field]); } catch { return NextResponse.json({ error: "링크 주소 형식을 확인해 주세요." }, { status: 400 }); }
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
