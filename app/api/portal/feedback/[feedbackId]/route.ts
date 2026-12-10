import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import ReportFeedback from "@/models/reportFeedback.model";


type RouteContext = {
  params: Promise<{ feedbackId: string }>;
};

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;


export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    await dbConnect();
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 },
      );
    }

    if (user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Only administrators can moderate feedback.",
        },
        { status: 403 },
      );
    }

    const { feedbackId } = await params;
    if (!OBJECT_ID_REGEX.test(feedbackId)) {
      return NextResponse.json(
        { success: false, message: "Invalid feedback ID." },
        { status: 400 },
      );
    }

    let body: { status?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    const status = typeof body.status === "string" ? body.status.toUpperCase() : "";
    if (!["VISIBLE", "HIDDEN"].includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message: "Status must be either VISIBLE or HIDDEN.",
        },
        { status: 400 },
      );
    }

    const feedback = await ReportFeedback.findByIdAndUpdate(
      feedbackId,
      { $set: { status } },
      { new: true, runValidators: true },
    )
      .populate({
        path: "reportId",
        select: "title reportType serviceType date periodStart periodEnd",
      })
      .populate({
        path: "authorId",
        select: "fname lname email role image",
      })
      .populate({
        path: "respondedBy",
        select: "fname lname role image",
      })
      .lean();

    if (!feedback) {
      return NextResponse.json(
        { success: false, message: "Feedback not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message:
        status === "HIDDEN"
          ? "Feedback has been hidden."
          : "Feedback has been restored.",
      feedback,
    });
  } catch (error) {
    console.error(
      "PATCH /api/portal/feedback/[feedbackId] error:",
      error,
    );

    return NextResponse.json(
      { success: false, message: "Unable to update feedback status." },
      { status: 500 },
    );
  }
}