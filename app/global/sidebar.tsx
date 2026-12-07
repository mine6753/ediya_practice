"use client";

/**
 * 전역 사이드바 (다크 테마)
 *
 * 상단 워크스페이스 + 배지, 검색창(F 키로 포커스), 아이콘 메뉴 목록, 하단 사용자 영역으로 되어 있어요.
 * root layout(app/layout.tsx)에 배치돼 모든 페이지에서 보여요.
 * 메뉴는 아래 navSections 배열만 고치면 돼요. href가 없는 항목은 "준비 중"으로 흐리게 보여요.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

type IconName = "home" | "grid" | "megaphone" | "book" | "users" | "alert" | "database" | "settings";

interface NavItem {
  label: string;
  href?: string;
  icon: IconName;
  /** 오른쪽 숫자 배지 */
  badge?: number;
  /** 오른쪽 화살표 (하위 메뉴가 있다는 표시) */
  chevron?: boolean;
}

const navSections: NavItem[][] = [
  [
    { label: "홈", href: "/", icon: "home" },
    { label: "대시보드", href: "/dashboard", icon: "grid" },
    { label: "본사 공지사항", icon: "megaphone", chevron: true },
    { label: "매장 운영 가이드", icon: "book", chevron: true },
    { label: "팀별 보기", icon: "users", chevron: true },
  ],
  [
    { label: "검토 필요", icon: "alert" },
    { label: "데이터", icon: "database" },
    { label: "설정", icon: "settings" },
  ],
];

export interface SidebarProps {
  workspaceName?: string;
  planLabel?: string;
  userName?: string;
  /** "검토 필요" 메뉴 옆에 보일 숫자 */
  reviewCount?: number;
}

const iconPaths: Record<IconName, ReactNode> = {
  home: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </>
  ),
  megaphone: <path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />,
  book: <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7" />,
  users: (
    <path d="M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.15a3.5 3.5 0 0 1 0 6.7" />
  ),
  alert: <path d="M12 3 2 20h20zM12 10v4M12 17h.01" />,
  database: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" />
      <path d="M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
    </>
  ),
};

function Icon({ name, className = "h-[18px] w-[18px]" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-3.5 w-3.5 ${className}`} aria-hidden="true">
      <path d="m6 4 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Sidebar({
  workspaceName = "ediya_practice",
  planLabel = "Practice",
  userName = "mine6753",
  reviewCount,
}: SidebarProps) {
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

  const q = query.trim().toLowerCase();
  const sections = navSections
    .map((items) =>
      items
        .map((item) => (item.label === "검토 필요" && reviewCount !== undefined ? { ...item, badge: reviewCount } : item))
        .filter((item) => !q || item.label.toLowerCase().includes(q)),
    )
    .filter((items) => items.length > 0);

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-black text-neutral-200">
      {/* 워크스페이스 */}
      <div className="flex items-center gap-2 px-4 pt-4 pb-3">
        <span className="h-5 w-5 shrink-0 rounded-full bg-gradient-to-br from-sky-400 to-blue-600" aria-hidden="true" />
        <span className="truncate text-sm font-semibold text-white">{workspaceName}</span>
        <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-neutral-300">{planLabel}</span>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="ml-auto h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true">
          <path d="m5 6 3-3 3 3M5 10l3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* 검색 */}
      <div className="px-3 pb-3">
        <label className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm focus-within:border-white/40">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" strokeLinecap="round" />
          </svg>
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && (setQuery(""), e.currentTarget.blur())}
            placeholder="Find"
            aria-label="메뉴 검색"
            className="min-w-0 flex-1 bg-transparent text-neutral-100 outline-none placeholder:text-neutral-500"
          />
          <kbd className="rounded border border-white/15 px-1.5 text-[11px] font-medium text-neutral-400">F</kbd>
        </label>
      </div>

      {/* 메뉴 */}
      <nav className="flex-1 overflow-y-auto px-2" aria-label="전역 메뉴">
        {sections.length === 0 && <p className="px-3 py-2 text-sm text-neutral-500">검색 결과가 없어요.</p>}
        {sections.map((items, i) => (
          <ul key={i} className={i > 0 ? "mt-2 border-t border-white/10 pt-2" : ""}>
            {items.map((item) => {
              const active = item.href !== undefined && (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href));
              const content = (
                <>
                  <Icon name={item.icon} />
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="rounded-md bg-amber-500/20 px-1.5 text-xs font-semibold text-amber-300">{item.badge}</span>
                  )}
                  {item.chevron && <Chevron className="ml-auto text-neutral-500" />}
                </>
              );
              const base = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm";
              return (
                <li key={item.label}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`${base} ${active ? "bg-white/10 font-semibold text-white" : "hover:bg-white/5 hover:text-white"}`}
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
        ))}
      </nav>

      {/* 사용자 */}
      <div className="flex items-center gap-2 border-t border-white/10 px-4 py-3">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-pink-500 text-[11px] font-semibold text-white">
          {userName.slice(0, 1).toUpperCase()}
        </span>
        <span className="truncate text-sm font-medium text-white">{userName}</span>
        <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-neutral-400" aria-hidden="true">
          ···
        </span>
      </div>
    </aside>
  );
}
