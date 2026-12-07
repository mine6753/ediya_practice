import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "대시보드",
};

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-screen flex-1">
      <aside className="w-60 shrink-0 border-r border-black/10 p-6 dark:border-white/10">
        <Link href="/dashboard" className="text-lg font-semibold">
          대시보드
        </Link>
        <nav className="mt-6 flex flex-col gap-2 text-sm">
          <Link href="/dashboard" className="hover:underline">
            개요
          </Link>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
