import { ArrowUpRight, ClipboardCheck, RefreshCw, Video, CalendarDays } from "lucide-react";
import type { PageMode } from "@/types/responsibilities";

const copy: Record<
  PageMode,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    icon: typeof CalendarDays;
    accent: string;
    iconStyle: string;
  }
> = {
  assigned: {
    eyebrow: "Service management",
    title: "Assigned services",
    subtitle:
      "Keep track of upcoming services, see who is responsible, and manage team assignments.",
    icon: CalendarDays,
    accent: "bg-blue-500",
    iconStyle:
      "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  checklist: {
    eyebrow: "Service readiness",
    title: "Pre-service checklist",
    subtitle:
      "Work through the readiness checklist to ensure every service is properly prepared before the team goes live.",
    icon: ClipboardCheck,
    accent: "bg-emerald-500",
    iconStyle:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  assessment: {
    eyebrow: "Team evaluation",
    title: "Camera assessments",
    subtitle:
      "Evaluate camera operations, document individual performance, and submit your per-service assessments.",
    icon: Video,
    accent: "bg-violet-500",
    iconStyle:
      "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  },
};

export default function ResponsibilitiesHeader({
  mode,
  onRefresh,
}: {
  mode: PageMode;
  onRefresh: () => void;
}) {
  const content = copy[mode];
  const Icon = content.icon;

  return (
    <header className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/30 dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-none sm:p-7">
      {/* Subtle decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-blue-500/[0.04] blur-3xl dark:bg-blue-400/[0.07]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-violet-500/[0.035] blur-3xl dark:bg-violet-400/[0.05]"
      />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-4 flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${content.iconStyle}`}
            >
              <Icon size={19} strokeWidth={1.8} />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                {content.eyebrow}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${content.accent}`}
                />
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  My responsibilities
                </span>
              </div>
            </div>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-[2rem]">
            {content.title}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-[15px]">
            {content.subtitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onRefresh}
            className="group inline-flex h-11 items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-blue-400/30 dark:hover:bg-blue-500/10 dark:hover:text-blue-300"
          >
            <RefreshCw
              size={15}
              strokeWidth={2}
              className="transition-transform duration-500 group-hover:rotate-180"
            />
            Refresh
            <ArrowUpRight
              size={14}
              className="ml-0.5 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-slate-500"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
