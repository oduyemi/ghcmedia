
"use client";

import { useCallback, useEffect, useState } from "react";
import type { Detail, PageMode, Row } from "@/types/responsibilities";

import ResponsibilitiesHeader from "./ResponsibilitiesHeader";
import {
  ResponsibilitiesAlerts,
  ResponsibilitiesStats,
} from "./ResponsibilitiesSummary";
import ServiceRegister from "./ServiceRegister";
import ReviewQueue from "./ReviewQueue";
import ServiceDetailPanel from "./ServiceDetailPanel";
import ServiceScheduler from "./ServiceScheduler";

type Assignee = {
  id: string;
  name: string;
  email?: string;
  role: string;
  isPlaceholder?: boolean;
};

type ChecklistItemValue = {
  status: string;
  notes: string;
};

type ScoreValue = {
  score: string;
  comment: string;
};

type FeedbackValue = {
  keyStrengths: string;
  areasForImprovement: string;
  specificFeedback: string;
  actionPlan: string;
};

type Programme = {
  id: string;
  title: string;
  name?: string;
};

type SchedulePayload = {
  serviceType:
    | "BUSINESS"
    | "CELEBRATION"
    | "MC_LIVE"
    | "WOW"
    | "SPECIAL_PROGRAMME";
  serviceDateKey: string;
  title: string;
  startsAt: string;
  endsAt: string;
  assignedReporterId: string;
  specialProgrammeId?: string;
};

