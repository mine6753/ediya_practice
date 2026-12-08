"use client";

/**
 * 목록형 대시보드 템플릿 (다크 테마)
 *
 * 제목 + 필터 칩 줄 + 머리글 줄 + 행 목록 구조예요. 쓸 수 있는 열은
 * 이름 / 설명 / 상태(점 + 라벨 + 보조값) / 배지 / 코드값 / 분류값 / 시간 / 아바타예요.
 * 어떤 열을 어떤 순서·이름으로 보일지는 columns 배열 하나로 정해요 (머리글과 행이 같은 배열을 따라요).
 *
 * 상단의 그룹 버튼(전체 + rows의 groups 값)을 누르면 그 그룹의 행만 보여요.
 * 버튼 목록은 rows에서 자동으로 만들어져요.
 *
 * 사용 예 (rawdata.json 기준):
 *   import DomainTemplate from "@/app/dashboard/domain/domain-template";
 *   import { noticeToRow } from "@/app/dashboard/domain/notice-rows";
 *   import { getAllNotices, rawData } from "@/data/schema";
 *
 *   <DomainTemplate
 *     title="본사 공지"
 *     rows={getAllNotices().map(noticeToRow)}
 *     columns={[{ key: "name", label: "우선순위" }, { key: "description", label: "제목" }]}
 *     groupOrder={rawData.teams.map((t) => t.team)}
 *   />
 */
import { Fragment, useCallback, useMemo, useState, useSyncExternalStore } from "react";
import PreviewDrawer, { type PreviewContent } from "@/app/dashboard/domain/preview-drawer";
import type { TimelineStep } from "@/data/schema";
/** 강조 색 이름 (theme/theme.css의 우선순위 토큰과 짝) */
export type AccentColor = "urgent" | "important" | "info";

/** 강조 색별 클래스. 색 값은 theme/theme.css에서 바꿔요 */
export const accentColors: Record<AccentColor, { chip: string; dot: string; avatar: string }> = {
  urgent: { chip: "bg-urgent/15 text-urgent-fg ring-urgent-dot/30", dot: "bg-urgent-dot", avatar: "bg-urgent" },
  important: { chip: "bg-important/15 text-important-fg ring-important-dot/30", dot: "bg-important-dot", avatar: "bg-important" },
  info: { chip: "bg-info/20 text-info-fg ring-info-dot/30", dot: "bg-info-dot", avatar: "bg-info" },
};

/** 행에서 보일 수 있는 열 */
export type ColumnKey = "name" | "description" | "status" | "badge" | "code" | "tag" | "time" | "avatar";

/** 머리글에 보일 열 하나: 배열에 적은 순서가 곧 화면 순서예요 */
export interface DomainColumn {
  key: ColumnKey;
  label: string;
}

/** 열 너비 (grid 트랙)와 가로 스크롤이 생기기 전 최소 폭(rem) */
const columnSize: Record<ColumnKey, { track: string; rem: number }> = {
  name: { track: "8rem", rem: 8 },
  description: { track: "minmax(0,1fr)", rem: 16 },
  status: { track: "10rem", rem: 10 },
  badge: { track: "8.5rem", rem: 8.5 },
  code: { track: "5.5rem", rem: 5.5 },
  tag: { track: "8rem", rem: 8 },
  time: { track: "auto", rem: 4 },
  avatar: { track: "1.5rem", rem: 1.5 },
};

/** columns를 안 넘기면 모든 열을 기본 이름으로 보여요 */
const defaultColumns: DomainColumn[] = [
  { key: "name", label: "이름" },
  { key: "description", label: "설명" },
  { key: "status", label: "상태" },
  { key: "badge", label: "배지" },
  { key: "code", label: "코드" },
  { key: "tag", label: "분류" },
  { key: "time", label: "시간" },
  { key: "avatar", label: "" },
];

/** 상태 점 색 */
export type RowStatusTone = "success" | "error" | "warning" | "neutral";

/** 필터 칩 하나 (예: Author mine6753) */
export interface DomainFilter {
  label: string;
  value: string;
}

