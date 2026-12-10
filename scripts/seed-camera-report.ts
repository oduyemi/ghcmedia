import dotenv from "dotenv";
import mongoose, { Types } from "mongoose";
import { dbConnect } from "@/utils/db";
import User from "@/models/user.model";
import AssessmentTemplate from "@/models/assessmentTemplate.model";
import ServiceOccurrence from "@/models/serviceOccurence.model";
import Assessment from "@/models/assessment.model";
import ServiceReport from "@/models/serviceReport.model";

dotenv.config({ path: ".env.local" });

const ADMIN_ID = "6ae3466f1e31fe052f3dcc25";
const TIME_ZONE_OFFSET = "+01:00"; // Africa/Lagos

const MEMBER_IDS = {
  israel: "6b0e866043ed7becd0bfdd8d",
  emmanuel: "6b0e866143ed7becd0bfdd8e",
  favourEbong: "6b0e866243ed7becd0bfdd8f",
  favourGirl: "6b0e866243ed7becd0bfdd90",
  ebube: "6b0e866343ed7becd0bfdd91",
  oliviaAiwe: "6b0e866443ed7becd0bfdd92",
  bobby: "6b0e866543ed7becd0bfdd93",
  michael: "6b0e866643ed7becd0bfdd94",
  fortune: "6b0e866743ed7becd0bfdd95",
} as const;

type MemberKey = keyof typeof MEMBER_IDS;
type CameraPosition = "MASTER_CAM_1" | "MASTER_CAM_2" | "ROVE_CAM";
type RatingBand =
  | "Excellent"
  | "Very Good"
  | "Good"
  | "Fair"
  | "Needs Improvement";

const MASTER_CRITERIA = [
  ["angle", "Angle", "Camera angle is appropriate for the subject and shot."],
  ["headroom", "Headroom", "Subject is framed with appropriate space above the head."],
  ["framing", "Framing", "Subject placement and shot boundaries are composed appropriately."],
  ["stability", "Stability", "Footage remains steady and free from avoidable shake."],
  ["panning", "Panning", "Camera pans are smooth, controlled and purposeful."],
  ["focus", "Focus", "Subject remains sharp and correctly focused."],
  ["composition", "Composition", "The overall image composition is visually balanced."],
  ["consistency", "Consistency", "Shot quality and camera operation remain consistent."],
] as const;

const ROVE_CRITERIA = [
  ...MASTER_CRITERIA.slice(0, 6),
  ["tracking", "Tracking", "Camera follows moving subjects smoothly and accurately."],
  ...MASTER_CRITERIA.slice(6),
] as const;

const TEMPLATE_DEFINITIONS = [
  {
    key: "master",
    name: "Master Camera Technical Assessment",
    description:
      "Per-service technical assessment for Master Cam 1 and Master Cam 2.",
    cameraPositions: ["MASTER_CAM_1", "MASTER_CAM_2"],
    criteria: MASTER_CRITERIA,
  },
  {
    key: "rove",
    name: "Rove Camera Technical Assessment",
    description:
      "Per-service technical assessment for Rove Cam, including tracking.",
    cameraPositions: ["ROVE_CAM"],
    criteria: ROVE_CRITERIA,
  },
] as const;

const occurrences = [
  {
    key: "2026-11-22-celebration",
    serviceType: "CELEBRATION",
    serviceDateKey: "2026-11-22",
    startsAt: `2026-11-22T10:00:00${TIME_ZONE_OFFSET}`,
    endsAt: `2026-11-22T14:45:00${TIME_ZONE_OFFSET}`,
    title: "Executive Boardroom service",
    notes: "Historical camera assessments for the Sunday Celebration Service.",
  },
  {
    key: "2026-11-25-wow",
    serviceType: "WOW",
    serviceDateKey: "2026-11-25",
    startsAt: `2026-11-25T18:00:00${TIME_ZONE_OFFSET}`,
    endsAt: `2026-11-25T19:45:00${TIME_ZONE_OFFSET}`,
    title: "Midweek Service – Worship on Wednesday",
    notes:
      "Historical camera assessments for Worship on Wednesday. Documented service duration: 1 hour 45 minutes.",
  },
  {
    key: "2026-11-29-celebration",
    serviceType: "CELEBRATION",
    serviceDateKey: "2026-11-29",
    startsAt: `2026-11-29T10:00:00${TIME_ZONE_OFFSET}`,
    endsAt: `2026-11-29T14:00:00${TIME_ZONE_OFFSET}`,
    title: "Sunday Service – The Stone (Special Drama Service)",
    notes:
      "Classified as CELEBRATION based on the Sunday Celebration schedule. The Special Drama Service wording is retained as the event title.",
  },
] as const;

