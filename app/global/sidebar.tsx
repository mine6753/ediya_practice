"use client";

/**
 * 전역 사이드바 (다크 테마)
 *
 * 상단 워크스페이스 + 배지, 검색창(F 키로 포커스), 섹션별 메뉴 목록, 하단 사용자 영역으로 되어 있어요.
 * root layout(app/layout.tsx)에 배치돼 모든 페이지에서 보여요.
 * 메뉴는 아래 navSections 배열만 고치면 돼요. 아이콘은 lucide-react를 써요 (https://lucide.dev/icons).
 * 모든 메뉴는 href로 페이지에 연결돼요. 데이터가 없는 메뉴는 빈 페이지(app/<섹션>/<메뉴>/page.tsx)가 열려요.
 * href가 없는 항목은 "준비 중"으로 흐리게 보여요.
 * 헤더의 사이드바 아이콘이 <html data-sidebar="collapsed">를 붙이면 왼쪽으로 밀려 숨어요 (in-data-[sidebar=collapsed] 클래스).
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bike,
  ChevronsUpDown,
  ClipboardList,
  Ellipsis,
  House,
  Megaphone,
  MessageSquareText,
  Search,
  Settings,
  Square,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  href?: string;
  icon: LucideIcon;
}

interface NavSection {
  /** 섹션 제목 (없으면 제목 없이 메뉴만 보여요) */
  title?: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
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

export interface SidebarProps {
  title?: string;
  planLabel?: string;
  userName?: string;
}

function isActive(pathname: string, href?: string) {
  if (!href) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function Sidebar({ title = "매장 대시보드", planLabel = "Practice", userName = "mine6753" }: SidebarProps) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // 입력창 밖에서 F 키를 누르면 검색창으로 이동
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      const collapsed = document.documentElement.dataset.sidebar === "collapsed";
      if (!typing && !collapsed && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // 검색어가 섹션 제목이나 메뉴 이름에 들어 있으면 보여요
  const q = query.trim().toLowerCase();
  const sections = navSections
    .map((section) => ({
      ...section,
      items:
        !q || section.title?.toLowerCase().includes(q)
          ? section.items
          : section.items.filter((item) => item.label.toLowerCase().includes(q)),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <aside
      id="global-sidebar"
      className="sticky top-0 z-[60] flex h-screen w-sidebar shrink-0 flex-col border-r border-line/10 bg-surface text-ink transition-[margin,visibility] duration-200 ease-out in-data-[sidebar=collapsed]:invisible in-data-[sidebar=collapsed]:-ml-sidebar"
    >
      {/* 워크스페이스 */}
      <div className="flex items-center gap-1.5 px-4 pt-4 pb-3">
        <span className="h-5 w-5 shrink-0 rounded-full bg-gradient-to-br from-brand-from to-brand-to" aria-hidden="true" />
        <span className="truncate text-body font-semibold text-ink-strong">{title}</span>
        <span className="shrink-0 rounded-full bg-fill/10 px-2 py-0.5 text-badge font-medium text-ink-soft">{planLabel}</span>
        <ChevronsUpDown className="ml-auto h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
      </div>

      {/* 검색 */}
      <div className="px-3 pb-3">
        <label className="flex items-center gap-2 rounded-lg border border-line/15 px-3 py-2 text-body focus-within:border-line/40">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setQuery("");
                e.currentTarget.blur();
              }
            }}
            placeholder="Find"
            aria-label="메뉴 검색"
            className="min-w-0 flex-1 bg-transparent text-ink-strong outline-none placeholder:text-ink-faint"
          />
          <kbd className="rounded border border-line/15 px-1.5 font-sans text-badge font-medium text-ink-muted">F</kbd>
        </label>
      </div>

      {/* 메뉴 */}
      <nav className="flex-1 overflow-y-auto px-2" aria-label="전역 메뉴">
        {sections.length === 0 && <p className="px-3 py-2 text-body text-ink-faint">검색 결과가 없어요.</p>}
        {sections.map((section, i) => (
          <div key={section.title ?? `section-${i}`} className={i > 0 ? "mt-2 border-t border-line/10 pt-2" : ""}>
            {section.title && <p className="px-3 pt-1 pb-1 text-caption font-medium text-ink-faint">{section.title}</p>}
            <ul>
              {section.items.map((item, j) => {
                const active = isActive(pathname, item.href);
                const ItemIcon = item.icon;
                const base = "flex items-center gap-3 rounded-lg px-3 py-2 text-body";
                const content = (
                  <>
                    <ItemIcon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </>
                );
                return (
                  <li key={`${item.label}-${j}`}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`${base} ${active ? "bg-fill/10 font-semibold text-ink-strong" : "hover:bg-fill/5 hover:text-ink-strong"}`}
                      >
                        {content}
                      </Link>
                    ) : (
                      <span className={`${base} cursor-not-allowed text-ink-faint`} title="준비 중">
                        {content}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* 사용자 */}
      <div className="flex items-center gap-2 border-t border-line/10 px-4 py-3">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-avatar-from to-avatar-to text-badge font-semibold text-ink-strong">
          {userName.slice(0, 1).toUpperCase()}
        </span>
        <span className="truncate text-body font-medium text-ink-strong">{userName}</span>
        <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-full border border-line/15 text-ink-muted" aria-hidden="true">
          <Ellipsis className="h-4 w-4" />
        </span>
      </div>
    </aside>
  );
}
