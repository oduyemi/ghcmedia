
import { NextRequest, NextResponse } from "next/server";
import {
  getResponsibilityContext,
  jsonError,
  uid,
  requireAssignedOccurrence,
  notifyAdmins,
} from "@/utils/responsibilities-server";

export async function GET(request: NextRequest) {
  try {
    const ctx = await getResponsibilityContext(request);
    if (ctx.response) return ctx.response;

    const { user, models } = ctx;
    const userId = String(uid(user) ?? "");
    if (!userId) {
      return jsonError("Unable to identify the authenticated user.", 401);
    }

    const query: any = {};
    if (user.role !== "admin") {
      query.submittedBy = userId;
    }

    const docs = await models.ChecklistSubmission.find(query)
      .populate("submittedBy", "fname lname email role")
      .populate("reviewedBy", "fname lname")
      .populate({
        path: "serviceOccurrenceId",
        populate: {
          path: "assignedReporterId",
          select: "fname lname",
        },
      })
      .sort({ submittedAt: -1 })
      .lean();

    const submissions = docs.map((d: any) => ({
      id: String(d._id),
      status: d.submissionStatus,
      submittedAt: d.submittedAt,
      submittedBy: d.submittedBy
        ? {
            id: String(d.submittedBy._id),
            name: `${d.submittedBy.fname} ${d.submittedBy.lname}`.trim(),
          }
        : null,
      occurrence: d.serviceOccurrenceId
        ? {
            id: String(d.serviceOccurrenceId._id),
            serviceType: d.serviceOccurrenceId.serviceType,
            serviceDateKey: d.serviceOccurrenceId.serviceDateKey,
            title: d.serviceOccurrenceId.title || "",
          }
        : null,
      items: d.items,
      observations: d.observations || "",
    }));

    return NextResponse.json({
      success: true,
      role: user.role,
      submissions,
    });
  } catch (error) {
    console.error("GET checklists:", error);
    return jsonError("Unable to load checklist submissions.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await getResponsibilityContext(request);
    if (ctx.response) return ctx.response;

    const { user, models } = ctx;
    const userId = String(uid(user) ?? "");
    if (!userId) {
      return jsonError("Unable to identify the authenticated user.", 401);
    }

    const body = await request.json();
    const occurrenceId = String(body.occurrenceId || "");
    if (!occurrenceId) {
      return jsonError("A service occurrence is required.");
    }

    const access = await requireAssignedOccurrence(
      models,
      occurrenceId,
      userId
    );

    if ("error" in access) {
      return jsonError(
        access.error ?? "You are not authorised to access this service occurrence.",
        access.status ?? 403
      );
    }

    const template = await models.ChecklistTemplate.findOne({
      status: "ACTIVE",
      serviceTypes: access.occurrence.serviceType,
    }).sort({ version: -1 });

    if (!template) {
      return jsonError(
        "There is no active checklist template for this service type.",
        409
      );
    }

    const submittedItems = Array.isArray(body.items) ? body.items : [];

    const expected = template.items
      .slice()
      .sort((a: any, b: any) => a.sortOrder - b.sortOrder);

    if (submittedItems.length !== expected.length) {
      return jsonError(
        "Submit every item in the active checklist template."
      );
    }

    const items = expected.map((item: any) => {
      const submitted = submittedItems.find(
        (x: any) => String(x.itemId) === item.itemId
      );

      if (!submitted) {
        throw new Error(`Checklist item "${item.title}" is missing.`);
      }

      const status = String(submitted.status || "");

      if (
        !["COMPLETED", "NOT_COMPLETED", "NOT_APPLICABLE"].includes(status)
      ) {
        throw new Error(
          `Select a valid status for "${item.title}".`
        );
      }

      if (item.required && status === "NOT_APPLICABLE") {
        throw new Error(
          `"${item.title}" is required and cannot be marked not applicable.`
        );
      }

      return {
        itemId: item.itemId,
        title: item.title,
        requirement: item.requirement || "",
        required: item.required,
        status,
        notes: String(submitted.notes || "")
          .trim()
          .slice(0, 2000),
      };
    });

    const observations = String(body.observations || "")
      .trim()
      .slice(0, 5000);

    const existing = await models.ChecklistSubmission.findOne({
      serviceOccurrenceId: occurrenceId,
      submittedBy: userId,
    });

    let submission;

    if (existing) {
      if (existing.submissionStatus !== "REJECTED") {
        return jsonError(
          "A checklist has already been submitted for this service.",
          409
        );
      }

      existing.templateId = template._id;
      existing.templateVersion = template.version;
      existing.items = items;
      existing.submissionStatus = "PENDING_REVIEW";
      existing.submittedAt = new Date();
      existing.reviewedAt = null;
      existing.reviewedBy = null;
      existing.observations = observations;

      submission = await existing.save();
    } else {
      submission = await models.ChecklistSubmission.create({
        serviceOccurrenceId: occurrenceId,
        templateId: template._id,
        templateVersion: template.version,
        submittedBy: userId,
        items,
        submissionStatus: "PENDING_REVIEW",
        submittedAt: new Date(),
        observations,
      });
    }

    await notifyAdmins(models, {
      actor: userId,
      type: "CHECKLIST_SUBMITTED",
      title: "Pre-service checklist submitted",
      message: `A checklist for ${access.occurrence.serviceType.replaceAll(
        "_",
        " "
      )} on ${access.occurrence.serviceDateKey} is awaiting review.`,
      resourceType: "CHECKLIST",
      resourceId: String(submission._id),
      href: "/portal/responsibilities/pre-service-checklist",
      eventKey: `CHECKLIST_SUBMITTED:${submission._id}:${submission.updatedAt.getTime()}`,
    });

    return NextResponse.json({
      success: true,
      message: "Checklist submitted for administrator review.",
      checklistId: String(submission._id),
      status: submission.submissionStatus,
    });
  } catch (error: any) {
    console.error("POST checklist:", error);
    return jsonError(
      error?.message || "Unable to submit checklist.",
      400
    );
  }
}