type OccurrenceKey = (typeof occurrences)[number]["key"];
type TemplateKey = "master" | "rove";

interface AssessmentSeed {
  occurrence: OccurrenceKey;
  member: MemberKey;
  camera: CameraPosition;
  minutes: number;
  scores: number[];
  rating: RatingBand;
  feedback?: string;
}

const assessmentSeeds: AssessmentSeed[] = [
  // 22 November — Celebration Service (4 assessments)
  {
    occurrence: "2026-11-22-celebration",
    member: "israel",
    camera: "MASTER_CAM_1",
    minutes: 280,
    scores: [4, 4, 4, 2.5, 4, 3.5, 2, 3],
    rating: "Fair",
    feedback:
      "Israel needs better concentration. Using his phone while on the camera stand distracted him considerably. However, he pulled through the entire service, and aside from the distraction he did well in other areas.",
  },
  {
    occurrence: "2026-11-22-celebration",
    member: "emmanuel",
    camera: "MASTER_CAM_2",
    minutes: 300,
    scores: [4, 3, 3.5, 3.5, 4, 4, 3.5, 3.7],
    rating: "Good",
    feedback:
      "Emmanuel performed quite well on camera over an impressive 300 minutes, though there is still room for improvement. At one point he switched to Master Cam and was on point there as well.",
  },
  {
    occurrence: "2026-11-22-celebration",
    member: "favourGirl",
    camera: "MASTER_CAM_2",
    minutes: 40,
    scores: [4, 3.5, 4, 4, 4, 4, 4, 4],
    rating: "Good",
    feedback:
      "Favour was spot on today. She is improving well and gaining stamina.",
  },
  {
    occurrence: "2026-11-22-celebration",
    member: "favourEbong",
    camera: "ROVE_CAM",
    minutes: 265,
    scores: [3.7, 3.8, 4, 3.2, 3.8, 3.5, 4, 3.5, 3.5],
    rating: "Good",
    feedback:
      "Favour did well; however, the ISO light was too high at times, with frequent shaking and the footage going in and out of focus. At one point he moved to Master Cam 1 and did well.",
  },

  // 25 November — Worship on Wednesday (3 assessments)
  {
    occurrence: "2026-11-25-wow",
    member: "israel",
    camera: "MASTER_CAM_1",
    minutes: 75,
    scores: [4, 4, 4, 4, 4, 4, 4, 4],
    rating: "Very Good",
    feedback:
      "Israel performed very well on Master Cam 1, scoring 4 out of 5 on every criterion.",
  },
  {
    occurrence: "2026-11-25-wow",
    member: "ebube",
    camera: "MASTER_CAM_2",
    minutes: 105,
    scores: [4, 4, 4, 4, 4, 4, 4, 4],
    rating: "Very Good",
    feedback:
      "Ebube performed very well on Master Cam 2. She later moved to Rove Cam for 15 minutes. The brief camera change was not scored separately.",
  },
  {
    occurrence: "2026-11-25-wow",
    member: "favourEbong",
    camera: "ROVE_CAM",
    minutes: 105,
    scores: [4, 4, 4, 4, 4, 4, 4, 4, 4],
    rating: "Very Good",
    feedback:
      "Favour was on point and captured great moments on Rove Cam. He later moved to the wide cam for 15 minutes. The brief camera change was not scored separately.",
  },

  // 29 November — The Stone (14 camera-specific assessments)
  {
    occurrence: "2026-11-29-celebration",
    member: "israel",
    camera: "MASTER_CAM_1",
    minutes: 70,
    scores: [5, 5, 5, 4, 4, 5, 4, 4],
    rating: "Excellent",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "israel",
    camera: "MASTER_CAM_2",
    minutes: 32,
    scores: [5, 5, 5, 5, 4, 5, 4, 5],
    rating: "Excellent",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "israel",
    camera: "ROVE_CAM",
    minutes: 19,
    scores: [4, 3.8, 3.6, 3.8, 3.7, 3.6, 4, 3.8, 3.7],
    rating: "Good",
    feedback:
      "On Rove Cam during praise and worship, reaction speed was slow and can be improved, as can capturing the audience in the moment. Israel should listen to and watch more praise and worship sessions online to understand timing, precision and in-the-moment reactions.",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "ebube",
    camera: "MASTER_CAM_1",
    minutes: 50,
    scores: [5, 5, 5, 4, 4, 5, 4, 5],
    rating: "Excellent",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "ebube",
    camera: "MASTER_CAM_2",
    minutes: 32,
    scores: [5, 5, 5, 5, 4, 5, 4, 5],
    rating: "Excellent",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "ebube",
    camera: "ROVE_CAM",
    minutes: 15,
    scores: [3, 3, 3, 3, 4, 4, 4, 3.7, 4],
    rating: "Good",
    feedback:
      "Ebube is still in training on the Rove Cam. Watching online services can also help her improve.",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "bobby",
    camera: "MASTER_CAM_1",
    minutes: 28,
    scores: [5, 5, 4, 5, 4, 4, 4, 5],
    rating: "Excellent",
    feedback:
      "Bobby served during the drama session of the service and did very well all round.",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "bobby",
    camera: "ROVE_CAM",
    minutes: 10,
    scores: [4, 4, 4, 4, 4, 4, 3, 4, 4],
    rating: "Good",
    feedback:
      "Bobby needs smoother, better-controlled movement when tracking.",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "michael",
    camera: "MASTER_CAM_1",
    minutes: 44,
    scores: [5, 5, 5, 5, 3, 5, 4.5, 4],
    rating: "Excellent",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "michael",
    camera: "ROVE_CAM",
    minutes: 10,
    scores: [4, 5, 4, 3, 3, 5, 5, 4, 4],
    rating: "Very Good",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "favourGirl",
    camera: "MASTER_CAM_1",
    minutes: 42,
    scores: [5, 2, 3, 2, 3, 4, 3, 3],
    rating: "Fair",
    feedback:
      "Favour did well on her first time on the Medium shot cam. Some mistakes were made, as expected. She will improve as she gains experience and becomes more familiar with the camera.",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "favourEbong",
    camera: "ROVE_CAM",
    minutes: 41,
    scores: [5, 5, 4, 3, 4.5, 5, 4.5, 4.5, 4.5],
    rating: "Very Good",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "fortune",
    camera: "MASTER_CAM_2",
    minutes: 84,
    scores: [5, 3, 3, 5, 4, 5, 4.2, 5],
    rating: "Very Good",
    feedback:
      "Fortune needs to become more familiar with the camera in order to improve.",
  },
  {
    occurrence: "2026-11-29-celebration",
    member: "oliviaAiwe",
    camera: "MASTER_CAM_2",
    minutes: 67,
    scores: [5, 5, 5, 5, 4, 5, 4.7, 5],
    rating: "Excellent",
  },
];

