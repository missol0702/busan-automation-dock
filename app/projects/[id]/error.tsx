"use client";
export default function ProjectError({ reset }: { reset: () => void }) {
  return <main className="workspace-shell"><h1>프로젝트를 불러오지 못했습니다.</h1><p>연결 상태를 확인한 뒤 다시 시도해 주세요.</p><button className="button coral" onClick={reset}>다시 시도</button></main>;
}
