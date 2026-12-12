"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { demoProjects, Project } from "@/lib/projects";

const categories = ["전체", "업무 자동화", "고객 관리", "교육", "콘텐츠", "데이터", "기타"];

type FormState = {
  creator_name: string;
  email: string;
  github_url: string;
  title: string;
  summary: string;
  category: string;
  tools: string;
  repo_url: string;
  demo_url: string;
  privacy_consent: boolean;
  public_consent: boolean;
};

const initialForm: FormState = {
  creator_name: "",
  email: "",
  github_url: "",
  title: "",
  summary: "",
  category: "업무 자동화",
  tools: "",
  repo_url: "",
  demo_url: "",
  privacy_consent: false,
  public_consent: false,
};

export function Platform() {
  const [projects, setProjects] = useState<Project[]>(demoProjects);
  const [isDemo, setIsDemo] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("전체");
  const [sort, setSort] = useState("recent");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(initialForm);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/projects")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => {
        if (data.projects?.length) {
          setProjects(data.projects);
          setIsDemo(false);
        }
      })
      .catch(() => undefined);
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return projects
      .filter((project) => category === "전체" || project.category === category)
      .filter((project) => !normalized || [project.title, project.summary, project.creator_name, ...project.tools].join(" ").toLowerCase().includes(normalized))
      .sort((a, b) => sort === "views" ? b.view_count - a.view_count : +new Date(b.created_at) - +new Date(a.created_at));
  }, [projects, query, category, sort]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setStatus("");
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, tools: form.tools.split(",").map((item) => item.trim()).filter(Boolean) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "등록하지 못했습니다.");
      setStatus("접수가 완료되었습니다. 운영자 검토 후 공개됩니다.");
      setForm(initialForm);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <header className="site-header">
        <a href="#top" className="brand" aria-label="홈으로">
          <span className="brand-mark"><i /><i /><i /></span>
          <span>BUSAN<br /><strong>AUTOMATION DOCK</strong></span>
        </a>
        <nav aria-label="주요 메뉴">
          <Link href="/onboarding">처음 사용 가이드</Link>
          <Link href="/projects">프로젝트 공간</Link>
          <a href="#projects">자동화 둘러보기</a>
          <a href="#guide">녹화 가이드</a>
          <button className="button coral small" onClick={() => setModalOpen(true)}>프로그램 등록</button>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="harbor-lines" aria-hidden="true"><span /><span /><span /></div>
        <div className="hero-copy">
          <p className="eyebrow light">BUSAN · OPEN AUTOMATION PLATFORM</p>
          <h1>당신의 자동화를<br /><em>부산에서 출항</em>시키세요.</h1>
          <p className="hero-description">수강생이 직접 만든 자동화 프로그램을 기록하고, 시연하고, 다음 사람의 아이디어가 되도록 공유하는 열린 도크입니다.</p>
          <div className="hero-actions">
            <Link className="button coral" href="/projects">프로젝트 만들기 ↗</Link>
            <a className="button coral" href="#projects">자동화 둘러보기 <span>↘</span></a>
            <button className="button ghost" onClick={() => setModalOpen(true)}>내 프로그램 등록하기</button>
          </div>
        </div>
        <div className="hero-stats" aria-label="플랫폼 현황">
          <div><strong>{projects.length.toString().padStart(2, "0")}</strong><span>공개된 자동화</span></div>
          <div><strong>{new Set(projects.map((p) => p.creator_name)).size.toString().padStart(2, "0")}</strong><span>참여 메이커</span></div>
          <div><strong>{projects.reduce((sum, p) => sum + p.view_count, 0).toLocaleString()}</strong><span>누적 탐색</span></div>
        </div>
        <div className="port-label">35° 10′ N<br />129° 04′ E</div>
      </section>

      <section className="projects section" id="projects">
        <div className="section-heading">
          <div><p className="eyebrow">AUTOMATION HARBOR</p><h2>지금 도착한 자동화</h2></div>
          <p>다른 수강생의 문제 해결법을 살펴보고<br />내 워크플로에 새로운 항로를 더해보세요.</p>
        </div>

        <div className="finder">
          <label className="search"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="프로그램, 도구, 만든 사람 검색" /></label>
          <div className="chips" aria-label="카테고리 필터">
            {categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <select aria-label="정렬" value={sort} onChange={(e) => setSort(e.target.value)}><option value="recent">최신순</option><option value="views">조회순</option></select>
        </div>

        <div className="project-grid">
          {isDemo && <p className="demo-note"><strong>예시 항로</strong> 아직 승인된 제출물이 없어 샘플 자동화를 보여드리고 있습니다. 첫 프로그램이 승인되면 실제 목록으로 교체됩니다.</p>}
          {filtered.map((project, index) => (
            <article className={`project-card ${project.featured ? "featured" : ""}`} key={project.id}>
              <div className="card-top"><span className="index">{String(index + 1).padStart(2, "0")}</span><span className="category">{project.category}</span>{project.featured && <span className="signal">추천 항로</span>}</div>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <div className="tools">{project.tools.map((tool) => <span key={tool}>{tool}</span>)}</div>
              <div className="card-bottom">
                <div><small>MADE BY</small><strong>{project.creator_name}</strong></div>
                {!isDemo && <div className="card-links"><a href={project.repo_url} target="_blank" rel="noreferrer" aria-label="GitHub 저장소">GH</a><a href={project.demo_url} target="_blank" rel="noreferrer" aria-label="시연 영상">▶</a></div>}
              </div>
            </article>
          ))}
          {!filtered.length && <p className="empty">조건에 맞는 자동화가 없습니다. 다른 검색어를 입력해 보세요.</p>}
        </div>
      </section>

      <section className="guide section" id="guide">
        <div className="guide-intro">
          <p className="eyebrow light">RECORDING GUIDE · 1–3 MIN</p>
          <h2>좋은 자동화는<br />짧은 시연으로<br /><em>더 멀리 갑니다.</em></h2>
          <p>완벽하게 편집할 필요는 없습니다. 문제와 실행, 결과가 보이면 충분해요.</p>
        </div>
        <ol className="guide-steps">
          <li><span>01</span><div><strong>문제를 한 문장으로</strong><p>“매일 반복되는 예약 정리가 번거로웠어요”처럼 시작하세요.</p></div></li>
          <li><span>02</span><div><strong>자동화를 직접 실행</strong><p>입력부터 도구가 움직이는 과정까지 화면을 천천히 보여주세요.</p></div></li>
          <li><span>03</span><div><strong>결과를 눈에 보이게</strong><p>전과 후, 줄어든 시간, 만들어진 결과물을 보여주세요.</p></div></li>
          <li><span>04</span><div><strong>영상 링크로 공유</strong><p>YouTube 일부 공개 또는 Drive 공개 링크를 등록하세요.</p></div></li>
        </ol>
      </section>

      <section className="section" id="reference-videos">
        <p className="eyebrow">LEARNING REFERENCES</p><h2>학습용 참고 영상</h2>
        <p>수강생 제출 영상과 구분되는 외부 제작자의 안내 영상입니다. 제목·설명과 공식 채널 정보를 기준으로 선정했습니다. 영어 영상이며 자막 설정을 활용해 주세요.</p>
        <div className="video-resources">
          <a href="https://www.youtube.com/watch?v=0BzaIm7Fwyo" target="_blank" rel="noreferrer"><strong>자동화 실행과 결과를 어떻게 보여줄까요?</strong>n8n 공식 · Build your first workflow<small>워크플로 생성 → 테스트 → 결과 저장을 참고하세요. 실제 제출물은 1~3분으로 간추립니다. ↗</small></a>
          <a href="https://www.youtube.com/watch?v=tlu5e0TxSzo" target="_blank" rel="noreferrer"><strong>만든 프로그램을 GitHub에 올리는 방법</strong>GitHub 공식 · How to upload files and folders to GitHub<small>00:19 웹 화면 업로드 · 01:17 터미널로 프로젝트 올리기 ↗</small></a>
        </div>
      </section>

      <section className="submit-cta section">
        <p className="eyebrow">READY TO DEPART?</p>
        <h2>당신의 자동화가<br />누군가의 다음 출발점이 됩니다.</h2>
        <button className="button navy" onClick={() => setModalOpen(true)}>프로그램 등록 시작하기 <span>↗</span></button>
        <p className="privacy-note">로그인 없이 등록 · 검토 후 공개 · 이메일은 공개되지 않음</p>
      </section>

      <footer>
        <div className="brand footer-brand"><span className="brand-mark"><i /><i /><i /></span><span>BUSAN<br /><strong>AUTOMATION DOCK</strong></span></div>
        <p>사람과 자동화가 만나는 부산의 열린 부두.</p>
        <div><a href="/llms.txt">llms.txt</a><a href="/agents.txt">agents.txt</a><a href="/api/projects">JSON API</a><Link href="/privacy">개인정보 안내</Link></div>
      </footer>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="submit-title">
            <button className="modal-close" onClick={() => setModalOpen(false)} aria-label="닫기">×</button>
            <p className="eyebrow">PROGRAM SUBMISSION</p>
            <h2 id="submit-title">자동화 프로그램 등록</h2>
            <p className="form-lead">등록 내용은 검토 후 공개됩니다. <strong>비밀번호, API 키, 고객 개인정보는 절대 입력하지 마세요.</strong></p>
            <form onSubmit={submit}>
              <div className="form-grid">
                <label>만든 사람 이름*<input required value={form.creator_name} onChange={(e) => update("creator_name", e.target.value)} /></label>
                <label>연락용 이메일*<input required type="email" value={form.email} onChange={(e) => update("email", e.target.value)} /><small>공개되지 않습니다.</small></label>
                <label>GitHub 프로필 주소*<input required type="url" placeholder="https://github.com/..." value={form.github_url} onChange={(e) => update("github_url", e.target.value)} /></label>
                <label>카테고리*<select value={form.category} onChange={(e) => update("category", e.target.value)}>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label>
                <label className="wide">프로그램 제목*<input required minLength={2} maxLength={120} value={form.title} onChange={(e) => update("title", e.target.value)} /></label>
                <label className="wide">한 줄 설명*<textarea required minLength={10} maxLength={300} value={form.summary} onChange={(e) => update("summary", e.target.value)} /></label>
                <label className="wide">사용 도구*<input required placeholder="n8n, Notion, OpenAI (쉼표로 구분)" value={form.tools} onChange={(e) => update("tools", e.target.value)} /></label>
                <label>GitHub 저장소 주소*<input required type="url" value={form.repo_url} onChange={(e) => update("repo_url", e.target.value)} /></label>
                <label>시연 영상 주소*<input required type="url" value={form.demo_url} onChange={(e) => update("demo_url", e.target.value)} /></label>
              </div>
              <label className="check"><input type="checkbox" required checked={form.privacy_consent} onChange={(e) => update("privacy_consent", e.target.checked)} /><span>개인정보 수집 및 운영 연락에 동의합니다.</span></label>
              <label className="check"><input type="checkbox" required checked={form.public_consent} onChange={(e) => update("public_consent", e.target.checked)} /><span>이름과 프로그램 정보, 공개 링크가 사이트에 게시되는 것에 동의합니다.</span></label>
              {status && <p className="form-status" role="status">{status}</p>}
              <button className="button coral submit-button" disabled={loading}>{loading ? "접수 중…" : "검토 요청 보내기"}</button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
