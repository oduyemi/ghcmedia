import { NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import Assessment from "@/models/assessment.model";
import ServiceOccurrence from "@/models/serviceOccurence.model";
import { authorize } from "@/utils/reporting";


const ratingBands = [
  { min: 90, label: "Excellent" },
  { min: 80, label: "Very Good" },
  { min: 70, label: "Good" },
  { min: 60, label: "Fair" },
  { min: 0, label: "Needs Improvement" },
] as const;

type AssessmentStatus =
  | "SUBMITTED"
  | "PENDING_REVIEW"
  | "APPROVED";

function getRatingBand(percentage: number) {
  return (
    ratingBands.find((band) => percentage >= band.min)?.label ??
    "Needs Improvement"
  );
}

function splitLines(value?: string | null): string[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getWeekStart(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  const day = date.getUTCDay();
  const difference = day === 0 ? 6 : day - 1;

  date.setUTCDate(date.getUTCDate() - difference);

  return date.toISOString().slice(0, 10);
}

function formatPeriodLabel(
  dateKey: string,
  periodType: "WEEKLY" | "MONTHLY"
): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`);

  return periodType === "WEEKLY"
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(date)
    : new Intl.DateTimeFormat("en-GB", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
}

interface PerformanceAggregate {
  userId: string;
  operatorName: string;
  periodStart: string;
  periodLabel: string;
  periodType: "WEEKLY" | "MONTHLY";
  totalPercentage: number;
  assessmentCount: number;
  approvedAssessmentCount: number;
  pendingReviewAssessmentCount: number;
  submittedAssessmentCount: number;
  ratingBand: string;
  strengths: string[];
  improvementAreas: string[];
  latestAssessmentDate: string;
  latestAssessmentTime: number;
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

    // Members can only access their own performance.
    if (user.role === "member") {
      filter.subjectUserId = user._id;
    }

    const assessments = await Assessment.find(filter)
      .populate("subjectUserId", "fname lname")
      .sort({ createdAt: 1 })
      .lean();

    if (!assessments.length) {
      return NextResponse.json({
        operators: [],
        data: [],
      });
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
      .select("_id serviceDateKey")
      .lean();

    const occurrenceMap = new Map(
      occurrences.map((occurrence) => [
        occurrence._id.toString(),
        occurrence.serviceDateKey,
      ])
    );

    // Build the operator list from all eligible assessments.
    const operatorMap = new Map<
      string,
      { userId: string; name: string }
    >();

    for (const assessment of assessments) {
      const subject = assessment.subjectUserId as unknown as {
        _id?: { toString(): string };
        fname?: string;
        lname?: string;
      } | null;

      if (!subject?._id) continue;

      const userId = subject._id.toString();
      const name =
        [subject.fname, subject.lname]
          .filter(Boolean)
          .join(" ")
          .trim() || "Unknown operator";

      operatorMap.set(userId, { userId, name });
    }

    const operators = [...operatorMap.values()].sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    // Include submitted, pending-review and approved assessments
    // in provisional performance calculations.
    const aggregates = new Map<string, PerformanceAggregate>();

    for (const assessment of assessments) {
      const subject = assessment.subjectUserId as unknown as {
        _id?: { toString(): string };
        fname?: string;
        lname?: string;
      } | null;

      if (!subject?._id) continue;

      const userId = subject._id.toString();

      const operatorName =
        [subject.fname, subject.lname]
          .filter(Boolean)
          .join(" ")
          .trim() || "Unknown operator";

      const occurrenceId =
        assessment.serviceOccurrenceId?.toString();

      if (!occurrenceId) continue;

      const serviceDate = occurrenceMap.get(occurrenceId);

      if (!serviceDate) continue;

      const percentage =
        assessment.percentage ??
        (assessment.maximumScore && assessment.maximumScore > 0
          ? ((assessment.totalScore ?? 0) /
              assessment.maximumScore) *
            100
          : 0);

      const status = assessment.status as AssessmentStatus;

      const assessmentTime = assessment.reviewedAt
        ? new Date(assessment.reviewedAt).getTime()
        : new Date(assessment.createdAt).getTime();

      const periodStarts = [
        {
          type: "WEEKLY" as const,
          start: getWeekStart(serviceDate),
        },
        {
          type: "MONTHLY" as const,
          start: `${serviceDate.slice(0, 7)}-01`,
        },
      ];

      for (const period of periodStarts) {
        const key = `${userId}:${period.type}:${period.start}`;

        const existing = aggregates.get(key);

        if (!existing) {
          aggregates.set(key, {
            userId,
            operatorName,
            periodStart: period.start,
            periodLabel: formatPeriodLabel(
              period.start,
              period.type
            ),
            periodType: period.type,
            totalPercentage: percentage,
            assessmentCount: 1,

            approvedAssessmentCount:
              status === "APPROVED" ? 1 : 0,

            pendingReviewAssessmentCount:
              status === "PENDING_REVIEW" ? 1 : 0,

            submittedAssessmentCount:
              status === "SUBMITTED" ? 1 : 0,

            ratingBand:
              assessment.ratingBand ??
              getRatingBand(percentage),

            strengths: splitLines(assessment.keyStrengths),

            improvementAreas: splitLines(
              assessment.areasForImprovement
            ),

            latestAssessmentDate: serviceDate,
            latestAssessmentTime: assessmentTime,
          });

          continue;
        }

        existing.totalPercentage += percentage;
        existing.assessmentCount += 1;

        if (status === "APPROVED") {
          existing.approvedAssessmentCount += 1;
        } else if (status === "PENDING_REVIEW") {
          existing.pendingReviewAssessmentCount += 1;
        } else if (status === "SUBMITTED") {
          existing.submittedAssessmentCount += 1;
        }

        // Keep insights from the latest assessment in the period.
        if (
          serviceDate > existing.latestAssessmentDate ||
          (serviceDate === existing.latestAssessmentDate &&
            assessmentTime >= existing.latestAssessmentTime)
        ) {
          existing.ratingBand =
            assessment.ratingBand ??
            getRatingBand(percentage);

          existing.strengths = splitLines(
            assessment.keyStrengths
          );

          existing.improvementAreas = splitLines(
            assessment.areasForImprovement
          );

          existing.latestAssessmentDate = serviceDate;
          existing.latestAssessmentTime = assessmentTime;
        }
      }
    }

    const data = [...aggregates.values()]
      .map((item) => {
        const isProvisional =
          item.pendingReviewAssessmentCount > 0 ||
          item.submittedAssessmentCount > 0;

        return {
          userId: item.userId,
          operatorName: item.operatorName,
          periodStart: item.periodStart,
          periodLabel: item.periodLabel,
          periodType: item.periodType,

          averagePercentage:
            item.totalPercentage / item.assessmentCount,

          assessmentCount: item.assessmentCount,

          approvedAssessmentCount:
            item.approvedAssessmentCount,

          pendingReviewAssessmentCount:
            item.pendingReviewAssessmentCount,

          submittedAssessmentCount:
            item.submittedAssessmentCount,

          isProvisional,

          ratingBand: item.ratingBand,
          strengths: item.strengths,
          improvementAreas: item.improvementAreas,
        };
      })
      .sort((a, b) =>
        a.periodStart.localeCompare(b.periodStart)
      );

    return NextResponse.json({
      operators,
      data,
    });
  } catch (error) {
    console.error("Operator performance dashboard error:", error);

    return NextResponse.json(
      { error: "Unable to load operator performance data." },
      { status: 500 }
    );
  }
}
