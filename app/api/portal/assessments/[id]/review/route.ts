import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import { registerModels } from "@/models/registerModels";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  context: Context
) {
  try {
    await dbConnect();
    const models = registerModels();
    const Assessment = models.Assessment;
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorised." },
        { status: 401 }
      );
    }

    if (String(user.role ?? "").toLowerCase() !== "admin") {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid assessment ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const decision = String(body.decision ?? "").toUpperCase();
    const reviewSummary =
      typeof body.reviewSummary === "string"
        ? body.reviewSummary.trim()
        : "";

    if (!["APPROVE", "REJECT"].includes(decision)) {
      return NextResponse.json(
        {
          success: false,
          message: "Decision must be APPROVE or REJECT.",
        },
        { status: 400 }
      );
    }

    if (decision === "REJECT" && !reviewSummary) {
      return NextResponse.json(
        {
          success: false,
          message: "A reason is required when returning an assessment.",
        },
        { status: 400 }
      );
    }

    const reviewerId = user._id ?? user.id;

    if (
      !reviewerId ||
      !mongoose.Types.ObjectId.isValid(String(reviewerId))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to identify the reviewing administrator.",
        },
        { status: 400 }
      );
    }

    const nextStatus =
      decision === "APPROVE" ? "APPROVED" : "REJECTED";

    const assessment = await Assessment.findOneAndUpdate(
      {
        _id: id,
        status: {
          $in: ["SUBMITTED", "PENDING_REVIEW"],
        },
      },
      {
        $set: {
          status: nextStatus,
          reviewedAt: new Date(),
          reviewedBy: reviewerId,
          reviewSummary,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate("reviewedBy", "fname lname email");

    if (!assessment) {
      const existing = await Assessment.findById(id).select("status");

      if (!existing) {
        return NextResponse.json(
          {
            success: false,
            message: "Assessment not found.",
          },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: `Cannot review assessment in ${existing.status} status.`,
        },
        { status: 409 }
      );
    }

    const reviewer = assessment.reviewedBy as any;

    return NextResponse.json({
      success: true,
      message:
        decision === "APPROVE"
          ? "Assessment approved."
          : "Assessment returned for revision.",
      assessment: {
        id: String(assessment._id),
        status: assessment.status,
        reviewedAt: assessment.reviewedAt,
        reviewedBy:
          reviewer && typeof reviewer === "object"
            ? {
                id: String(reviewer._id),
                name: [reviewer.fname, reviewer.lname]
                  .filter(Boolean)
                  .join(" ")
                  .trim() || "Administrator",
                email: reviewer.email || "",
              }
            : null,
        reviewSummary: assessment.reviewSummary,
      },
    });
  } catch (error) {
    console.error(
      "PATCH /api/portal/assessments/[id]/review:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to review assessment.",
      },
      { status: 500 }
    );
  }
}