const reportHighlights: Record<OccurrenceKey, any[]> = {
  "2026-11-22-celebration": [
    {
      highlightId: "team-average",
      title: "Team average: 73.2%",
      description:
        "Four camera assessments were recorded, with three Good ratings and one Fair rating.",
      category: "performance",
    },
    {
      highlightId: "israel-focus",
      title: "Concentration and stability",
      description:
        "Israel completed the full assignment; phone distraction, stability and composition were identified as improvement areas.",
      category: "improvement",
    },
    {
      highlightId: "favour-progress",
      title: "Operator development",
      description:
        "Favour (Girl) showed improvement and stamina. Favour Ebong performed well overall, with stability, focus and ISO exposure noted for improvement.",
      category: "development",
    },
  ],
  "2026-11-25-wow": [
    {
      highlightId: "all-80",
      title: "All operators scored 80%",
      description:
        "Israel, Ebube and Favour Ebong each achieved 80% (Very Good) on their assessed camera.",
      category: "performance",
    },
    {
      highlightId: "service-delivery",
      title: "Service delivery",
      description:
        "The service ran smoothly with no issues recorded. Lighting was identified as an area for improvement.",
      category: "improvement",
    },
  ],
  "2026-11-29-celebration": [
    {
      highlightId: "top-score",
      title: "Highest individual camera score: 96.8%",
      description:
        "Olivia Aiwe achieved 38.7/40 on Master Cam 2, rated Excellent.",
      category: "performance",
    },
    {
      highlightId: "wide-camera",
      title: "Strong Master Cam results",
      description:
        "Israel and Ebube each scored 38/40 (95%) on Master Cam 2.",
      category: "performance",
    },
    {
      highlightId: "rove-development",
      title: "Rove Cam development opportunities",
      description:
        "Rove Cam scores ranged from 70.4% to 88.9%. Israel's reaction speed and Bobby's tracking movement were noted for improvement.",
      category: "development",
    },
    {
      highlightId: "first-medium",
      title: "First medium-shot assignment",
      description:
        "Favour (Girl) scored 62.5% on her first Master Cam 1 assignment; headroom and stability were her lowest criteria.",
      category: "development",
    },
  ],
};

