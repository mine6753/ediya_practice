/**
 * 사이드바 메뉴 목록 (app/_global/sidebar.tsx 와 빈 페이지 app/[section]/[page]/page.tsx 가 같이 써요)
 *
 * 메뉴를 추가·변경할 때는 이 배열만 고치면 돼요. 아이콘은 lucide-react를 써요 (https://lucide.dev/icons).
 * href가 "/<섹션>/<메뉴>" 모양이고 따로 만든 페이지가 없으면, 같은 이름의 빈 페이지가 자동으로 열려요.
 * 실제 페이지를 만들려면 app/<섹션>/<메뉴>/page.tsx 를 만들면 돼요 (그 주소는 빈 페이지 대신 그 파일이 열려요).
 */
import {
  Bike,
  ClipboardList,
  House,
  Megaphone,
  MessageSquareText,
  Settings,
  Square,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href?: string;
  icon: LucideIcon;
}

export interface NavSection {
  /** 섹션 제목 (없으면 제목 없이 메뉴만 보여요) */
  title?: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    items: [{ label: "대시보드", href: "/", icon: House }],
  },
  {
    title: "본사 공지사항",
    items: [
      { label: "대시보드", href: "/dashboard", icon: Megaphone },
      { label: "메뉴 항목", href: "/notice/menu-1", icon: Square },
      { label: "메뉴 항목", href: "/notice/menu-2", icon: Square },
    ],
  },
  {
    title: "배달 플랫폼",
    items: [
      { label: "대시보드", href: "/delivery/dashboard", icon: Bike },
      { label: "리뷰관리", href: "/delivery/reviews", icon: MessageSquareText },
      { label: "메뉴 항목", href: "/delivery/menu-1", icon: Square },
    ],
  },
  {
    title: "발주",
    items: [
      { label: "대시보드", href: "/order/dashboard", icon: ClipboardList },
      { label: "메뉴 항목", href: "/order/menu-1", icon: Square },
      { label: "메뉴 항목", href: "/order/menu-2", icon: Square },
    ],
  },
  {
    title: "기타",
    items: [{ label: "설정", href: "/etc/settings", icon: Settings }],
  },
];
