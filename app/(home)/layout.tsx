import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "대시보드",
};

/**
 * HOME 공통 레이아웃 (Route group: 괄호 폴더라 주소에 "home"이 붙지 않아요).
 * 첫 화면(/)은 app/(home)/page.tsx(본사 공지)이고, 이 폴더 안의 페이지는 모두 이 본문 틀을 같이 써요.
 * 사이드바·헤더는 루트 app/layout.tsx 에 있어요. 새 페이지는 app/(home)/<페이지>/page.tsx 로 추가해요.
 */
export default function HomeLayout({ children }: LayoutProps<"/">) {
  return <main className="flex-1 p-8">{children}</main>;
}
