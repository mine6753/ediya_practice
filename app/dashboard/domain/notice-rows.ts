/**
 * rawdata.json 공지를 대시보드 목록 행(DomainRow)으로 바꾸는 함수예요.
 * domain-template.tsx는 클라이언트 컴포넌트라, 서버에서 부르는 함수는 이 파일에 둬요.
 */
import type { DomainRow } from "@/app/dashboard/domain/domain-template";
import type { NoticeWithTeam, TimelineStep } from "@/data/schema";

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
 * 기간 열: 공지가 언제부터 언제까지인지 날짜로 보여줘요. timeline이 없으면 deadline을 마감 단계로 봐요.
 * - 시작: 단계 날짜 중 가장 이른 날 (마감은 게시일부터 시작)
 * - 끝: 기간의 끝날·마감일 중 가장 늦은 날
 * - 그 끝날 이후에 출시·변경·중단·재개가 있으면 끝이 열려 있어서 "12/15 ~"처럼 시작만 보여요
 * - 날짜 정보가 없으면 비워 둬요 (목록에 "-")
 */
function periodOf(n: NoticeWithTeam): string | undefined {
  const steps: TimelineStep[] = n.timeline?.length ? n.timeline : n.deadline ? [{ kind: "마감", date: n.deadline }] : [];
  if (steps.length === 0) return undefined;
  const start = steps.map((s) => (s.kind === "마감" ? n.date : s.date)).sort()[0];
  const end = steps
    .flatMap((s) => (s.kind === "기간" ? [s.end ?? s.date] : s.kind === "마감" ? [s.date] : []))
    .sort()
    .at(-1);
  const lastOpen = steps
    .filter((s) => s.kind !== "기간" && s.kind !== "마감")
    .map((s) => s.date)
    .sort()
    .at(-1);
  const open = !end || (lastOpen !== undefined && lastOpen >= end);
  return open ? `${shortDate(start)} ~` : `${shortDate(start)} ~ ${shortDate(end)}`;
}

/** 공지 한 건을 템플릿 행으로 바꿔요 */
export function noticeToRow(n: NoticeWithTeam): DomainRow {
  return {
    id: n.id,
    name: noticeTypeOf(n.title),
    nameHint: `우선순위: ${n.priority_label}`,
    accent: "neutral",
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
    period: periodOf(n),
    badge: { label: n.team },
    code: String(n.id),
    tag: shortDate(n.date),
    avatar: String(n.priority),
    groups: [n.team],
  };
}
