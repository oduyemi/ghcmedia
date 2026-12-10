import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import type { ReportListItem } from "@/types/service-history";
import { Badge } from "@/components/ui/badge";

const statusTone: Record<string, string> = {
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  APPROVED: "border-sky-200 bg-sky-50 text-sky-700",
  PENDING_REVIEW: "border-amber-200 bg-amber-50 text-amber-700",
  DRAFT: "border-slate-200 bg-slate-100 text-slate-600",
};

export function ReportArchive({ items }: { items: ReportListItem[] }) {
  if (!items.length) return <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center text-sm text-slate-500 dark:border-slate-700">No reports are available in this archive yet.</div>;
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Link key={item.id} href={`/portal/service-history/reports/${item.id}`} className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-[#00A3E0]/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00A3E0]/10 text-[#00A3E0]"><FileText className="h-5 w-5" /></div>
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{item.reportType.replaceAll("_", " ")}{item.serviceType ? ` · ${item.serviceType.replaceAll("_", " ")}` : ""} · {new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(new Date(item.date))}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 pl-14 sm:pl-0">
            <Badge variant="outline" className={statusTone[item.status] || ""}>{item.status.replaceAll("_", " ")}</Badge>
            <span className="text-xs text-slate-500">{item.visibility}</span>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#00A3E0]" />
          </div>
        </Link>
      ))}
    </div>
  );
}
