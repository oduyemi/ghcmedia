import "server-only";
import { dbConnect } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import ServiceOccurrence from "@/models/serviceOccurence.model";
import ServiceReport from "@/models/serviceReport.model";
import SpecialProgramme from "@/models/specialProgramme.model";
import Assessment from "@/models/assessment.model";
import ChecklistSubmission from "@/models/checklistSubmission.model";
import { cookies } from "next/headers";
import { getCurrentUserFromToken } from "@/utils/auth";
import type {
  ChartPoint,
  OccurrenceListItem,
  ProgrammeListItem,
  ReportListItem,
  ServiceHistoryPayload,
  ServiceType,
  UserRole,
  Viewer,
} from "@/types/service-history";

const SERVICE_LABELS: Record<ServiceType, string> = {
  BUSINESS: "Business Service",
  CELEBRATION: "Celebration Service",
  MC_LIVE: "MC Live",
  WOW: "WOW",
  SPECIAL_PROGRAMME: "Special Programme",
};

const idOf = (value: unknown) => String(value ?? "");
const asDate = (value: unknown) => value ? new Date(value as string | number | Date).toISOString() : "";

function toViewer(user: any): Viewer | null {
  if (!user?._id || !["admin", "member"].includes(user.role)) return null;
  return { id: idOf(user._id), role: user.role as UserRole };
}

function dateLabel(value: string) {
  if (!value) return "Date not set";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeZone: "Africa/Lagos",
  }).format(new Date(value));
}

export async function requireHistoryViewer(): Promise<Viewer> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const user = await getCurrentUserFromToken(token);
  const viewer = toViewer(user);
  if (!viewer) {
    throw new Error("UNAUTHENTICATED");
  }
  return viewer;
}

