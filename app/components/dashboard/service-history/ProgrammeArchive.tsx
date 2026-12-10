import Link from "next/link";
import { ArrowUpRight, CalendarRange, MapPin, RadioTower } from "lucide-react";
import type { ProgrammeListItem } from "@/types/service-history";
import { Badge } from "@/components/ui/badge";

function dateRange(start: string, end: string) {
  const format = (value: string) => new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(new Date(value));
  return `${format(start)} – ${format(end)}`;
}

export function ProgrammeArchive({ items }: { items: ProgrammeListItem[] }) {
  if (!items.length) return <Empty text="No special programmes have been added to the archive yet." />;
  return (
    <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {items.map((item) => (
        <Link key={item.id} href={`/portal/service-history/programmes/${item.id}`} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#00A3E0]/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFC72C]/20 text-[#9A7000]"><RadioTower className="h-5 w-5" /></div>
            <Badge variant="outline">{item.status}</Badge>
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#00A3E0]">{item.category}</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
          <p className="mt-3 flex items-center gap-2 text-sm text-slate-500"><CalendarRange className="h-4 w-4 shrink-0" />{dateRange(item.startDate, item.endDate)}</p>
          {item.venue && <p className="mt-2 flex items-center gap-2 text-sm text-slate-500"><MapPin className="h-4 w-4 shrink-0" />{item.venue}</p>}
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800">
            <span>{item.occurrenceCount} linked service{item.occurrenceCount === 1 ? "" : "s"}</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#0B2265] group-hover:text-[#00A3E0] dark:text-[#55C8EF]">View programme <ArrowUpRight className="h-3.5 w-3.5" /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center text-sm text-slate-500 dark:border-slate-700">{text}</div>;
}
