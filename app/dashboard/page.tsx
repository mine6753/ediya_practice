import DomainTemplate from "@/app/dashboard/domain/domain-template";
import { noticeToRow } from "@/app/dashboard/domain/notice-rows";
import { getAllNotices, rawData } from "@/data/schema";

export default function DashboardPage() {
  const notices = getAllNotices();
  const count = (p: 1 | 2 | 3) => notices.filter((n) => n.priority === p).length;

  return (
    <DomainTemplate
      title="본사 공지"
      filters={[
        { label: "Source", value: rawData.source },
        { label: "Base", value: rawData.base_date },
        { label: "Total", value: `${rawData.total}건` },
        { label: "긴급", value: `${count(1)}건` },
        { label: "중요", value: `${count(2)}건` },
        { label: "참고", value: `${count(3)}건` },
      ]}
      rows={notices.map(noticeToRow)}
      columns={[
        { key: "name", label: "유형" },
        { key: "status", label: "진행" },
        { key: "description", label: "제목 · 요약" },
        { key: "badge", label: "팀" },
        { key: "tag", label: "게시일" },
      ]}
      groupOrder={rawData.teams.map((t) => t.team)}
    />
  );
}
