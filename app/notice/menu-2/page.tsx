import DomainTemplate from "@/app/dashboard/domain/domain-template";

// 빈 페이지: 데이터가 생기면 rows와 columns를 채워요 (예시: app/dashboard/page.tsx)
export default function NoticeMenu2Page() {
  // 바깥 여백은 본사 공지(app/dashboard/layout.tsx)와 같게 맞춰요
  return (
    <main className="flex-1 p-8">
      <DomainTemplate
        title="본사 공지사항 · 메뉴 항목 2"
        rows={[]}
        columns={[{ key: "description", label: "내용" }]}
        emptyMessage="아직 데이터가 없어요."
      />
    </main>
  );
}
