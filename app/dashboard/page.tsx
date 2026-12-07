import DomainTemplate from "@/app/dashboard/domain/domain-template";
import { NO_TEAM, noticeToRow } from "@/app/dashboard/domain/notice-rows";
import { noticeData } from "@/data/schema";

export default function DashboardPage() {
  const reviewCount = noticeData.items.filter((item) => item.review_required).length;

  return (
    <DomainTemplate
      title="공지 분류"
      filters={[
        { label: "Source", value: noticeData.source },
        { label: "Classified", value: noticeData.classified_at },
        { label: "Total", value: `${noticeData.count}건` },
        { label: "Review", value: `${reviewCount}건` },
      ]}
      rows={noticeData.items.map(noticeToRow)}
      lastGroup={NO_TEAM}
    />
  );
}
