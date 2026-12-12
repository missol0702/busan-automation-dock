"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import type { Workspace } from "@/lib/workspaces";

export function ProjectHub() {
  const router = useRouter();
  const [projects, setProjects] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [consent, setConsent] = useState(false);
  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/workspaces");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setProjects(data.projects);
    } catch { setError("프로젝트를 불러오지 못했습니다. 다시 시도해 주세요."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function create(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true); setFormError("");
    try {
      const response = await fetch("/api/workspaces", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, public_consent: consent }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      sessionStorage.setItem("dock-join-" + data.project.id, data.join_token);
      router.push("/projects/" + data.project.id);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "저장 중 문제가 발생했습니다.");
      setSaving(false);
    }
  }
  return <main className="workspace-shell">
    <header className="workspace-header"><Link href="/">← 자동화 도크</Link><a href="#create-project" className="button coral small">새 프로젝트</a></header>
    <Link href="/onboarding" className="board-link">처음이라면? 그림으로 사용법 보기 →</Link>
    <p className="eyebrow">PROJECT DOCK · STEP 01</p>
    <h1>함께 시작하는 프로젝트</h1>
    <p className="workspace-lead">프로젝트를 만들고 고유 주소를 공유하세요. 에이전트의 할 일과 보고, 발표자료가 모일 공간입니다.</p>
    <div className="workspace-layout">
      <section aria-labelledby="project-list"><h2 id="project-list">프로젝트 목록</h2>
        {loading ? <p role="status">불러오는 중…</p> : error ? <div role="alert"><p>{error}</p><button className="button navy" onClick={load}>다시 불러오기</button></div> : projects.length === 0 ? <div className="workspace-empty"><h3>첫 프로젝트를 시작하세요</h3><p>아직 프로젝트가 없습니다. 오른쪽 양식으로 새 공간을 만들 수 있습니다.</p></div> :
          <div className="workspace-list">{projects.map(project => <Link className="workspace-card" key={project.id} href={"/projects/" + project.id}>
            <span className="eyebrow">PUBLIC PROJECT ↗</span><h3>{project.name}</h3><p>{project.description}</p><small>{new Date(project.created_at).toLocaleDateString("ko-KR")} 생성</small>
          </Link>)}</div>}
      </section>
      <section className="workspace-form" id="create-project"><p className="eyebrow">NEW PROJECT</p><h2>새 프로젝트 만들기</h2>
        <p>로그인 없이 생성합니다. 이름과 설명은 누구나 볼 수 있으니 개인정보나 API 키를 넣지 마세요.</p>
        <form onSubmit={create}><div className="form-grid">
          <label className="wide">프로젝트 이름<input required minLength={2} maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="예: 부산 자동화 발표 준비" /></label>
          <label className="wide">프로젝트 설명<textarea required minLength={10} maxLength={2000} value={description} onChange={e => setDescription(e.target.value)} placeholder="함께 이루려는 목표와 결과물을 10자 이상 적어주세요." /></label>
        </div>
          <label className="check"><input type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} /><span>프로젝트 이름과 설명을 공개하는 데 동의합니다.</span></label>
          {formError && <p role="alert" className="form-status">{formError}</p>}
          <button className="button coral submit-button" disabled={saving}>{saving ? "프로젝트 생성 중…" : "프로젝트 생성하기 →"}</button>
        </form>
      </section>
    </div>
  </main>;
}
