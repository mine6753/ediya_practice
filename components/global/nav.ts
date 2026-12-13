/**
 * 사이드바 메뉴 목록 (components/global/sidebar.tsx 가 써요)
 *
 * 메뉴를 추가·변경할 때는 이 배열을 고치고, 주소에 맞는 페이지 app/(home)/<섹션>/<메뉴>/page.tsx 를 만들어요.
 * 데이터가 아직 없으면 그 page.tsx 에서 components/global/empty-page.tsx 에 제목만 넘겨요. 아이콘은 lucide-react (https://lucide.dev/icons).
 */
import {
  Bike,
  ClipboardList,
  House,
  Megaphone,
  MessageSquareText,
  Settings,
  Square,
  UserCog,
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
      { label: "대시보드", href: "/", icon: Megaphone },
      { label: "메뉴 항목", href: "/notice/menu-1", icon: Square },
      { label: "메뉴 항목", href: "/notice/menu-2", icon: Square },
    ],
  },
  {
    title: "배달 플랫폼",
    items: [
      { label: "대시보드", href: "/delivery/dashboard", icon: Bike },
      { label: "리뷰관리", href: "/delivery/reviews", icon: MessageSquareText },
      { label: "계정관리", href: "/delivery/menu-1", icon: UserCog },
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
