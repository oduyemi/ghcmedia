import { NextRequest, NextResponse } from "next/server";
import { getResponsibilityContext, jsonError, objectId, uid, notify } from "@/utils/responsibilities-server";


export async function GET(request: NextRequest) {
  try {
    const ctx = await getResponsibilityContext(request);
    if (ctx.response) return ctx.response;
    const { user, models } = ctx;
    const params = request.nextUrl.searchParams;
    const status = params.get("status") || "ALL";
    const from = params.get("from");
    const to = params.get("to");
    const query: any = {};
    if (status !== "ALL") {
      query.status = status;
    }

    if (from || to) {
      query.serviceDateKey = {
        ...(from ? { $gte: from } : {}),
        ...(to ? { $lte: to } : {}),
      };
    }

    const [occurrences, checklists, assessments, eligibleAssignees] =
      await Promise.all([
        models.ServiceOccurrence.find(query)
          .populate("assignedReporterId", "fname lname email role image")
          .populate("specialProgrammeId", "title name")
          .sort({ startsAt: -1 })
          .lean(),

        // These two queries are performed below once occurrence IDs are known.
        Promise.resolve([]),

        Promise.resolve([]),

        models.User.find({
          role: { $in: ["member", "admin"] },
          isPlaceholder: { $ne: true },
        })
          .select("_id fname lname email role")
          .sort({ fname: 1, lname: 1 })
          .lean(),
      ]);

    const ids = occurrences.map((occurrence: any) => occurrence._id);

    const [checklistResults, assessmentResults] = await Promise.all([
      models.ChecklistSubmission.find({
        serviceOccurrenceId: { $in: ids },
      })
        .select("serviceOccurrenceId submissionStatus submittedBy")
        .lean(),

      models.Assessment.find({
        serviceOccurrenceId: { $in: ids },
      })
        .select("serviceOccurrenceId status")
        .lean(),
    ]);

    const checklistByOccurrence = new Map(
      checklistResults.map((item: any) => [
        String(item.serviceOccurrenceId),
        item,
      ])
    );

    const assessmentCounts = new Map<string, number>();

    assessmentResults.forEach((assessment: any) => {
      const id = String(assessment.serviceOccurrenceId);

      assessmentCounts.set(
        id,
        (assessmentCounts.get(id) || 0) + 1
      );
    });

    const rows = occurrences.map((occurrence: any) => {
      const assigned = occurrence.assignedReporterId;
      const checklist: any = checklistByOccurrence.get(
        String(occurrence._id)
      );

      const startsAt = occurrence.startsAt
        ? new Date(occurrence.startsAt)
        : null;

      const endsAt = occurrence.endsAt
        ? new Date(occurrence.endsAt)
        : null;

      const durationMinutes =
        startsAt && endsAt && endsAt >= startsAt
          ? Math.round(
              (endsAt.getTime() - startsAt.getTime()) / 60000
            )
          : null;

      return {
        id: String(occurrence._id),
        serviceType: occurrence.serviceType,
        title:
          occurrence.title ||
          occurrence.specialProgrammeId?.title ||
          occurrence.specialProgrammeId?.name ||
          "",
        serviceDateKey: occurrence.serviceDateKey,
        startsAt: occurrence.startsAt,
        endsAt: occurrence.endsAt,
        status: occurrence.status,
        durationMinutes,

        assignee: assigned
          ? {
              id: String(assigned._id),
              name: [assigned.fname, assigned.lname]
                .filter(Boolean)
                .join(" "),
              email: assigned.email,
              role: assigned.role,
              image: assigned.image || "",
            }
          : null,

        checklistStatus:
          checklist?.submissionStatus || "NOT_STARTED",

        assessmentCount:
          assessmentCounts.get(String(occurrence._id)) || 0,

        isAssignedToMe:
          String(assigned?._id || "") === uid(user),
      };
    });

    const assignees = eligibleAssignees.map((member: any) => ({
      id: String(member._id),
      name: [member.fname, member.lname]
        .filter(Boolean)
        .join(" "),
      email: member.email,
      role: member.role,
    }));

    return NextResponse.json({
      success: true,
      role: user.role,
      rows,
      assignees,
    });
  } catch (error) {
    console.error("GET responsibilities:", error);
    return jsonError(
      "Unable to load service responsibilities.",
      500
    );
  }
}


export async function POST(request: NextRequest) {
  try {
    const ctx = await getResponsibilityContext(request);
    if (ctx.response) return ctx.response;
    const { user, models } = ctx;
    if (user.role !== "admin") return jsonError("Only administrators can assign service reporters.", 403);
    const body = await request.json();
    const occurrenceId = String(body.occurrenceId || "");
    const assigneeId = String(body.assigneeId || "");
    if (!objectId(occurrenceId) || !objectId(assigneeId)) return jsonError("Choose a valid service and assignee.");
    const [occurrence, assignee] = await Promise.all([
      models.ServiceOccurrence.findById(occurrenceId),
      models.User.findById(assigneeId).select("_id fname lname email role isPlaceholder"),
    ]);
    if (!occurrence) return jsonError("Service occurrence not found.", 404);
    if (occurrence.status === "CANCELLED") return jsonError("A cancelled service cannot be assigned.", 409);
    if (!assignee || !["member", "admin"].includes(String(assignee.role))) return jsonError("The assignee must be an active member or administrator.", 400);
    if (assignee.isPlaceholder) return jsonError("Placeholder accounts cannot be assigned to manage services.", 400);

    const previousId = occurrence.assignedReporterId ? String(occurrence.assignedReporterId) : "";
    occurrence.assignedReporterId = assignee._id;
    await occurrence.save();

    const type = previousId ? "REPORTER_REASSIGNED" : "REPORTER_ASSIGNED";
    await notify(models, {
      recipient: String(assignee._id), actor: uid(user), type,
      title: previousId ? "Service responsibility reassigned" : "You have been assigned a service",
      message: `You are responsible for the ${occurrence.serviceType.replaceAll("_", " ")} service on ${occurrence.serviceDateKey}. Complete its pre-service checklist and submit the required assessments and report.`,
      resourceType: "CHECKLIST", resourceId: String(occurrence._id),
      href: "/portal/responsibilities/assigned-services",
      eventKey: `${type}:${occurrence._id}:${assignee._id}:${occurrence.updatedAt?.getTime() || Date.now()}`,
    });

    return NextResponse.json({ success: true, message: previousId ? "Service assignment updated." : "Service assigned successfully.", occurrenceId: String(occurrence._id), assignee: { id: String(assignee._id), name: `${assignee.fname} ${assignee.lname}`.trim(), role: assignee.role } });
  } catch (error) {
    console.error("POST responsibilities:", error);
    return jsonError("Unable to assign this service.", 500);
  }
}