export default function ResponsibilitiesWorkspace({
  mode,
}: {
  mode: PageMode;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [assignees, setAssignees] = useState<Assignee[]>([]);
  const [specialProgrammes, setSpecialProgrammes] = useState<Programme[]>([]);
  const [reviewItems, setReviewItems] = useState<any[]>([]);

  const [role, setRole] = useState("member");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedId, setSelectedId] = useState("");
  const [detail, setDetail] = useState<Detail | null>(null);

  const [assignee, setAssignee] = useState("");

  const [checkItems, setCheckItems] = useState<
    Record<string, ChecklistItemValue>
  >({});

  const [observations, setObservations] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [subjectUserId, setSubjectUserId] = useState("");
  const [cameraPosition, setCameraPosition] = useState("");

  const [scores, setScores] = useState<
    Record<string, ScoreValue>
  >({});

  const [feedback, setFeedback] = useState<FeedbackValue>({
    keyStrengths: "",
    areasForImprovement: "",
    specificFeedback: "",
    actionPlan: "",
  });

  // --------------------------------------------------
  // LOAD SERVICES AND REVIEW QUEUE
  // --------------------------------------------------

  const loadRows = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/portal/responsibilities", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Unable to load services.");
      }

      setRows(data.rows || []);
      setRole(data.role || "member");

      setAssignees(
        (data.assignees || []).filter(
          (person: Assignee) =>
            ["member", "admin"].includes(person.role?.toLowerCase()) &&
            !person.isPlaceholder
        )
      );

      if (mode === "assigned") {
        setReviewItems([]);
        return;
      }

      const endpoint =
        mode === "checklist"
          ? "/api/portal/checklists"
          : "/api/portal/assessments";

      const queueResponse = await fetch(endpoint, {
        cache: "no-store",
      });

      const queueData = await queueResponse.json();

      if (!queueResponse.ok || !queueData.success) {
        throw new Error(
          queueData.message || "Unable to load the review queue."
        );
      }

      const list =
        mode === "checklist"
          ? queueData.submissions
          : queueData.assessments;

      setReviewItems(
        (list || []).filter((item: any) =>
          ["SUBMITTED", "PENDING_REVIEW"].includes(
            item.status || item.submissionStatus
          )
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load responsibilities."
      );
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    void loadRows();
  }, [loadRows]);

  // --------------------------------------------------
  // LOAD SPECIAL PROGRAMMES
  // --------------------------------------------------

  const loadSpecialProgrammes = useCallback(async () => {
    if (role !== "admin" || mode !== "assigned") return;

    try {
      const res = await fetch("/api/portal/special-programmes", {
        cache: "no-store",
      });

      if (!res.ok) {
        setSpecialProgrammes([]);
        return;
      }

      const data = await res.json();

      if (!data.success) {
        setSpecialProgrammes([]);
        return;
      }

      setSpecialProgrammes(
        (data.programmes || []).map((programme: any) => ({
          id: programme.id || programme._id,
          title: programme.title || programme.name,
          name: programme.name,
        }))
      );
    } catch {
      setSpecialProgrammes([]);
    }
  }, [role, mode]);

  useEffect(() => {
    void loadSpecialProgrammes();
  }, [loadSpecialProgrammes]);

  // --------------------------------------------------
  // LOAD SERVICE DETAILS
  // --------------------------------------------------

  const loadDetail = useCallback(async (id: string) => {
    setSelectedId(id);
    setDetail(null);
    setError("");
    setNotice("");

    try {
      const res = await fetch(
        `/api/portal/responsibilities/${encodeURIComponent(id)}`,
        { cache: "no-store" }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load service details."
        );
      }

      setDetail(data);

      setTemplateId(data.assessmentTemplates?.[0]?.id || "");

      setCameraPosition(
        data.assessmentTemplates?.[0]?.cameraPositions?.[0] || ""
      );

      setSubjectUserId(
        data.members?.find(
          (member: any) => member.id !== data.occurrence.assignee?.id
        )?.id || ""
      );

      const initial: Record<string, ChecklistItemValue> = {};

      (data.checklistTemplate?.items || []).forEach((item: any) => {
        const previous = data.checklist?.items?.find(
          (entry: any) => entry.itemId === item.itemId
        );

        initial[item.itemId] = {
          status:
            previous?.status === "COMPLETED" ||
            previous?.status === "NOT_APPLICABLE"
              ? previous.status
              : "PENDING_REVIEW",
          notes: previous?.notes || "",
        };
      });

      setCheckItems(initial);
      setObservations(data.checklist?.observations || "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load service details."
      );
    }
  }, []);

  // --------------------------------------------------
  // CLOSE SERVICE DETAILS
  // --------------------------------------------------

  const closeDetail = useCallback(() => {
    setDetail(null);
    setSelectedId("");
    setAssignee("");
  }, []);

  // --------------------------------------------------
  // ASSIGN OR REASSIGN SERVICE MANAGER
  // --------------------------------------------------

  const assignService = useCallback(
    async (occurrenceId?: string, assigneeId?: string) => {
      const targetOccurrenceId =
        occurrenceId || detail?.occurrence.id;

      const targetAssigneeId = assigneeId || assignee;

      if (!targetOccurrenceId) {
        throw new Error("Select a service first.");
      }

      if (!targetAssigneeId) {
        throw new Error("Select a member or administrator first.");
      }

      const selectedManager = assignees.find(
        (person) => person.id === targetAssigneeId
      );

      if (
        !selectedManager ||
        !["member", "admin"].includes(selectedManager.role.toLowerCase()) ||
        selectedManager.isPlaceholder
      ) {
        throw new Error(
          "Only eligible members and administrators can be assigned."
        );
      }

      setBusy(true);
      setError("");
      setNotice("");

      try {
        const res = await fetch("/api/portal/responsibilities", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            occurrenceId: targetOccurrenceId,
            assigneeId: targetAssigneeId,
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Assignment failed.");
        }

        setNotice(
          data.message || "Service manager assigned successfully."
        );

        setAssignee("");

        await loadRows();

        if (
          selectedId === targetOccurrenceId ||
          detail?.occurrence.id === targetOccurrenceId
        ) {
          await loadDetail(targetOccurrenceId);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Assignment failed.";

        setError(message);
        throw new Error(message);
      } finally {
        setBusy(false);
      }
    },
    [assignee, assignees, detail, selectedId, loadRows, loadDetail]
  );

  // --------------------------------------------------
  // SCHEDULE A SERVICE
  // --------------------------------------------------

  const scheduleService = useCallback(
    async (payload: SchedulePayload) => {
      if (role !== "admin") {
        throw new Error("Only administrators can schedule services.");
      }

      const manager = assignees.find(
        (person) => person.id === payload.assignedReporterId
      );

      if (
        !manager ||
        !["member", "admin"].includes(manager.role.toLowerCase()) ||
        manager.isPlaceholder
      ) {
        throw new Error(
          "Select an eligible member or administrator as the service manager."
        );
      }

      if (
        payload.serviceType === "SPECIAL_PROGRAMME" &&
        !payload.specialProgrammeId
      ) {
        throw new Error("Select the special programme.");
      }

      setBusy(true);
      setError("");
      setNotice("");

      try {
        // Use the existing service-occurrences API.
        const res = await fetch("/api/service-occurences", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(
            data.message || "Unable to schedule this service."
          );
        }

        setNotice(
          data.message || "Service scheduled successfully."
        );

        await loadRows();

        return data;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to schedule this service.";

        setError(message);
        throw new Error(message);
      } finally {
        setBusy(false);
      }
    },
    [role, assignees, loadRows]
  );

  // --------------------------------------------------
  // SUBMIT CHECKLIST
  // --------------------------------------------------

  async function submitChecklist() {
    if (!detail) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const items = Object.entries(checkItems).map(
        ([itemId, value]) => ({
          itemId,
          ...value,
        })
      );

      const res = await fetch("/api/portal/checklists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          occurrenceId: detail.occurrence.id,
          items,
          observations,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Checklist submission failed."
        );
      }

      setNotice(data.message || "Checklist submitted successfully.");

      await loadRows();
      await loadDetail(detail.occurrence.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Checklist submission failed."
      );
    } finally {
      setBusy(false);
    }
  }

  // --------------------------------------------------
  // SUBMIT ASSESSMENT
  // --------------------------------------------------

  async function submitAssessment() {
    if (!detail) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const criteriaScores = Object.entries(scores).map(
        ([criterionId, value]) => ({
          criterionId,
          ...value,
          score: Number(value.score),
        })
      );

      const res = await fetch("/api/portal/assessments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          occurrenceId: detail.occurrence.id,
          templateId,
          subjectUserId,
          cameraPosition,
          criteriaScores,
          ...feedback,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Assessment submission failed."
        );
      }

      setNotice(
        `${data.message} Score: ${Number(data.percentage).toFixed(1)}% (${data.ratingBand}).`
      );

      setScores({});

      await loadRows();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Assessment submission failed."
      );
    } finally {
      setBusy(false);
    }
  }

  // --------------------------------------------------
  // REVIEW CHECKLIST OR ASSESSMENT
  // --------------------------------------------------

  async function review(
    type: "checklist" | "assessment",
    id: string,
    decision: "APPROVE" | "REJECT",
    note: string
  ) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const endpoint =
        type === "checklist"
          ? `/api/portal/checklists/${id}/review`
          : `/api/portal/assessments/${id}/review`;

      const body =
        type === "checklist"
          ? { decision, reviewNote: note }
          : { decision, reviewSummary: note };

      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Review failed.");
      }

      setNotice(data.message || "Submission reviewed successfully.");

      await loadRows();

      if (selectedId) {
        await loadDetail(selectedId);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Review failed."
      );
    } finally {
      setBusy(false);
    }
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="space-y-6">
      <ResponsibilitiesHeader
        mode={mode}
        onRefresh={() => void loadRows()}
      />

      <ResponsibilitiesAlerts
        error={error}
        notice={notice}
      />

      {mode === "assigned" && (
        <>
          <ResponsibilitiesStats
            rows={rows}
            mode="assigned"
          />

          {role === "admin" && (
            <ServiceScheduler
              role={role}
              managers={assignees}
              specialProgrammes={specialProgrammes}
              scheduledOccurrences={rows}
              busy={busy}
              onSubmit={scheduleService}
            />
          )}

          <ServiceRegister
            mode="assigned"
            role={role}
            rows={rows}
            loading={loading}
            assignee={assignee}
            members={assignees}
            onAssigneeChange={setAssignee}
            onAssign={assignService}
            onOpen={(id) => void loadDetail(id)}
          />
        </>
      )}

      {mode === "checklist" && (
        <>
          <ResponsibilitiesStats
            rows={rows}
            mode="checklist"
          />

          <ServiceRegister
            mode="checklist"
            role={role}
            rows={rows}
            loading={loading}
            assignee={assignee}
            members={assignees}
            onAssigneeChange={setAssignee}
            onAssign={assignService}
            onOpen={(id) => void loadDetail(id)}
          />

          <ReviewQueue
            mode="checklist"
            role={role}
            items={reviewItems}
            busy={busy}
            onReview={review}
          />
        </>
      )}

      {mode === "assessment" && (
        <>
          <ResponsibilitiesStats
            rows={rows}
            mode="assessment"
          />

          <ServiceRegister
            mode="assessment"
            role={role}
            rows={rows}
            loading={loading}
            assignee={assignee}
            members={assignees}
            onAssigneeChange={setAssignee}
            onAssign={assignService}
            onOpen={(id) => void loadDetail(id)}
          />

          <ReviewQueue
            mode="assessment"
            role={role}
            items={reviewItems}
            busy={busy}
            onReview={review}
          />
        </>
      )}

      {detail && (
        <ServiceDetailPanel
          mode={mode}
          role={role}
          detail={detail}
          busy={busy}
          assignee={assignee}
          checkItems={checkItems}
          observations={observations}
          templateId={templateId}
          subjectUserId={subjectUserId}
          cameraPosition={cameraPosition}
          scores={scores}
          feedback={feedback}
          onClose={closeDetail}
          onAssigneeChange={setAssignee}
          onAssign={() => void assignService()}
          onCheckItemChange={(id, value) =>
            setCheckItems((previous) => ({
              ...previous,
              [id]: value,
            }))
          }
          onObservationsChange={setObservations}
          onSubmitChecklist={() => void submitChecklist()}
          onTemplateChange={(value) => {
            setTemplateId(value);
            setScores({});
          }}
          onSubjectChange={setSubjectUserId}
          onCameraPositionChange={setCameraPosition}
          onScoreChange={(id, value) =>
            setScores((previous) => ({
              ...previous,
              [id]: value,
            }))
          }
          onFeedbackChange={setFeedback}
          onSubmitAssessment={() => void submitAssessment()}
        />
      )}
    </div>
  );
}