export async function getServiceHistory(): Promise<ServiceHistoryPayload> {
  const viewer = await requireHistoryViewer();
  await dbConnect();
  const occurrenceQuery = viewer.role === "admin"
    ? {}
    : { status: { $in: ["COMPLETED", "SCHEDULED"] } };

  const reportQuery = viewer.role === "admin"
    ? {}
    : {
        $or: [
          { status: "PUBLISHED", visibility: "PUBLIC" },
          { createdBy: viewer.id, visibility: "PRIVATE" },
        ],
      };

  const programmeQuery = viewer.role === "admin"
    ? {}
    : { status: "PUBLISHED", visibility: "PUBLIC" };

  const [occurrences, reports, programmes, allAssessments, checklistRows] = await Promise.all([
    ServiceOccurrence.find(occurrenceQuery).sort({ startsAt: -1 }).limit(150).lean(),
    ServiceReport.find(reportQuery).sort({ date: -1 }).limit(150).lean(),
    SpecialProgramme.find(programmeQuery).sort({ startDate: -1 }).limit(100).lean(),
    Assessment.find(viewer.role === "admin"
      ? { status: "APPROVED", kind: "CAMERA_TECHNICAL" }
      : { subjectUserId: viewer.id, status: "APPROVED", kind: "CAMERA_TECHNICAL" }
    ).select("serviceOccurrenceId").lean(),
    ChecklistSubmission.find(viewer.role === "admin" ? {} : { submittedBy: viewer.id })
      .select("serviceOccurrenceId").lean(),
  ]);

  const reportByOccurrence = new Map<string, any>();
  for (const report of reports as any[]) {
    if (report.serviceOccurrenceId) {
      const key = idOf(report.serviceOccurrenceId);
      if (!reportByOccurrence.has(key)) reportByOccurrence.set(key, report);
    }
  }

  const assessmentCounts = new Map<string, number>();
  for (const item of allAssessments as any[]) {
    const key = idOf(item.serviceOccurrenceId);
    if (key) assessmentCounts.set(key, (assessmentCounts.get(key) ?? 0) + 1);
  }

  const checklistCounts = new Map<string, number>();
  for (const item of checklistRows as any[]) {
    const key = idOf(item.serviceOccurrenceId);
    if (key) checklistCounts.set(key, (checklistCounts.get(key) ?? 0) + 1);
  }

  const occurrenceItems: OccurrenceListItem[] = (occurrences as any[]).map((item) => {
    const serviceType = item.serviceType as ServiceType;
    const linkedReport = reportByOccurrence.get(idOf(item._id));
    return {
      id: idOf(item._id),
      serviceType,
      serviceLabel: SERVICE_LABELS[serviceType] ?? serviceType,
      title: item.title || SERVICE_LABELS[serviceType] || "Service",
      serviceDateKey: item.serviceDateKey,
      startsAt: asDate(item.startsAt),
      endsAt: item.endsAt ? asDate(item.endsAt) : null,
      status: item.status,
      assessmentCount: assessmentCounts.get(idOf(item._id)) ?? 0,
      checklistCount: checklistCounts.get(idOf(item._id)) ?? 0,
      reportStatus: linkedReport?.status ?? null,
      reportId: linkedReport ? idOf(linkedReport._id) : null,
    };
  });

  const reportItems: ReportListItem[] = (reports as any[]).map((item) => ({
    id: idOf(item._id),
    title: item.title,
    reportType: item.reportType,
    serviceType: item.serviceType,
    date: asDate(item.date),
    status: item.status,
    visibility: item.visibility,
    summary: item.summary,
    occurrenceId: item.serviceOccurrenceId ? idOf(item.serviceOccurrenceId) : null,
    programmeId: item.specialProgrammeId ? idOf(item.specialProgrammeId) : null,
  }));

  const programmeItems: ProgrammeListItem[] = (programmes as any[]).map((item) => {
    const programmeReport = (reports as any[]).find(
      (report) => idOf(report.specialProgrammeId) === idOf(item._id)
    );
    return {
      id: idOf(item._id),
      title: item.title,
      category: item.category,
      slug: item.slug,
      startDate: asDate(item.startDate),
      endDate: asDate(item.endDate),
      venue: item.venue,
      status: item.status,
      visibility: item.visibility,
      occurrenceCount: (occurrences as any[]).filter(
        (occurrence) => idOf(occurrence.specialProgrammeId) === idOf(item._id)
      ).length,
      reportId: programmeReport ? idOf(programmeReport._id) : null,
      reportStatus: programmeReport?.status ?? null,
    };
  });

  const completedServices = occurrenceItems.filter((item) => item.status === "COMPLETED").length;
  const scheduledServices = occurrenceItems.filter((item) => item.status === "SCHEDULED").length;
  const publishedReports = reportItems.filter((item) => item.status === "PUBLISHED").length;
  const reportsAwaitingReview = viewer.role === "admin"
    ? reportItems.filter((item) => item.status === "PENDING_REVIEW").length
    : 0;

  const serviceBreakdown: ChartPoint[] = (Object.keys(SERVICE_LABELS) as ServiceType[])
    .filter((type) => type !== "SPECIAL_PROGRAMME")
    .map((type) => ({
      label: SERVICE_LABELS[type],
      count: occurrenceItems.filter((item) => item.serviceType === type).length,
    }))
    .filter((item) => item.count > 0);

  const monthMap = new Map<string, number>();
  for (const item of occurrenceItems) {
    const date = new Date(item.startsAt);
    if (Number.isNaN(date.getTime())) continue;
    const key = new Intl.DateTimeFormat("en-NG", {
      month: "short",
      year: "2-digit",
      timeZone: "Africa/Lagos",
    }).format(date);
    monthMap.set(key, (monthMap.get(key) ?? 0) + 1);
  }

  return {
    role: viewer.role,
    stats: {
      completedServices,
      scheduledServices,
      publishedReports,
      reportsAwaitingReview,
      specialProgrammes: programmeItems.length,
    },
    occurrences: occurrenceItems,
    programmes: programmeItems,
    reports: reportItems,
    serviceBreakdown,
    monthlyActivity: Array.from(monthMap, ([label, count]) => ({ label, count })).slice(-8),
  };
}

