/**
 * data.json 데이터 스키마 (TypeScript 타입)
 *
 * 사용 예:
 *   import { noticeData, getCategoryName } from "@/data/schema";
 *   noticeData.items.forEach((item) => console.log(item.title));
 *
 * 같은 구조의 JSON Schema는 ./schema.json 에 있어요.
 */
import rawData from "./data.json";

/** 분류 카테고리 ID */
export type CategoryId =
  | "CAT_01"
  | "CAT_02"
  | "CAT_03"
  | "CAT_04"
  | "CAT_05"
  | "CAT_06"
  | "CAT_07"
  | "CAT_08";

/** 카테고리 ID → 카테고리 이름 (예: CAT_01 → "위생·안전") */
export type CategoryMap = Record<CategoryId, string>;

/** 공지가 올라온 게시판 */
export type Board = "본사 공지사항" | "매장 운영 가이드";

/** 분류된 공지 한 건 */
export interface NoticeItem {
  /** 공지 고유 번호 */
  id: number;
  /** 공지 제목 */
  title: string;
  /** 공지가 올라온 게시판 */
  board: Board;
  /** 원래 게시판에서 붙어 있던 분류 (예: "안내", "위생관리") */
  original_category: string;
  /** 새로 분류된 카테고리 ID */
  category_id: CategoryId;
  /** 새로 분류된 카테고리 이름 (categories[category_id]와 같음) */
  category_name: string;
  /** 이 카테고리로 분류한 근거 */
  reasoning: string;
  /** 분류 신뢰도, 0~1 */
  confidence: number;
  /** 사람이 검토해야 하는지 여부 (샘플에서는 confidence < 0.7 이면 true) */
  review_required: boolean;
}

/** data.json 전체 구조 */
export interface NoticeData {
  /** 원본 데이터 파일 이름 */
  source: string;
  /** 원본 수집 날짜 (YYYY-MM-DD) */
  fetched_at: string;
  /** 분류한 날짜 (YYYY-MM-DD) */
  classified_at: string;
  /** items 개수 */
  count: number;
  /** 카테고리 정의 */
  categories: CategoryMap;
  /** 분류된 공지 목록 */
  items: NoticeItem[];
}

/** 타입이 붙은 data.json 데이터 */
export const noticeData = rawData as NoticeData;

/** 카테고리 ID로 이름을 찾아요 */
export function getCategoryName(id: CategoryId): string {
  return noticeData.categories[id];
}
