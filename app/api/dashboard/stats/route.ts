import { NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import { authorize } from "@/utils/reporting";
import Assessment from "@/models/assessment.model";
import ChecklistSubmission from "@/models/checklistSubmission.model";
import ServiceReport from "@/models/serviceReport.model";
import ServiceOccurrence from "@/models/serviceOccurence.model";
import User from "@/models/user.model";

export async function GET() {
  try {
    const { user, forbidden } = await authorize(["admin", "member"]);

    if (forbidden) return forbidden;

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    await dbConnect();

    const now = new Date();
    const isAdmin = user.role === "admin";

    // Members see services assigned to them.
    // Administrators see all upcoming scheduled services.
    const serviceFilter = {
      status: "SCHEDULED",
      startsAt: { $gte: now },
      ...(isAdmin ? {} : { assignedReporterId: user._id }),
    };

    // Members see assessments where they are the subject.
    // Administrators see all assessments.
    const assessmentFilter = isAdmin
      ? {}
      : { subjectUserId: user._id };

    // Members see their own checklist submissions.
    // Administrators see all submissions.
    const checklistFilter = isAdmin
      ? {}
      : { submittedBy: user._id };

    const [
      scheduledServices,
      assessments,
      checklists,
      publishedReports,
      teamMembers,
      pendingAssessments,
      pendingChecklists,
    ] = await Promise.all([
      ServiceOccurrence.countDocuments(serviceFilter),

      Assessment.countDocuments(assessmentFilter),

      ChecklistSubmission.countDocuments(checklistFilter),

      // Published reports that are publicly visible.
      ServiceReport.countDocuments({
        status: "PUBLISHED",
        visibility: "PUBLIC",
      }),

      // Actual team accounts, including administrators.
      // Exclude seeded placeholder operators.
      isAdmin
        ? User.countDocuments({
            role: { $in: ["admin", "member"] },
            // isPlaceholder: { $ne: true },
          })
        : Promise.resolve(0),

      // Assessments awaiting administrator review.
      isAdmin
        ? Assessment.countDocuments({
            status: "PENDING_REVIEW",
          })
        : Promise.resolve(0),

      // Submitted and pending-review checklists both need review.
      isAdmin
        ? ChecklistSubmission.countDocuments({
            submissionStatus: {
              $in: ["SUBMITTED", "PENDING_REVIEW"],
            },
          })
        : Promise.resolve(0),
    ]);

    const stats = {
      scheduledServices,
      assessments,
      checklists,
      publishedReports,
      teamMembers,
      pendingReviews: pendingAssessments + pendingChecklists,
    };

    return NextResponse.json(
      {
        success: true,
        stats,
        breakdown: isAdmin
          ? {
              pendingAssessments,
              pendingChecklists,
            }
          : undefined,
        generatedAt: now.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve dashboard statistics.",
      },
      { status: 500 }
    );
  }
}
