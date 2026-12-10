import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/utils/db";
import { authorize } from "@/utils/reporting";
import { registerModels } from "@/models/registerModels";

type RouteContext = {
  params: Promise<{ reportId: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { user, forbidden } = await authorize(["admin", "member"]);
    if (forbidden) return forbidden;
    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    const { reportId } = await params;
    if (!mongoose.isValidObjectId(reportId)) {
      return NextResponse.json({ error: "Invalid report ID." }, { status: 400 });
    }

    await dbConnect();
    const { ServiceReport } = registerModels();
    const report = await ServiceReport.findById(reportId)
      .populate("createdBy", "fname lname email")
      .populate("approvedBy", "fname lname")
      .populate("serviceOccurrenceId", "title serviceType startsAt endsAt serviceDateKey")
      .populate({
        path: "sourceAssessmentIds",
        populate: { path: "subjectUserId", select: "fname lname email image" },
      })
      .populate("sourceChecklistSubmissionIds")
      .lean();

    if (!report) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    const createdById =
      report.createdBy && typeof report.createdBy === "object"
        ? String((report.createdBy as { _id: unknown })._id)
        : String(report.createdBy);

    if (user.role !== "admin" && createdById !== String(user._id)) {
      return NextResponse.json({ error: "You cannot access this report." }, { status: 403 });
    }

    return NextResponse.json({ report, role: user.role });
  } catch (error) {
    console.error("GET PORTAL REPORT DETAIL ERROR:", error);
    return NextResponse.json(
      { error: "Unable to retrieve report details." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { user, forbidden } = await authorize(["admin"]);
    if (forbidden) return forbidden;
    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    const { reportId } = await params;
    if (!mongoose.isValidObjectId(reportId)) {
      return NextResponse.json({ error: "Invalid report ID." }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    if (!body || !["APPROVE", "PUBLISH"].includes(body.action)) {
      return NextResponse.json({ error: "A valid review action is required." }, { status: 400 });
    }

    await dbConnect();
    const { ServiceReport } = registerModels();
    const report = await ServiceReport.findById(reportId);

    if (!report) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    const now = new Date();

    if (body.action === "APPROVE") {
      if (report.status !== "PENDING_REVIEW") {
        return NextResponse.json(
          { error: "Only reports pending review can be approved." },
          { status: 409 }
        );
      }

      report.status = "APPROVED";
      report.approvedBy = user._id;
      report.approvedAt = now;
    }

    if (body.action === "PUBLISH") {
      if (report.status !== "APPROVED" && report.status !== "PUBLISHED") {
        return NextResponse.json(
          { error: "A report must be approved before it can be published." },
          { status: 409 }
        );
      }

      const publicSummary =
        typeof body.approvedPublicSummary === "string"
          ? body.approvedPublicSummary.trim()
          : "";

      if (!publicSummary) {
        return NextResponse.json(
          { error: "An approved public summary is required before publication." },
          { status: 400 }
        );
      }

      report.status = "PUBLISHED";
      report.visibility = "PUBLIC";
      report.approvedPublicSummary = publicSummary.slice(0, 10000);
      report.approvedBy = report.approvedBy || user._id;
      report.approvedAt = report.approvedAt || now;
      report.publishedAt = now;
    }

    await report.save();

    return NextResponse.json({
      message: body.action === "APPROVE" ? "Report approved." : "Report published.",
      report,
    });
  } catch (error) {
    console.error("UPDATE PORTAL REPORT ERROR:", error);
    return NextResponse.json(
      { error: "Unable to update report." },
      { status: 500 }
    );
  }
}
