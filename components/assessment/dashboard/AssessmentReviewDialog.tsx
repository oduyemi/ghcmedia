
"use client";

import { useEffect, useState } from "react";
import {
  LoaderCircle,
  X,
  CheckCircle2,
  RotateCcw,
  ClipboardCheck,
  MessageSquareText,
  AlertCircle,
  ShieldCheck,
  FileText,
} from "lucide-react";

import type { AssessmentRecord } from "@/types/assessment";

type ReviewDecision = "APPROVE" | "REJECT";

interface AssessmentReviewDialogProps {
  assessment: AssessmentRecord | null;
  onClose: () => void;
  onComplete: (
    id: string,
    decision: ReviewDecision,
    note: string
  ) => Promise<void>;
}

export default function AssessmentReviewDialog({
  assessment,
  onClose,
  onComplete,
}: AssessmentReviewDialogProps) {
  const [decision, setDecision] = useState<ReviewDecision>("APPROVE");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (assessment) {
      setDecision("APPROVE");
      setNote("");
      setBusy(false);
    }
  }, [assessment?.id]);

  useEffect(() => {
    if (!assessment) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [assessment, busy, onClose]);

  if (!assessment) return null;

  const isReject = decision === "REJECT";
  const noteRequired = isReject;
  const canSubmit = !busy && (!noteRequired || !!note.trim());

  const assessmentTitle =
    assessment.template?.name ||
    assessment.kind.replaceAll("_", " ");

  const submit = async () => {
    if (!canSubmit) return;

    setBusy(true);

    try {
      await onComplete(assessment.id, decision, note.trim());
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="assessment-review-title"
        aria-describedby="assessment-review-description"
        className="relative my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl shadow-slate-950/20 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="relative overflow-hidden border-b border-slate-100 px-5 pb-5 pt-6 dark:border-slate-800 sm:px-7 sm:pt-7">
          <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-blue-500/5 blur-3xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3.5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#1265F4] dark:bg-blue-500/10 dark:text-blue-400">
                <ClipboardCheck size={21} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-[#1265F4]">
                  Assessment workflow
                </p>

                <h2
                  id="assessment-review-title"
                  className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
                >
                  Review assessment
                </h2>

                <p
                  id="assessment-review-description"
                  className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400"
                >
                  Evaluate the submission and record your decision.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="Close review dialog"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X size={19} />
            </button>
          </div>

          {/* Assessment identity */}
          <div className="relative mt-6 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/40">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-300">
              <FileText size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                {assessment.subject?.name || "Member assessment"}
              </p>

              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {assessmentTitle}
              </p>
            </div>

            <div className="hidden shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 sm:block">
              For review
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-6 px-5 py-6 sm:px-7">
          {/* Decision */}
          <div>
            <div className="mb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Your decision
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Select how you want to proceed with this assessment.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {/* Approve */}
              <button
                type="button"
                onClick={() => setDecision("APPROVE")}
                disabled={busy}
                aria-pressed={decision === "APPROVE"}
                className={`group relative flex min-h-[108px] flex-col items-start rounded-2xl border p-4 text-left transition-all duration-200 disabled:cursor-not-allowed ${
                  decision === "APPROVE"
                    ? "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/10 dark:border-emerald-500/70 dark:bg-emerald-500/10"
                    : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/5"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <div
                    className={`flex size-9 items-center justify-center rounded-xl ${
                      decision === "APPROVE"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    <CheckCircle2 size={19} />
                  </div>

                  <span
                    className={`flex size-5 items-center justify-center rounded-full border ${
                      decision === "APPROVE"
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-300 dark:border-slate-600"
                    }`}
                  >
                    {decision === "APPROVE" && (
                      <CheckCircle2 size={13} strokeWidth={3} />
                    )}
                  </span>
                </div>

                <span className="mt-3 text-sm font-bold text-slate-800 dark:text-white">
                  Approve assessment
                </span>
                <span className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Accept this submission as satisfactory.
                </span>
              </button>

              {/* Return */}
              <button
                type="button"
                onClick={() => setDecision("REJECT")}
                disabled={busy}
                aria-pressed={decision === "REJECT"}
                className={`group relative flex min-h-[108px] flex-col items-start rounded-2xl border p-4 text-left transition-all duration-200 disabled:cursor-not-allowed ${
                  decision === "REJECT"
                    ? "border-red-500 bg-red-50/70 ring-2 ring-red-500/10 dark:border-red-500/70 dark:bg-red-500/10"
                    : "border-slate-200 bg-white hover:border-red-300 hover:bg-red-50/30 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-red-500/40 dark:hover:bg-red-500/5"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <div
                    className={`flex size-9 items-center justify-center rounded-xl ${
                      decision === "REJECT"
                        ? "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    <RotateCcw size={18} />
                  </div>

                  <span
                    className={`flex size-5 items-center justify-center rounded-full border ${
                      decision === "REJECT"
                        ? "border-red-600 bg-red-600 text-white"
                        : "border-slate-300 dark:border-slate-600"
                    }`}
                  >
                    {decision === "REJECT" && (
                      <CheckCircle2 size={13} strokeWidth={3} />
                    )}
                  </span>
                </div>

                <span className="mt-3 text-sm font-bold text-slate-800 dark:text-white">
                  Return for revision
                </span>
                <span className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Request improvements before approval.
                </span>
              </button>
            </div>
          </div>

          {/* Review note */}
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <label
                htmlFor="assessment-review-note"
                className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100"
              >
                <MessageSquareText
                  size={16}
                  className="text-slate-400"
                />
                {isReject ? "Reason for revision" : "Review note"}
              </label>

              <span
                className={`text-[11px] font-medium ${
                  noteRequired
                    ? "text-red-600 dark:text-red-400"
                    : "text-slate-400"
                }`}
              >
                {noteRequired ? "Required" : "Optional"}
              </span>
            </div>

            <textarea
              id="assessment-review-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={4}
              disabled={busy}
              maxLength={2000}
              aria-required={noteRequired}
              placeholder={
                isReject
                  ? "Explain what needs to be improved and provide clear guidance for the member..."
                  : "Share any feedback or observations for the member..."
              }
              className="w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-6 text-slate-700 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1265F4] focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:placeholder:text-slate-600 dark:hover:border-slate-600"
            />

            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-[11px] text-slate-400">
                {isReject
                  ? "Provide actionable feedback to guide the next submission."
                  : "Your note will be included in the assessment record."}
              </p>

              <span className="shrink-0 text-[10px] tabular-nums text-slate-400">
                {note.length}/2000
              </span>
            </div>
          </div>

          {/* Contextual decision message */}
          <div
            className={`flex items-start gap-3 rounded-xl border p-3.5 ${
              isReject
                ? "border-red-200 bg-red-50/70 dark:border-red-500/20 dark:bg-red-500/5"
                : "border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/20 dark:bg-emerald-500/5"
            }`}
          >
            <div
              className={`mt-0.5 shrink-0 ${
                isReject
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {isReject ? (
                <AlertCircle size={17} />
              ) : (
                <ShieldCheck size={17} />
              )}
            </div>

            <p
              className={`text-xs leading-5 ${
                isReject
                  ? "text-red-800 dark:text-red-300"
                  : "text-emerald-800 dark:text-emerald-300"
              }`}
            >
              {isReject
                ? "Returning this assessment will send it back for improvement. The member should address your feedback before resubmitting."
                : "Approving this assessment confirms that the submission has been reviewed and accepted."}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 dark:border-slate-800 dark:bg-slate-950/40 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 ${
              isReject
                ? "bg-red-600 shadow-red-600/15 hover:bg-red-700"
                : "bg-[#1265F4] shadow-blue-600/15 hover:bg-blue-700"
            }`}
          >
            {busy ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Processing...
              </>
            ) : (
              <>
                {isReject ? (
                  <>
                    <RotateCcw size={16} />
                    Return assessment
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    Confirm approval
                  </>
                )}
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
