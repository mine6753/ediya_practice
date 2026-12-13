"use client";

/**
 * 슬라이드 패널: 목록에서 항목을 누르면 페이지 이동 대신 화면 옆에서 밀려 나와요.
 * 공지 요약·핵심 내용·할 일·마감을 보여주고, 데이터에 본문(body)이 있으면 그 아래에 이어서 보여줘요.
 * 원문 사이트는 로그인이 필요해 페이지 안에 불러오지 않고, "새 탭에서 열기" 버튼으로 열어요.
 */
import { useEffect, useState } from "react";
import { ExternalLink, X } from "lucide-react";

export interface PreviewContent {
  /** 원문 주소 ("새 탭에서 열기" 버튼에 써요) */
  url: string;
  title: string;
  /** 제목 위에 작게 보일 글 (예: "SCM팀 · 2026-11-26") */
  eyebrow?: string;
  summary?: string;
  keyPoints?: string[];
  action?: string;
  /** 마감일 표시용 글 */
  deadline?: string;
  /** 본문 (줄바꿈 그대로 보여요) */
  body?: string;
}

export interface PreviewDrawerProps {
  content: PreviewContent | null;
  onClose: () => void;
  /**
   * 패널이 나오는 쪽. left면 전역 사이드바 바로 옆에서 나와요.
   * 사이드바를 접으면(<html data-sidebar="collapsed">) 화면 왼쪽 끝에 붙어요.
   * 닫힌 패널이 사이드바 자리에 남아 접힌 상태에서 번쩍이지 않게 하려는 거예요.
   */
  side?: "left" | "right";
}

export default function PreviewDrawer({ content, onClose, side = "left" }: PreviewDrawerProps) {
  const open = content !== null;

  // 닫히는 동안(밀려 들어가는 0.3초)에도 마지막 내용을 그대로 보여줘요. 안 그러면 빈 패널이 미끄러져 나가요
  const [lastContent, setLastContent] = useState(content);
  if (content !== null && content !== lastContent) setLastContent(content);
  const view = content ?? lastContent;

  // Esc로 닫고, 열려 있는 동안 뒤쪽 스크롤을 막아요
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const position =
    side === "left"
      ? `left-sidebar border-r in-data-[sidebar=collapsed]:left-0 ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`
      : `right-0 border-l ${open ? "visible translate-x-0" : "invisible translate-x-full"}`;

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-surface/50 transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={view?.title ?? "미리보기"}
        aria-hidden={!open}
        className={`fixed top-0 z-50 flex h-screen w-[min(48rem,calc(100vw-var(--spacing-sidebar)))] flex-col in-data-[sidebar=collapsed]:w-[min(48rem,100vw)] border-line/10 bg-surface-raised text-ink shadow-2xl transition-[translate,visibility] duration-300 ease-out ${position}`}
      >
        {view && (
          <>
            <header className="flex items-start gap-3 border-b border-line/10 px-5 py-4">
              <div className="min-w-0 flex-1">
                {view.eyebrow && <p className="text-caption text-ink-muted">{view.eyebrow}</p>}
                <h3 className="mt-0.5 text-heading font-semibold text-ink-strong">{view.title}</h3>
              </div>
              <a
                href={view.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line/15 px-3 py-1.5 text-body hover:border-line/30 hover:text-ink-strong"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                새 탭에서 열기
              </a>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 rounded-lg p-1.5 text-ink-muted hover:bg-fill/10 hover:text-ink-strong"
                aria-label="닫기"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto">
            {(view.summary || view.keyPoints?.length || view.action || view.deadline) && (
              <section className="space-y-3 px-5 py-4 text-body">
                {view.summary && <p className="text-ink">{view.summary}</p>}
                {view.keyPoints && view.keyPoints.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-ink-soft">
                    {view.keyPoints.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
                {(view.action || view.deadline) && (
                  <div className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-fill/5 px-3 py-2">
                    {view.action && (
                      <p>
                        <span className="text-ink-muted">할 일 </span>
                        {view.action}
                      </p>
                    )}
                    {view.deadline && (
                      <p>
                        <span className="text-ink-muted">마감 </span>
                        {view.deadline}
                      </p>
                    )}
                  </div>
                )}
              </section>
            )}

            {view.body && (
              <article className="whitespace-pre-wrap break-words border-t border-line/10 px-5 py-4 text-body leading-7 text-ink">
                {view.body}
              </article>
            )}
            </div>
          </>
        )}
      </aside>
    </>
  );
}
