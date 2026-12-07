/**
 * data.json 공지를 대시보드 목록 행(DomainRow)으로 바꾸는 함수와 샘플 행이에요.
 * domain-template.tsx는 클라이언트 컴포넌트라, 서버에서 부르는 함수는 이 파일에 둬요.
 */
import type { DomainRow } from "@/app/dashboard/domain/domain-template";
import type { NoticeItem } from "@/data/schema";

/** 제목 앞 [ ] 안에 팀명이 없을 때 쓰는 그룹 이름 */
export const NO_TEAM = "팀 미표기";

/**
 * 공지 제목에서 팀명을 뽑아요.
 * "[식품안전팀] ..." → ["식품안전팀"], "[식품안전팀/CS팀] ..." → ["식품안전팀", "CS팀"]
 * [ ] 가 없거나 안에 "팀"으로 끝나는 이름이 없으면 ["팀 미표기"]
 */
export function getTeams(title: string): string[] {
  const match = title.match(/^\s*\[([^\]]+)\]/);
  const teams = match
    ? match[1]
        .split("/")
        .map((t) => t.trim())
        .filter((t) => t.endsWith("팀"))
    : [];
  return teams.length > 0 ? teams : [NO_TEAM];
}

/** data/schema.ts 의 공지 한 건을 템플릿 행으로 바꿔요 */
export function noticeToRow(item: NoticeItem): DomainRow {
  return {
    id: item.id,
    name: item.category_name,
    description: item.title,
    status: item.review_required
      ? { label: "검토 필요", tone: "warning", detail: item.confidence.toFixed(2) }
      : { label: "분류 완료", tone: "success", detail: item.confidence.toFixed(2) },
    badge: { label: item.board, highlight: item.board === "본사 공지사항" },
    code: String(item.id),
    tag: item.original_category,
    avatar: item.category_id.slice(-2),
    category: item.category_id,
    groups: getTeams(item.title),
  };
}

/** 화면 확인용 샘플 행 */
export const sampleRows: DomainRow[] = [
  {
    id: 1,
    name: "ediya_practice",
    description: "app/dashboard/domain 폴더 추가",
    status: { label: "Ready", tone: "success", detail: "13s" },
    badge: { label: "Production", highlight: true },
    code: "2ff67f9",
    tag: "main",
    time: "2m ago",
  },
  {
    id: 2,
    name: "ediya_practice",
    description: "data.json 데이터 스키마 추가",
    status: { label: "Ready", tone: "success", detail: "10s" },
    badge: { label: "Preview" },
    code: "f1671e7",
    tag: "feature/schema",
    time: "5m ago",
  },
  {
    id: 3,
    name: "sample-app",
    description: "initial commit",
    status: { label: "Error", tone: "error", detail: "5s" },
    badge: { label: "Production" },
    code: "5dd3da9",
    tag: "main",
    time: "5/17/24",
  },
];
