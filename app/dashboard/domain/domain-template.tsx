"use client";

/**
 * 목록형 대시보드 템플릿 (다크 테마)
 *
 * 제목 + 필터 칩 줄 + 행 목록 구조예요. 각 행은
 * 이름 / 설명 / 상태(점 + 라벨 + 보조값) / 배지 / 코드값 / 분류값 / 시간 / 아바타 열로 되어 있어요.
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
 *     groupOrder={rawData.teams.map((t) => t.team)}
 *   />
 */
import { useCallback, useMemo, useState } from "react";
import PreviewDrawer, { type PreviewContent } from "@/app/dashboard/domain/preview-drawer";
/** 강조 색 이름 */
export type AccentColor = "red" | "amber" | "slate" | "emerald" | "blue" | "pink" | "violet" | "cyan";

/** 강조 색별 클래스 (다크 배경에서 읽히도록 밝은 글자 + 옅은 배경) */
export const accentColors: Record<AccentColor, { chip: string; dot: string; avatar: string }> = {
  red: { chip: "bg-red-500/15 text-red-300 ring-red-400/30", dot: "bg-red-400", avatar: "bg-red-500" },
  amber: { chip: "bg-amber-500/15 text-amber-200 ring-amber-400/30", dot: "bg-amber-400", avatar: "bg-amber-500" },
  slate: { chip: "bg-slate-500/20 text-slate-300 ring-slate-400/30", dot: "bg-slate-400", avatar: "bg-slate-500" },
  emerald: { chip: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30", dot: "bg-emerald-400", avatar: "bg-emerald-500" },
  blue: { chip: "bg-blue-500/15 text-blue-300 ring-blue-400/30", dot: "bg-blue-400", avatar: "bg-blue-500" },
  pink: { chip: "bg-pink-500/15 text-pink-300 ring-pink-400/30", dot: "bg-pink-400", avatar: "bg-pink-500" },
  violet: { chip: "bg-violet-500/15 text-violet-300 ring-violet-400/30", dot: "bg-violet-400", avatar: "bg-violet-500" },
  cyan: { chip: "bg-cyan-500/15 text-cyan-300 ring-cyan-400/30", dot: "bg-cyan-400", avatar: "bg-cyan-500" },
};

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
  /** 두 번째 열 (설명, 길면 말줄임) */
  description: string;
  /** 설명에 마우스를 올리면 보일 긴 글 (예: 요약) */
  descriptionHint?: string;
  /** 지정하면 설명이 이 주소로 가는 링크가 돼요 (새 탭) */
  href?: string;
  /** 지정하면 설명을 눌렀을 때 페이지 이동 대신 슬라이드 패널이 열려요 (href보다 우선) */
  preview?: PreviewContent;
  /** 상태 점 + 라벨 (예: Ready, Error) */
  status: { label: string; tone: RowStatusTone; detail?: string };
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
  success: "bg-emerald-400",
  error: "bg-red-500",
  warning: "bg-amber-400",
  neutral: "bg-neutral-500",
};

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

function TagIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="4.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="4.5" cy="12.5" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="11.5" cy="5.5" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M4.5 5v6M11.5 7c0 3-7 2-7 4" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function Badge({ label, highlight }: { label: string; highlight?: boolean }) {
  return (
    <span
      className={
        highlight
          ? "inline-flex items-center gap-1.5 rounded-full bg-blue-600/25 px-2.5 py-0.5 text-xs font-medium text-blue-400"
          : "inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-0.5 text-xs font-medium text-neutral-200"
      }
    >
      <span
        className={`h-2 w-2 rounded-full ${highlight ? "bg-blue-500" : "border border-neutral-400"}`}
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
  emptyMessage = "표시할 항목이 없어요.",
  lastGroup,
  groupOrder,
  previewSide = "left",
}: DomainTemplateProps) {
  const [selected, setSelected] = useState(ALL);
  const [preview, setPreview] = useState<PreviewContent | null>(null);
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

  return (
    <section className="rounded-xl bg-black p-5 text-white">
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
                    ? "bg-white text-black"
                    : "border border-white/15 text-neutral-300 hover:border-white/30 hover:text-white"
                }`}
              >
                {name}
                <span className="text-neutral-500">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-sm font-medium">
          <FilterIcon />
          Add Filter
        </span>
        {filters.map((f) => (
          <span
            key={`${f.label}-${f.value}`}
            className="rounded-full border border-dashed border-white/20 px-3 py-1.5 text-sm text-neutral-400"
          >
            {f.label} {f.value}
          </span>
        ))}
      </div>

      <ul className="mt-4 divide-y divide-white/10 overflow-x-auto rounded-lg border border-white/10">
        {visibleRows.length === 0 && <li className="px-4 py-8 text-center text-sm text-neutral-400">{emptyMessage}</li>}
        {visibleRows.map((row) => (
          <li
            key={row.id}
            className="grid min-w-[56rem] grid-cols-[8rem_minmax(0,1fr)_8rem_8.5rem_5.5rem_8rem_auto_1.5rem] items-center gap-4 px-4 py-3 text-sm hover:bg-white/[0.03]"
          >
            {row.accent ? (
              <span
                className={`inline-flex w-fit max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${accentColors[row.accent].chip}`}
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${accentColors[row.accent].dot}`} aria-hidden="true" />
                <span className="truncate">{row.name}</span>
              </span>
            ) : (
              <span className="truncate font-semibold">{row.name}</span>
            )}
            {row.preview ? (
              <button
                type="button"
                onClick={() => setPreview(row.preview ?? null)}
                title={row.descriptionHint}
                className="truncate text-left text-neutral-200 hover:text-white hover:underline"
              >
                {row.description}
              </button>
            ) : row.href ? (
              <a
                href={row.href}
                target="_blank"
                rel="noopener noreferrer"
                title={row.descriptionHint}
                className="truncate text-neutral-200 hover:text-white hover:underline"
              >
                {row.description}
              </a>
            ) : (
              <span className="truncate text-neutral-200" title={row.descriptionHint}>
                {row.description}
              </span>
            )}
            <span className="flex items-center gap-2">
              <span className={`h-2 w-2 shrink-0 rounded-full ${toneClass[row.status.tone]}`} aria-hidden="true" />
              <span className="font-medium">{row.status.label}</span>
              {row.status.detail && <span className="text-neutral-400">{row.status.detail}</span>}
            </span>
            <span>{row.badge && <Badge {...row.badge} />}</span>
            <span className="flex items-center gap-1.5 font-mono text-neutral-300">
              {row.code && (
                <>
                  <CodeIcon />
                  {row.code}
                </>
              )}
            </span>
            <span className="flex min-w-0 items-center gap-1.5 font-mono text-neutral-300">
              {row.tag && (
                <>
                  <TagIcon />
                  <span className="truncate">{row.tag}</span>
                </>
              )}
            </span>
            <span className="text-right text-neutral-400">{row.time}</span>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                row.accent ? accentColors[row.accent].avatar : "bg-gradient-to-br from-orange-400 to-pink-500"
              }`}
              aria-hidden="true"
            >
              {row.avatar}
            </span>
          </li>
        ))}
      </ul>

      <PreviewDrawer content={preview} onClose={closePreview} side={previewSide} />
    </section>
  );
}
