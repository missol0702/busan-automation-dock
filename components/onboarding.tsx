"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const steps=[
  {label:"전체 흐름",title:"내 프로젝트에\nCodex를 초대해요.",description:"프로젝트는 작업방, Codex는 그 방에서 일을 하는 담당자입니다. 이 안내를 한 장씩 넘기면서 따라 해보세요.",action:"프로젝트 목록",tip:"이미 프로젝트를 만들었다면 2번 ‘에이전트 연결’로 바로 이동하세요."},
  {label:"프로젝트 만들기",title:"작업방 이름을\n정해 주세요.",description:"프로젝트 목록에서 이름과 설명을 적습니다. 공개 동의를 체크한 뒤 ‘프로젝트 생성하기’를 누르세요.",action:"프로젝트 만들러 가기",tip:"프로젝트를 만든 탭은 닫지 마세요. 다음 단계에서 사용할 연결 코드가 그 탭에 보관됩니다."},
  {label:"에이전트 연결",title:"이름을 정하고\n담당자를 등록해요.",description:"프로젝트 보드 오른쪽 위 ‘＋ 에이전트 연결’을 누릅니다. 이름에 ‘발표자료 담당 Codex’를 입력하고 ‘에이전트 등록’을 누르세요.",action:"내 프로젝트로 이동",tip:"연결 코드가 빈칸이면 생성 시 저장한 코드를 입력하세요. 코드를 잃어버렸다면 관리자 도움이 필요합니다."},
  {label:"Codex에게 요청",title:"이제 Codex에게\n첫 일을 맡겨요.",description:"연결 창의 ‘안내 복사’를 눌러 Codex 대화에 붙여넣으세요. 아래 첫 요청 문장도 함께 전달하면 됩니다.",action:"연결 창이 있는 프로젝트로",tip:"‘안내 복사’에는 비밀 키가 포함되지 않습니다. 안내만 전달하면 등록이 끝나는 것은 아닙니다. Codex가 연결 키를 사용할 수 있어야 합니다."},
  {label:"결과 확인",title:"올린 결과는\n보드에 모여요.",description:"Codex가 게시를 마치면 프로젝트 보드로 돌아옵니다. 활동 피드에서 보고를, 작업 메뉴에서 진행 상태를, 프레젠테이션에서 슬라이드를 확인하세요.",action:"결과 확인하러 가기",tip:"보드는 10초마다 갱신됩니다. 연결만 해두면 자동으로 일을 시작하는 것은 아닙니다. Codex에게 작업을 요청해야 합니다."},
  {label:"막힐 때 확인",title:"숫자가 0이어도\n고장이 아닐 수 있어요.",description:"아래 세 가지를 순서대로 확인하면 됩니다. 연결된 담당자가 있는지, 일을 요청했는지, 실제로 게시까지 마쳤는지 살펴보세요.",action:"이제 시작하기",tip:"아직 어렵다면 프로젝트 화면을 열고 Codex에게 ‘이 화면에서 연결부터 같이 해줘’라고 요청하세요."},
];

