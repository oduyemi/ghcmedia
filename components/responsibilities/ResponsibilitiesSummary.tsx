import { AlertCircle, CheckCircle2, CalendarDays, Clock3, UserRound, ArrowUpRight } from "lucide-react";
import type { Row } from "@/types/responsibilities";

  
  export function ResponsibilitiesAlerts({error, notice}: {
    error: string;
    notice: string;
  }) {
    return (
      <div className="space-y-3 mt-3">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-rose-200/80 bg-rose-50/80 p-4 dark:border-rose-500/20 dark:bg-rose-500/[0.07]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              <AlertCircle size={18} />
            </div>
  
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">
                Something needs your attention
              </p>
              <p className="mt-1 text-sm leading-5 text-rose-700 dark:text-rose-300/80">
                {error}
              </p>
            </div>
          </div>
        )}
  
        {notice && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/80 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/[0.07]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <CheckCircle2 size={18} />
            </div>
  
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                Action completed
              </p>
              <p className="mt-1 text-sm leading-5 text-emerald-700 dark:text-emerald-300/80">
                {notice}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }
  
  export function ResponsibilitiesStats({ rows }: { rows: Row[] }) {
    const stats = [
      {
        label: "Service occurrences",
        description: "Services in your register",
        value: rows.length,
        icon: CalendarDays,
        iconStyle:
          "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
        accent: "bg-blue-500",
      },
      {
        label: "Assigned to me",
        description: "Services under your care",
        value: rows.filter((row) => row.isAssignedToMe).length,
        icon: UserRound,
        iconStyle:
          "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
        accent: "bg-violet-500",
      },
      {
        label: "Awaiting checklist review",
        description: "Submitted for approval",
        value: rows.filter((row) =>
          ["PENDING_REVIEW", "SUBMITTED"].includes(row.checklistStatus)
        ).length,
        icon: Clock3,
        iconStyle:
          "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
        accent: "bg-amber-500",
      },
    ];
  
    return (
      <section
        aria-label="Responsibilities overview"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
  
          return (
            <div
              key={stat.label}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-200/40 dark:border-white/[0.08] dark:bg-[#111827] dark:shadow-none dark:hover:border-white/[0.13]"
            >
              <div
                className={`absolute inset-x-0 top-0 h-[2px] ${stat.accent} opacity-70`}
              />
  
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
  
                  <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    {stat.description}
                  </p>
                </div>
  
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconStyle}`}
                >
                  <Icon size={19} strokeWidth={1.8} />
                </div>
              </div>
  
              <div className="mt-5 flex items-end justify-between">
                <p className="text-3xl font-bold tracking-tight tabular-nums text-slate-950 dark:text-white">
                  {stat.value.toLocaleString()}
                </p>
  
                <ArrowUpRight
                  size={17}
                  className="mb-1 text-slate-300 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-slate-600"
                />
              </div>
            </div>
          );
        })}
      </section>
    );
  }
  