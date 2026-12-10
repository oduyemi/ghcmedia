import { NextRequest, NextResponse, connection } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import { registerModels } from "@/models/registerModels";


const idOf = (value: any) => value?._id ? String(value._id) : value ? String(value) : "";


const getUserDetails = (user: any, fallback = "User") => {
  if (!user || typeof user !== "object") return null;
  const name = [user.fname, user.lname]
    .filter(Boolean)
    .join(" ")
    .trim();

  return {
    id: idOf(user),
    name: name || fallback,
    email: user.email || "",
    profileImage: user.image || "",
  };
};

export async function GET(request: NextRequest) {
  await connection();
  try {
    await dbConnect();
    const models = registerModels();
    const Assessment = models.Assessment;
    console.log(
      "Registered models:",
      Object.keys(mongoose.models)
    );

    console.log(
      "AssessmentTemplate registered:",
      Boolean(models.AssessmentTemplate)
    );

    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorised.",
        },
        { status: 401 }
      );
    }

    const role = String(user.role ?? "").toLowerCase();
    if (!["admin", "member"].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden.",
        },
        { status: 403 }
      );
    }

    const params = request.nextUrl.searchParams;
    const status = params.get("status") || "ALL";
    const kind = params.get("kind") || "ALL";
    const search = (params.get("search") || "").trim().toLowerCase();
    const query: Record<string, any> = {};
    if (role === "member") {
      query.subjectUserId = idOf(user._id ?? user.id);
    }

    if (status !== "ALL") {
      query.status = status;
    }

    if (kind !== "ALL") {
      query.kind = kind;
    }

    const docs = await Assessment.find(query)
      .populate("subjectUserId", "fname lname email image")
      .populate("assessorUserId", "fname lname email image")
      .populate("reviewedBy", "fname lname email")
      .populate("serviceOccurrenceId")
      .populate("templateId", "name kind frequency version")
      .sort({ submittedAt: -1, createdAt: -1 })
      .lean();

    const assessments = (docs as any[])
      .map((doc) => {
        const subject = doc.subjectUserId;
        const assessor = doc.assessorUserId;
        const reviewer = doc.reviewedBy;
        const occurrence = doc.serviceOccurrenceId;
        const template = doc.templateId;

        return {
          ...doc,

          id: String(doc._id),
          subject: getUserDetails(subject, "Member"),
          assessor: getUserDetails(assessor, "Assessor"),
          reviewer: getUserDetails(reviewer, "Reviewer"),
          serviceOccurrence:
            occurrence && typeof occurrence === "object"
              ? {
                  id: idOf(occurrence),
                  serviceType: occurrence.serviceType || "",
                  title:
                    occurrence.title ||
                    occurrence.eventTitle ||
                    "",
                  serviceDateKey: occurrence.serviceDateKey || "",
                  serviceDate:
                    occurrence.serviceDate ||
                    occurrence.date ||
                    null,
                  durationMinutes:
                    occurrence.serviceDurationMinutes ??
                    occurrence.durationMinutes ??
                    null,
                }
              : null,

          template:
            template && typeof template === "object"
              ? {
                  id: idOf(template),
                  name: template.name || "Assessment template",
                  kind: template.kind || doc.kind,
                  frequency: template.frequency || "",
                  version:
                    template.version ??
                    doc.templateVersion ??
                    null,
                }
              : null,
        };
      })
      .filter(
        (item) =>
          !search ||
          [
            item.subject?.name,
            item.assessor?.name,
            item.reviewer?.name,
            item.template?.name,
            item.serviceOccurrence?.title,
            item.serviceOccurrence?.serviceType,
            item.cameraPosition,
            item.kind,
            item.status,
          ]
            .join(" ")
            .toLowerCase()
            .includes(search)
      );

    const approved = assessments.filter(
      (a) =>
        a.status === "APPROVED" &&
        typeof a.percentage === "number"
    );

    const summary = {
      total: assessments.length,

      pending: assessments.filter((a) =>
        ["SUBMITTED", "PENDING_REVIEW"].includes(a.status)
      ).length,

      approved: assessments.filter(
        (a) => a.status === "APPROVED"
      ).length,

      rejected: assessments.filter(
        (a) => a.status === "REJECTED"
      ).length,

      averageScore: approved.length
        ? approved.reduce(
            (sum, a) => sum + a.percentage,
            0
          ) / approved.length
        : 0,
    };

    return NextResponse.json({
      success: true,
      role,
      assessments,
      summary,
    });
  } catch (error) {
    console.error("GET /api/portal/assessments", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load assessments.",
      },
      { status: 500 }
    );
  }
}
