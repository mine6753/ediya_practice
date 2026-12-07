"use client";

/**
 * 슬라이드 패널: 목록에서 항목을 누르면 페이지 이동 대신 화면 옆에서 밀려 나와요.
 * 위쪽에는 요약·핵심 내용·할 일을, 아래쪽에는 데이터에 들어 있는 공지 본문(body)을 보여줘요.
 * 원문 사이트는 로그인이 필요해 페이지 안에 불러오지 않고, "새 탭에서 열기" 버튼으로 열어요.
 */
import { useEffect } from "react";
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
  /** 패널이 나오는 쪽. left면 전역 사이드바 바로 옆에서 나와요 */
  side?: "left" | "right";
}

export default function PreviewDrawer({ content, onClose, side = "left" }: PreviewDrawerProps) {
  const open = content !== null;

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
      ? `left-64 border-r ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`
      : `right-0 border-l ${open ? "visible translate-x-0" : "invisible translate-x-full"}`;

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={content?.title ?? "미리보기"}
        aria-hidden={!open}
        className={`fixed top-0 z-50 flex h-screen w-[min(48rem,calc(100vw-16rem))] flex-col border-white/10 bg-neutral-950 text-neutral-200 shadow-2xl transition-[transform,visibility] duration-300 ease-out ${position}`}
      >
        {content && (
          <>
            <header className="flex items-start gap-3 border-b border-white/10 px-5 py-4">
              <div className="min-w-0 flex-1">
                {content.eyebrow && <p className="text-xs text-neutral-400">{content.eyebrow}</p>}
                <h3 className="mt-0.5 text-lg font-semibold text-white">{content.title}</h3>
              </div>
              <a
                href={content.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:border-white/30 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                새 탭에서 열기
              </a>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
                aria-label="닫기"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {(content.summary || content.keyPoints?.length || content.action || content.deadline) && (
              <section className="space-y-3 border-b border-white/10 px-5 py-4 text-sm">
                {content.summary && <p className="text-neutral-200">{content.summary}</p>}
                {content.keyPoints && content.keyPoints.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-neutral-300">
                    {content.keyPoints.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
                {(content.action || content.deadline) && (
                  <div className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-white/5 px-3 py-2">
                    {content.action && (
                      <p>
                        <span className="text-neutral-400">할 일 </span>
                        {content.action}
                      </p>
                    )}
                    {content.deadline && (
                      <p>
                        <span className="text-neutral-400">마감 </span>
                        {content.deadline}
                      </p>
                    )}
                  </div>
                )}
              </section>
            )}

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {content.body ? (
                <article className="whitespace-pre-wrap break-words text-sm leading-7 text-neutral-200">{content.body}</article>
              ) : (
                <p className="text-sm text-neutral-500">
                  아직 본문이 없어요. rawdata.json의 이 공지에 body를 넣으면 여기에 보여요.
                </p>
              )}
            </div>
          </>
        )}
      </aside>
    </>
  );
}
