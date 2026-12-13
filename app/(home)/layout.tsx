import type { Metadata } from "next";
import Sidebar from "@/components/global/sidebar";
import Header from "@/components/global/header";

export const metadata: Metadata = {
  title: "대시보드",
};

/**
 * HOME 공통 레이아웃 (Route group: 괄호 폴더라 주소에 "home"이 붙지 않아요).
 * 사이드바(메뉴 목록 components/global/nav.ts)·헤더·본문 틀을 이 폴더 안의 모든 페이지가 같이 써요.
 * 첫 화면(/)은 app/(home)/page.tsx(본사 공지)이고, 새 페이지는 app/(home)/<페이지>/page.tsx 로 추가해요.
 */
export default function HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 p-8">{children}</main>
      </div>
    </>
  );
}
