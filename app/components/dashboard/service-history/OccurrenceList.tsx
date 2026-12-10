import Link from "next/link";
import { ArrowUpRight, CalendarDays, ClipboardCheck, FileText, Video } from "lucide-react";
import type { OccurrenceListItem } from "@/types/service-history";
import { Badge } from "@/components/ui/badge";

function dateTime(value: string) {
  if (!value) return "Date not set";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
  }).format(new Date(value));
}

function statusClass(status: string) {
  if (status === "COMPLETED") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "SCHEDULED") return "border-sky-200 bg-sky-50 text-sky-700";
  return "border-slate-200 bg-slate-100 text-slate-600";
}

export function OccurrenceList({ items }: { items: OccurrenceListItem[] }) {
  if (!items.length) return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00A3E0]/10 text-[#00A3E0]"><CalendarDays className="h-6 w-6" /></div>
      <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">No services found</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">Try changing your filters, or check back after service occurrences have been added.</p>
    </div>
  );

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Link key={item.id} href={`/portal/service-history/${item.id}`} className="group block rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#00A3E0]/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B2265]/[0.07] text-[#0B2265] dark:bg-[#00A3E0]/10 dark:text-[#55C8EF]"><Video className="h-5 w-5" /></div>
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <p className="truncate font-semibold text-slate-900 dark:text-white">{item.title}</p>
                  <Badge variant="outline" className={statusClass(item.status)}>{item.status.replaceAll("_", " ")}</Badge>
                </div>
                <p className="text-sm text-slate-500">{item.serviceLabel}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays className="h-3.5 w-3.5" />{dateTime(item.startsAt)}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 pl-14 text-xs text-slate-500 sm:pl-0">
              <span className="flex items-center gap-1.5"><Video className="h-3.5 w-3.5" />{item.assessmentCount} assessments</span>
              <span className="flex items-center gap-1.5"><ClipboardCheck className="h-3.5 w-3.5" />{item.checklistCount} checklists</span>
              <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" />{item.reportStatus ? item.reportStatus.replaceAll("_", " ") : "No report"}</span>
              <ArrowUpRight className="ml-auto h-4 w-4 text-slate-400 transition group-hover:text-[#00A3E0]" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
