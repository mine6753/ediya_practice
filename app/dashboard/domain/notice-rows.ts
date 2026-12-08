/**
 * rawdata.json 공지를 대시보드 목록 행(DomainRow)으로 바꾸는 함수예요.
 * domain-template.tsx는 클라이언트 컴포넌트라, 서버에서 부르는 함수는 이 파일에 둬요.
 */
import type { AccentColor, DomainRow } from "@/app/dashboard/domain/domain-template";
import type { NoticeWithTeam, Priority, TimelineStep } from "@/data/schema";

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

/**
 * 공지 유형: 제목에 들어 있는 단어로 정해요. 위에서부터 먼저 맞는 유형을 쓰고, 없으면 "안내"예요.
 * 유형을 늘리거나 단어를 바꾸려면 이 배열만 고치면 돼요.
 */
export const noticeTypes: { label: string; keywords: string[] }[] = [
  { label: "출시", keywords: ["출시", "신메뉴"] },
  { label: "중단", keywords: ["중단", "종료"] },
  { label: "프로모션", keywords: ["프로모션", "콜라보", "이벤트"] },
  { label: "교육", keywords: ["교육"] },
  { label: "변경", keywords: ["변경", "조정", "리뉴얼"] },
];

export function noticeTypeOf(title: string): string {
  return noticeTypes.find((t) => t.keywords.some((k) => title.includes(k)))?.label ?? "안내";
}

/**
 * 진행 칸에 쓸 단계 목록. timeline이 있으면 그대로 쓰고,
 * 아직 없는 공지는 deadline을 마감 단계 하나로 봐요 (timeline은 /notice-update 때 채워요).
 */
function stepsOf(n: NoticeWithTeam): TimelineStep[] | undefined {
  if (n.timeline?.length) return n.timeline;
  if (n.deadline) return [{ kind: "마감", date: n.deadline }];
  return undefined;
}

/** 공지 한 건을 템플릿 행으로 바꿔요 */
export function noticeToRow(n: NoticeWithTeam): DomainRow {
  return {
    id: n.id,
    name: noticeTypeOf(n.title),
    nameHint: `우선순위: ${n.priority_label}`,
    accent: priorityAccent[n.priority],
    description: n.title,
    subtitle: n.summary,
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
    status: { label: "안내", tone: "neutral" },
    steps: stepsOf(n),
    badge: { label: n.team },
    code: String(n.id),
    tag: shortDate(n.date),
    avatar: String(n.priority),
    groups: [n.team],
  };
}