function localDate(dateKey: string, time = "12:00:00"): Date {
  return new Date(`${dateKey}T${time}${TIME_ZONE_OFFSET}`);
}

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function templateKeyFor(camera: CameraPosition): TemplateKey {
  return camera === "ROVE_CAM" ? "rove" : "master";
}

function getCriteria(definition: (typeof TEMPLATE_DEFINITIONS)[number]) {
  return definition.criteria.map(
    ([criterionId, label, description], sortOrder) => ({
      criterionId,
      label,
      description,
      required: true,
      sortOrder,
    }),
  );
}

async function verifyAdminAndMembers(): Promise<Types.ObjectId> {
  if (!User.schema.path("isPlaceholder")) {
    throw new Error(
      "User schema is missing isPlaceholder. Add the field to user.model.ts before running this seed.",
    );
  }

  const adminId = new Types.ObjectId(ADMIN_ID);
  const admin = await User.findById(adminId).select(
    "_id role isPlaceholder",
  );

  if (!admin || admin.role !== "admin" || admin.isPlaceholder === true) {
    throw new Error(
      "The configured admin ID does not resolve to a valid, non-placeholder admin account.",
    );
  }

  const memberObjectIds = Object.values(MEMBER_IDS).map(
    (id) => new Types.ObjectId(id),
  );

  const foundUsers = await User.find({
    _id: { $in: memberObjectIds },
  }).select("_id fname lname email role isPlaceholder");

  console.log("\nCamera member verification:");

  console.table(
    foundUsers.map((user) => ({
      id: user._id.toString(),
      name: `${user.fname} ${user.lname}`,
      email: user.email,
      role: user.role,
      isPlaceholder: user.isPlaceholder,
    })),
  );

  if (foundUsers.length !== memberObjectIds.length) {
    throw new Error(
      `Expected ${memberObjectIds.length} camera members, found ${foundUsers.length}.`,
    );
  }

  const foundIds = new Set(foundUsers.map((user) => user._id.toString()));

  for (const id of memberObjectIds) {
    if (!foundIds.has(id.toString())) {
      throw new Error(`Missing camera member: ${id.toString()}`);
    }
  }

  const invalidMembers = foundUsers.filter(
    (user) => user.role !== "member",
  );

  if (invalidMembers.length) {
    throw new Error(
      `Found ${invalidMembers.length} camera records with a role other than member.`,
    );
  }

  // These exact IDs were created as historical camera placeholders.
  await User.updateMany(
    {
      _id: { $in: memberObjectIds },
      role: "member",
    },
    {
      $set: { isPlaceholder: true },
    },
  );

  const verifiedMembers = await User.find({
    _id: { $in: memberObjectIds },
    role: "member",
    isPlaceholder: true,
  }).select("_id fname lname");

  if (verifiedMembers.length !== memberObjectIds.length) {
    throw new Error(
      `Placeholder verification failed: expected ${memberObjectIds.length}, found ${verifiedMembers.length}.`,
    );
  }

  console.log(
    `Verified ${verifiedMembers.length} placeholder camera members.`,
  );

  return adminId;
}