export async function getOccurrenceDetail(occurrenceId: string) {
  const viewer = await requireHistoryViewer();
  await dbConnect();

  const occurrence = await ServiceOccurrence.findById(occurrenceId).lean() as any;
  if (!occurrence) return null;
  if (viewer.role !== "admin" && !["COMPLETED", "SCHEDULED"].includes(occurrence.status)) return null;

  const assessmentQuery: any = {
    serviceOccurrenceId: occurrence._id,
    status: "APPROVED",
    kind: "CAMERA_TECHNICAL",
  };
  if (viewer.role !== "admin") assessmentQuery.subjectUserId = viewer.id;

  const [assessments, checklists, reports] = await Promise.all([
    Assessment.find(assessmentQuery).sort({ createdAt: -1 }).lean(),
    ChecklistSubmission.find(viewer.role === "admin"
      ? { serviceOccurrenceId: occurrence._id }
      : { serviceOccurrenceId: occurrence._id, submittedBy: viewer.id }
    ).sort({ createdAt: -1 }).lean(),
    ServiceReport.find(viewer.role === "admin"
      ? { serviceOccurrenceId: occurrence._id }
      : {
          serviceOccurrenceId: occurrence._id,
          $or: [
            { status: "PUBLISHED", visibility: "PUBLIC" },
            { createdBy: viewer.id, visibility: "PRIVATE" },
          ],
        }).sort({ createdAt: -1 }).lean(),
  ]);

  return {
    viewer,
    occurrence: {
      ...occurrence,
      id: idOf(occurrence._id),
      startsAt: asDate(occurrence.startsAt),
      endsAt: occurrence.endsAt ? asDate(occurrence.endsAt) : null,
    },
    assessments: assessments.map((item: any) => ({
      id: idOf(item._id),
      subjectUserId: idOf(item.subjectUserId),
      assessorUserId: idOf(item.assessorUserId),
      cameraPosition: item.cameraPosition,
      totalScore: item.totalScore,
      maximumScore: item.maximumScore,
      percentage: item.percentage,
      ratingBand: item.ratingBand,
      criteriaScores: item.criteriaScores,
      keyStrengths: item.keyStrengths,
      areasForImprovement: item.areasForImprovement,
      specificFeedback: viewer.role === "admin" || idOf(item.subjectUserId) === viewer.id
        ? item.specificFeedback : undefined,
      createdAt: asDate(item.createdAt),
    })),
    checklists: checklists.map((item: any) => ({
      id: idOf(item._id),
      title: item.title || item.templateName || "Checklist submission",
      status: item.submissionStatus || item.status || "—",
      submittedAt: item.submittedAt ? asDate(item.submittedAt) : asDate(item.createdAt),
    })),
    reports: reports.map((item: any) => ({
      id: idOf(item._id),
      title: item.title,
      status: item.status,
      visibility: item.visibility,
      date: asDate(item.date),
    })),
  };
}

export async function getProgrammeDetail(programmeId: string) {
  const viewer = await requireHistoryViewer();
  await dbConnect();
  const programme = await SpecialProgramme.findById(programmeId).lean() as any;
  if (!programme) return null;
  if (viewer.role !== "admin" && !(programme.status === "PUBLISHED" && programme.visibility === "PUBLIC")) return null;

  const [occurrences, reports] = await Promise.all([
    ServiceOccurrence.find({ specialProgrammeId: programme._id }).sort({ startsAt: 1 }).lean(),
    ServiceReport.find(viewer.role === "admin"
      ? { specialProgrammeId: programme._id }
      : { specialProgrammeId: programme._id, status: "PUBLISHED", visibility: "PUBLIC" }).sort({ date: -1 }).lean(),
  ]);

  return {
    programme: { ...programme, id: idOf(programme._id), startDate: asDate(programme.startDate), endDate: asDate(programme.endDate) },
    occurrences: (occurrences as any[]).map((item) => ({
      id: idOf(item._id),
      serviceType: item.serviceType,
      title: item.title || SERVICE_LABELS[item.serviceType as ServiceType],
      serviceDateKey: item.serviceDateKey,
      startsAt: asDate(item.startsAt),
      status: item.status,
    })),
    reports: (reports as any[]).map((item) => ({
      id: idOf(item._id), title: item.title, status: item.status, date: asDate(item.date),
    })),
  };
}

export async function getReportDetail(reportId: string) {
  const viewer = await requireHistoryViewer();
  await dbConnect();
  const query: any = viewer.role === "admin"
    ? { _id: reportId }
    : {
        _id: reportId,
        $or: [
          { status: "PUBLISHED", visibility: "PUBLIC" },
          { createdBy: viewer.id, visibility: "PRIVATE" },
        ],
      };
  const report = await ServiceReport.findOne(query).lean() as any;
  if (!report) return null;

  const isPublished = report.status === "PUBLISHED" && report.visibility === "PUBLIC";
  return {
    viewer,
    report: {
      id: idOf(report._id),
      title: report.title,
      reportType: report.reportType,
      serviceType: report.serviceType,
      date: asDate(report.date),
      status: report.status,
      visibility: report.visibility,
      summary: isPublished && viewer.role !== "admin"
        ? report.approvedPublicSummary
        : report.summary,
      highlights: isPublished && viewer.role !== "admin"
        ? report.highlights
        : report.highlights,
      approvedPublicSummary: isPublished || viewer.role === "admin"
        ? report.approvedPublicSummary
        : undefined,
      createdAt: asDate(report.createdAt),
      approvedAt: report.approvedAt ? asDate(report.approvedAt) : null,
      publishedAt: report.publishedAt ? asDate(report.publishedAt) : null,
    },
  };
}