/** 목록의 한 행 */
export interface DomainRow {
  /** React key로 쓰는 고유값 */
  id: string | number;
  /** 첫 번째 열 (굵은 이름) */
  name: string;
  /** 이름에 마우스를 올리면 보일 글 (예: 우선순위 "긴급") */
  nameHint?: string;
  /** 두 번째 열 (설명, 길면 말줄임) */
  description: string;
  /** 설명 아래 작은 글씨로 한 줄 더 보일 글 (예: 요약) */
  subtitle?: string;
  /** 설명에 마우스를 올리면 보일 긴 글 (예: 요약) */
  descriptionHint?: string;
  /** 지정하면 설명이 이 주소로 가는 링크가 돼요 (새 탭) */
  href?: string;
  /** 지정하면 설명을 눌렀을 때 페이지 이동 대신 슬라이드 패널이 열려요 (href보다 우선) */
  preview?: PreviewContent;
  /** 상태 점 + 라벨 (예: Ready, Error) */
  status: { label: string; tone: RowStatusTone; detail?: string };
  /** 단계 목록. 있으면 status 대신 오늘 기준 가장 가까운 다음 단계를 보여요 (예: "협의 마감 D-8", "출시 D-7") */
  steps?: TimelineStep[];
  /** 배지 (highlight면 파란 배지, 아니면 테두리 배지) */
  badge?: { label: string; highlight?: boolean };
  /** 고정폭 글꼴로 보이는 코드값 (예: 커밋 해시) */
  code?: string;
  /** 분류값 (예: 브랜치 이름) */
  tag?: string;
  /** 오른쪽 시간 표시 (예: 2m ago) */
  time?: string;
  /** 아바타 대신 보일 글자 (보통 한 글자) */
  avatar?: string;
  /** 지정하면 이름을 이 색 배지로, 아바타도 같은 색으로 보여요 */
  accent?: AccentColor;
  /** 상단 그룹 버튼으로 거를 때 쓰는 값 (예: 팀명). 여러 개면 각 그룹에 모두 보여요 */
  groups?: string[];
}

export interface DomainTemplateProps {
  title: string;
  filters?: DomainFilter[];
  rows: DomainRow[];
  /** 보일 열과 순서, 머리글 이름 (없으면 모든 열) */
  columns?: DomainColumn[];
  /** 행이 없을 때 보일 문구 */
  emptyMessage?: string;
  /** 맨 뒤로 보낼 그룹 이름 (예: "팀 미표기") */
  lastGroup?: string;
  /** 그룹 버튼 순서를 직접 정해요 (없으면 많은 순). 목록에 없는 그룹은 뒤에 붙어요 */
  groupOrder?: string[];
  /** 슬라이드 패널이 나오는 쪽 (기본 left: 전역 사이드바 바로 옆) */
  previewSide?: "left" | "right";
}

const ALL = "전체";

const toneClass: Record<RowStatusTone, string> = {
  success: "bg-status-ok",
  error: "bg-status-error",
  warning: "bg-status-warn",
  neutral: "bg-status-idle",
};

/** 오늘 날짜 YYYY-MM-DD (브라우저 시간대) */
function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const noSubscribe = () => () => {};

/** 페이지는 미리 만들어 두기 때문에 오늘 날짜는 브라우저에서 읽어요. 미리 그릴 때는 null이에요 */
function useToday(): string | null {
  return useSyncExternalStore(noSubscribe, localToday, () => null);
}

const shortDate = (date: string) => date.slice(5).replace("-", "/");
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
const withLabel = (step: TimelineStep, word: string) => (step.label ? `${step.label} ${word}` : word);

/** 다가오는 단계를 부를 말 (기간은 시작) */
const upcomingWord: Record<TimelineStep["kind"], string> = {
  마감: "마감",
  출시: "출시",
  변경: "적용",
  기간: "시작",
  중단: "중단",
  재개: "재개",
};
/** 지난 단계를 부를 말 */
const pastWord: Record<TimelineStep["kind"], string> = {
  마감: "마감됨",
  출시: "출시됨",
  변경: "적용중",
  기간: "종료",
  중단: "중단",
  재개: "재개",
};

/**
 * 단계 목록으로 진행 칸을 정해요 (today는 YYYY-MM-DD).
 * 1) 남은 마감이 있으면 가장 가까운 마감: "협의 마감 D-8" (3일 이내 빨강, 그 밖은 노랑)
 * 2) 지금 진행 중인 기간이 있으면: "판매 진행중 ~2/28" (초록)
 * 3) 다가오는 출시·적용·시작·중단·재개 중 가장 가까운 것: "출시 D-7" (노랑)
 * 4) 모두 지났으면 마지막 단계: "출시됨", "적용중", "종료" 등 (회색)
 */
