import DomainTemplate from "@/app/dashboard/domain/domain-template";

/**
 * 아직 데이터가 없는 메뉴의 공통 빈 화면. app/(home)/<섹션>/<메뉴>/page.tsx 가 제목만 넘겨서 써요.
 * 데이터가 생기면 그 page.tsx 에서 이 컴포넌트 대신 DomainTemplate 에 실제 rows·columns 를 넘기면 돼요.
 */
export default function EmptyPage({ title }: { title: string }) {
  return (
    <DomainTemplate
      title={title}
      rows={[]}
      columns={[{ key: "description", label: "내용" }]}
      emptyMessage="아직 데이터가 없어요."
    />
  );
}
