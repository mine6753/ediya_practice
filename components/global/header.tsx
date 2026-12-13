"use client";

/**
 * 전역 헤더 (다크 테마)
 *
 * 왼쪽부터 사이드바 아이콘, 뒤로/앞으로 화살표, 메뉴(파일·편집·보기·도움말) 순서예요.
 * root layout(app/layout.tsx)에서 사이드바 오른쪽 본문 영역 맨 위에 배치돼 모든 페이지에서 보여요.
 * 사이드바 아이콘은 <html>의 data-sidebar 값을 "collapsed"로 바꿔 사이드바를 접고 펴요 (사이드바는 CSS로만 반응해요).
 * 상태는 localStorage "sidebar"에 저장되고, 새로고침하면 app/layout.tsx의 인라인 스크립트가 먼저 적용해요.
 * 뒤로/앞으로는 브라우저 방문 기록으로 이동해요. 메뉴는 아직 기능이 없어서 "준비 중"이에요.
 * 메뉴는 아래 menus 배열만 고치면 돼요. 아이콘은 lucide-react를 써요.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, PanelLeft } from "lucide-react";

const menus = ["파일", "편집", "보기", "도움말"];

/** 브라우저의 Navigation API가 있으면 앞으로 갈 기록이 있는지 알려줘요 (없는 브라우저에서는 항상 켜 둬요). */
interface NavigationLike extends EventTarget {
  canGoBack: boolean;
  canGoForward: boolean;
}

/** <html data-sidebar> 값을 구독해요. 서버에서는 항상 펼쳐진 상태로 그려요. */
function subscribeSidebar(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-sidebar"] });
  return () => observer.disconnect();
}
const getSidebarOpen = () => document.documentElement.dataset.sidebar !== "collapsed";
const getServerSidebarOpen = () => true;

function getNavigation(): NavigationLike | undefined {
  return (window as unknown as { navigation?: NavigationLike }).navigation;
}

export default function Header() {
  const router = useRouter();
  const [canGoBack, setCanGoBack] = useState(true);
  const [canGoForward, setCanGoForward] = useState(true);
  const sidebarOpen = useSyncExternalStore(subscribeSidebar, getSidebarOpen, getServerSidebarOpen);

  function toggleSidebar() {
    const root = document.documentElement;
    if (sidebarOpen) root.dataset.sidebar = "collapsed";
    else delete root.dataset.sidebar;
    try {
      localStorage.setItem("sidebar", sidebarOpen ? "collapsed" : "open");
    } catch {
      // 저장소를 못 쓰는 환경(시크릿 모드 등)에서는 이번 방문 동안만 유지돼요
    }
  }

  useEffect(() => {
    const nav = getNavigation();
    if (!nav) return;
    const sync = () => {
      setCanGoBack(nav.canGoBack);
      setCanGoForward(nav.canGoForward);
    };
    sync();
    nav.addEventListener("currententrychange", sync);
    return () => nav.removeEventListener("currententrychange", sync);
  }, []);

  const iconButton = "flex h-7 w-7 items-center justify-center rounded-md";
  const enabled = "text-ink-muted hover:bg-fill/10 hover:text-ink-strong";
  const disabled = "cursor-not-allowed text-ink-faint/60";

  return (
    <header className="sticky top-0 z-50 flex h-11 shrink-0 items-center gap-1 border-b border-line/10 bg-surface px-3 text-ink">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-expanded={sidebarOpen}
        aria-controls="global-sidebar"
        aria-label={sidebarOpen ? "사이드바 접기" : "사이드바 펴기"}
        title={sidebarOpen ? "사이드바 접기" : "사이드바 펴기"}
        className={`${iconButton} ${enabled}`}
      >
        <PanelLeft className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => router.back()}
        disabled={!canGoBack}
        aria-label="뒤로"
        className={`${iconButton} ${canGoBack ? enabled : disabled}`}
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => router.forward()}
        disabled={!canGoForward}
        aria-label="앞으로"
        className={`${iconButton} ${canGoForward ? enabled : disabled}`}
      >
        <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      </button>

      <nav className="ml-3 flex items-center gap-1" aria-label="상단 메뉴">
        {menus.map((menu) => (
          <span
            key={menu}
            title="준비 중"
            className="cursor-default rounded-md px-2.5 py-1 text-body font-medium text-ink-soft hover:bg-fill/10 hover:text-ink-strong"
          >
            {menu}
          </span>
        ))}
      </nav>
    </header>
  );
}
