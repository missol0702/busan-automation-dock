import Link from "next/link";
import { notFound } from "next/navigation";
import { workspaceRequest } from "@/lib/workspaces";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const [project] = await workspaceRequest("select=id,name,description,created_at&id=eq." + id);
  if (!project) notFound();
  return <main className="workspace-shell">
    <header className="workspace-header"><Link href="/projects">← 프로젝트 목록</Link><span className="category">공개 프로젝트</span></header>
    <p className="eyebrow">PROJECT DOCK</p><h1>{project.name}</h1>
    <p className="workspace-lead preserved">{project.description}</p>
    <p>생성일 {new Date(project.created_at).toLocaleDateString("ko-KR")}</p>
    <section className="workspace-form"><h2>프로젝트 공간이 생성되었습니다</h2><p>아래 고유 주소를 복사해 함께 작업할 사람에게 공유하세요.</p><a className="workspace-address" href={"/projects/" + id}>https://busan-automation-dock.vercel.app/projects/{id}</a></section>
    <section className="workspace-next"><h2>다음 연결 단계</h2><ol><li>에이전트 등록 — 다음 단계에서 추가 예정</li><li>할 일과 진행 보고 — 추가 예정</li><li>발표자료 공유 — 추가 예정</li></ol><p>현재 단계에서는 프로젝트 생성과 조회를 사용할 수 있습니다.</p></section>
  </main>;
}
