"use client";
import {
  ChartNoAxesCombined,
  RefreshCw,
  CalendarDays,
  SlidersHorizontal,
  UsersRound,
  ChevronDown,
} from "lucide-react";
import type { Analytics } from "@/types/performance";

type Props = {
  isAdmin: boolean;
  period: string;
  serviceType: string;
  operatorId: string;
  data: Analytics | null;
  loading: boolean;
  onPeriodChange: (value: string) => void;
  onServiceTypeChange: (value: string) => void;
  onOperatorChange: (value: string) => void;
  onRefresh: () => void;
};

const selectClass =
  "h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3.5 pr-10 text-sm font-medium text-slate-700 shadow-sm outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#00A3E0] focus:ring-4 focus:ring-[#00A3E0]/10 dark:border-white/[0.09] dark:bg-[#111a29] dark:text-slate-200 dark:hover:border-white/20 dark:focus:border-[#41B6E6] dark:focus:ring-[#41B6E6]/10";

function FilterSelect({
  label,
  value,
  onChange,
  children,
  icon: Icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  icon: React.ElementType;
}) {
  return (
    <div className="min-w-0 flex-1">
      <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <Icon size={13} />
        {label}
      </label>

      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={selectClass}
        >
          {children}
        </select>

        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
      </div>
    </div>
  );
}

export default function PerformanceHeader(props: Props) {
  const {
    isAdmin,
    period,
    serviceType,
    operatorId,
    data,
    loading,
    onPeriodChange,
    onServiceTypeChange,
    onOperatorChange,
    onRefresh,
  } = props;

  return (
    <section className="relative min-w-0 space-y-6 mb-4">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/[0.07] dark:bg-[#111a29] sm:p-6 lg:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#EAF4FF] opacity-80 dark:bg-[#00A3E0]/[0.045]" />
        <div className="pointer-events-none absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-[#E9F8F5] opacity-70 dark:bg-[#00A859]/[0.035]" />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#D5E9FF] bg-[#EAF4FF] text-[#0B2265] dark:border-[#41B6E6]/20 dark:bg-[#41B6E6]/10 dark:text-[#41B6E6] sm:h-14 sm:w-14">
              <ChartNoAxesCombined size={25} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1683B8] dark:text-[#41B6E6]">
                  Media team intelligence
                </span>

                <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />

                <span className="text-[11px] font-medium text-slate-400">
                  Performance analytics
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                Performance trends
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                {isAdmin
                  ? "Explore camera-operator performance, technical strengths, and service-level patterns across the media team."
                  : "Understand your technical performance, track your progress, and identify the skills that deserve your attention."}
              </p>
            </div>
          </div>

          {/* Refresh action */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh performance analytics"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-[#00A3E0]/40 hover:bg-[#EAF4FF] hover:text-[#0B2265] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-[#41B6E6]/30 dark:hover:bg-[#41B6E6]/10 dark:hover:text-[#41B6E6] sm:self-auto"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/[0.07] dark:bg-[#111a29] sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
            <SlidersHorizontal size={15} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-800 dark:text-white">
              Refine analytics
            </h2>
            <p className="text-xs text-slate-400">
              Filter performance data by period and service
            </p>
          </div>
        </div>

        <div
          className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
            isAdmin ? "xl:grid-cols-3" : "xl:grid-cols-2"
          }`}
        >
          <FilterSelect
            label="Reporting period"
            value={period}
            onChange={onPeriodChange}
            icon={CalendarDays}
          >
            <option value="3m">Last 3 months</option>
            <option value="6m">Last 6 months</option>
            <option value="12m">Last 12 months</option>
            <option value="all">All available</option>
          </FilterSelect>

          <FilterSelect
            label="Service category"
            value={serviceType}
            onChange={onServiceTypeChange}
            icon={ChartNoAxesCombined}
          >
            <option value="ALL">All services</option>
            <option value="BUSINESS">Business</option>
            <option value="CELEBRATION">Celebration</option>
            <option value="MC_LIVE">MC Live</option>
            <option value="WOW">WOW Worship</option>
            <option value="SPECIAL_PROGRAMME">Special programmes</option>
          </FilterSelect>

          {isAdmin && (
            <FilterSelect
              label="Camera operator"
              value={operatorId}
              onChange={onOperatorChange}
              icon={UsersRound}
            >
              <option value="ALL">All operators</option>
              {data?.operatorOptions?.map((operator) => (
                <option key={operator.id} value={operator.id}>
                  {operator.name}
                </option>
              ))}
            </FilterSelect>
          )}
        </div>
      </div>
    </section>
  );
}
