import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "대시보드",
};

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return <main className="flex-1 p-8">{children}</main>;
}
