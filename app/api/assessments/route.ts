import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/utils/db";
import ServiceOccurrence from "@/models/serviceOccurence.model";
import Assessment from "@/models/assessment.model";
import AssessmentTemplate, { type IAssessmentTemplateCriterion } from "@/models/assessmentTemplate.model";
import User from "@/models/user.model";
import Notification from "@/models/notification.model";
import { authorize, getAdmins } from "@/utils/reporting";
import { sendEmailWithRetry } from "@/helper/emailLogic";


function ratingBand(percentage: number) {
  if (percentage >= 90) return "Excellent";
  if (percentage >= 80) return "Very Good";
  if (percentage >= 70) return "Good";
  if (percentage >= 60) return "Fair";
  return "Needs Improvement";
}


export async function GET(request: Request) {
  try {
    const { user, forbidden } = await authorize(["admin"]);

    if (forbidden) return forbidden;

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const kind = searchParams.get("kind");
    const serviceOccurrenceId = searchParams.get(
      "serviceOccurrenceId"
    );
    const subjectUserId = searchParams.get("subjectUserId");
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const validStatuses = [
      "DRAFT",
      "SUBMITTED",
      "PENDING_REVIEW",
      "APPROVED",
      "REJECTED",
    ];

    const validKinds = [
      "CAMERA_TECHNICAL",
      "MONTHLY_PERFORMANCE",
    ];

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid assessment status." },
        { status: 400 }
      );
    }

    if (kind && !validKinds.includes(kind)) {
      return NextResponse.json(
        { error: "Invalid assessment kind." },
        { status: 400 }
      );
    }

    if (
      serviceOccurrenceId &&
      !mongoose.isValidObjectId(serviceOccurrenceId)
    ) {
      return NextResponse.json(
        { error: "Invalid service occurrence ID." },
        { status: 400 }
      );
    }

    if (
      subjectUserId &&
      !mongoose.isValidObjectId(subjectUserId)
    ) {
      return NextResponse.json(
        { error: "Invalid subject user ID." },
        { status: 400 }
      );
    }

    const dateFilter: {
      $gte?: Date;
      $lte?: Date;
    } = {};

    if (from) {
      const fromDate = new Date(from);

      if (Number.isNaN(fromDate.getTime())) {
        return NextResponse.json(
          { error: "Invalid start date." },
          { status: 400 }
        );
      }

      dateFilter.$gte = fromDate;
    }

    if (to) {
      const toDate = new Date(to);

      if (Number.isNaN(toDate.getTime())) {
        return NextResponse.json(
          { error: "Invalid end date." },
          { status: 400 }
        );
      }

      dateFilter.$lte = toDate;
    }

    if (
      dateFilter.$gte &&
      dateFilter.$lte &&
      dateFilter.$gte > dateFilter.$lte
    ) {
      return NextResponse.json(
        { error: "Start date cannot be after end date." },
        { status: 400 }
      );
    }

    const filter: Record<string, unknown> = {};

    if (status) filter.status = status;
    if (kind) filter.kind = kind;

    if (serviceOccurrenceId) {
      filter.serviceOccurrenceId = serviceOccurrenceId;
    }

    if (subjectUserId) {
      filter.subjectUserId = subjectUserId;
    }

    if (Object.keys(dateFilter).length > 0) {
      filter.createdAt = dateFilter;
    }

    const assessments = await Assessment.find(filter)
      .sort({ createdAt: -1 })
      .populate({
        path: "subjectUserId",
        select: "fname lname email image isPlaceholder",
      })
      .populate({
        path: "assessorUserId",
        select: "fname lname email image",
      })
      .populate({
        path: "reviewedBy",
        select: "fname lname",
      })
      .populate({
        path: "serviceOccurrenceId",
        select:
          "serviceType serviceDateKey startsAt endsAt status title specialProgrammeId",
        populate: {
          path: "specialProgrammeId",
          select: "title",
        },
      })
      .populate({
        path: "templateId",
        select: "name kind frequency version",
      })
      .lean();

    const records = assessments.map((assessment) => {
      const subject = assessment.subjectUserId as unknown as
        | {
            _id: unknown;
            fname?: string;
            lname?: string;
            email?: string;
            image?: string | null;
            isPlaceholder?: boolean;
          }
        | null;

      const assessor = assessment.assessorUserId as unknown as
        | {
            _id: unknown;
            fname?: string;
            lname?: string;
            email?: string;
            image?: string | null;
          }
        | null;

      const reviewer = assessment.reviewedBy as unknown as
        | {
            _id: unknown;
            fname?: string;
            lname?: string;
          }
        | null;

      const occurrence =
        assessment.serviceOccurrenceId as unknown as
          | {
              _id: unknown;
              serviceType: string;
              serviceDateKey: string;
              startsAt: Date;
              endsAt?: Date | null;
              status: string;
              title?: string | null;
              specialProgrammeId?: {
                title?: string;
              } | null;
            }
          | null;

      const template = assessment.templateId as unknown as
        | {
            _id: unknown;
            name?: string;
            kind?: string;
            frequency?: string;
            version?: number;
          }
        | null;

      const serviceStart = occurrence?.startsAt
        ? new Date(occurrence.startsAt)
        : null;

      const serviceEnd = occurrence?.endsAt
        ? new Date(occurrence.endsAt)
        : null;

      let serviceDurationMinutes: number | null = null;

      if (serviceStart && serviceEnd) {
        const duration =
          serviceEnd.getTime() - serviceStart.getTime();

        if (Number.isFinite(duration) && duration >= 0) {
          serviceDurationMinutes = Math.round(
            duration / 60000
          );
        }
      }

      const subjectName = subject
        ? [subject.fname, subject.lname]
            .filter(Boolean)
            .join(" ")
        : "Unknown operator";

      const assessorName = assessor
        ? [assessor.fname, assessor.lname]
            .filter(Boolean)
            .join(" ")
        : "Unknown assessor";

      const reviewerName = reviewer
        ? [reviewer.fname, reviewer.lname]
            .filter(Boolean)
            .join(" ")
        : null;

      const programmeTitle =
        occurrence?.specialProgrammeId?.title?.trim();

      const serviceTitle =
        programmeTitle ||
        occurrence?.title?.trim() ||
        occurrence?.serviceType
          ?.replaceAll("_", " ") ||
        null;

      const cameraLabels: Record<string, string> = {
        MASTER_CAM_1: "Master Camera 1",
        MASTER_CAM_2: "Master Camera 2",
        ROVE_CAM: "Rove Camera",
        CRANE_CAM: "Crane Camera",
      };

      return {
        ...assessment,

        // Stable IDs and populated display information.
        id: String(assessment._id),

        subjectUserId: subject
          ? String(subject._id)
          : String(assessment.subjectUserId),

        assessorUserId: assessor
          ? String(assessor._id)
          : String(assessment.assessorUserId),

        subject: subject
          ? {
              id: String(subject._id),
              name: subjectName,
              email: subject.email ?? null,
              image: subject.image ?? null,
              isPlaceholder: subject.isPlaceholder ?? false,
            }
          : null,

        assessor: assessor
          ? {
              id: String(assessor._id),
              name: assessorName,
              email: assessor.email ?? null,
              image: assessor.image ?? null,
            }
          : null,

        reviewer: reviewer
          ? {
              id: String(reviewer._id),
              name: reviewerName,
            }
          : null,

        serviceOccurrenceId: occurrence
          ? String(occurrence._id)
          : null,

        serviceOccurrence: occurrence
          ? {
              id: String(occurrence._id),
              serviceType: occurrence.serviceType,
              serviceDateKey: occurrence.serviceDateKey,
              startsAt: occurrence.startsAt,
              endsAt: occurrence.endsAt ?? null,
              status: occurrence.status,
              title: occurrence.title ?? null,
              eventTitle: serviceTitle,
              serviceDurationMinutes,
            }
          : null,

        templateId: template
          ? String(template._id)
          : String(assessment.templateId),

        template: template
          ? {
              id: String(template._id),
              name: template.name ?? "Assessment template",
              kind: template.kind ?? null,
              frequency: template.frequency ?? null,
              version: template.version ?? null,
            }
          : null,

        cameraLabel: assessment.cameraPosition
          ? cameraLabels[assessment.cameraPosition] ??
            assessment.cameraPosition
          : null,
      };
    });

    return NextResponse.json({
      assessments: records,
      total: records.length,
    });
  } catch (error) {
    console.error("GET ASSESSMENTS ERROR:", error);

    return NextResponse.json(
      { error: "Unable to retrieve assessments." },
      { status: 500 }
    );
  }
}


