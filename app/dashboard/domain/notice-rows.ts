/**
 * rawdata.json 공지를 대시보드 목록 행(DomainRow)으로 바꾸는 함수예요.
 * domain-template.tsx는 클라이언트 컴포넌트라, 서버에서 부르는 함수는 이 파일에 둬요.
 */
import type { AccentColor, DomainRow, RowStatusTone } from "@/app/dashboard/domain/domain-template";
import type { NoticeWithTeam, Priority } from "@/data/schema";

/** 우선순위별 색 토큰 (theme/theme.css): 긴급 urgent, 중요 important, 참고 info */
export const priorityAccent: Record<Priority, AccentColor> = {
  1: "urgent",
  2: "important",
  3: "info",
};

/** "2026-12-09" → "12/09" */
function shortDate(date: string): string {
  return date.slice(5).replace("-", "/");
}

/** 마감일이 있으면 마감 표시, 없으면 할 일 유무로 상태를 정해요 */
function statusOf(n: NoticeWithTeam): DomainRow["status"] {
  if (n.deadline) {
    const tone: RowStatusTone = n.priority === 1 ? "error" : "warning";
    return { label: "마감", tone, detail: shortDate(n.deadline) };
  }
  if (n.action) return { label: "조치", tone: "warning" };
  return { label: "안내", tone: "neutral" };
}

/** 공지 한 건을 템플릿 행으로 바꿔요 */
export function noticeToRow(n: NoticeWithTeam): DomainRow {
  return {
    id: n.id,
    name: n.priority_label,
    accent: priorityAccent[n.priority],
    description: n.title,
    descriptionHint: n.action ? `${n.summary}\n할 일: ${n.action}` : n.summary,
    href: n.url,
    preview: {
      url: n.url,
      title: n.title,
      eyebrow: `${n.team} · ${n.priority_label} · ${n.date}`,
      summary: n.summary,
      keyPoints: n.key_points,
      action: n.action,
      deadline: n.deadline,
      body: n.body,
    },
    status: statusOf(n),
    badge: { label: n.team },
    code: String(n.id),
    tag: shortDate(n.date),
    avatar: String(n.priority),
    groups: [n.team],
  };
}
