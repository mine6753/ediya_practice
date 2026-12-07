"use client";

/**
 * 전역 사이드바 (다크 테마)
 *
 * 상단 제목, 검색창(F 키로 포커스), 섹션별 메뉴 목록, 하단 사용자 영역으로 되어 있어요.
 * root layout(app/layout.tsx)에 배치돼 모든 페이지에서 보여요.
 * 메뉴는 아래 navSections 배열만 고치면 돼요. 아이콘은 lucide-react를 써요 (https://lucide.dev/icons).
 * href가 없는 항목은 아직 페이지가 없어서 "준비 중"으로 흐리게 보여요.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bike,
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
      { label: "메뉴 항목", icon: Square },
      { label: "메뉴 항목", icon: Square },
    ],
  },
  {
    title: "배달 플랫폼",
    items: [
      { label: "대시보드", icon: Bike },
      { label: "리뷰관리", icon: MessageSquareText },
      { label: "메뉴 항목", icon: Square },
    ],
  },
  {
    title: "발주",
    items: [
      { label: "대시보드", icon: ClipboardList },
      { label: "메뉴 항목", icon: Square },
      { label: "메뉴 항목", icon: Square },
    ],
  },
  {
    title: "기타",
    items: [{ label: "설정", icon: Settings }],
  },
];

export interface SidebarProps {
  title?: string;
  userName?: string;
}

function isActive(pathname: string, href?: string) {
  if (!href) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function Sidebar({ title = "매장 대시보드", userName = "mine6753" }: SidebarProps) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // 입력창 밖에서 F 키를 누르면 검색창으로 이동
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "f") {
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
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-[#16181d] text-neutral-300">
      {/* 제목 */}
      <div className="flex items-center gap-2.5 px-4 pt-4 pb-3">
        <span className="h-6 w-8 shrink-0 rounded-md bg-gradient-to-br from-sky-400 to-blue-500" aria-hidden="true" />
        <span className="truncate text-lg font-bold text-blue-400">{title}</span>
      </div>

      {/* 검색 */}
      <div className="px-3 pb-3">
        <label className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm focus-within:border-white/40">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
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
            className="min-w-0 flex-1 bg-transparent text-neutral-100 outline-none placeholder:text-neutral-500"
          />
          <kbd className="rounded border border-white/15 px-1.5 text-[11px] font-medium text-neutral-400">F</kbd>
        </label>
      </div>

      {/* 메뉴 */}
      <nav className="flex-1 overflow-y-auto" aria-label="전역 메뉴">
        {sections.length === 0 && <p className="px-5 py-2 text-sm text-neutral-500">검색 결과가 없어요.</p>}
        {sections.map((section, i) => (
          <div key={section.title ?? `section-${i}`} className={i > 0 ? "border-t border-white/10 pt-3" : ""}>
            {section.title && <p className="px-5 pb-1 text-xs font-medium text-neutral-400">{section.title}</p>}
            <ul className="px-2 pb-3">
              {section.items.map((item, j) => {
                const active = isActive(pathname, item.href);
                const ItemIcon = item.icon;
                const base = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold";
                const content = (
                  <>
                    <ItemIcon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </>
                );
                return (
                  <li key={`${item.label}-${j}`}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`${base} ${active ? "bg-blue-500 text-white" : "text-neutral-200 hover:bg-white/5 hover:text-white"}`}
                      >
                        {content}
                      </Link>
                    ) : (
                      <span className={`${base} cursor-not-allowed text-neutral-500`} title="준비 중">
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
      <div className="flex items-center gap-2 border-t border-white/10 px-4 py-3">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-pink-500 text-[11px] font-semibold text-white">
          {userName.slice(0, 1).toUpperCase()}
        </span>
        <span className="truncate text-sm font-medium text-white">{userName}</span>
        <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-neutral-400" aria-hidden="true">
          <Ellipsis className="h-4 w-4" />
        </span>
      </div>
    </aside>
  );
}