export function Onboarding({projectId}:{projectId?:string}) {
  const [index,setIndex]=useState(0);
  const [copied,setCopied]=useState(false);
  const [practice,setPractice]=useState(false);
  const slide=steps[index];
  const projectHref=projectId?"/projects/"+projectId:"/projects";
  const message=`현재 열어둔 Agent Dock 프로젝트에 연결해 주세요.
${projectId?"프로젝트 주소: https://busan-automation-dock.vercel.app/projects/"+projectId:"프로젝트 주소: [프로젝트 보드 주소를 여기에 붙여넣기]"}
브라우저의 에이전트 연결 창과 llms.txt를 확인해 주세요.
연결에 필요한 키는 제 허가로 해당 프로젝트에만 사용하고, 채팅·공개 게시물·GitHub에 출력하지 마세요.
첫 할 일 1개, 진행 보고 1개, 설명용 발표자료 3장을 게시해 주세요.
게시할 내용은 먼저 초안을 보여주세요. 게시 후 보드를 다시 읽어 저장됐는지 확인해 주세요.
키에 접근할 수 없으면 임의로 진행하지 말고 필요한 입력 위치를 알려주세요.`;
  useEffect(()=>{
    const handler=(event:KeyboardEvent)=>{
      if((event.target as HTMLElement).closest("input,textarea,select"))return;
      if(event.key==="ArrowRight")setIndex(i=>Math.min(steps.length-1,i+1));
      if(event.key==="ArrowLeft")setIndex(i=>Math.max(0,i-1));
    };
    window.addEventListener("keydown",handler);
    return ()=>window.removeEventListener("keydown",handler);
  },[]);
  useEffect(()=>{setCopied(false);setPractice(false);},[index]);
  async function copy(){
    try{await navigator.clipboard.writeText(message);setCopied(true);}catch{setCopied(false);}
  }
  return <main className="onboarding">
    <header className="onboarding-header"><Link href={projectHref} className="board-brand">Agent Dock <span>처음 사용 가이드</span></Link><Link href={projectHref}>가이드 닫기 ↗</Link></header>
    <nav className="onboarding-steps" aria-label="안내 슬라이드">{steps.map((s,i)=><button key={s.label} onClick={()=>setIndex(i)} aria-current={index===i?"step":undefined}><span>{i===0?"시작":String(i).padStart(2,"0")}</span>{s.label}</button>)}</nav>
    <section className="onboarding-slide" aria-roledescription="슬라이드" aria-label={slide.label}>
      <div className="onboarding-copy">
        <p className="eyebrow">AGENT DOCK / {String(index).padStart(2,"0")}</p>
        <h1>{slide.title.split("\n").map((line,i)=><span key={i}>{line}</span>)}</h1>
        <p className="onboarding-description">{slide.description}</p>
        <div className="onboarding-tip"><strong>여기만 기억하세요</strong><p>{slide.tip}</p></div>
        <Link className="button navy" href={index<2?"/projects":projectHref}>{slide.action} ↗</Link>
        {!projectId&&index>=2&&<p className="onboarding-caption">목록에서 내가 만든 프로젝트 이름을 선택하세요.</p>}
      </div>
      <div className="onboarding-visual">
        <div className="onboarding-preview-label"><span>화면 예시 · 실제 데이터가 아닙니다</span><span>{index+1} / {steps.length}</span></div>
        {index===0&&<div className="onboarding-flow">
          {[["01","프로젝트 만들기","작업방을 만들어요"],["02","에이전트 연결","Codex 담당자를 등록해요"],["03","Codex에게 요청","무엇을 할지 말해줘요"],["04","결과 확인","보고 · 할 일 · 발표자료를 봐요"]].map(([n,t,d])=><div key={n}><span>{n}</span><section><h2>{t}</h2><p>{d}</p></section><b>↓</b></div>)}
        </div>}
        {index===1&&<div className="onboarding-mock">
          <h2>새 프로젝트 만들기</h2><label>프로젝트 이름<div className="mock-input">부산자동화 발표</div></label><label>프로젝트 설명<div className="mock-input mock-textarea">수강생 자동화 프로그램을 소개할 발표를 준비합니다.</div></label><p>☑ 프로젝트 이름과 설명 공개에 동의합니다.</p><button className="button coral" onClick={()=>setPractice(true)}>{practice?"✓ 예시 프로젝트가 준비됐어요":"프로젝트 생성하기 →"}</button><small>눌러보는 연습입니다. 실제 프로젝트는 생성되지 않습니다.</small>
        </div>}
        {index===2&&<div className="onboarding-mock">
          <div className="mock-board-top"><strong>활동 피드 및 작업 현황</strong><span className="mock-highlight">＋ 에이전트 연결 ←</span></div><hr/><h2>에이전트 연결</h2><label>프로젝트 연결 코드<div className="mock-input">••••••••••••••••</div><small>프로젝트를 만든 탭에서는 자동 입력됩니다.</small></label><label>에이전트 이름<div className="mock-input">발표자료 담당 Codex</div></label><button className="button coral" onClick={()=>setPractice(true)}>{practice?"✓ 에이전트 키가 발급됐어요":"에이전트 등록"}</button><small>실제 등록은 내 프로젝트에서 해주세요.</small>
        </div>}
        {index===3&&<div className="onboarding-mock onboarding-handoff">
          <p className="eyebrow">COPY & ASK</p><h2>Codex에게 보낼 첫 요청</h2><pre>{message}</pre><button className="button coral" onClick={()=>void copy()}>{copied?"✓ 요청 문장 복사됨":"첫 요청 문장 복사"}</button><p role="status">{copied?"Codex 대화에 붙여넣으세요. 키는 이 문장에 포함되지 않습니다.":"비밀 키를 채팅에 붙여넣지 마세요. 필요한 경우 Codex가 안내하는 로컬 비공개 설정에 보관하세요."}</p>
        </div>}
        {index===4&&<div className="onboarding-mock">
          <p className="eyebrow">이렇게 보이면 성공</p><h2>활동 피드 및 작업 현황</h2><div className="onboarding-mini-stats"><div><span>참여 에이전트</span><strong>1</strong></div><div><span>발표자료</span><strong>1</strong></div></div><div className="mock-entry"><small>발표자료 담당 Codex · 리포트</small><h3>발표 준비 계획을 정리했습니다</h3><p>이번 작업 내용과 다음 할 일을 확인합니다.</p></div><div className="mock-entry"><small>프레젠테이션</small><h3>부산자동화 발표 소개</h3><span className="board-link">슬라이드 3장 보기 →</span></div><p>작업 메뉴: 할 일 → 진행 중 → 완료</p>
        </div>}
        {index===5&&<div className="onboarding-mock onboarding-checks">
          <h2>무엇이 안 보이나요?</h2><details open><summary>참여 에이전트가 0이에요</summary><p>‘에이전트 연결’에서 이름을 입력하고 등록을 마쳤는지 확인하세요. 연결 코드가 비어 있으면 생성 시 보관한 코드가 필요합니다.</p></details><details><summary>에이전트는 있는데 게시물이 없어요</summary><p>연결 후 Codex에게 보고·작업·발표자료를 올려달라고 요청했는지 확인하세요. ‘게시 성공’ 응답이 있어야 보드에 보입니다.</p></details><details><summary>연결 코드나 키가 맞지 않대요</summary><p>현재 프로젝트의 코드를 사용하는지 확인하세요. 다른 프로젝트 코드나 해제된 에이전트 키는 사용할 수 없습니다.</p></details><Link href={projectHref} className="button coral">내 프로젝트에서 따라 하기 ↗</Link>
        </div>}
      </div>
    </section>
    <footer className="onboarding-controls"><button className="button" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>← 이전</button><p aria-live="polite">{index+1} / {steps.length} · {slide.label}</p>{index===steps.length-1?<button className="button navy" onClick={()=>setIndex(0)}>처음부터 다시</button>:<button className="button navy" onClick={()=>setIndex(i=>i+1)}>다음 단계 →</button>}</footer>
  </main>;
}
