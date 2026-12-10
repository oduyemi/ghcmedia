
import {
  Loader2,
  Plus,
  X,
  FileText,
  CalendarDays,
  Camera,
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import type {
  Checklist,
  Occurrence,
  OccurrencePayload,
  SourceAssessment,
} from "@/types/reports";
import { dateLabel } from "@/utils/reports";

type CreateReportModalProps = {
  open: boolean;
  occurrences: Occurrence[];
  occurrenceId: string;
  sourceData: OccurrencePayload | null;
  sourceLoading: boolean;
  title: string;
  assessmentIds: string[];
  checklistIds: string[];
  createLoading: boolean;
  createError: string;
  onOccurrenceChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  setAssessmentIds: Dispatch<SetStateAction<string[]>>;
  setChecklistIds: Dispatch<SetStateAction<string[]>>;
  onClose: () => void;
  onSubmit: () => void;
};

function assessmentName(item: SourceAssessment) {
  return (
    item.subject?.name ||
    [item.subjectUserId?.fname, item.subjectUserId?.lname]
      .filter(Boolean)
      .join(" ") ||
    "Camera operator"
  );
}

function checklistName(item: Checklist) {
  return item.title || item.checklistTitle || "Checklist submission";
}

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:placeholder:text-slate-600 dark:hover:border-slate-600 dark:focus:border-blue-500";

const panelClass =
  "overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50";

export default function CreateReportModal({
  open,
  occurrences,
  occurrenceId,
  sourceData,
  sourceLoading,
  title,
  assessmentIds,
  checklistIds,
  createLoading,
  createError,
  onOccurrenceChange,
  onTitleChange,
  setAssessmentIds,
  setChecklistIds,
  onClose,
  onSubmit,
}: CreateReportModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-[3px] sm:p-5">
      <div className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/20 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/40">
        {/* Header */}
        <div className="shrink-0 border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-950 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                <FileText size={15} />
                <p className="text-[10px] font-bold uppercase tracking-[0.16em]">
                  Media operations / New submission
                </p>
              </div>

              <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-950 dark:text-white sm:text-xl">
                Create service report
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Compile approved assessments and checklist submissions into a
                report for review.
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

        {/* Form content */}
        <div className="flex-1 space-y-6 overflow-y-auto bg-slate-50/60 p-5 dark:bg-slate-950 sm:p-6">
          {/* Basic information */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                <CalendarDays size={15} />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Report information
              </h3>
            </div>

            <div>
              <label
                htmlFor="report-occurrence"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Assigned service
              </label>

              <select
                id="report-occurrence"
                value={occurrenceId}
                onChange={(event) =>
                  onOccurrenceChange(event.target.value)
                }
                className={inputClass}
              >
                <option value="">Choose a service occurrence</option>
                {occurrences.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title || item.serviceType.replaceAll("_", " ")} ·{" "}
                    {dateLabel(item.startsAt)}
                  </option>
                ))}
              </select>

              {!occurrences.length && (
                <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-amber-700 dark:text-amber-400">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  No non-cancelled services are currently assigned to you.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="report-title"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Report title
              </label>

              <input
                id="report-title"
                value={title}
                onChange={(event) => onTitleChange(event.target.value)}
                maxLength={200}
                placeholder="e.g. Sunday Celebration Service Report"
                className={inputClass}
              />

              <div className="mt-1.5 flex justify-end">
                <span className="text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
                  {title.length}/200
                </span>
              </div>
            </div>
          </section>

          {/* Source records */}
          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Supporting records
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Select the approved records to include in this report.
                </p>
              </div>

              {sourceData && (
                <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {assessmentIds.length + checklistIds.length} selected
                </span>
              )}
            </div>

            {sourceLoading ? (
              <div className={`${panelClass} flex min-h-48 flex-col items-center justify-center gap-3`}>
                <Loader2
                  className="animate-spin text-blue-600 dark:text-blue-400"
                  size={24}
                />
                <div className="text-center">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    Loading source records
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Retrieving approved assessments and checklists...
                  </p>
                </div>
              </div>
            ) : sourceData ? (
              <div className="space-y-4">
                {/* Assessments */}
                <div className={panelClass}>
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                        <Camera size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          Approved assessments
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                          Camera operator evaluations
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                      {assessmentIds.length} selected
                    </span>
                  </div>

                  <div className="max-h-52 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                    {sourceData.assessments.map((item) => {
                      const checked = assessmentIds.includes(item._id);

                      return (
                        <label
                          key={item._id}
                          className={`flex cursor-pointer items-center justify-between gap-3 px-3.5 py-3 transition-colors ${
                            checked
                              ? "bg-blue-50/60 dark:bg-blue-500/[0.07]"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(event) =>
                                setAssessmentIds((ids) =>
                                  event.target.checked
                                    ? [...ids, item._id]
                                    : ids.filter((id) => id !== item._id),
                                )
                              }
                              className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-950"
                            />

                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                                {assessmentName(item)}
                              </span>
                              <span className="mt-0.5 block truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {item.cameraPosition?.replaceAll("_", " ") ||
                                  "Camera assessment"}
                              </span>
                            </span>
                          </span>

                          <span className="shrink-0 text-right">
                            <span className="block text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                              {typeof item.percentage === "number"
                                ? `${item.percentage.toFixed(1)}%`
                                : "—"}
                            </span>
                            <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                              Score
                            </span>
                          </span>
                        </label>
                      );
                    })}

                    {!sourceData.assessments.length && (
                      <div className="px-4 py-8 text-center">
                        <Camera
                          size={20}
                          className="mx-auto text-slate-300 dark:text-slate-600"
                        />
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          No approved assessments available for this service.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Checklists */}
                <div className={panelClass}>
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                        <ClipboardCheck size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          Approved checklist submissions
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                          Service compliance records
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                      {checklistIds.length} selected
                    </span>
                  </div>

                  <div className="max-h-44 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                    {sourceData.checklists.map((item) => {
                      const checked = checklistIds.includes(item._id);

                      return (
                        <label
                          key={item._id}
                          className={`flex cursor-pointer items-center gap-3 px-3.5 py-3 transition-colors ${
                            checked
                              ? "bg-emerald-50/60 dark:bg-emerald-500/[0.07]"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(event) =>
                              setChecklistIds((ids) =>
                                event.target.checked
                                  ? [...ids, item._id]
                                  : ids.filter((id) => id !== item._id),
                              )
                            }
                            className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-emerald-600 accent-emerald-600 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-600 dark:bg-slate-950"
                          />

                          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                            {checklistName(item)}
                          </span>

                          {checked && (
                            <CheckCircle2
                              size={15}
                              className="shrink-0 text-emerald-600 dark:text-emerald-400"
                            />
                          )}
                        </label>
                      );
                    })}

                    {!sourceData.checklists.length && (
                      <div className="px-4 py-8 text-center">
                        <ClipboardCheck
                          size={20}
                          className="mx-auto text-slate-300 dark:text-slate-600"
                        />
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          No approved checklist submissions available for this
                          service.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className={`${panelClass} flex flex-col items-center px-5 py-9 text-center`}>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <FileText size={20} />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Select a service to continue
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Its approved assessments and checklist submissions will
                  appear here for you to select.
                </p>
              </div>
            )}
          </section>

          {/* Submission error */}
          {createError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400"
            >
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <p className="leading-relaxed">{createError}</p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="shrink-0 border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 sm:px-6">
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="hidden text-[11px] text-slate-400 dark:text-slate-500 sm:block">
              Your submission will be sent for admin review.
            </p>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <button
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                disabled={createLoading || !occurrenceId || !title.trim()}
                onClick={onSubmit}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createLoading ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <Plus size={16} />
                )}
                {createLoading ? "Submitting..." : "Submit for review"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
