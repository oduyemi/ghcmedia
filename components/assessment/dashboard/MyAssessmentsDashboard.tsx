
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Filter,
  RefreshCw,
  Search,
  Users,
  CalendarDays,
  ArrowUpRight,
  Clock3,
  X,
  SlidersHorizontal,
  TrendingUp,
  FileClock,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type {
  AssessmentRecord,
  AssessmentsResponse,
} from "@/types/assessment";

import AssessmentDetails from "./AssessmentDetails";
import AssessmentReviewDialog from "./AssessmentReviewDialog";
import { StatusPill } from "./AssessmentPrimitives";

type Kind =
  | "ALL"
  | "CAMERA_TECHNICAL"
  | "MONTHLY_PERFORMANCE";

type Status =
  | "ALL"
  | "SUBMITTED"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED";

const dateText = (value?: string | Date | null) => {
  if (!value) return "Date not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Date not available"
    : new Intl.DateTimeFormat("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
};

const cardStyle =
  "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

function Metric({
  label,
  value,
  detail,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone?: "blue" | "amber" | "green" | "navy";
}) {
  const tones = {
    blue: {
      icon: "bg-blue-50 text-[#1265F4] dark:bg-blue-500/10 dark:text-blue-400",
      accent: "bg-blue-500",
    },
    amber: {
      icon: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
      accent: "bg-amber-500",
    },
    green: {
      icon: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
      accent: "bg-emerald-500",
    },
    navy: {
      icon: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
      accent: "bg-slate-500",
    },
  };

  const style = tones[tone];

  return (
    <div
      className={`${cardStyle} group relative overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
            {label}
          </p>

          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {value}
          </p>
        </div>

        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${style.icon}`}
        >
          <Icon size={19} strokeWidth={1.9} />
        </div>
      </div>

      <p className="mt-2 text-[11px] leading-5 text-slate-400 dark:text-slate-500 sm:text-xs">
        {detail}
      </p>

      <div
        className={`absolute bottom-0 left-0 h-0.5 w-0 ${style.accent} transition-all duration-300 group-hover:w-full`}
      />
    </div>
  );
}

function AssessmentCard({
  assessment,
  admin,
  onSelect,
  onReview,
}: {
  assessment: AssessmentRecord;
  admin: boolean;
  onSelect: (assessment: AssessmentRecord) => void;
  onReview: (assessment: AssessmentRecord) => void;
}) {
  const technical = assessment.kind === "CAMERA_TECHNICAL";

  const title = technical
    ? assessment.serviceOccurrence?.title ||
      assessment.serviceOccurrence?.serviceType ||
      "Camera technical assessment"
    : "Monthly performance evaluation";

  const subtitle =
    assessment.template?.name ||
    assessment.cameraPosition ||
    "Media team assessment";

  const hasScore = typeof assessment.percentage === "number";

  const scoreColor = !hasScore
    ? "text-slate-400"
    : assessment.percentage! >= 80
      ? "text-emerald-600 dark:text-emerald-400"
      : assessment.percentage! >= 60
        ? "text-[#1265F4] dark:text-blue-400"
        : "text-amber-600 dark:text-amber-400";

  const needsReview = ["SUBMITTED", "PENDING_REVIEW"].includes(
    assessment.status
  );

  return (
    <article
      className={`${cardStyle} group flex min-w-0 flex-col overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:hover:border-slate-700`}
    >
      <button
        type="button"
        onClick={() => onSelect(assessment)}
        className="flex flex-1 flex-col p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1265F4] sm:p-5"
        aria-label={`View ${title}`}
      >
        {/* Card heading */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {technical ? (
                  <Activity size={11} />
                ) : (
                  <CalendarDays size={11} />
                )}
                {technical ? "Service assessment" : "Monthly evaluation"}
              </span>

              <StatusPill status={assessment.status} />
            </div>

            <h3 className="truncate text-base font-bold tracking-tight text-slate-900 transition-colors group-hover:text-[#1265F4] dark:text-white dark:group-hover:text-blue-400">
              {title}
            </h3>

            <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end">
            <span className={`text-2xl font-bold tracking-tight ${scoreColor}`}>
              {hasScore
                ? `${Math.round(assessment.percentage!)}%`
                : "—"}
            </span>

            <span className="mt-0.5 max-w-[100px] truncate text-[10px] font-medium text-slate-400">
              {assessment.ratingBand || "Score pending"}
            </span>
          </div>
        </div>

        {/* Score bar */}
        <div className="mt-5">
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                !hasScore
                  ? "bg-slate-300 dark:bg-slate-700"
                  : assessment.percentage! >= 80
                    ? "bg-emerald-500"
                    : assessment.percentage! >= 60
                      ? "bg-[#1265F4]"
                      : "bg-amber-500"
              }`}
              style={{
                width: `${Math.min(
                  100,
                  Math.max(0, assessment.percentage ?? 0)
                )}%`,
              }}
            />
          </div>
        </div>

        {/* Card metadata */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Users size={13} />
            </div>

            <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
              {admin
                ? assessment.subject?.name || "Unknown member"
                : `Assessed by ${assessment.assessor?.name || "—"}`}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 text-xs text-slate-400">
            <Clock3 size={13} />
            {dateText(assessment.submittedAt || assessment.createdAt)}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[#1265F4] dark:text-blue-400">
          <span>View assessment details</span>
          <ArrowUpRight
            size={15}
            className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </div>
      </button>

      {admin && needsReview && (
        <div className="border-t border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/30 sm:px-5">
          <button
            type="button"
            onClick={() => onReview(assessment)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1265F4] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/10 transition-all duration-200 hover:bg-blue-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1265F4] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            <ClipboardCheck size={16} />
            Review assessment
            <ArrowUpRight size={15} />
          </button>
        </div>
      )}
    </article>
  );
}

function AssessmentSkeleton() {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className={`${cardStyle} animate-pulse p-5`}
        >
          <div className="flex justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="h-5 w-36 rounded-full bg-slate-100 dark:bg-slate-800" />
              <div className="h-5 w-3/4 rounded-lg bg-slate-100 dark:bg-slate-800" />
              <div className="h-3 w-1/2 rounded-lg bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="h-9 w-16 rounded-lg bg-slate-100 dark:bg-slate-800" />
          </div>

          <div className="mt-7 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800" />
          <div className="mt-7 flex justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="h-4 w-28 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-4 w-20 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MyAssessmentsDashboard() {
  const [data, setData] = useState<AssessmentsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [kind, setKind] = useState<Kind>("ALL");
  const [status, setStatus] = useState<Status>("ALL");
  const [search, setSearch] = useState("");

  const [selected, setSelected] = useState<AssessmentRecord | null>(null);
  const [reviewTarget, setReviewTarget] =
    useState<AssessmentRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (kind !== "ALL") params.set("kind", kind);
      if (status !== "ALL") params.set("status", status);
      if (search.trim()) params.set("search", search.trim());

      const response = await fetch(
        `/api/portal/assessments?${params.toString()}`,
        { cache: "no-store" }
      );

      const json = await response.json();

      if (!response.ok || !json.success) {
        throw new Error(
          json.message || "Unable to load assessments."
        );
      }

      setData(json);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load assessments."
      );
    } finally {
      setLoading(false);
    }
  }, [kind, status, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const records = data?.assessments ?? [];
  const admin = data?.role === "admin";

  const pending = useMemo(
    () =>
      records.filter((assessment) =>
        ["SUBMITTED", "PENDING_REVIEW"].includes(assessment.status)
      ).length,
    [records]
  );

  const approved = useMemo(
    () =>
      records.filter(
        (assessment) => assessment.status === "APPROVED"
      ).length,
    [records]
  );

  const average = useMemo(() => {
    const scored = records.filter(
      (assessment) =>
        assessment.status === "APPROVED" &&
        typeof assessment.percentage === "number"
    );

    return scored.length
      ? Math.round(
          scored.reduce(
            (sum, assessment) =>
              sum + (assessment.percentage ?? 0),
            0
          ) / scored.length
        )
      : null;
  }, [records]);

  const clearFilters = () => {
    setKind("ALL");
    setStatus("ALL");
    setSearch("");
  };

  const hasFilters =
    kind !== "ALL" || status !== "ALL" || search.trim().length > 0;

  async function completeReview(
    id: string,
    decision: "APPROVE" | "REJECT",
    reviewSummary: string
  ) {
    const response = await fetch(
      `/api/portal/assessments/${id}/review`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          decision,
          reviewSummary,
        }),
      }
    );

    const json = await response.json();

    if (!response.ok || !json.success) {
      throw new Error(json.message || "Review action failed.");
    }

    await load();
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      {/* Page header */}
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#1265F4] dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
            {admin ? <Users size={14} /> : <Award size={14} />}
            {admin ? "ADMIN WORKSPACE" : "PERSONAL PERFORMANCE"}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {admin ? "Assessment Management" : "My Assessments"}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            {admin
              ? "Manage service assessments, review member evaluations and monitor performance across your media team."
              : "Track your assessment history, performance scores and feedback from the media leadership team."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 lg:self-auto"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh data
        </button>
      </header>

      {/* Metrics */}
      <section aria-label="Assessment statistics">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Performance overview
          </h2>

          <span className="text-[11px] text-slate-400">
            Current filtered results
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Metric
            label={admin ? "Assessments in view" : "My assessments"}
            value={data?.summary.total ?? "—"}
            detail="Total records matching your filters"
            icon={ClipboardCheck}
            tone="blue"
          />

          <Metric
            label="Awaiting review"
            value={pending}
            detail={
              admin
                ? "Submitted and pending approval"
                : "Awaiting leadership review"
            }
            icon={Activity}
            tone="amber"
          />

          <Metric
            label="Approved"
            value={approved}
            detail="Successfully reviewed assessments"
            icon={CheckCircle2}
            tone="green"
          />

          <Metric
            label={admin ? "Average approved score" : "My average score"}
            value={average === null ? "—" : `${average}%`}
            detail="Approved assessments only"
            icon={TrendingUp}
            tone="navy"
          />
        </div>
      </section>

      {/* Admin review queue */}
      {admin && (
        <section className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-white p-5 dark:border-blue-500/20 dark:from-blue-500/10 dark:via-slate-900 dark:to-slate-900 sm:p-6">
          <div className="pointer-events-none absolute -right-12 -top-20 size-56 rounded-full bg-blue-500/5 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#1265F4] shadow-sm dark:bg-slate-800 dark:text-blue-400">
                <FileClock size={20} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">
                  Review queue
                </h2>

                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Review submitted service assessments and member evaluations before making an administrative decision.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-xl border border-amber-200/70 bg-white px-4 py-3 shadow-sm dark:border-amber-500/20 dark:bg-slate-900">
              <div className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                <Clock3 size={17} />
              </div>

              <div>
                <p className="text-xl font-bold leading-none text-slate-900 dark:text-white">
                  {pending}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Awaiting action
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Assessment list */}
      <section className="space-y-5">
        {/* Section title and filters */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {admin ? "All assessments" : "Assessment history"}
                </h2>

                {!loading && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {records.length}
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {admin
                  ? "Browse technical service assessments and individual member evaluations."
                  : "Explore your assessment records, scores and performance feedback."}
              </p>
            </div>
          </div>

          {/* Filter toolbar */}
          <div className={`${cardStyle} p-3 sm:p-4`}>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <SlidersHorizontal size={14} />
              Find assessments
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(200px,1fr)_190px_180px_auto]">
              {/* Search */}
              <div className="relative min-w-0">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={
                    admin
                      ? "Search members or services..."
                      : "Search assessments..."
                  }
                  aria-label="Search assessments"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-9 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1265F4] focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:bg-slate-950"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Kind */}
              <div className="relative">
                <Filter
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={kind}
                  onChange={(event) =>
                    setKind(event.target.value as Kind)
                  }
                  aria-label="Filter by assessment type"
                  className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-8 text-sm text-slate-700 outline-none transition-all hover:border-slate-300 focus:border-[#1265F4] focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  <option value="ALL">All types</option>
                  <option value="CAMERA_TECHNICAL">
                    Service assessments
                  </option>
                  <option value="MONTHLY_PERFORMANCE">
                    Monthly evaluations
                  </option>
                </select>
              </div>

              {/* Status */}
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as Status)
                }
                aria-label="Filter by assessment status"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-700 outline-none transition-all hover:border-slate-300 focus:border-[#1265F4] focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="ALL">All statuses</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="PENDING_REVIEW">Pending review</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Needs revision</option>
              </select>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasFilters}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <RefreshCw size={14} />
                Reset
              </button>
            </div>

            {hasFilters && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="text-[11px] font-medium text-slate-400">
                  Active filters:
                </span>

                {kind !== "ALL" && (
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                    {kind === "CAMERA_TECHNICAL"
                      ? "Service assessments"
                      : "Monthly evaluations"}
                  </span>
                )}

                {status !== "ALL" && (
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                    {status.replaceAll("_", " ")}
                  </span>
                )}

                {search.trim() && (
                  <span className="max-w-full truncate rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                    Search: {search.trim()}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50/70 p-4 dark:border-red-500/20 dark:bg-red-500/5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400">
                <Activity size={17} />
              </div>

              <div>
                <p className="text-sm font-bold text-red-800 dark:text-red-300">
                  Unable to load assessments
                </p>
                <p className="mt-1 text-sm text-red-700/80 dark:text-red-300/80">
                  {error}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-500/20 dark:bg-slate-900 dark:text-red-300"
            >
              <RefreshCw
                size={13}
                className={loading ? "animate-spin" : ""}
              />
              Try again
            </button>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <AssessmentSkeleton />
        ) : records.length === 0 ? (
          <div
            className={`${cardStyle} border-dashed px-5 py-16 text-center`}
          >
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <FileSearch size={25} strokeWidth={1.7} />
            </div>

            <h3 className="mt-5 text-base font-bold text-slate-900 dark:text-white">
              {hasFilters
                ? "No matching assessments"
                : "No assessments yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
              {hasFilters
                ? "We couldn't find any assessments matching your current filters. Try adjusting your search or filter selections."
                : admin
                  ? "There are no assessments available yet. Submitted assessments will appear here for administrative review."
                  : "Your assessment history and evaluations will appear here once they have been submitted for you."}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1265F4] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <RefreshCw size={14} />
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-slate-400">
                Showing{" "}
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {records.length}
                </span>{" "}
                {records.length === 1 ? "assessment" : "assessments"}
              </p>

              <span className="text-[11px] text-slate-400">
                Select a record to view its details
              </span>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              {records.map((assessment) => (
                <AssessmentCard
                  key={assessment.id}
                  assessment={assessment}
                  admin={admin}
                  onSelect={setSelected}
                  onReview={setReviewTarget}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Assessment details overlay */}
      {selected && (
        <div
          className="fixed inset-0 z-[70] overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelected(null);
            }
          }}
        >
          <div
            className="mx-auto my-4 max-w-3xl"
            role="dialog"
            aria-modal="true"
            aria-label="Assessment details"
          >
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-white shadow-lg backdrop-blur transition-colors hover:bg-slate-800"
              >
                <X size={15} />
                Close details
              </button>
            </div>

            <AssessmentDetails
              assessment={selected}
              admin={admin}
              onReview={(assessment) => {
                setSelected(null);
                setReviewTarget(assessment);
              }}
            />
          </div>
        </div>
      )}

      {/* Review dialog */}
      <AssessmentReviewDialog
        assessment={reviewTarget}
        onClose={() => setReviewTarget(null)}
        onComplete={completeReview}
      />
    </div>
  );
}
