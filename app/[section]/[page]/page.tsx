import { notFound } from "next/navigation";
import DomainTemplate from "@/app/dashboard/domain/domain-template";
import { navSections } from "@/app/_global/nav";

/**
 * 빈 페이지: 사이드바(app/_global/nav.ts)에 "/<섹션>/<메뉴>" 주소가 있고 실제 페이지가 아직 없는 메뉴가 열려요.
 * 데이터가 생기면 app/<섹션>/<메뉴>/page.tsx 를 따로 만들어요 (예시: app/dashboard/page.tsx). 그 주소는 이 파일 대신 그 페이지가 열려요.
 */

/** nav.ts 의 "/<섹션>/<메뉴>" 주소마다 제목을 만들어요. 같은 섹션에 이름이 겹치면 번호를 붙여요 (메뉴 항목 1, 2) */
function emptyPages() {
  return navSections.flatMap((section) =>
    section.items.flatMap((item) => {
      const match = item.href?.match(/^\/([^/]+)\/([^/]+)$/);
      if (!match) return [];
      const same = section.items.filter((i) => i.label === item.label);
      const label = same.length > 1 ? `${item.label} ${same.indexOf(item) + 1}` : item.label;
      return [{ section: match[1], page: match[2], title: [section.title, label].filter(Boolean).join(" · ") }];
    }),
  );
}

// 목록에 있는 주소는 빌드 때 미리 만들어요. 목록에 없는 주소는 아래 notFound()로 404
export function generateStaticParams() {
  return emptyPages().map(({ section, page }) => ({ section, page }));
}

export default async function EmptyMenuPage({ params }: PageProps<"/[section]/[page]">) {
  const { section, page } = await params;
  const entry = emptyPages().find((p) => p.section === section && p.page === page);
  if (!entry) notFound();

  // 바깥 여백은 본사 공지(app/dashboard/layout.tsx)와 같게 맞춰요
  return (
    <main className="flex-1 p-8">
      <DomainTemplate
        title={entry.title}
        rows={[]}
        columns={[{ key: "description", label: "내용" }]}
        emptyMessage="아직 데이터가 없어요."
      />
    </main>
  );
}
