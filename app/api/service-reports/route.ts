import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/utils/db";
import { authorize, getAdmins } from "@/utils/reporting";
import { sendEmailWithRetry } from "@/helper/emailLogic";
import { registerModels } from "@/models/registerModels";
import Notification from "@/models/notification.model";




export async function GET(request: Request) {
  try {
    const { user, forbidden } = await authorize(["admin", "member"]);
    if (forbidden) return forbidden;
    await dbConnect();
    const models = registerModels();
    const {
      ServiceOccurrence,
      Assessment,
      ChecklistSubmission,
    } = models;

    const { searchParams } = new URL(request.url);
    const serviceOccurrenceId = searchParams.get("serviceOccurrenceId");
    if (!serviceOccurrenceId) {
      const occurrences = await ServiceOccurrence.find({
        assignedReporterId: user!._id,
        status: { $ne: "CANCELLED" },
      })
        .sort({ startsAt: -1 })
        .lean();

      return NextResponse.json({ occurrences });
    }

    if (!mongoose.isValidObjectId(serviceOccurrenceId)) {
      return NextResponse.json(
        { error: "Invalid service occurrence ID." },
        { status: 400 }
      );
    }

    const occurrence = await ServiceOccurrence.findOne({
      _id: serviceOccurrenceId,
      assignedReporterId: user!._id,
      status: { $ne: "CANCELLED" },
    }).lean();

    if (!occurrence) {
      return NextResponse.json(
        { error: "You are not assigned to this service." },
        { status: 403 }
      );
    }

    const [assessmentDocs, checklists] = await Promise.all([
      Assessment.find({
        serviceOccurrenceId: occurrence._id,
        assessorUserId: user!._id,
        status: "APPROVED",
      })
        .populate("subjectUserId", "fname lname email image")
        .sort({ reviewedAt: -1 })
        .lean(),

      ChecklistSubmission.find({
        serviceOccurrenceId: occurrence._id,
        submittedBy: user!._id,
        submissionStatus: "APPROVED",
      })
        .sort({ reviewedAt: -1 })
        .lean(),
    ]);

    const assessments = assessmentDocs.map((assessment: any) => {
      const subject = assessment.subjectUserId;

      return {
        ...assessment,
        subject:
          subject && typeof subject === "object"
            ? {
                id: String(subject._id),
                name:
                  [subject.fname, subject.lname]
                    .filter(Boolean)
                    .join(" ")
                    .trim() || "Member",
                email: subject.email || "",
                image: subject.image || "",
              }
            : null,
      };
    });

    return NextResponse.json({
      occurrence,
      assessments,
      checklists,
    });
  } catch (error) {
    console.error("GET SERVICE REPORT DATA ERROR:", error);

    return NextResponse.json(
      { error: "Unable to retrieve service report data." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { user, forbidden } = await authorize(["admin", "member"]);
    if (forbidden) return forbidden;

    await dbConnect();

    const models = registerModels();

    const {
      ServiceOccurrence,
      ServiceReport,
      Assessment,
      ChecklistSubmission,
      notification,
    } = models;

    const body = await request.json().catch(() => null);

    if (
      !body ||
      typeof body.serviceOccurrenceId !== "string" ||
      !mongoose.isValidObjectId(body.serviceOccurrenceId) ||
      typeof body.title !== "string" ||
      !body.title.trim()
    ) {
      return NextResponse.json(
        {
          error: "A service occurrence and report title are required.",
        },
        { status: 400 }
      );
    }

    const occurrence = await ServiceOccurrence.findOne({
      _id: body.serviceOccurrenceId,
      assignedReporterId: user!._id,
      status: { $ne: "CANCELLED" },
    });

    if (!occurrence) {
      return NextResponse.json(
        { error: "You are not assigned to this service." },
        { status: 403 }
      );
    }

    const assessmentIds = Array.isArray(body.sourceAssessmentIds)
      ? body.sourceAssessmentIds
      : [];

    const checklistIds = Array.isArray(body.sourceChecklistSubmissionIds)
      ? body.sourceChecklistSubmissionIds
      : [];

    if (
      !assessmentIds.every(
        (id: unknown) =>
          typeof id === "string" && mongoose.isValidObjectId(id)
      ) ||
      !checklistIds.every(
        (id: unknown) =>
          typeof id === "string" && mongoose.isValidObjectId(id)
      )
    ) {
      return NextResponse.json(
        { error: "Invalid source record IDs." },
        { status: 400 }
      );
    }

    // Prevent duplicate IDs from bypassing source-record validation.
    if (
      new Set(assessmentIds).size !== assessmentIds.length ||
      new Set(checklistIds).size !== checklistIds.length
    ) {
      return NextResponse.json(
        { error: "Duplicate source record IDs are not allowed." },
        { status: 400 }
      );
    }

    const [assessments, checklists] = await Promise.all([
      Assessment.find({
        _id: { $in: assessmentIds },
        serviceOccurrenceId: occurrence._id,
        assessorUserId: user!._id,
        status: "APPROVED",
      }).select("_id"),

      ChecklistSubmission.find({
        _id: { $in: checklistIds },
        serviceOccurrenceId: occurrence._id,
        submittedBy: user!._id,
        submissionStatus: "APPROVED",
      }).select("_id"),
    ]);

    if (
      assessments.length !== assessmentIds.length ||
      checklists.length !== checklistIds.length
    ) {
      return NextResponse.json(
        {
          error:
            "Source records must be approved records belonging to this service and submitted by you.",
        },
        { status: 400 }
      );
    }

    const report = await ServiceReport.create({
      title: body.title.trim().slice(0, 200),
      reportType: "SERVICE",
      serviceType: occurrence.serviceType,
      serviceOccurrenceId: occurrence._id,
      date: occurrence.startsAt,
      status: "PENDING_REVIEW",
      visibility: "PRIVATE",
      summary: {
        completedAssessments: assessments.length,
        pendingAssessments: 0,
        checklistCompletionPercentage: null,
        approvedAverageRating: null,
      },
      highlights: [],
      approvedPublicSummary: "",
      sourceAssessmentIds: assessments.map((item) => item._id),
      sourceChecklistSubmissionIds: checklists.map((item) => item._id),
      createdBy: user!._id,
    });

    const admins = await getAdmins();
    const eventTime = new Date().toISOString();

    await Promise.allSettled(
      admins.map(async (admin) => {
        await Notification.create({
          recipient: admin._id,
          actor: user!._id,
          type: "REPORT_SUBMITTED",
          title: "Service report submitted",
          message: `${user!.fname} ${user!.lname} submitted "${report.title}" for review.`,
          resourceType: "SERVICE_REPORT",
          resourceId: report._id,
          href: `/portal/service-reports/${report._id}`,
          eventKey: `REPORT_SUBMITTED:${report._id}:${admin._id}:${eventTime}`,
        });

        if (admin.email) {
          await sendEmailWithRetry(
            admin.email,
            "Service report submitted for review",
            `<p>The service report <strong>${report.title}</strong> is awaiting review.</p>
             <p><a href="${process.env.APP_URL || "https://ghcmedia.vercel.app"}/portal/service-reports/${report._id}">Review report</a></p>`
          );
        }
      })
    );

    return NextResponse.json(
      {
        message: "Report submitted for review.",
        report,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("SUBMIT SERVICE REPORT ERROR:", error);

    return NextResponse.json(
      { error: "Unable to submit service report." },
      { status: 500 }
    );
  }
}
