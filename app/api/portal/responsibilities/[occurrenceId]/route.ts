import { NextRequest, NextResponse } from "next/server";
import { getResponsibilityContext, jsonError, objectId, uid } from "@/utils/responsibilities-server";

type Context = { params: Promise<{ occurrenceId: string }> };

export async function GET(request: NextRequest, context: Context) {
  try {
    const ctx = await getResponsibilityContext(request);
    if (ctx.response) return ctx.response;
    const { user, models } = ctx;
    const { occurrenceId } = await context.params;
    if (!objectId(occurrenceId)) return jsonError("Invalid service occurrence ID.");
    const occurrence = await models.ServiceOccurrence.findById(occurrenceId)
      .populate("assignedReporterId", "fname lname email role image")
      .populate("specialProgrammeId", "title name").lean();
    if (!occurrence) return jsonError("Service occurrence not found.", 404);

    const [checklistTemplate, assessmentTemplates, checklist, members] = await Promise.all([
      models.ChecklistTemplate.findOne({ status: "ACTIVE", serviceTypes: occurrence.serviceType }).sort({ version: -1 }).lean(),
      models.AssessmentTemplate.find({ status: "ACTIVE", kind: "CAMERA_TECHNICAL", frequency: "PER_SERVICE" }).sort({ name: 1 }).lean(),
      models.ChecklistSubmission.findOne({ serviceOccurrenceId: occurrenceId }).populate("submittedBy", "fname lname email").populate("reviewedBy", "fname lname").lean(),
      models.User.find({ role: { $in: ["member", "admin"] }, isPlaceholder: { $ne: true } }).select("_id fname lname email role").sort({ fname: 1 }).lean(),
    ]);

    const reporter = occurrence.assignedReporterId as any;
    const isAssignedToMe = String(reporter?._id || "") === uid(user);
    return NextResponse.json({
      success: true, role: user.role, isAssignedToMe,
      occurrence: {
        id: String(occurrence._id), serviceType: occurrence.serviceType,
        title: occurrence.title || (occurrence.specialProgrammeId as any)?.title || "",
        serviceDateKey: occurrence.serviceDateKey, startsAt: occurrence.startsAt,
        endsAt: occurrence.endsAt, status: occurrence.status,
        assignee: reporter ? { id: String(reporter._id), name: [reporter.fname, reporter.lname].filter(Boolean).join(" "), email: reporter.email, role: reporter.role } : null,
      },
      checklistTemplate: checklistTemplate ? { id: String(checklistTemplate._id), name: checklistTemplate.name, version: checklistTemplate.version, items: checklistTemplate.items } : null,
      checklist: checklist ? { id: String(checklist._id), submissionStatus: checklist.submissionStatus, items: checklist.items, observations: checklist.observations || "", submittedAt: checklist.submittedAt, submittedBy: (checklist.submittedBy as any)?.fname ? `${(checklist.submittedBy as any).fname} ${(checklist.submittedBy as any).lname}` : "", reviewedAt: checklist.reviewedAt, reviewNote: checklist.observations || "" } : null,
      assessmentTemplates: assessmentTemplates.map((t: any) => ({ id: String(t._id), name: t.name, version: t.version, cameraPositions: t.cameraPositions || [], criteria: t.criteria })),
      members: members.map((m: any) => ({ id: String(m._id), name: `${m.fname} ${m.lname}`.trim(), email: m.email, role: m.role })),
    });
  } catch (error) {
    console.error("GET responsibility detail:", error);
    return jsonError("Unable to load service details.", 500);
  }
}
