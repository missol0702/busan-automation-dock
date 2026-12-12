import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <Link href="/" className="text-link">← 돌아가기</Link>
      <p className="eyebrow">PRIVACY</p>
      <h1>개인정보 안내</h1>
      <p>프로그램 등록 시 이름과 이메일을 수집합니다. 이름은 공개될 수 있지만 이메일은 운영 확인과 연락에만 사용하며 공개 API와 목록에 표시하지 않습니다.</p>
      <h2>공개되는 정보</h2>
      <p>프로그램 제목, 설명, 작성자 이름, GitHub·저장소·시연 영상 링크, 사용 도구가 공개됩니다.</p>
      <h2>입력하면 안 되는 정보</h2>
      <p>비밀번호, API 키, 주민등록번호, 주소, 전화번호, 고객 데이터 등 민감한 정보는 설명·영상·저장소 어디에도 포함하지 마세요.</p>
      <h2>보관과 삭제</h2>
      <p>제출 정보는 검토 및 게시를 위해 보관됩니다. 삭제 요청 연락처는 배포 전 운영자 정보로 업데이트합니다.</p>
    </main>
  );
}
