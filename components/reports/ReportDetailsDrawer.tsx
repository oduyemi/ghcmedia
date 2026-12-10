import {
  CheckCircle2,
  Globe2,
  Loader2,
  X,
  FileText,
  ClipboardCheck,
  Camera,
  CalendarDays,
  ShieldCheck,
  Eye,
} from "lucide-react";
import type { Report, ReportAction, ReportDetail, ReportStatus, ReportType } from "@/types/reports";
import {
  dateLabel,
  statusLabels,
  statusStyle,
} from "@/utils/reports";

type ReportDetailsDrawerProps = {
  selectedReport: Report | null;
  report: ReportDetail | null;
  loading: boolean;
  isAdmin: boolean;
  actionLoading: boolean;
  publicSummary: string;
  onPublicSummaryChange: (value: string) => void;
  onClose: () => void;
  onReview: (action: ReportAction) => void;
};

const metadataClass =
  "rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60";

const sectionHeadingClass =
  "text-sm font-semibold tracking-tight text-slate-900 dark:text-white";

export default function ReportDetailsDrawer({
  selectedReport,
  report,
  loading,
  isAdmin,
  actionLoading,
  publicSummary,
  onPublicSummaryChange,
  onClose,
  onReview,
}: ReportDetailsDrawerProps) {
  if (!selectedReport) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[3px]">
      <button
        className="absolute inset-0 cursor-default"
        aria-label="Close report details"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950">
        {/* Drawer header */}
        <div className="shrink-0 border-b border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-950 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                <FileText size={15} />
                <p className="text-[10px] font-bold uppercase tracking-[0.16em]">
                  Media operations / Reports
                </p>
              </div>

              <h2 className="mt-2 max-w-lg text-lg font-semibold tracking-tight text-slate-950 dark:text-white sm:text-xl">
                {selectedReport.title}
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Review report information, source records and publication status.
              </p>
            </div>

            <button
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Drawer content */}
        <div className="flex-1 overflow-y-auto bg-slate-50/60 p-5 dark:bg-slate-950 sm:p-6">
          {loading ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3">
              <Loader2
                className="animate-spin text-blue-600 dark:text-blue-400"
                size={25}
              />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Loading report details...
              </p>
            </div>
          ) : report ? (
            <div className="space-y-6">
              {/* Status overview */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.02] dark:border-slate-800 dark:bg-slate-900/50">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-inset ${statusStyle(report.status)}`}
                  >
                    {statusLabels[report.status as ReportStatus]}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Eye size={12} />
                    {report.visibility}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <CalendarDays size={14} />
                  <span>{dateLabel(report.date)}</span>
                </div>
              </section>

              {/* Report metadata */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className={sectionHeadingClass}>
                    Report overview
                  </h3>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Summary
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className={metadataClass}>
                    <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
                      <FileText size={14} />
                      <p className="text-[11px] font-medium">Report type</p>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {report.reportType?.replaceAll("_", " ")}
                    </p>
                  </div>

                  <div className={metadataClass}>
                    <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
                      <CalendarDays size={14} />
                      <p className="text-[11px] font-medium">Service</p>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {report.serviceType?.replaceAll("_", " ") || "—"}
                    </p>
                  </div>

                  <div className={metadataClass}>
                    <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
                      <Camera size={14} />
                      <p className="text-[11px] font-medium">Assessments</p>
                    </div>
                    <p className="mt-2 text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                      {report.summary?.completedAssessments || 0}
                    </p>
                  </div>

                  <div className={metadataClass}>
                    <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
                      <ClipboardCheck size={14} />
                      <p className="text-[11px] font-medium">
                        Checklist completion
                      </p>
                    </div>
                    <p className="mt-2 text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                      {report.summary?.checklistCompletionPercentage == null
                        ? "—"
                        : `${report.summary.checklistCompletionPercentage}%`}
                    </p>
                  </div>
                </div>
              </section>

              {/* Source assessments */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Camera
                      size={16}
                      className="text-blue-600 dark:text-blue-400"
                    />
                    <h3 className={sectionHeadingClass}>
                      Source assessments
                    </h3>
                  </div>

                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {report.sourceAssessmentIds?.length || 0}
                  </span>
                </div>

                <div className="space-y-2">
                  {(report.sourceAssessmentIds || []).map((assessment) => (
                    <div
                      key={assessment._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                          <Camera size={16} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {assessment.subject?.name ||
                              [
                                assessment.subjectUserId?.fname,
                                assessment.subjectUserId?.lname,
                              ]
                                .filter(Boolean)
                                .join(" ") ||
                              "Camera operator"}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            {assessment.cameraPosition?.replaceAll("_", " ") ||
                              "Camera assessment"}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                          {typeof assessment.percentage === "number"
                            ? `${assessment.percentage.toFixed(1)}%`
                            : "—"}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                          {assessment.ratingBand || "Not rated"}
                        </p>
                      </div>
                    </div>
                  ))}

                  {!report.sourceAssessmentIds?.length && (
                    <div className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No assessment records attached to this report.
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* Source checklists */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck
                      size={16}
                      className="text-emerald-600 dark:text-emerald-400"
                    />
                    <h3 className={sectionHeadingClass}>
                      Source checklists
                    </h3>
                  </div>

                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {report.sourceChecklistSubmissionIds?.length || 0}
                  </span>
                </div>

                <div className="space-y-2">
                  {(report.sourceChecklistSubmissionIds || []).map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                        <ClipboardCheck size={16} />
                      </div>

                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {item.title ||
                          item.checklistTitle ||
                          "Checklist submission"}
                      </p>
                    </div>
                  ))}

                  {!report.sourceChecklistSubmissionIds?.length && (
                    <div className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No checklist records attached to this report.
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* Highlights */}
              {!!report.highlights?.length && (
                <section>
                  <div className="mb-3 flex items-center gap-2">
                    <ShieldCheck
                      size={16}
                      className="text-violet-600 dark:text-violet-400"
                    />
                    <h3 className={sectionHeadingClass}>
                      Report highlights
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {report.highlights.map((item) => (
                      <div
                        key={item.highlightId}
                        className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/50"
                      >
                        {item.category && (
                          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                            {item.category}
                          </p>
                        )}

                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </p>

                        <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Admin review */}
              {isAdmin && (
                <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm dark:border-blue-500/20 dark:bg-slate-900/60">
                  <div className="flex items-center gap-3 border-b border-blue-100 bg-blue-50/70 px-4 py-3.5 dark:border-blue-500/15 dark:bg-blue-500/[0.07]">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400">
                      <ShieldCheck size={18} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        Admin review
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Review and manage report publication.
                      </p>
                    </div>
                  </div>

                  <div className="p-4">
                    {report.status === "PENDING_REVIEW" && (
                      <>
                        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          Review the submitted report and its source records.
                          Once approved, you can prepare a public-facing
                          summary for publication.
                        </p>

                        <button
                          disabled={actionLoading}
                          onClick={() => onReview("APPROVE")}
                          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                        >
                          {actionLoading ? (
                            <Loader2 className="animate-spin" size={16} />
                          ) : (
                            <CheckCircle2 size={16} />
                          )}
                          Approve report
                        </button>
                      </>
                    )}

                    {(report.status === "APPROVED" ||
                      report.status === "PUBLISHED") && (
                      <>
                        <div>
                          <label
                            htmlFor="approved-public-summary"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                          >
                            Approved public summary
                          </label>

                          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            This is the version of the report that will be
                            visible to the public.
                          </p>

                          <textarea
                            id="approved-public-summary"
                            value={publicSummary}
                            onChange={(event) =>
                              onPublicSummaryChange(event.target.value)
                            }
                            rows={6}
                            maxLength={10000}
                            placeholder="Write the version of this report suitable for public viewing..."
                            className="mt-3 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:placeholder:text-slate-600 dark:focus:border-blue-500 dark:focus:bg-slate-950"
                          />

                          <div className="mt-1.5 flex justify-end">
                            <p className="text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
                              {publicSummary.length.toLocaleString()} / 10,000
                            </p>
                          </div>
                        </div>

                        <button
                          disabled={actionLoading || !publicSummary.trim()}
                          onClick={() => onReview("PUBLISH")}
                          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                        >
                          {actionLoading ? (
                            <Loader2 className="animate-spin" size={16} />
                          ) : (
                            <Globe2 size={16} />
                          )}
                          {report.status === "PUBLISHED"
                            ? "Update publication"
                            : "Publish report"}
                        </button>
                      </>
                    )}

                    {report.status === "PUBLISHED" && (
                      <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                        <Globe2
                          size={15}
                          className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400"
                        />
                        <p className="text-xs leading-relaxed text-emerald-800 dark:text-emerald-300">
                          This report is publicly visible. Updating the
                          publication will replace its approved public summary.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <FileText size={21} />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                Unable to display report details
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Please close this panel and try opening the report again.
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
