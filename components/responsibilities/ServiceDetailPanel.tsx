
"use client";

import { useEffect } from "react";
import { XCircle } from "lucide-react";
import type {
  AssessmentFeedback,
  CheckValue,
  Detail,
  PageMode,
  ScoreValue,
} from "@/types/responsibilities";

type Props = {
  mode: PageMode;
  role: string;
  detail: Detail;
  busy: boolean;
  assignee: string;
  checkItems: Record<string, CheckValue>;
  observations: string;
  templateId: string;
  subjectUserId: string;
  cameraPosition: string;
  scores: Record<string, ScoreValue>;
  feedback: AssessmentFeedback;
  onClose: () => void;
  onAssigneeChange: (value: string) => void;
  onAssign: () => void;
  onCheckItemChange: (itemId: string, value: CheckValue) => void;
  onObservationsChange: (value: string) => void;
  onSubmitChecklist: () => void;
  onTemplateChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onCameraPositionChange: (value: string) => void;
  onScoreChange: (criterionId: string, value: ScoreValue) => void;
  onFeedbackChange: (value: AssessmentFeedback) => void;
  onSubmitAssessment: () => void;
};

const pretty = (value = "") =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const dateLabel = (value: string) =>
  value
    ? new Date(`${value}T12:00:00`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date pending";

export default function ServiceDetailPanel({
  mode,
  role,
  detail,
  busy,
  assignee,
  checkItems,
  observations,
  templateId,
  subjectUserId,
  cameraPosition,
  scores,
  feedback,
  onClose,
  onAssigneeChange,
  onAssign,
  onCheckItemChange,
  onObservationsChange,
  onSubmitChecklist,
  onTemplateChange,
  onSubjectChange,
  onCameraPositionChange,
  onScoreChange,
  onFeedbackChange,
  onSubmitAssessment,
}: Props) {
  const selectedTemplate = detail.assessmentTemplates.find(
    (template: any) => template.id === templateId,
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, busy]);

  const isAdmin = role.toLowerCase() === "admin";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      role="presentation"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close service details"
        onClick={() => {
          if (!busy) onClose();
        }}
        disabled={busy}
        className="absolute inset-0 cursor-default bg-slate-950/60 backdrop-blur-sm disabled:cursor-not-allowed"
      />

      {/* Dialog */}
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-dialog-title"
        className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900 sm:rounded-3xl"
      >
        {/* Dialog header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 dark:border-white/10 sm:px-7">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
              Service details
            </p>

            <h2
              id="service-dialog-title"
              className="mt-1 text-lg font-bold text-slate-950 dark:text-white sm:text-xl"
            >
              {detail.occurrence.title ||
                pretty(detail.occurrence.serviceType)}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {dateLabel(detail.occurrence.serviceDateKey)} ·{" "}
              {pretty(detail.occurrence.serviceType)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close service details"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:border-white/10 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10"
          >
            <XCircle size={19} />
          </button>
        </div>

        {/* Dialog content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
          {/* Service manager assignment */}
          {mode === "assigned" && isAdmin && (
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/5">
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Assign service manager
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                The selected person becomes responsible for the checklist,
                assessments and service report.
              </p>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <select
                  value={assignee}
                  onChange={(event) =>
                    onAssigneeChange(event.target.value)
                  }
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                >
                  <option value="">Select member or admin</option>

                  {detail.members.map((member: any) => (
                    <option key={member.id} value={member.id}>
                      {member.name} · {member.role}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={busy || !assignee}
                  onClick={onAssign}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {busy ? "Saving…" : "Save assignment"}
                </button>
              </div>
            </div>
          )}

          {/* Checklist */}
          {mode === "checklist" && (
            <div className="space-y-4">
              {!detail.isAssignedToMe ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-300">
                  You are not authorised to submit assessments or checklists
                  for this service. The assigned reporter is{" "}
                  {detail.occurrence.assignee?.name || "not yet assigned"}.
                </div>
              ) : !detail.checklistTemplate ? (
                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                  No active checklist template is configured for this service
                  type.
                </div>
              ) : (
                <>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {detail.checklistTemplate.name}
                    </h3>

                    <p className="text-xs text-slate-500">
                      Template version {detail.checklistTemplate.version} ·
                      Mark every item before submission.
                    </p>
                  </div>

                  {detail.checklistTemplate.items
                    .slice()
                    .sort(
                      (a: any, b: any) => a.sortOrder - b.sortOrder,
                    )
                    .map((item: any, index: number) => (
                      <div
                        key={item.itemId}
                        className="rounded-xl border border-slate-200 p-4 dark:border-white/10"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {index + 1}. {item.title}{" "}
                              {item.required && (
                                <span className="text-rose-500">*</span>
                              )}
                            </p>

                            {item.requirement && (
                              <p className="mt-1 text-xs text-slate-500">
                                {item.requirement}
                              </p>
                            )}
                          </div>

                          <select
                            value={
                              checkItems[item.itemId]?.status ||
                              "PENDING_REVIEW"
                            }
                            onChange={(event) =>
                              onCheckItemChange(item.itemId, {
                                status: event.target.value,
                                notes:
                                  checkItems[item.itemId]?.notes || "",
                              })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs dark:border-white/10 dark:bg-slate-950 dark:text-white"
                          >
                            <option value="PENDING_REVIEW">
                              Choose status
                            </option>
                            <option value="COMPLETED">Completed</option>
                            <option value="NOT_COMPLETED">
                              Not completed
                            </option>
                            {!item.required && (
                              <option value="NOT_APPLICABLE">
                                Not applicable
                              </option>
                            )}
                          </select>
                        </div>

                        <textarea
                          value={checkItems[item.itemId]?.notes || ""}
                          onChange={(event) =>
                            onCheckItemChange(item.itemId, {
                              status:
                                checkItems[item.itemId]?.status ||
                                "PENDING_REVIEW",
                              notes: event.target.value,
                            })
                          }
                          placeholder="Notes (optional)"
                          rows={2}
                          className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-950 dark:text-white"
                        />
                      </div>
                    ))}

                  <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      Overall observations
                    </label>

                    <textarea
                      value={observations}
                      onChange={(event) =>
                        onObservationsChange(event.target.value)
                      }
                      rows={3}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                      placeholder="Add anything the reviewer should know…"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={
                      busy ||
                      Object.values(checkItems).some(
                        (value) => value.status === "PENDING_REVIEW",
                      )
                    }
                    onClick={onSubmitChecklist}
                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {busy
                      ? "Submitting…"
                      : detail.checklist?.submissionStatus === "REJECTED"
                        ? "Resubmit checklist"
                        : "Submit checklist for review"}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Camera assessment */}
          {mode === "assessment" && (
            <div className="space-y-4">
              {!detail.isAssignedToMe ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-300">
                  You are not authorised to submit assessments or checklists
                  for this service. The assigned reporter is{" "}
                  {detail.occurrence.assignee?.name || "not yet assigned"}.
                </div>
              ) : detail.assessmentTemplates.length === 0 ? (
                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                  No active per-service camera assessment template is
                  available.
                </div>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Assessment template

                      <select
                        value={templateId}
                        onChange={(event) =>
                          onTemplateChange(event.target.value)
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                      >
                        {detail.assessmentTemplates.map(
                          (template: any) => (
                            <option
                              key={template.id}
                              value={template.id}
                            >
                              {template.name}
                            </option>
                          ),
                        )}
                      </select>
                    </label>

                    <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Team member to assess

                      <select
                        value={subjectUserId}
                        onChange={(event) =>
                          onSubjectChange(event.target.value)
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                      >
                        <option value="">Select team member</option>

                        {detail.members
                          .filter(
                            (member: any) =>
                              member.id !==
                              detail.occurrence.assignee?.id,
                          )
                          .map((member: any) => (
                            <option key={member.id} value={member.id}>
                              {member.name}
                            </option>
                          ))}
                      </select>
                    </label>

                    <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Camera position

                      <select
                        value={cameraPosition}
                        onChange={(event) =>
                          onCameraPositionChange(event.target.value)
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                      >
                        {(selectedTemplate?.cameraPositions || []).map(
                          (position: string) => (
                            <option key={position} value={position}>
                              {pretty(position)}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                  </div>

                  {(selectedTemplate?.criteria || [])
                    .slice()
                    .sort(
                      (a: any, b: any) => a.sortOrder - b.sortOrder,
                    )
                    .map((criterion: any, index: number) => (
                      <div
                        key={criterion.criterionId}
                        className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-[1fr_130px] dark:border-white/10"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {index + 1}. {criterion.label}
                          </p>

                          {criterion.description && (
                            <p className="mt-1 text-xs text-slate-500">
                              {criterion.description}
                            </p>
                          )}

                          <input
                            value={
                              scores[criterion.criterionId]?.comment || ""
                            }
                            onChange={(event) =>
                              onScoreChange(criterion.criterionId, {
                                score:
                                  scores[criterion.criterionId]?.score ||
                                  "",
                                comment: event.target.value,
                              })
                            }
                            placeholder="Criterion comment (optional)"
                            className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-950 dark:text-white"
                          />
                        </div>

                        <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                          Score (1–5)

                          <input
                            type="number"
                            min="1"
                            max="5"
                            step="0.1"
                            value={
                              scores[criterion.criterionId]?.score || ""
                            }
                            onChange={(event) =>
                              onScoreChange(criterion.criterionId, {
                                score: event.target.value,
                                comment:
                                  scores[criterion.criterionId]?.comment ||
                                  "",
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                          />
                        </label>
                      </div>
                    ))}

                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        { key: "keyStrengths", label: "Key strengths" },
                        {
                          key: "areasForImprovement",
                          label: "Areas for improvement",
                        },
                        {
                          key: "specificFeedback",
                          label: "Specific feedback",
                        },
                        { key: "actionPlan", label: "Action plan" },
                      ] as const
                    ).map((field) => (
                      <label
                        key={field.key}
                        className="text-xs font-medium text-slate-600 dark:text-slate-300"
                      >
                        {field.label}

                        <textarea
                          rows={3}
                          value={feedback[field.key]}
                          onChange={(event) =>
                            onFeedbackChange({
                              ...feedback,
                              [field.key]: event.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                        />
                      </label>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={
                      busy ||
                      !subjectUserId ||
                      !cameraPosition ||
                      Object.values(scores).length !==
                        (selectedTemplate?.criteria || []).length ||
                      Object.values(scores).some(
                        (value) => !value.score,
                      )
                    }
                    onClick={onSubmitAssessment}
                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {busy
                      ? "Submitting…"
                      : "Submit assessment for review"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