async function ensureTemplates(adminId: Types.ObjectId) {
  const templates = new Map<TemplateKey, any>();

  for (const definition of TEMPLATE_DEFINITIONS) {
    const criteria = getCriteria(definition);

    let template = await AssessmentTemplate.findOne({
      name: definition.name,
      version: 1,
    });

    if (!template) {
      template = await AssessmentTemplate.create({
        name: definition.name,
        description: definition.description,
        kind: "CAMERA_TECHNICAL",
        frequency: "PER_SERVICE",
        cameraPositions: [...definition.cameraPositions],
        version: 1,
        status: "ACTIVE",
        criteria,
        createdBy: adminId,
        updatedBy: adminId,
        activatedAt: localDate("2026-11-22", "09:00:00"),
        archivedAt: null,
      });

      console.log(`Created template: ${definition.name}`);
    } else {
      template.description = definition.description;
      template.kind = "CAMERA_TECHNICAL";
      template.frequency = "PER_SERVICE";
      template.cameraPositions = [...definition.cameraPositions];
      template.criteria = criteria as any;
      template.updatedBy = adminId;
      await template.save();

      console.log(`Updated existing template: ${definition.name}`);
    }

    templates.set(definition.key, template);
  }

  return templates;
}

async function ensureOccurrences(adminId: Types.ObjectId) {
  const result = new Map<OccurrenceKey, any>();

  for (const seed of occurrences) {
    let occurrence = await ServiceOccurrence.findOne({
      serviceType: seed.serviceType,
      serviceDateKey: seed.serviceDateKey,
    });

    if (!occurrence) {
      occurrence = new ServiceOccurrence({
        serviceType: seed.serviceType,
        serviceDateKey: seed.serviceDateKey,
        startsAt: new Date(seed.startsAt),
        endsAt: new Date(seed.endsAt),
        status: "COMPLETED",
        specialProgrammeId: null,
        title: seed.title,
        notes: seed.notes,
        assignedReporterId: null,
        createdBy: adminId,
      });

      await occurrence.save();
      console.log(`Created occurrence: ${seed.serviceDateKey}`);
    } else {
      occurrence.startsAt = new Date(seed.startsAt);
      occurrence.endsAt = new Date(seed.endsAt);
      occurrence.title = seed.title;
      occurrence.notes = seed.notes;
      occurrence.status = "COMPLETED";
      await occurrence.save();

      console.log(`Updated existing occurrence: ${seed.serviceDateKey}`);
    }

    result.set(seed.key, occurrence);
  }

  return result;
}

