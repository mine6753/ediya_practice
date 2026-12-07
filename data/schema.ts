/**
 * rawdata.json 데이터 스키마 (TypeScript 타입)
 *
 * 앱의 모든 데이터는 rawdata.json을 기준으로 해요.
 *
 * 사용 예:
 *   import { rawData, getAllNotices } from "@/data/schema";
 *   rawData.teams.forEach((team) => console.log(team.team, team.count));
 *   getAllNotices().filter((n) => n.priority === 1);
 *
 * 같은 구조의 JSON Schema는 ./schema.json 에 있어요.
 */
import data from "./rawdata.json";

/** 우선순위: 1 긴급, 2 중요, 3 참고 */
export type Priority = 1 | 2 | 3;

/** 우선순위 이름 */
export type PriorityLabel = "긴급" | "중요" | "참고";

/** 우선순위 기준 설명 (키 예: "1_긴급") */
export type PriorityRule = Record<`${Priority}_${PriorityLabel}`, string>;

/** 공지 한 건 */
export interface Notice {
  /** 공지 고유 번호 */
  id: number;
  /** 우선순위 (1 긴급, 2 중요, 3 참고) */
  priority: Priority;
  /** 우선순위 이름 (priority와 짝) */
  priority_label: PriorityLabel;
  /** 게시일 (YYYY-MM-DD) */
  date: string;
  /** 공지 제목 */
  title: string;
  /** 한두 문장 요약 */
  summary: string;
  /** 핵심 내용 목록 (없는 공지도 있어요) */
  key_points?: string[];
  /** 매장에서 해야 할 일 (없는 공지도 있어요) */
  action?: string;
  /** 마감일 YYYY-MM-DD (없는 공지도 있어요) */
  deadline?: string;
  /** 공지 본문 (선택). 줄바꿈은 \n 으로 넣으면 그대로 보여요 */
  body?: string;
  /** 원문 링크 */
  url: string;
}

/** 팀별 묶음 */
export interface TeamGroup {
  /** 팀 순위 (긴급 공지 수 등 기준, 1이 가장 먼저) */
  rank: number;
  /** 팀 이름 */
  team: string;
  /** 이 팀 공지 수 (notices 길이와 같음) */
  count: number;
  /** 이 팀의 긴급(priority 1) 공지 수 */
  urgent: number;
  /** 이 팀 공지 목록 */
  notices: Notice[];
}

/** rawdata.json 전체 구조 */
export interface RawData {
  /** 원본 출처 (예: order.ediya.com) */
  source: string;
  /** 기준일 (YYYY-MM-DD) */
  base_date: string;
  /** 우선순위 기준 설명 */
  priority_rule: PriorityRule;
  /** 제외한 공지에 대한 설명 */
  excluded: string;
  /** 전체 공지 수 (모든 팀 count의 합) */
  total: number;
  /** 팀별 공지 묶음 (rank 순) */
  teams: TeamGroup[];
}

/** 팀 정보가 붙은 공지 (팀별 묶음을 펼친 형태) */
export interface NoticeWithTeam extends Notice {
  team: string;
  team_rank: number;
}

/** 타입이 붙은 rawdata.json 데이터 */
export const rawData = data as RawData;

/** 모든 팀의 공지를 한 목록으로 펼쳐요 (팀 rank 순, 팀 안에서는 원래 순서) */
export function getAllNotices(source: RawData = rawData): NoticeWithTeam[] {
  return source.teams.flatMap((t) => t.notices.map((n) => ({ ...n, team: t.team, team_rank: t.rank })));
}
