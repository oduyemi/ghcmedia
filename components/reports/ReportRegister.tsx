
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Clock3,
  FileText,
  Filter,
  Globe2,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { Report, Stats } from "@/types/reports";
import { dateLabel, personName, statusLabels, statusStyle } from "@/utils/reports";
import StatCard from "./StatCard";

type ReportRegisterProps = {
  reports: Report[];
  stats: Stats;
  loading: boolean;
  error: string;
  isAdmin: boolean;
  page: number;
  pages: number;
  search: string;
  status: string;
  reportType: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onReportTypeChange: (value: string) => void;
  onPreviousPage: () => void;
  onNextPage: () => void;
  onOpenReport: (report: Report) => void;
  onRetry: () => void;
};

export default function ReportRegister({
  reports,
  stats,
  loading,
  error,
  isAdmin,
  page,
  pages,
  search,
  status,
  reportType,
  onSearchChange,
  onStatusChange,
  onReportTypeChange,
  onPreviousPage,
  onNextPage,
  onOpenReport,
  onRetry,
}: ReportRegisterProps) {
  const controlClass =
    "h-10 w-full rounded-xl border border-slate-200 bg-white text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:focus:border-blue-500 dark:focus:ring-blue-500/10";

  return (
    <>
      {/* Overview statistics */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <StatCard
          label="All reports"
          value={stats.total}
          icon={FileText}
          tone="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
        />
        <StatCard
          label="Pending review"
          value={stats.pendingReview}
          icon={Clock3}
          tone="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
        />
        <StatCard
          label="Approved"
          value={stats.approved}
          icon={ShieldCheck}
          tone="bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
        />
        <StatCard
          label="Published"
          value={stats.published}
          icon={Globe2}
          tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
        />
        <StatCard
          label="Drafts"
          value={stats.drafts}
          icon={Activity}
          tone="bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
        />
      </section>

      {/* Report register */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03] dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/10">
        {/* Register header and filters */}
        <div className="border-b border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40 sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start gap-3">
              <div className="hidden rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:block">
                <FileText size={19} />
              </div>
              <div>
                <h2 className="font-semibold tracking-tight text-slate-900 dark:text-white">
                  Report register
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {isAdmin
                    ? "All report submissions across the media team."
                    : "Reports submitted from your assigned services."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:flex xl:items-center">
              <label className="relative sm:col-span-2 xl:col-span-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                  size={16}
                />
                <input
                  value={search}
                  onChange={(event) => onSearchChange(event.target.value)}
                  placeholder="Search report title..."
                  className={`${controlClass} pl-9 pr-3 sm:w-full xl:w-56`}
                />
              </label>

              <select
                value={status}
                onChange={(event) => onStatusChange(event.target.value)}
                className={`${controlClass} px-3 sm:w-full xl:w-40`}
                aria-label="Filter by status"
              >
                <option value="">All statuses</option>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                value={reportType}
                onChange={(event) => onReportTypeChange(event.target.value)}
                className={`${controlClass} px-3 sm:col-span-2 xl:col-span-1 xl:w-48`}
                aria-label="Filter by report type"
              >
                <option value="">All report types</option>
                <option value="SERVICE">Service</option>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
                <option value="SPECIAL_PROGRAMME">Special programme</option>
              </select>
            </div>
          </div>
        </div>

        {/* Register content */}
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3">
            <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-400" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Loading reports...
            </p>
          </div>
        ) : error ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              <FileText size={21} />
            </div>
            <p className="mt-4 max-w-md text-sm font-medium text-rose-700 dark:text-rose-400">
              {error}
            </p>
            <button
              onClick={onRetry}
              className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/15"
            >
              Try again
            </button>
          </div>
        ) : reports.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              <Filter size={23} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
              No reports found
            </h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {isAdmin
                ? "Reports submitted by members will appear here."
                : "Create a report from one of your assigned services to get started."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {reports.map((report) => {
              const occurrence =
                report.serviceOccurrenceId &&
                typeof report.serviceOccurrenceId === "object"
                  ? report.serviceOccurrenceId
                  : null;

              return (
                <button
                  key={report._id}
                  onClick={() => onOpenReport(report)}
                  className="group flex w-full flex-col gap-3 px-4 py-4 text-left transition-colors hover:bg-slate-50/80 focus-visible:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/50 dark:hover:bg-slate-900/70 dark:focus-visible:bg-slate-900/70 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-700 transition-colors group-hover:border-blue-200 group-hover:bg-blue-100 dark:border-blue-500/15 dark:bg-blue-500/10 dark:text-blue-400 dark:group-hover:bg-blue-500/15">
                      <FileText size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="max-w-full truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400 sm:text-[15px]">
                          {report.title}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusStyle(report.status)}`}
                        >
                          {statusLabels[report.status]}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        {report.reportType.replaceAll("_", " ")}
                        {report.serviceType
                          ? ` · ${report.serviceType.replaceAll("_", " ")}`
                          : ""}
                        {occurrence?.title ? ` · ${occurrence.title}` : ""}
                      </p>

                      <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                        {isAdmin
                          ? `Submitted by ${personName(report.createdBy)} · `
                          : ""}
                        {dateLabel(report.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 pl-[52px] dark:border-slate-800 sm:justify-end sm:border-0 sm:pt-0 sm:pl-0">
                    <div className="flex items-center gap-4 sm:gap-5">
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                          {report.summary?.completedAssessments || 0}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
                          Assessments
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                          {report.summary?.checklistCompletionPercentage == null
                            ? "—"
                            : `${report.summary.checklistCompletionPercentage}%`}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
                          Checklist
                        </p>
                      </div>
                    </div>

                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:bg-blue-50 group-hover:text-blue-600 dark:text-slate-600 dark:group-hover:bg-blue-500/10 dark:group-hover:text-blue-400">
                      <ArrowRight size={17} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/40 sm:px-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Page{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {page}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {pages}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={onPreviousPage}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              aria-label="Previous page"
            >
              <ArrowLeft size={16} />
            </button>

            <button
              disabled={page >= pages || loading}
              onClick={onNextPage}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              aria-label="Next page"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
