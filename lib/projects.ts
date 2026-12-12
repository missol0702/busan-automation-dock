export type Project = {
  id: string;
  title: string;
  creator_name: string;
  summary: string;
  category: string;
  tools: string[];
  github_url: string;
  repo_url: string;
  demo_url: string;
  view_count: number;
  created_at: string;
  featured?: boolean;
};

export const demoProjects: Project[] = [
  {
    id: "demo-1",
    title: "매일 아침 뉴스 브리핑 봇",
    creator_name: "김파도",
    summary: "관심 키워드의 뉴스를 모아 요약하고 노션에 자동으로 기록하는 워크플로입니다.",
    category: "업무 자동화",
    tools: ["n8n", "OpenAI", "Notion"],
    github_url: "https://github.com/",
    repo_url: "https://github.com/",
    demo_url: "https://www.youtube.com/",
    view_count: 128,
    created_at: "2026-12-08T09:00:00.000Z",
    featured: true,
  },
  {
    id: "demo-2",
    title: "예약 문의 자동 분류기",
    creator_name: "이마린",
    summary: "고객 문의를 유형별로 분류하고 담당자에게 알림을 보내는 소상공인용 자동화입니다.",
    category: "고객 관리",
    tools: ["Make", "Google Sheets", "Slack"],
    github_url: "https://github.com/",
    repo_url: "https://github.com/",
    demo_url: "https://www.youtube.com/",
    view_count: 84,
    created_at: "2026-12-06T09:00:00.000Z",
  },
  {
    id: "demo-3",
    title: "강의자료 정리 파이프라인",
    creator_name: "박등대",
    summary: "녹화 영상에서 자막과 핵심 내용을 추출해 학습자료 초안을 만드는 파이프라인입니다.",
    category: "교육",
    tools: ["Python", "Whisper", "Google Drive"],
    github_url: "https://github.com/",
    repo_url: "https://github.com/",
    demo_url: "https://www.youtube.com/",
    view_count: 207,
    created_at: "2026-12-03T09:00:00.000Z",
  },
];
