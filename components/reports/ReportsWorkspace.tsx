
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  X,
  FileText,
  ArrowUpRight,
  ClipboardList,
  ShieldCheck,
  Clock3,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import CreateReportModal from "./CreateReportModal";
import ReportDetailsDrawer from "./ReportDetailsDrawer";
import ReportRegister from "./ReportRegister";

import type {
  Occurrence,
  OccurrencePayload,
  Report,
  ReportAction,
  ReportDetail,
  Stats,
} from "@/types/reports";

import { EMPTY_STATS } from "@/utils/reports";

type UserRole = "admin" | "member";

export default function ReportsWorkspace() {
  const [role, setRole] = useState<UserRole | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [reportType, setReportType] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [detail, setDetail] = useState<ReportDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [publicSummary, setPublicSummary] = useState("");
  const [notice, setNotice] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [occurrences, setOccurrences] = useState<Occurrence[]>([]);
  const [occurrenceId, setOccurrenceId] = useState("");
  const [sourceData, setSourceData] = useState<OccurrencePayload | null>(null);
  const [sourceLoading, setSourceLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [assessmentIds, setAssessmentIds] = useState<string[]>([]);
  const [checklistIds, setChecklistIds] = useState<string[]>([]);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState("");

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const query = new URLSearchParams({
        page: String(page),
        limit: "12",
      });

      if (search.trim()) query.set("search", search.trim());
      if (status) query.set("status", status);
      if (reportType) query.set("reportType", reportType);

      const response = await fetch(`/api/portal/reports?${query}`, {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load reports.");
      }

      setRole(result.role);
      setReports(result.reports || []);
      setStats(result.stats || EMPTY_STATS);
      setPages(result.pagination?.pages || 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load reports.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, reportType]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void loadReports(), 250);
    return () => window.clearTimeout(timeout);
  }, [loadReports]);

  const isAdmin = role === "admin";
  const heading = isAdmin ? "Reports" : "My reports";

  const closeDetail = () => {
    setSelectedReport(null);
    setDetail(null);
  };

  const openDetail = async (report: Report) => {
    setSelectedReport(report);
    setDetail(null);
    setPublicSummary(report.approvedPublicSummary || "");
    setDetailLoading(true);

    try {
      const response = await fetch(`/api/portal/reports/${report._id}`, {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load report.");
      }

      setDetail(result.report as ReportDetail);
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Unable to load report.",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const reviewReport = async (action: ReportAction) => {
    if (!selectedReport) return;

    setActionLoading(true);
    setNotice("");

    try {
      const response = await fetch(
        `/api/portal/reports/${selectedReport._id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            approvedPublicSummary: publicSummary,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to update report.");
      }

      setNotice(result.message || "Report updated.");
      await loadReports();
      await openDetail({ ...selectedReport, ...result.report });
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Unable to update report.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const openCreate = async () => {
    setCreateOpen(true);
    setCreateError("");
    setOccurrences([]);
    setOccurrenceId("");
    setSourceData(null);
    setAssessmentIds([]);
    setChecklistIds([]);
    setTitle("");

    try {
      const response = await fetch("/api/service-reports", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load assigned services.");
      }

      setOccurrences(result.occurrences || []);
    } catch (err) {
      setCreateError(
        err instanceof Error
          ? err.message
          : "Unable to load assigned services.",
      );
    }
  };

  useEffect(() => {
    if (!occurrenceId) {
      setSourceData(null);
      setAssessmentIds([]);
      setChecklistIds([]);
      return;
    }

    let active = true;

    async function loadSources() {
      setSourceLoading(true);
      setCreateError("");

      try {
        const response = await fetch(
          `/api/service-reports?serviceOccurrenceId=${encodeURIComponent(
            occurrenceId,
          )}`,
          { cache: "no-store" },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load approved records.");
        }

        if (active) {
          setSourceData(result as OccurrencePayload);
          setAssessmentIds([]);
          setChecklistIds([]);
        }
      } catch (err) {
        if (active) {
          setCreateError(
            err instanceof Error
              ? err.message
              : "Unable to load approved records.",
          );
        }
      } finally {
        if (active) setSourceLoading(false);
      }
    }

    void loadSources();

    return () => {
      active = false;
    };
  }, [occurrenceId]);

  const submitReport = async () => {
    if (!occurrenceId || !title.trim()) {
      setCreateError("Select a service and enter a report title.");
      return;
    }

    setCreateLoading(true);
    setCreateError("");

    try {
      const response = await fetch("/api/service-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceOccurrenceId: occurrenceId,
          title: title.trim(),
          sourceAssessmentIds: assessmentIds,
          sourceChecklistSubmissionIds: checklistIds,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to submit report.");
      }

      setCreateOpen(false);
      setTitle("");
      setNotice("Your report has been submitted for review.");
      setPage(1);
      await loadReports();
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Unable to submit report.",
      );
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900 transition-colors duration-300 dark:bg-[#090d18] dark:text-slate-100">
      <div className="mx-auto w-full max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
        {/* Page heading */}
        <section className="relative overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-sm dark:border-white/[0.07] dark:bg-[#111827]">
          <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-blue-500/[0.07] blur-3xl dark:bg-blue-500/[0.13]" />
          <div className="pointer-events-none absolute -bottom-32 right-1/4 h-64 w-64 rounded-full bg-indigo-500/[0.05] blur-3xl dark:bg-indigo-500/[0.08]" />

          <div className="relative flex flex-col justify-between gap-6 p-5 sm:p-7 lg:flex-row lg:items-center lg:p-8">
            <div className="max-w-2xl">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.17em] text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/[0.09] dark:text-blue-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                  Media operations
                </span>

                <span className="text-xs text-slate-400 dark:text-slate-500">
                  / Reports
                </span>
              </div>

              <h1 className="text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white sm:text-4xl">
                {heading}
                <span className="text-blue-600 dark:text-blue-400">.</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-[15px]">
                {isAdmin
                  ? "A central view of service reporting. Review submissions, track reporting activity and manage what gets published."
                  : "Your reporting workspace. Bring service assessments and checklist records together, submit reports and follow their progress."}
              </p>

              <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-400 dark:text-slate-500">
                <ShieldCheck
                  size={15}
                  className="text-blue-600 dark:text-blue-400"
                />
                <span>
                  {isAdmin
                    ? "Administrative reporting workspace"
                    : "Your assigned reporting responsibilities"}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              {!isAdmin && (
                <button
                  onClick={() => void openCreate()}
                  className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-blue-600/30 active:translate-y-0 dark:bg-blue-500 dark:shadow-blue-500/15 dark:hover:bg-blue-400"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 transition-transform group-hover:rotate-90">
                    <Plus size={16} />
                  </span>
                  Create service report
                  <ArrowUpRight
                    size={16}
                    className="ml-1 opacity-70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </button>
              )}

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-500 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-400">
                <FileText size={15} />
                <span>Central report register</span>
              </div>
            </div>
          </div>
        </section>

        {/* Notification */}
        {notice && (
          <div className="flex items-start justify-between gap-4 rounded-2xl border border-blue-200/80 bg-blue-50/80 px-4 py-3.5 text-sm text-blue-800 dark:border-blue-400/20 dark:bg-blue-400/[0.08] dark:text-blue-200">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-400/15">
                <Sparkles size={15} />
              </span>
              <span className="pt-1 leading-5">{notice}</span>
            </div>

            <button
              onClick={() => setNotice("")}
              aria-label="Dismiss notice"
              className="rounded-lg p-1.5 transition hover:bg-blue-100 dark:hover:bg-blue-400/15"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Report register */}
        <section className="space-y-4 mt-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end mb-3">
            <div>
              <div className="flex items-center gap-2">
                <ClipboardList
                  size={17}
                  className="text-blue-600 dark:text-blue-400"
                />
                <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                  Report register
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isAdmin
                  ? "Browse and manage reports submitted across the media team."
                  : "All your submitted reports and their current review status."}
              </p>
            </div>

            <button
              onClick={() => void loadReports()}
              disabled={loading}
              className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-blue-400/30 dark:hover:text-blue-300"
            >
              <RefreshCw
                size={13}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-sm dark:border-white/[0.07] dark:bg-[#111827]">
            <ReportRegister
              reports={reports}
              stats={stats}
              loading={loading}
              error={error}
              isAdmin={isAdmin}
              page={page}
              pages={pages}
              search={search}
              status={status}
              reportType={reportType}
              onSearchChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              onStatusChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              onReportTypeChange={(value) => {
                setReportType(value);
                setPage(1);
              }}
              onPreviousPage={() =>
                setPage((value) => Math.max(1, value - 1))
              }
              onNextPage={() =>
                setPage((value) => Math.min(pages, value + 1))
              }
              onOpenReport={(report) => void openDetail(report)}
              onRetry={() => void loadReports()}
            />
          </div>
        </section>

        {/* Drawers and modals */}
        <ReportDetailsDrawer
          selectedReport={selectedReport}
          report={detail}
          loading={detailLoading}
          isAdmin={isAdmin}
          actionLoading={actionLoading}
          publicSummary={publicSummary}
          onPublicSummaryChange={setPublicSummary}
          onClose={closeDetail}
          onReview={(action) => void reviewReport(action)}
        />

        <CreateReportModal
          open={createOpen}
          occurrences={occurrences}
          occurrenceId={occurrenceId}
          sourceData={sourceData}
          sourceLoading={sourceLoading}
          title={title}
          assessmentIds={assessmentIds}
          checklistIds={checklistIds}
          createLoading={createLoading}
          createError={createError}
          onOccurrenceChange={setOccurrenceId}
          onTitleChange={setTitle}
          setAssessmentIds={setAssessmentIds}
          setChecklistIds={setChecklistIds}
          onClose={() => setCreateOpen(false)}
          onSubmit={() => void submitReport()}
        />
      </div>
    </div>
  );
}
