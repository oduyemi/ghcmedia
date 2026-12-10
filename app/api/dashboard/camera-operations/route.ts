import { NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import Assessment from "@/models/assessment.model";
import ServiceOccurrence from "@/models/serviceOccurence.model";
import User from "@/models/user.model";
import { authorize } from "@/utils/reporting";

const serviceLabels: Record<string, string> = {
  BUSINESS: "Sunday Business",
  CELEBRATION: "Sunday Celebration",
  MC_LIVE: "Mid-week Live",
  WOW: "WOW",
  SPECIAL_PROGRAMME: "Special Programme",
};


const cameraLabels: Record<string, string> = {
  MASTER_CAM_1: "Master Camera 1",
  MASTER_CAM_2: "Master Camera 2",
  ROVE_CAM: "Roving Camera",
  CRANE_CAM: "Crane Camera",
};

function splitLines(value?: string | null): string[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function GET() {
  try {
    const { user, forbidden } = await authorize(["admin", "member"]);

    if (forbidden) return forbidden;

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorised." },
        { status: 401 }
      );
    }

    await dbConnect();

    const filter: Record<string, unknown> = {
        kind: "CAMERA_TECHNICAL",
        status: {
          $in: ["SUBMITTED", "PENDING_REVIEW", "APPROVED"],
        },
        serviceOccurrenceId: { $ne: null },
    };

    if (user.role === "member") {
      filter.subjectUserId = user._id;
    }

    const assessments = await Assessment.find(filter)
      .populate({
        path: "subjectUserId",
        select: "fname lname",
        model: User,
      })
      .sort({ reviewedAt: -1, createdAt: -1 })
      .lean();

    if (!assessments.length) {
      return NextResponse.json({ report: null });
    }

    const occurrenceIds = [
      ...new Set(
        assessments
          .map((assessment) =>
            assessment.serviceOccurrenceId?.toString()
          )
          .filter((id): id is string => Boolean(id))
      ),
    ];

    const occurrences = await ServiceOccurrence.find({
      _id: { $in: occurrenceIds },
    })
      .sort({ startsAt: -1 })
      .lean();

    if (!occurrences.length) {
      return NextResponse.json({ report: null });
    }

    // Use the latest service occurrence that has qualifying assessments.
    const occurrence = occurrences[0];
    const occurrenceId = occurrence._id.toString();

    const occurrenceAssessments = assessments.filter(
      (assessment) =>
        assessment.serviceOccurrenceId?.toString() === occurrenceId
    );

    const startTime = occurrence.startsAt
      ? new Date(occurrence.startsAt).getTime()
      : NaN;

    const endTime = occurrence.endsAt
      ? new Date(occurrence.endsAt).getTime()
      : NaN;

    const serviceDurationMinutes =
      Number.isFinite(startTime) &&
      Number.isFinite(endTime) &&
      endTime >= startTime
        ? Math.round((endTime - startTime) / 60000)
        : 0;

    const report = {
      id: occurrenceId,
      serviceDate: occurrence.serviceDateKey,
      serviceType: occurrence.serviceType,
      serviceLabel:
        serviceLabels[occurrence.serviceType] ??
        occurrence.serviceType,
      eventLabel:
        occurrence.title?.trim() ||
        serviceLabels[occurrence.serviceType] ||
        "Church Service",
      serviceDurationMinutes,
      teamName: "Camera Team",
      assessments: occurrenceAssessments.map((assessment) => {
        const subject = assessment.subjectUserId as unknown as {
          _id?: { toString(): string };
          fname?: string;
          lname?: string;
        } | null;

        const operatorName = [
          subject?.fname,
          subject?.lname,
        ]
          .filter(Boolean)
          .join(" ")
          .trim();

        const totalScore = assessment.totalScore ?? 0;
        const maximumScore = assessment.maximumScore ?? 0;

        const percentage =
          assessment.percentage ??
          (maximumScore > 0
            ? (totalScore / maximumScore) * 100
            : 0);

        return {
          id: assessment._id.toString(),
          operatorId:
            subject?._id?.toString() ??
            assessment.subjectUserId?.toString() ??
            "",
          operatorName: operatorName || "Unknown operator",
          cameraPosition: assessment.cameraPosition,
          cameraLabel:
            cameraLabels[assessment.cameraPosition ?? ""] ??
            assessment.cameraPosition ??
            "Camera not recorded",
          onCameraMinutes: assessment.onCameraMinutes ?? 0,
          totalScore,
          maximumScore,
          percentage,
          ratingBand: assessment.ratingBand ?? "Needs Improvement",
          criteriaScores: (assessment.criteriaScores ?? []).map(
            (criterion: {
              criterionId: string;
              label: string;
              score: number;
            }) => ({
              criterionId: criterion.criterionId,
              label: criterion.label,
              score: criterion.score,
            })
          ),
          keyStrengths: splitLines(assessment.keyStrengths),
          improvementAreas: splitLines(
            assessment.areasForImprovement
          ),
          specificFeedback: assessment.specificFeedback ?? "",
        };
      }),
    };

    return NextResponse.json({ report });
  } catch (error) {
    console.error("Camera operations dashboard error:", error);

    return NextResponse.json(
      { error: "Unable to load camera operations data." },
      { status: 500 }
    );
  }
}