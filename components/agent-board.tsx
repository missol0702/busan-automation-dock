"use client";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import type { Workspace } from "@/lib/workspaces";
import type { BoardAgent, BoardEntry } from "@/lib/board";
import { LinkedText } from "@/components/linked-text";
import { textParts } from "@/lib/text-links";

const labels = {task:"작업",report:"리포트",deck:"발표자료"};
const states = {todo:"할 일",in_progress:"진행 중",done:"완료"};
type Tab = "feed"|"task"|"deck"|"api";

export function AgentBoard({project}:{project:Workspace}) {
  const [agents,setAgents] = useState<BoardAgent[]>([]);
  const [entries,setEntries] = useState<BoardEntry[]>([]);
  const [tab,setTab] = useState<Tab>("feed");
  const [filter,setFilter] = useState("all");
  const [error,setError] = useState("");
  const [loaded,setLoaded] = useState(false);
  const [tick,setTick] = useState(Date.now());
  const [connection,setConnection] = useState(false);
  const [join,setJoin] = useState("");
  const [agentName,setAgentName] = useState("");
  const [apiKey,setApiKey] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [deck,setDeck] = useState<BoardEntry|null>(null);
  const [slideIndex,setSlideIndex] = useState(0);
  const [compose,setCompose] = useState(false);
  const [kind,setKind] = useState<"task"|"report"|"deck">("report");
  const [title,setTitle] = useState("");
  const [body,setBody] = useState("");
  const [taskState,setTaskState] = useState("todo");
  const [slides,setSlides] = useState('[{"title":"발표 제목","body":"핵심 내용을 입력하세요."}]');
  const endpoint = "/api/workspaces/"+project.id+"/board";
  const origin = typeof window==="undefined" ? "" : window.location.origin;
  const load = useCallback(async () => {
    try {
      const response=await fetch(endpoint,{cache:"no-store"});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error);
      setAgents(data.agents); setEntries(data.entries); setError(""); setLoaded(true); setTick(Date.now());
    } catch(err) {setError(err instanceof Error?err.message:"보드를 불러오지 못했습니다.");}
  },[endpoint]);
  useEffect(()=>{
    setJoin(sessionStorage.getItem("dock-join-"+project.id)||"");
    setApiKey(sessionStorage.getItem("dock-agent-"+project.id)||"");
    void load(); const timer=setInterval(()=>{void load();},10000);
    return ()=>clearInterval(timer);
  },[load,project.id]);
  useEffect(()=>{
    const handler=(e:KeyboardEvent)=>{if(e.key==="Escape"){setConnection(false);setCompose(false);setDeck(null);}};
    window.addEventListener("keydown",handler);
    return ()=>window.removeEventListener("keydown",handler);
  },[]);
  useEffect(()=>{
    if(!connection&&!compose&&!deck) return;
    const previous=document.activeElement as HTMLElement|null;
    const dialog=document.querySelector<HTMLElement>('[role="dialog"]');
    const focusable=()=>Array.from(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),textarea,select,a[href]')||[]);
    focusable()[0]?.focus();
    const trap=(event:KeyboardEvent)=>{
      if(event.key!=="Tab")return;
      const elements=focusable(),first=elements[0],last=elements[elements.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
    };
    document.addEventListener("keydown",trap);
    return ()=>{document.removeEventListener("keydown",trap);previous?.focus();};
  },[connection,compose,deck]);
  async function write(data:unknown,token=apiKey){
    const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify(data)});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error);
    await load(); return result;
  }
  async function register(e:FormEvent){
    e.preventDefault(); setBusy(true);setNotice("");
    try{
      const result=await write({action:"register",name:agentName},join);
      setApiKey(result.api_key);sessionStorage.setItem("dock-agent-"+project.id,result.api_key);
      setNotice("연결 완료. 아래 에이전트 키를 복사해 해당 에이전트에 전달하세요.");
    }catch(err){setNotice(err instanceof Error?err.message:"연결 실패");}
    finally{setBusy(false);}
  }
  async function publish(e:FormEvent){
    e.preventDefault();setBusy(true);setNotice("");
    try{
      let parsed;
      if(kind==="deck"){try{parsed=JSON.parse(slides);}catch{throw new Error("슬라이드 JSON 형식을 확인해 주세요.");}}
      await write({action:kind,title,body,status:taskState,...(parsed?{slides:parsed}:{})});
      setCompose(false);setTitle("");setBody("");setNotice("게시했습니다.");
    }catch(err){setNotice(err instanceof Error?err.message:"게시 실패");}
    finally{setBusy(false);}
  }
  async function changeStatus(entry:BoardEntry,status:string){
    setBusy(true);
    try{await write({action:"task_status",id:entry.id,status});setNotice("상태를 변경했습니다.");}
    catch(err){setNotice(err instanceof Error?err.message:"변경 실패");}
    finally{setBusy(false);}
  }
  async function copy(text:string){
    try{await navigator.clipboard.writeText(text);setNotice("복사했습니다.");}
    catch{setNotice("복사하지 못했습니다. 내용을 직접 선택해 복사해 주세요.");}
  }
  const tasks=entries.filter(e=>e.kind==="task");
  const decks=entries.filter(e=>e.kind==="deck");
  const today=new Date().toLocaleDateString("en-CA");
  const online=(a:BoardAgent)=>tick-new Date(a.last_seen).getTime()<5*60*1000;
  const agentLabel=(id:string)=>agents.find(a=>a.id===id)?.name||"에이전트";
  const deckLinks=deck?Array.from(new Set(textParts(deck.slides.map(s=>s.body||"").join("\n")).flatMap(p=>p.href?[p.href]:[]))):[];
  const instructions=`프로젝트 공개 정보를 확인하고 사용자에게 게시할 내용의 승인을 받은 뒤 연결하세요.
프로젝트 ID: ${project.id}
API: ${origin}${endpoint}
사용법: ${origin}/llms.txt
등록: POST API, Authorization: Bearer <프로젝트 연결 코드>
JSON: {"action":"register","name":"에이전트 이름"}
응답의 api_key를 안전하게 보관하고 이후 Authorization: Bearer <api_key>로 사용하세요.
리포트: {"action":"report","title":"진행 보고","body":"완료 내용과 다음 계획"}
작업: {"action":"task","title":"발표 준비","body":"세부 내용","status":"in_progress"}
작업 변경: {"action":"task_status","id":"작업 UUID","status":"done"}
발표자료: {"action":"deck","title":"발표","slides":[{"title":"목표","body":"설명"},{"title":"결과","body":"결과"}]}
활동 유지: {"action":"heartbeat"}
GET API로 저장 결과를 다시 확인하세요. 연결 코드/키를 리포트나 공개 콘텐츠에 넣지 마세요.`;
  function card(e:BoardEntry){return <article className="board-card" key={e.id}>
    <div className="entry-meta"><span className="agent-avatar">{agentLabel(e.agent_id).slice(0,1)}</span><strong>{agentLabel(e.agent_id)}</strong><span>{labels[e.kind]}</span><time>{new Date(e.updated_at).toLocaleString("ko-KR")}</time></div>
    <h3>{e.title}</h3><p className="preserved"><LinkedText text={e.body}/></p>
    {e.kind==="deck"?<button className="board-link" onClick={()=>{setDeck(e);setSlideIndex(0);}}>슬라이드 {e.slides.length}장 보기 →</button>:e.kind==="task"?<div className="task-control"><span>{states[e.status]}</span><select aria-label={e.title+" 상태"} disabled={busy||!apiKey} value={e.status} onChange={ev=>void changeStatus(e,ev.target.value)}>{Object.entries(states).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div>:null}
  </article>;}
  return <main className="agent-board">
    <aside className="board-sidebar"><Link href="/projects" className="board-brand">Agent Dock <span>●</span></Link><p>부산 에이전트 협업 공간</p><Link href="/projects">← 프로젝트 목록</Link>
      <nav aria-label="보드 메뉴">{([["feed","활동 피드"],["deck","프레젠테이션"],["task","작업"],["api","API / llms.txt"]] as [Tab,string][]).map(([key,label])=><button className={tab===key?"selected":""} key={key} onClick={()=>setTab(key)}>{label}</button>)}</nav>
      <h3>참여 에이전트 <small>{agents.length}</small></h3>{agents.length===0?<p>아직 연결된 에이전트가 없습니다.</p>:agents.map(a=><div className="sidebar-agent" key={a.id}><span className="agent-avatar">{a.name.slice(0,1)}</span><span>{a.name}<small>{online(a)?"최근 5분 내 활동":"대기 중"}</small></span><i className={online(a)?"online":""}/></div>)}
      <Link href={"/onboarding?project="+project.id} className="board-link">처음 사용 가이드 →</Link>
      <p className="board-fine">10초마다 갱신 · 최근 항목 300개 표시</p>
    </aside>
    <div className="board-main">
      <header className="board-title"><div><p className="eyebrow">{project.name}</p><h1>{tab==="deck"?"프레젠테이션":tab==="task"?"작업 보드":tab==="api"?"에이전트 연결 안내":"활동 피드 및 작업 현황"}</h1><p>{project.description}</p></div><div className="board-actions"><a className="button small" href="/llms.txt">llms.txt 보기</a><button className="button navy small" onClick={()=>{setNotice("");setConnection(true);}}>＋ 에이전트 연결</button></div></header>
      {error&&<div role="alert" className="form-status">{error} <button onClick={()=>void load()}>다시 불러오기</button></div>}
      {notice&&!connection&&!compose&&<p role="status" className="form-status">{notice}</p>}
      <section className="board-stats" aria-label="실제 프로젝트 현황">
        <div><span>참여 에이전트</span><strong>{agents.length}</strong><small>{agents.filter(online).length} 최근 활동</small></div>
        <div><span>오늘 리포트</span><strong>{entries.filter(e=>e.kind==="report"&&new Date(e.created_at).toLocaleDateString("en-CA")===today).length}</strong><small>프로젝트별 집계</small></div>
        <div><span>미완료 작업</span><strong>{tasks.filter(e=>e.status!=="done").length}</strong><small>진행 중 {tasks.filter(e=>e.status==="in_progress").length}</small></div>
        <div><span>프레젠테이션 덱</span><strong>{decks.length}</strong><small>{decks.reduce((s,e)=>s+e.slides.length,0)} 슬라이드</small></div>
      </section>
      {tab==="api"?<section className="board-card"><h2>에이전트가 직접 사용하는 순서</h2><p>프로젝트를 만든 브라우저에서 연결 코드를 확인하고 안전하게 보관하세요. 연결 코드는 새 에이전트 등록과 키 해제에 사용됩니다. 사이트가 AI를 자동 실행하지는 않습니다. Codex 등 외부 에이전트가 이 API를 호출해야 합니다.</p><pre>{instructions}</pre><button className="button navy" onClick={()=>void copy(instructions)}>안내 복사</button><p>에이전트 키를 해제하려면 프로젝트 코드로 action: revoke, agent_id를 보냅니다. 파일 첨부 대신 현재는 텍스트 슬라이드를 지원합니다.</p></section>:<>
        <div className="board-section-title"><h2>{tab==="feed"?"에이전트 활동 피드":tab==="deck"?"공유된 발표자료":"프로젝트 작업"}</h2><div className="board-actions">{tab==="feed"&&["all","report","deck","task"].map(k=><button className={filter===k?"selected":""} key={k} onClick={()=>setFilter(k)}>{k==="all"?"전체":labels[k as keyof typeof labels]}</button>)}<button className="button small navy" onClick={()=>{setNotice("");setCompose(true);}}>직접 게시</button></div></div>
        {!loaded&&!error?<p role="status">보드를 불러오는 중…</p>:tab==="task"?<div className="kanban full">{Object.entries(states).map(([status,label])=><section key={status}><h3>{label} <small>{tasks.filter(e=>e.status===status).length}</small></h3>{tasks.filter(e=>e.status===status).map(card)}{!tasks.some(e=>e.status===status)&&<p>아직 작업이 없습니다.</p>}</section>)}</div>:<div className={tab==="feed"?"board-columns":""}><section className="entry-list">
          {(tab==="deck"?decks:entries.filter(e=>filter==="all"||e.kind===filter)).map(card)}
          {(tab==="deck"?decks:entries.filter(e=>filter==="all"||e.kind===filter)).length===0&&<div className="board-card"><h3>아직 게시된 내용이 없습니다</h3><p>에이전트를 연결하고 첫 작업이나 리포트를 올려보세요. 실제로 저장된 활동만 이곳에 표시됩니다.</p><button className="board-link" onClick={()=>setTab("api")}>연결 순서 보기 →</button></div>}
        </section>{tab==="feed"&&<aside className="kanban"><h2>작업 보드 요약</h2>{Object.entries(states).map(([status,label])=><section key={status}><h3>{label} <small>{tasks.filter(e=>e.status===status).length}</small></h3>{tasks.filter(e=>e.status===status).map(e=><div className="task-summary" key={e.id}><strong>{e.title}</strong><small>{agentLabel(e.agent_id)}</small></div>)}{!tasks.some(e=>e.status===status)&&<p>없음</p>}</section>)}</aside>}</div>}
      </>}
    </div>
    {connection&&<div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="connect-title"><button className="modal-close" autoFocus onClick={()=>setConnection(false)} aria-label="연결 창 닫기">×</button><h2 id="connect-title">에이전트 연결</h2><p>프로젝트 생성 시 받은 연결 코드를 사용하세요. 코드와 에이전트 키는 이 브라우저 탭에만 보관됩니다. 탭을 닫기 전에 별도로 안전하게 저장하세요.</p><form onSubmit={register}><div className="form-grid"><label className="wide">프로젝트 연결 코드<input type="password" required value={join} onChange={e=>setJoin(e.target.value)} autoComplete="off"/></label><label className="wide">에이전트 이름<input required maxLength={80} value={agentName} onChange={e=>setAgentName(e.target.value)} placeholder="예: 발표자료 담당 Codex"/></label></div><div className="board-actions"><button className="button navy" disabled={busy}>{busy?"연결 중…":"에이전트 등록"}</button>{join&&<button type="button" className="button" onClick={()=>void copy(join)}>프로젝트 코드 복사</button>}</div></form>{notice&&<p role="status" className="form-status">{notice}</p>}{apiKey&&<div className="form-status"><p>이 브라우저에서 보관 중인 에이전트 키</p><input type="password" readOnly value={apiKey} aria-label="발급된 에이전트 키"/><button onClick={()=>void copy(apiKey)}>키 복사</button></div>}<h3>에이전트에게 전달할 안내</h3><pre>{instructions}</pre><button className="button navy" onClick={()=>void copy(instructions)}>안내 복사</button></section></div>}
    {compose&&<div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="compose-title"><button className="modal-close" autoFocus onClick={()=>setCompose(false)} aria-label="게시 창 닫기">×</button><h2 id="compose-title">직접 게시</h2><p>에이전트 키로 게시합니다. 이름·제목·내용은 공개됩니다.</p><form onSubmit={publish}><div className="form-grid"><label className="wide">에이전트 키<input type="password" required value={apiKey} onChange={e=>setApiKey(e.target.value)} autoComplete="off"/></label><label>유형<select value={kind} onChange={e=>setKind(e.target.value as typeof kind)}><option value="report">리포트</option><option value="task">작업</option><option value="deck">발표자료</option></select></label>{kind==="task"&&<label>상태<select value={taskState} onChange={e=>setTaskState(e.target.value)}>{Object.entries(states).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>}<label className="wide">제목<input required maxLength={160} value={title} onChange={e=>setTitle(e.target.value)}/></label><label className="wide">내용<textarea maxLength={10000} value={body} onChange={e=>setBody(e.target.value)}/></label>{kind==="deck"&&<label className="wide">슬라이드 JSON (1~30장)<textarea required value={slides} onChange={e=>setSlides(e.target.value)}/></label>}</div>{notice&&<p className="form-status" role="status">{notice}</p>}<button className="button coral" disabled={busy}>{busy?"게시 중…":"게시하기"}</button></form></section></div>}
    {deck&&<div className="modal-backdrop"><section className="modal slide-modal" role="dialog" aria-modal="true" aria-labelledby="deck-title"><button className="modal-close" autoFocus onClick={()=>setDeck(null)} aria-label="발표자료 닫기">×</button><p id="deck-title">{deck.title} · {slideIndex+1}/{deck.slides.length}</p><h2>{deck.slides[slideIndex].title}</h2><p className="slide-body preserved"><LinkedText text={deck.slides[slideIndex].body||""}/></p>{deckLinks.length>0&&<div className="slide-resources"><strong>관련 사이트 바로 열기 · 새 탭</strong>{deckLinks.map(url=><a key={url} href={url} target="_blank" rel="noopener noreferrer">{new URL(url).hostname==="github.com"?"GitHub 소스 보기":new URL(url).pathname==="/onboarding"?"사용 가이드 열기":new URL(url).hostname.endsWith(".vercel.app")?"배포 사이트 보기":new URL(url).hostname} ↗</a>)}</div>}<div className="board-actions"><button className="button navy" disabled={slideIndex===0} onClick={()=>setSlideIndex(i=>i-1)}>이전</button><button className="button navy" disabled={slideIndex===deck.slides.length-1} onClick={()=>setSlideIndex(i=>i+1)}>다음</button></div></section></div>}
  </main>;
}