export async function POST(request: Request) {
  try {
    const { user, forbidden } = await authorize(["member"]);
    if (forbidden) return forbidden;

    await dbConnect();

    const body = await request.json().catch(() => null);

    if (
      !body ||
      !mongoose.isValidObjectId(body?.serviceOccurrenceId) ||
      !mongoose.isValidObjectId(body?.templateId) ||
      !mongoose.isValidObjectId(body?.subjectUserId) ||
      !Array.isArray(body?.criteriaScores)
    ) {
      return NextResponse.json({ error: "Invalid assessment submission." }, { status: 400 });
    }

    if (body.subjectUserId === user!._id.toString()) {
      return NextResponse.json({ error: "You cannot assess yourself." }, { status: 400 });
    }

    const occurrence = await ServiceOccurrence.findOne({
      _id: body.serviceOccurrenceId,
      assignedReporterId: user!._id,
      status: { $ne: "CANCELLED" },
    });

    if (!occurrence) {
      return NextResponse.json({ error: "You are not assigned to this service." }, { status: 403 });
    }

    const template = await AssessmentTemplate.findOne({
      _id: body.templateId,
      kind: "CAMERA_TECHNICAL",
      status: "ACTIVE",
    });

    if (!template) {
      return NextResponse.json({ error: "Active camera assessment template not found." }, { status: 404 });
    }

    const subject = await User.findOne({
      _id: body.subjectUserId,
      role: "member",
    }).select("_id");

    if (!subject) {
      return NextResponse.json({ error: "Assessment subject must be a media team member." }, { status: 400 });
    }

    const criteria: IAssessmentTemplateCriterion[] = template.criteria;

const criteriaMap = new Map<string, IAssessmentTemplateCriterion>(
  criteria.map(
    (criterion): [string, IAssessmentTemplateCriterion] => [
      criterion.criterionId,
      criterion,
    ]
  )
);

const seen = new Set<string>();

const scores: {
  criterionId: string;
  label: string;
  description?: string;
  score: number;
  comment: string;
}[] = [];

for (const submitted of body.criteriaScores) {
  if (
    !submitted ||
    typeof submitted.criterionId !== "string" ||
    seen.has(submitted.criterionId)
  ) {
    return NextResponse.json(
      { error: "Criterion IDs must be valid and unique." },
      { status: 400 }
    );
  }

  seen.add(submitted.criterionId);

  const criterion = criteriaMap.get(submitted.criterionId);

  if (!criterion) {
    return NextResponse.json(
      { error: "A criterion does not belong to the selected template." },
      { status: 400 }
    );
  }

  if (
    !Number.isInteger(submitted.score) ||
    submitted.score < 1 ||
    submitted.score > 5
  ) {
    return NextResponse.json(
      { error: "Criterion scores must be integers between 1 and 5." },
      { status: 400 }
    );
  }

  scores.push({
    criterionId: criterion.criterionId,
    label: criterion.label,
    description: criterion.description ?? undefined,
    score: submitted.score,
    comment:
      typeof submitted.comment === "string"
        ? submitted.comment.slice(0, 2000)
        : "",
  });
}

const missingRequired = criteria.filter(
  (criterion) =>
    criterion.required && !seen.has(criterion.criterionId)
);

if (missingRequired.length > 0) {
  return NextResponse.json(
    {
      error: "Complete all required assessment criteria.",
      missingCriterionIds: missingRequired.map(
        (criterion) => criterion.criterionId
      ),
    },
    { status: 400 }
  );
}

    const totalScore = scores.reduce((sum, item) => sum + item.score, 0);
    const maximumScore = scores.length * 5;
    const percentage = maximumScore
      ? Math.round((totalScore / maximumScore) * 10000) / 100
      : 0;

    const assessment = await Assessment.create({
      kind: "CAMERA_TECHNICAL",
      status: "PENDING_REVIEW",
      templateId: template._id,
      templateVersion: template.version,
      subjectUserId: subject._id,
      assessorUserId: user!._id,
      serviceOccurrenceId: occurrence._id,
      cameraPosition: body.cameraPosition,
      criteriaScores: scores,
      totalScore,
      maximumScore,
      percentage,
      ratingBand: ratingBand(percentage),
      keyStrengths: typeof body.keyStrengths === "string" ? body.keyStrengths.slice(0, 5000) : "",
      areasForImprovement: typeof body.areasForImprovement === "string" ? body.areasForImprovement.slice(0, 5000) : "",
      specificFeedback: typeof body.specificFeedback === "string" ? body.specificFeedback.slice(0, 5000) : "",
      actionPlan: typeof body.actionPlan === "string" ? body.actionPlan.slice(0, 5000) : "",
      followUps: Array.isArray(body.followUps) ? body.followUps : [],
      submittedAt: new Date(),
    });

    const admins = await getAdmins();
    const eventTime = assessment.submittedAt!.toISOString();

    await Promise.allSettled(admins.map(async (admin) => {
      await Notification.create({
        recipient: admin._id,
        actor: user!._id,
        type: "ASSESSMENT_SUBMITTED",
        title: "Assessment submitted for review",
        message: `${user!.fname} ${user!.lname} submitted a camera assessment for ${subject._id}.`,
        resourceType: "ASSESSMENT",
        resourceId: assessment._id,
        href: `/portal/assessments/${assessment._id}`,
        eventKey: `ASSESSMENT_SUBMITTED:${assessment._id}:${admin._id}:${eventTime}`,
      });

      if (admin.email) {
        await sendEmailWithRetry(
          admin.email,
          "Media assessment submitted for review",
          `<p>A camera assessment has been submitted for review.</p><p><a href="${process.env.APP_URL || "https://ghcmedia.vercel.app"}/portal/assessments/${assessment._id}">Review assessment</a></p>`
        );
      }
    }));

    return NextResponse.json({ message: "Assessment submitted for review.", assessment }, { status: 201 });
  } catch (error) {
    console.error("SUBMIT ASSESSMENT ERROR:", error);
    return NextResponse.json({ error: "Unable to submit assessment." }, { status: 500 });
  }
}
