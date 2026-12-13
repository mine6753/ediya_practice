/**
 * HOME 공통 레이아웃 (Route group: 괄호 폴더라 주소에 "home"이 붙지 않아요).
 * 이 폴더 안의 페이지는 모두 이 본문 틀을 같이 써요. 사이드바·헤더는 루트 app/layout.tsx 에 있어요.
 * 페이지는 app/(home)/<페이지>/page.tsx 로 추가하고, 첫 화면(/)은 app/(home)/page.tsx 가 맡게 돼요
 * (그때 app/page.tsx 는 같은 주소라 지워야 해요).
 */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <main className="flex-1 p-8">{children}</main>;
}