async function ensureAssessments(
  adminId: Types.ObjectId,
  templates: Map<TemplateKey, any>,
  occurrenceMap: Map<OccurrenceKey, any>,
) {
  const assessmentIdsByOccurrence = new Map<
    OccurrenceKey,
    Types.ObjectId[]
  >();

  let created = 0;
  let updated = 0;

  for (const seed of assessmentSeeds) {
    const occurrence = occurrenceMap.get(seed.occurrence);

    if (!occurrence) {
      throw new Error(`Missing occurrence: ${seed.occurrence}`);
    }

    const subjectUserId = new Types.ObjectId(MEMBER_IDS[seed.member]);
    const template = templates.get(templateKeyFor(seed.camera));

    if (!template) {
      throw new Error(`Missing template for ${seed.camera}`);
    }

    const criteria = template.criteria
      .slice()
      .sort((a: any, b: any) => a.sortOrder - b.sortOrder);

    if (criteria.length !== seed.scores.length) {
      throw new Error(
        `Criteria count mismatch for ${seed.member}/${seed.camera}: ` +
          `${criteria.length} criteria vs ${seed.scores.length} scores.`,
      );
    }

    const criteriaScores = criteria.map((criterion: any, index: number) => ({
      criterionId: criterion.criterionId,
      label: criterion.label,
      description: criterion.description ?? "",
      score: seed.scores[index],
      comment: "",
    }));

    const totalScore = roundToTwo(
      seed.scores.reduce((sum, score) => sum + score, 0),
    );
    const maximumScore = criteria.length * 5;
    const percentage = roundToTwo((totalScore / maximumScore) * 100);

    const filter = {
      kind: "CAMERA_TECHNICAL",
      serviceOccurrenceId: occurrence._id,
      subjectUserId,
      cameraPosition: seed.camera,
    };

    let assessment = await Assessment.findOne(filter);

    if (
      assessment &&
      ["APPROVED", "REJECTED"].includes(assessment.status)
    ) {
      throw new Error(
        `Assessment ${assessment._id} is already ${assessment.status}. Refusing to overwrite a reviewed assessment.`,
      );
    }

    const values = {
      kind: "CAMERA_TECHNICAL",
      status: "PENDING_REVIEW",
      templateId: template._id,
      templateVersion: template.version,
      subjectUserId,
      assessorUserId: adminId,
      serviceOccurrenceId: occurrence._id,
      cameraPosition: seed.camera,
      onCameraMinutes: seed.minutes,
      periodStart: null,
      periodEnd: null,
      previousAssessmentId: null,
      criteriaScores,
      totalScore,
      maximumScore,
      percentage,
      ratingBand: seed.rating,
      keyStrengths: "",
      areasForImprovement: "",
      specificFeedback: seed.feedback ?? "",
      actionPlan: "",
      followUps: [],
      reviewSummary: "",
      submittedAt: localDate(
        seed.occurrence.slice(0, 10),
        "23:59:00",
      ),
      reviewedAt: null,
      reviewedBy: null,
    };

    if (assessment) {
      assessment.set(values);
      await assessment.save();
      updated += 1;
    } else {
      assessment = await Assessment.create(values);
      created += 1;
    }

    const ids = assessmentIdsByOccurrence.get(seed.occurrence) ?? [];
    ids.push(assessment._id);
    assessmentIdsByOccurrence.set(seed.occurrence, ids);
  }

  console.log(
    `Assessments: ${created} created, ${updated} updated.`,
  );

  return assessmentIdsByOccurrence;
}

async function ensureReports(
  adminId: Types.ObjectId,
  occurrenceMap: Map<OccurrenceKey, any>,
  assessmentIdsByOccurrence: Map<OccurrenceKey, Types.ObjectId[]>,
) {
  let created = 0;
  let updated = 0;

  for (const seed of occurrences) {
    const occurrence = occurrenceMap.get(seed.key);

    if (!occurrence) {
      throw new Error(`Missing occurrence for report: ${seed.key}`);
    }

    const assessmentIds =
      assessmentIdsByOccurrence.get(seed.key) ?? [];

    if (assessmentIds.length === 0) {
      throw new Error(
        `No assessments found for report ${seed.serviceDateKey}.`,
      );
    }

    let report = await ServiceReport.findOne({
      reportType: "SERVICE",
      serviceOccurrenceId: occurrence._id,
    });

    if (
      report &&
      ["APPROVED", "PUBLISHED"].includes(report.status)
    ) {
      throw new Error(
        `Report ${report._id} is already ${report.status}. Refusing to overwrite it.`,
      );
    }

    const values = {
      title: `${seed.title} — Media Team Report`,
      reportType: "SERVICE",
      serviceType: seed.serviceType,
      serviceOccurrenceId: occurrence._id,
      specialProgrammeId: null,
      date: localDate(seed.serviceDateKey),
      periodStart: null,
      periodEnd: null,
      status: "PENDING_REVIEW",
      visibility: "PRIVATE",
      summary: {
        approvedAverageRating: null,
        checklistCompletionPercentage: null,
        completedAssessments: 0,
        pendingAssessments: assessmentIds.length,
      },
      highlights: reportHighlights[seed.key],
      approvedPublicSummary: "",
      sourceAssessmentIds: assessmentIds,
      sourceChecklistSubmissionIds: [],
      createdBy: adminId,
      approvedBy: null,
      approvedAt: null,
      publishedAt: null,
    };

    if (report) {
      report.set(values);
      await report.save();
      updated += 1;
    } else {
      await ServiceReport.create(values);
      created += 1;
    }
  }

  console.log(`Service reports: ${created} created, ${updated} updated.`);
}

