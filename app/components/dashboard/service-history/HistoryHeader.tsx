import Link from "next/link";
import { ArrowLeft, CalendarDays, History } from "lucide-react";

export function HistoryHeader({
  eyebrow = "MEDIA OPERATIONS",
  title = "Service history",
  description = "A central record of services, programmes, assessments and reports.",
  backHref,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  backHref?: string;
}) {
  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-[#0B2265] px-6 py-7 text-white shadow-sm sm:px-8">
      <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-[#00A3E0]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 right-1/3 h-56 w-56 rounded-full bg-[#FFC72C]/15 blur-3xl" />
      <div className="relative">
        {backHref ? (
          <Link href={backHref} className="mb-5 inline-flex items-center gap-2 text-sm text-white/75 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to service history
          </Link>
        ) : (
          <div className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#8DDBF5]">
            <History className="h-4 w-4" /> {eyebrow}
          </div>
        )}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="mb-2 text-sm font-medium text-white/65">{eyebrow}</p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-gray-300 dark:text-white">{title}</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">{description}</p>
          </div>
          <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 sm:flex">
            <CalendarDays className="h-7 w-7 text-[#FFC72C]" />
          </div>
        </div>
      </div>
    </div>
  );
}