function stepStatus(steps: TimelineStep[], today: string | null): DomainRow["status"] {
  // 날짜 순, 같은 날이면 마감 → 출시 → 변경 → 중단 → 재개 → 기간 순 (예: 1/8 출시가 1/8 판매 시작보다 먼저)
  const kindOrder: TimelineStep["kind"][] = ["마감", "출시", "변경", "중단", "재개", "기간"];
  const sorted = [...steps].sort((a, b) => a.date.localeCompare(b.date) || kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind));
  if (!today) {
    // 미리 그릴 때는 오늘을 모르니 첫 단계 날짜만 보여줘요
    const first = sorted[0];
    return { label: withLabel(first, first.kind), tone: "neutral", detail: shortDate(first.date) };
  }
  const deadline = sorted.find((s) => s.kind === "마감" && s.date >= today);
  if (deadline) {
    const d = daysBetween(today, deadline.date);
    return { label: withLabel(deadline, "마감"), tone: d <= 3 ? "error" : "warning", detail: `D-${d}` };
  }
  const running = sorted.find((s) => s.kind === "기간" && s.date <= today && (s.end ?? s.date) >= today);
  if (running) {
    return { label: withLabel(running, "진행중"), tone: "success", detail: `~${shortDate(running.end ?? running.date)}` };
  }
  const next = sorted.find((s) => s.date > today);
  if (next) {
    return { label: withLabel(next, upcomingWord[next.kind]), tone: "warning", detail: `D-${daysBetween(today, next.date)}` };
  }
  const last = sorted[sorted.length - 1];
  return { label: withLabel(last, pastWord[last.kind]), tone: "neutral", detail: shortDate(last.end ?? last.date) };
}

function FilterIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 4h12M4.5 8h7M7 12h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M1 8h4.5M10.5 8H15" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function Badge({ label, highlight }: { label: string; highlight?: boolean }) {
  return (
    <span
      className={
        highlight
          ? "inline-flex items-center gap-1.5 rounded-full bg-accent/25 px-2.5 py-0.5 text-xs font-medium text-accent-fg"
          : "inline-flex items-center gap-1.5 rounded-full border border-line/15 px-2.5 py-0.5 text-xs font-medium text-ink"
      }
    >
      <span
        className={`h-2 w-2 rounded-full ${highlight ? "bg-accent" : "border border-ink-muted"}`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}

export default function DomainTemplate({
  title,
  filters = [],
  rows,
  columns = defaultColumns,
  emptyMessage = "표시할 항목이 없어요.",
  lastGroup,
  groupOrder,
  previewSide = "left",
}: DomainTemplateProps) {
  const [selected, setSelected] = useState(ALL);
  const [preview, setPreview] = useState<PreviewContent | null>(null);
  const today = useToday();
  const closePreview = useCallback(() => setPreview(null), []);

  // rows의 groups 값으로 버튼 목록을 만들어요 (groupOrder 순 또는 많은 순, lastGroup은 맨 뒤)
  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      for (const g of row.groups ?? []) counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    const orderIndex = (g: string) => {
      const i = groupOrder?.indexOf(g) ?? -1;
      return i === -1 ? Number.MAX_SAFE_INTEGER : i;
    };
    return [...counts.entries()].sort((a, b) => {
      if (a[0] === lastGroup) return 1;
      if (b[0] === lastGroup) return -1;
      if (groupOrder && orderIndex(a[0]) !== orderIndex(b[0])) return orderIndex(a[0]) - orderIndex(b[0]);
      return b[1] - a[1] || a[0].localeCompare(b[0], "ko");
    });
  }, [rows, lastGroup, groupOrder]);

  const visibleRows = selected === ALL ? rows : rows.filter((row) => row.groups?.includes(selected));

  // 머리글과 행이 같은 열 너비를 쓰도록 columns에서 grid 값을 만들어요 (gap 1rem, 좌우 여백 2rem)
  const gridStyle = {
    gridTemplateColumns: columns.map((c) => columnSize[c.key].track).join(" "),
    minWidth: `${columns.reduce((sum, c) => sum + columnSize[c.key].rem, 0) + (columns.length - 1) + 2}rem`,
  };

  function renderCell(key: ColumnKey, row: DomainRow) {
    switch (key) {
      case "name":
        return row.accent ? (
          <span
            title={row.nameHint}
            className={`inline-flex w-fit max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${accentColors[row.accent].chip}`}
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${accentColors[row.accent].dot}`} aria-hidden="true" />
            <span className="truncate">{row.name}</span>
          </span>
        ) : (
          <span className="truncate font-semibold" title={row.nameHint}>
            {row.name}
          </span>
        );
      case "description": {
        // 제목 한 줄 + (있으면) 요약 한 줄. 마우스를 올리면 제목에만 밑줄
        const text = (
          <>
            <span className="block truncate group-hover:underline">{row.description}</span>
            {row.subtitle && <span className="mt-0.5 block truncate text-xs text-ink-muted">{row.subtitle}</span>}
          </>
        );
        return row.preview ? (
          <button
            type="button"
            onClick={() => setPreview(row.preview ?? null)}
            title={row.descriptionHint}
            className="group min-w-0 text-left text-ink hover:text-ink-strong"
          >
            {text}
          </button>
        ) : row.href ? (
          <a
            href={row.href}
            target="_blank"
            rel="noopener noreferrer"
            title={row.descriptionHint}
            className="group min-w-0 text-ink hover:text-ink-strong"
          >
            {text}
          </a>
        ) : (
          <span className="min-w-0 text-ink" title={row.descriptionHint}>
            {text}
          </span>
        );
      }
      case "status": {
        const status = row.steps?.length ? stepStatus(row.steps, today) : row.status;
        return (
          <span className="flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${toneClass[status.tone]}`} aria-hidden="true" />
            <span className="font-medium">{status.label}</span>
            {status.detail && <span className="text-ink-muted">{status.detail}</span>}
          </span>
        );
      }
      case "badge":
        return <span>{row.badge && <Badge {...row.badge} />}</span>;
      case "code":
        return (
          <span className="flex items-center gap-1.5 font-mono text-ink-soft">
            {row.code && (
              <>
                <CodeIcon />
                {row.code}
              </>
            )}
          </span>
        );
      case "tag":
        return (
          <span className="truncate font-mono text-ink-soft">{row.tag}</span>
        );
      case "time":
        return <span className="text-right text-ink-muted">{row.time}</span>;
      case "avatar":
        return (
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
              row.accent ? accentColors[row.accent].avatar : "bg-gradient-to-br from-avatar-from to-avatar-to"
            }`}
            aria-hidden="true"
          >
            {row.avatar}
          </span>
        );
    }
  }

  return (
    <section className="rounded-xl bg-surface p-5 text-ink-strong">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>

      {groups.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="그룹 필터">
          {[[ALL, rows.length] as const, ...groups].map(([name, count]) => {
            const active = selected === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(name)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-ink-strong text-surface"
                    : "border border-line/15 text-ink-soft hover:border-line/30 hover:text-ink-strong"
                }`}
              >
                {name}
                <span className="text-ink-faint">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-line/20 px-3 py-1.5 text-sm font-medium">
          <FilterIcon />
          Add Filter
        </span>
        {filters.map((f) => (
          <span
            key={`${f.label}-${f.value}`}
            className="rounded-full border border-dashed border-line/20 px-3 py-1.5 text-sm text-ink-muted"
          >
            {f.label} {f.value}
          </span>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border border-line/10">
        <div
          className="grid items-center gap-4 border-b border-line/10 px-4 py-2 text-xs font-medium text-ink-muted"
          style={gridStyle}
        >
          {columns.map((c) => (
            <span key={c.key} className={c.key === "time" ? "text-right" : undefined}>
              {c.label}
            </span>
          ))}
        </div>
        <ul className="divide-y divide-line/10">
          {visibleRows.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink-muted">{emptyMessage}</li>}
          {visibleRows.map((row) => (
            <li key={row.id} className="grid items-center gap-4 px-4 py-3 text-sm hover:bg-fill/[0.03]" style={gridStyle}>
              {columns.map((c) => (
                <Fragment key={c.key}>{renderCell(c.key, row)}</Fragment>
              ))}
            </li>
          ))}
        </ul>
      </div>

      <PreviewDrawer content={preview} onClose={closePreview} side={previewSide} />
    </section>
  );
}