async function verifySeed() {
  const occurrenceIds = await ServiceOccurrence.find({
    serviceDateKey: {
      $in: occurrences.map((item) => item.serviceDateKey),
    },
  }).select("_id serviceDateKey startsAt endsAt");

  const assessmentCounts = await Assessment.aggregate([
    {
      $match: {
        serviceOccurrenceId: {
          $in: occurrenceIds.map((item) => item._id),
        },
        kind: "CAMERA_TECHNICAL",
      },
    },
    {
      $group: {
        _id: "$serviceOccurrenceId",
        count: { $sum: 1 },
        pending: {
          $sum: {
            $cond: [{ $eq: ["$status", "PENDING_REVIEW"] }, 1, 0],
          },
        },
      },
    },
  ]);

  const reports = await ServiceReport.find({
    serviceOccurrenceId: {
      $in: occurrenceIds.map((item) => item._id),
    },
    reportType: "SERVICE",
  }).select("_id title status visibility sourceAssessmentIds summary");

  console.log("\nOccurrence verification:");

  console.table(
    occurrenceIds.map((item) => ({
      date: item.serviceDateKey,
      startsAt: item.startsAt,
      endsAt: item.endsAt,
      durationMinutes:
        item.endsAt && item.startsAt
          ? Math.round(
              (new Date(item.endsAt).getTime() -
                new Date(item.startsAt).getTime()) /
                60000,
            )
          : null,
    })),
  );

  console.log("\nAssessment verification:");
  console.table(
    assessmentCounts.map((item) => ({
      occurrenceId: item._id.toString(),
      total: item.count,
      pendingReview: item.pending,
    })),
  );

  console.log("\nReport verification:");
  console.table(
    reports.map((report) => ({
      title: report.title,
      status: report.status,
      visibility: report.visibility,
      linkedAssessments: report.sourceAssessmentIds.length,
      pendingAssessments: report.summary?.pendingAssessments,
    })),
  );

  const totalAssessments = assessmentCounts.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  if (totalAssessments !== 21) {
    throw new Error(
      `Post-seed verification expected 21 assessments, found ${totalAssessments}.`,
    );
  }

  if (reports.length !== 3) {
    throw new Error(
      `Post-seed verification expected 3 service reports, found ${reports.length}.`,
    );
  }

  const wow = occurrenceIds.find(
    (item) => item.serviceDateKey === "2026-11-25",
  );

  if (!wow?.endsAt || !wow?.startsAt) {
    throw new Error("WOW occurrence is missing its start or end time.");
  }

  const wowDuration =
    (new Date(wow.endsAt).getTime() -
      new Date(wow.startsAt).getTime()) /
    60000;

  if (wowDuration !== 105) {
    throw new Error(
      `WOW duration should be 105 minutes; found ${wowDuration}.`,
    );
  }

  console.log("\nPost-seed verification passed.");
}

async function seedCameraReport() {
  await dbConnect();

  console.log("\nStarting GHC media historical data seed...\n");

  if (assessmentSeeds.length !== 21) {
    throw new Error(
      `Expected 21 assessment seeds; found ${assessmentSeeds.length}.`,
    );
  }

  if (occurrences.length !== 3) {
    throw new Error(
      `Expected 3 service occurrences; found ${occurrences.length}.`,
    );
  }

  const adminId = await verifyAdminAndMembers();

  const templates = await ensureTemplates(adminId);
  const occurrenceMap = await ensureOccurrences(adminId);

  const assessmentIdsByOccurrence = await ensureAssessments(
    adminId,
    templates,
    occurrenceMap,
  );

  await ensureReports(
    adminId,
    occurrenceMap,
    assessmentIdsByOccurrence,
  );

  await verifySeed();

  console.log("\nSeed summary:");
  console.log("- Placeholder camera members verified: 9");
  console.log("- Assessment templates: 2");
  console.log("- Service occurrences: 3");
  console.log("- Camera assessments: 21");
  console.log("- Service reports: 3");
  console.log("- WOW duration: 105 minutes");
  console.log("- Assessment status: PENDING_REVIEW");
  console.log("- Report status: PENDING_REVIEW (PRIVATE)");
  console.log("- ReportFeedback records created: 0");
  console.log("- Notifications created: 0");
  console.log("- Checklist submissions created: 0");
  console.log("\nGHC camera report seed completed.");
}

seedCameraReport()
  .catch((error) => {
    console.error("\nGHC camera report seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });