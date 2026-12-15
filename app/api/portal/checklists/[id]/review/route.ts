import { NextRequest, NextResponse } from "next/server";
import { getResponsibilityContext, jsonError, objectId, uid, notify } from "@/utils/responsibilities-server";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  try {
    const ctx = await getResponsibilityContext(request);
    if (ctx.response) return ctx.response;
    const { user, models } = ctx;
    if (user.role !== "admin") return jsonError("Admin access required.", 403);
    const { id } = await context.params;
    if (!objectId(id)) return jsonError("Invalid checklist ID.");
    const body = await request.json();
    const decision = String(body.decision || "").toUpperCase();
    const note = String(body.reviewNote || "").trim().slice(0, 5000);
    if (!["APPROVE", "REJECT"].includes(decision)) return jsonError("Decision must be APPROVE or REJECT.");
    if (decision === "REJECT" && !note) return jsonError("A reason is required when returning a checklist.");

    const submission = await models.ChecklistSubmission.findById(id);
    if (!submission) return jsonError("Checklist submission not found.", 404);
    if (!["SUBMITTED", "PENDING_REVIEW"].includes(submission.submissionStatus)) return jsonError(`Cannot review a checklist in ${submission.submissionStatus} status.`, 409);
    submission.submissionStatus = decision === "APPROVE" ? "APPROVED" : "REJECTED";
    submission.observations = note || submission.observations || "";
    if (decision === "APPROVE") {
      submission.reviewedAt = new Date();
      submission.reviewedBy = uid(user);
    } else {
      // The supplied model only permits review metadata on APPROVED records.
      submission.reviewedAt = null;
      submission.reviewedBy = null;
    }
    await submission.save();

    const occurrence = await models.ServiceOccurrence.findById(submission.serviceOccurrenceId).select("serviceType serviceDateKey");
    await notify(models, {
      recipient: String(submission.submittedBy), actor: uid(user),
      type: decision === "APPROVE" ? "CHECKLIST_APPROVED" : "CHECKLIST_REJECTED",
      title: decision === "APPROVE" ? "Checklist approved" : "Checklist returned for revision",
      message: decision === "APPROVE" ? "Your service checklist has been approved." : `Your service checklist was returned. ${note}`,
      resourceType: "CHECKLIST", resourceId: String(submission._id),
      href: "/portal/responsibilities/pre-service-checklist",
      eventKey: `${decision === "APPROVE" ? "CHECKLIST_APPROVED" : "CHECKLIST_REJECTED"}:${submission._id}:${submission.updatedAt.getTime()}`,
    });
    return NextResponse.json({ success: true, message: decision === "APPROVE" ? "Checklist approved." : "Checklist returned for revision.", status: submission.submissionStatus, occurrence });
  } catch (error) {
    console.error("PATCH checklist review:", error);
    return jsonError("Unable to review checklist.", 500);
  }
}
