"use client";
import {
  CalendarDays,
  Camera,
  Clock3,
  MessageSquareText,
  UserRound,
  ClipboardCheck,
  ArrowUpRight,
  FileText,
  Target,
  CheckCircle2,
} from "lucide-react";
import type { AssessmentRecord } from "@/types/assessment";
import { StatusPill } from "./AssessmentPrimitives";

const dateText = (value?: string | Date | null) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
};

const DetailItem = ({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex min-w-0 items-start gap-3">
    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
      <Icon size={16} strokeWidth={1.8} />
    </div>

    <div className="min-w-0 pt-0.5">
      <p className="text-[11px] font-medium uppercase tracking-[0.09em] text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-700 dark:text-slate-200">
        {value || "—"}
      </p>
    </div>
  </div>
);

const ScoreDisplay = ({
  percentage,
  ratingBand,
}: {
  percentage?: number;
  ratingBand?: string;
}) => {
  const hasScore = typeof percentage === "number";
  const score = hasScore ? Math.round(percentage) : null;

  const scoreColor =
    score === null
      ? "text-slate-400"
      : score >= 80
        ? "text-emerald-600 dark:text-emerald-400"
        : score >= 60
          ? "text-[#1265F4] dark:text-blue-400"
          : "text-amber-600 dark:text-amber-400";

  const progressColor =
    score === null
      ? "bg-slate-200 dark:bg-slate-700"
      : score >= 80
        ? "bg-emerald-500"
        : score >= 60
          ? "bg-[#1265F4]"
          : "bg-amber-500";

  return (
    <div className="flex min-w-[112px] flex-col items-end">
      <div className="flex items-baseline gap-0.5">
        <span className={`text-3xl font-bold tracking-tight ${scoreColor}`}>
          {score ?? "—"}
        </span>
        {hasScore && (
          <span className={`text-sm font-semibold ${scoreColor}`}>%</span>
        )}
      </div>

      <span className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        {ratingBand || "Score pending"}
      </span>

      <div className="mt-3 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
          style={{
            width: `${Math.min(100, Math.max(0, score ?? 0))}%`,
          }}
        />
      </div>
    </div>
  );
};

export default function AssessmentDetails({
  assessment,
  admin = false,
  onReview,
}: {
  assessment: AssessmentRecord;
  admin?: boolean;
  onReview?: (assessment: AssessmentRecord) => void;
}) {
  const technical = assessment.kind === "CAMERA_TECHNICAL";

  const title = technical
    ? assessment.serviceOccurrence?.title ||
      assessment.serviceOccurrence?.serviceType ||
      "Camera technical assessment"
    : "Monthly performance evaluation";

  const submittedDate = technical
    ? assessment.serviceOccurrence?.serviceDate ||
      assessment.serviceOccurrence?.serviceDateKey
    : assessment.submittedAt;

  const canReview =
    admin &&
    ["SUBMITTED", "PENDING_REVIEW"].includes(assessment.status);

  const hasAdditionalNotes =
    !!assessment.feedback ||
    !!assessment.actionPlan ||
    !!assessment.reviewSummary;

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      {/* Header */}
      <div className="relative border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                {technical ? (
                  <Camera size={12} />
                ) : (
                  <CalendarDays size={12} />
                )}
                {technical ? "Service assessment" : "Monthly evaluation"}
              </span>

              <StatusPill status={assessment.status} />
            </div>

            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
              {title}
            </h3>

            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <FileText size={14} className="shrink-0" />
              {assessment.template?.name || "Media team assessment"}
            </p>
          </div>

          <ScoreDisplay
            percentage={assessment.percentage}
            ratingBand={assessment.ratingBand}
          />
        </div>
      </div>

      {/* Assessment information */}
      <div className="p-5 sm:p-6">
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-2">
          {admin && (
            <DetailItem
              icon={UserRound}
              label="Member"
              value={assessment.subject?.name || "Unknown member"}
            />
          )}

          <DetailItem
            icon={UserRound}
            label="Assessed by"
            value={assessment.assessor?.name || "—"}
          />

          <DetailItem
            icon={technical ? Camera : CalendarDays}
            label={technical ? "Camera position" : "Evaluation period"}
            value={
              technical
                ? assessment.cameraPosition || "—"
                : `${dateText(assessment.periodStart)} – ${dateText(assessment.periodEnd)}`
            }
          />

          <DetailItem
            icon={Clock3}
            label={technical ? "Service date" : "Submitted"}
            value={dateText(submittedDate)}
          />
        </div>
      </div>

      {/* Criteria breakdown */}
      {!!assessment.criteriaScores?.length && (
        <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-5 dark:border-slate-800 dark:bg-slate-950/30 sm:px-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <Target size={16} />
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-white">
                  Criteria breakdown
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Individual performance scores
                </p>
              </div>
            </div>

            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              {assessment.criteriaScores.length} criteria
            </span>
          </div>

          <div className="space-y-4">
            {assessment.criteriaScores.map((criterion, index) => {
              const hasMaximum =
                typeof criterion.maximumScore === "number" &&
                criterion.maximumScore > 0;

              const scoreValue =
                typeof criterion.score === "number"
                  ? criterion.score
                  : null;

              const progress =
                scoreValue !== null && hasMaximum
                  ? Math.min(
                      100,
                      Math.max(
                        0,
                        (scoreValue / criterion.maximumScore!) * 100
                      )
                    )
                  : null;

              return (
                <div
                  key={criterion.criterionId || `${criterion.label}-${index}`}
                  className="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="pt-0.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {criterion.label || `Criterion ${index + 1}`}
                      </span>
                    </div>

                    <span className="shrink-0 text-sm font-bold tabular-nums text-slate-800 dark:text-white">
                      {criterion.score ?? "—"}
                      {hasMaximum && (
                        <span className="font-medium text-slate-400">
                          {" "}
                          / {criterion.maximumScore}
                        </span>
                      )}
                    </span>
                  </div>

                  {progress !== null && (
                    <div className="ml-8 mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#1265F4] transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}

                  {criterion.comment && (
                    <p className="ml-8 mt-2.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {criterion.comment}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Feedback and review notes */}
      {hasAdditionalNotes && (
        <div className="grid gap-5 border-t border-slate-100 p-5 dark:border-slate-800 sm:grid-cols-2 sm:p-6">
          {assessment.feedback && (
            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <MessageSquareText size={14} />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Feedback
                </h4>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                {assessment.feedback}
              </p>
            </div>
          )}

          {assessment.actionPlan && (
            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <CheckCircle2 size={14} />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Action plan
                </h4>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                {assessment.actionPlan}
              </p>
            </div>
          )}

          {assessment.reviewSummary && (
            <div className="min-w-0 rounded-xl border border-blue-100 bg-blue-50/60 p-4 dark:border-blue-500/20 dark:bg-blue-500/5 sm:col-span-2">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-white text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <ClipboardCheck size={14} />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  Admin review note
                </h4>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                {assessment.reviewSummary}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Admin review action */}
      {canReview && (
        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/30 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Clock3 size={14} />
            This assessment is awaiting administrative review.
          </div>

          <button
            type="button"
            onClick={() => onReview?.(assessment)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1265F4] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md hover:shadow-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            Review assessment
            <ArrowUpRight size={16} />
          </button>
        </div>
      )}
    </article>
  );
}
