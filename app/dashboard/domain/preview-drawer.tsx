"use client";

/**
 * 슬라이드 패널: 목록에서 항목을 누르면 페이지 이동 대신 화면 옆에서 밀려 나와요.
 * 위쪽에는 요약·핵심 내용·할 일을, 아래쪽에는 원문 페이지를 <iframe>으로 불러와 보여줘요.
 *
 * 원문 사이트가 다른 사이트 안에 넣는 걸 막아 두었거나(X-Frame-Options, CSP frame-ancestors)
 * 로그인이 필요하면 iframe 안이 비거나 로그인 화면이 보일 수 있어요. 그래서 "새 탭에서 열기" 버튼을 항상 둬요.
 */
import { useEffect } from "react";
import { ExternalLink, X } from "lucide-react";

export interface PreviewContent {
  /** 원문 주소 (iframe으로 불러와요) */
  url: string;
  title: string;
  /** 제목 위에 작게 보일 글 (예: "SCM팀 · 2026-11-26") */
  eyebrow?: string;
  summary?: string;
  keyPoints?: string[];
  action?: string;
  /** 마감일 표시용 글 */
  deadline?: string;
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

            <div className="relative min-h-0 flex-1 bg-white">
              <iframe
                key={content.url}
                src={content.url}
                title={`원문: ${content.title}`}
                className="h-full w-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="border-t border-white/10 px-5 py-2 text-xs text-neutral-500">
              원문이 비어 보이거나 로그인 화면이 나오면 &quot;새 탭에서 열기&quot;를 눌러 주세요.
            </p>
          </>
        )}
      </aside>
    </>
  );
}
