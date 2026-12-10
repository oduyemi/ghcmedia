import { NextRequest, NextResponse, connection } from "next/server";import { dbConnect } from "@/utils/db";
import { authorize } from "@/utils/reporting";
import Assessment from "@/models/assessment.model";
import ChecklistSubmission from "@/models/checklistSubmission.model";
import ServiceOccurrence from "@/models/serviceOccurence.model";
import ServiceReport from "@/models/serviceReport.model";
import User from "@/models/user.model";


const SERVICE_LABELS: Record<string, string> = {
  BUSINESS: "Business",
  CELEBRATION: "Celebration",
  MC_LIVE: "MC Live",
  WOW: "WOW",
  SPECIAL_PROGRAMME: "Special programme",
};
const CAMERA_LABELS: Record<string, string> = {
  MASTER_CAM_1: "Master Cam 1",
  MASTER_CAM_2: "Master Cam 2",
  ROVE_CAM: "Rove Cam",
  CRANE_CAM: "Crane Cam",
};
const BAND_ORDER = ["Excellent", "Very Good", "Good", "Fair", "Needs Improvement"];

function round(value: number, places = 1) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}
function monthKey(dateKey: string) {
  return dateKey.slice(0, 7);
}
function monthLabel(key: string) {
  const date = new Date(`${key}-01T12:00:00+01:00`);
  return date.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
}
function getBand(score: number) {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Very Good";
  if (score >= 70) return "Good";
  if (score >= 60) return "Fair";
  return "Needs Improvement";
}

export async function GET(request: NextRequest) {
  await connection();
  try {
    const { user, forbidden } = await authorize(["admin", "member"]);
    if (forbidden) return forbidden;
    if (!user) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });

    await dbConnect();

    const params = request.nextUrl.searchParams;
    const range = params.get("range") ?? "365D";
    const service = params.get("service") ?? "ALL";
    const days = range === "90D" ? 90 : range === "180D" ? 180 : range === "365D" ? 365 : null;
    const cutoffDate = days ? new Date(Date.now() - days * 86400000) : null;
    const cutoffKey = cutoffDate
      ? new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(cutoffDate)
      : null;

    // Published analytics deliberately use reviewed/approved records only.
    const [assessments, occurrences, checklists, reports, teamUsers] = await Promise.all([
      Assessment.find({ kind: "CAMERA_TECHNICAL", status: "APPROVED", serviceOccurrenceId: { $ne: null } })
        .populate({ path: "subjectUserId", model: User, select: "fname lname image role" })
        .select("subjectUserId serviceOccurrenceId cameraPosition onCameraMinutes criteriaScores totalScore maximumScore percentage ratingBand keyStrengths areasForImprovement reviewedAt")
        .lean(),
      ServiceOccurrence.find({ status: "COMPLETED" }).select("_id serviceType serviceDateKey startsAt endsAt title").lean(),
      ChecklistSubmission.find({ submissionStatus: "APPROVED" }).select("_id serviceOccurrenceId items reviewedAt").lean(),
      ServiceReport.find({ status: { $in: ["APPROVED", "PUBLISHED"] } }).select("_id reportType serviceType serviceOccurrenceId date title status summary").lean(),
      User.find({ role: { $in: ["admin", "member"] } }).select("_id fname lname image role").lean(),
    ]);

    const filteredOccurrences = (occurrences as any[]).filter((item) =>
      (service === "ALL" || item.serviceType === service) && (!cutoffKey || item.serviceDateKey >= cutoffKey)
    );
    const occurrenceMap = new Map(filteredOccurrences.map((item: any) => [String(item._id), item]));
    const validAssessments = assessments.filter((item: any) => occurrenceMap.has(String(item.serviceOccurrenceId))).map((item: any) => {
      const occurrence: any = occurrenceMap.get(String(item.serviceOccurrenceId));
      const subject: any = item.subjectUserId && typeof item.subjectUserId === "object" ? item.subjectUserId : null;
      return {
        id: String(item._id), userId: subject?._id ? String(subject._id) : String(item.subjectUserId),
        operatorName: subject ? `${subject.fname ?? ""} ${subject.lname ?? ""}`.trim() || "Team member" : "Team member",
        avatar: subject?.image ?? null, serviceDate: occurrence?.serviceDateKey ?? "", serviceType: occurrence?.serviceType ?? "",
        serviceLabel: SERVICE_LABELS[occurrence?.serviceType] ?? "Service", cameraPosition: item.cameraPosition ?? "UNKNOWN",
        cameraLabel: CAMERA_LABELS[item.cameraPosition] ?? "Unspecified camera", onCameraMinutes: item.onCameraMinutes ?? 0,
        percentage: Number(item.percentage ?? 0), ratingBand: item.ratingBand ?? getBand(Number(item.percentage ?? 0)),
        totalScore: Number(item.totalScore ?? 0), maximumScore: Number(item.maximumScore ?? 0),
        criteriaScores: (item.criteriaScores ?? []).map((criterion: any) => ({ criterionId: criterion.criterionId, label: criterion.label, score: Number(criterion.score ?? 0) })),
        keyStrengths: item.keyStrengths ?? "", areasForImprovement: item.areasForImprovement ?? "",
      };
    }).filter((item: any) => item.serviceDate);

    const monthlyMap = new Map<string, { total: number; count: number; label: string }>();
    for (const item of validAssessments) {
      const key = monthKey(item.serviceDate);
      const row = monthlyMap.get(key) ?? { total: 0, count: 0, label: monthLabel(key) };
      row.total += item.percentage; row.count += 1; monthlyMap.set(key, row);
    }
    const trend = [...monthlyMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, row]) => ({ key, label: row.label, average: round(row.total / row.count), count: row.count }));

    const cameraMap = new Map<string, { total: number; count: number; minutes: number }>();
    for (const item of validAssessments) {
      const row = cameraMap.get(item.cameraPosition) ?? { total: 0, count: 0, minutes: 0 };
      row.total += item.percentage; row.count += 1; row.minutes += item.onCameraMinutes; cameraMap.set(item.cameraPosition, row);
    }
    const cameras = [...cameraMap.entries()].map(([key, row]) => ({ key, label: CAMERA_LABELS[key] ?? key, average: round(row.total / row.count), count: row.count, minutes: row.minutes })).sort((a, b) => b.average - a.average);

    const bandCounts = BAND_ORDER.map((band) => ({ label: band, value: validAssessments.filter((item: any) => item.ratingBand === band).length }));
    const criterionMap = new Map<string, { total: number; count: number }>();
    for (const item of validAssessments) for (const criterion of item.criteriaScores) {
      const row = criterionMap.get(criterion.label) ?? { total: 0, count: 0 };
      row.total += criterion.score; row.count += 1; criterionMap.set(criterion.label, row);
    }
    const criteria = [...criterionMap.entries()].map(([label, row]) => ({ label, average: round((row.total / row.count) * 20), rawAverage: round(row.total / row.count, 2), count: row.count })).sort((a, b) => b.average - a.average);

    const operatorMap = new Map<string, any>();
    for (const item of validAssessments) {
      const row = operatorMap.get(item.userId) ?? { userId: item.userId, name: item.operatorName, avatar: item.avatar, total: 0, count: 0, best: 0, latestDate: "", strengths: new Map<string, number>(), improvements: new Map<string, number>(), bands: new Map<string, number>() };
      row.total += item.percentage; row.count += 1; row.best = Math.max(row.best, item.percentage);
      if (item.serviceDate > row.latestDate) row.latestDate = item.serviceDate;
      if (item.ratingBand) row.bands.set(item.ratingBand, (row.bands.get(item.ratingBand) ?? 0) + 1);
      if (item.keyStrengths.trim()) row.strengths.set(item.keyStrengths.trim(), (row.strengths.get(item.keyStrengths.trim()) ?? 0) + 1);
      if (item.areasForImprovement.trim()) row.improvements.set(item.areasForImprovement.trim(), (row.improvements.get(item.areasForImprovement.trim()) ?? 0) + 1);
      operatorMap.set(item.userId, row);
    }
    const operators = [...operatorMap.values()].map((row) => ({
      userId: row.userId, name: row.name, avatar: row.avatar, average: round(row.total / row.count), count: row.count,
      best: round(row.best), latestDate: row.latestDate, ratingBand: getBand(row.total / row.count),
      strengths: [...row.strengths.keys()].slice(0, 2), improvements: [...row.improvements.keys()].slice(0, 2),
    })).sort((a, b) => b.average - a.average);

    const scopedChecklists = (checklists as any[]).filter((item) => occurrenceMap.has(String(item.serviceOccurrenceId)));
    const checklistOccurrenceIds = new Set(scopedChecklists.map((item: any) => String(item.serviceOccurrenceId)));
    const checklistStats = { submissions: scopedChecklists.length, completed: 0, missed: 0, notApplicable: 0, total: 0 };
    const checklistServiceMap = new Map<string, { completed: number; missed: number; notApplicable: number; total: number }>();
    const checklistItemMap = new Map<string, { completed: number; missed: number; total: number }>();
    for (const submission of scopedChecklists as any[]) {
      const occurrence: any = occurrenceMap.get(String(submission.serviceOccurrenceId));
      if (!occurrence) continue;
      const service = occurrence.serviceType;
      const serviceRow = checklistServiceMap.get(service) ?? { completed: 0, missed: 0, notApplicable: 0, total: 0 };
      for (const item of submission.items ?? []) {
        const status = item.status;
        const label = item.title ?? item.label ?? item.itemTitle ?? item.itemId ?? "Checklist item";
        checklistStats.total += 1; serviceRow.total += 1;
        const itemRow = checklistItemMap.get(label) ?? { completed: 0, missed: 0, total: 0 };
        if (status === "COMPLETED") { checklistStats.completed += 1; serviceRow.completed += 1; itemRow.completed += 1; itemRow.total += 1; }
        else if (status === "NOT_COMPLETED") { checklistStats.missed += 1; serviceRow.missed += 1; itemRow.missed += 1; itemRow.total += 1; }
        else if (status === "NOT_APPLICABLE") { checklistStats.notApplicable += 1; serviceRow.notApplicable += 1; }
        checklistItemMap.set(label, itemRow);
      }
      checklistServiceMap.set(service, serviceRow);
    }
    const applicable = checklistStats.completed + checklistStats.missed;
    const compliance = applicable ? round((checklistStats.completed / applicable) * 100) : null;
    const checklistByService = [...checklistServiceMap.entries()].map(([key, row]) => ({ label: SERVICE_LABELS[key] ?? key, completed: row.completed, missed: row.missed, notApplicable: row.notApplicable, rate: row.completed + row.missed ? round(row.completed / (row.completed + row.missed) * 100) : 0 })).sort((a, b) => b.rate - a.rate);
    const checklistItems = [...checklistItemMap.entries()].map(([label, row]) => ({ label, completed: row.completed, missed: row.missed, rate: row.total ? round(row.completed / row.total * 100) : 0 })).sort((a, b) => a.rate - b.rate).slice(0, 8);

    const serviceCounts = new Map<string, number>();
    for (const occurrence of filteredOccurrences as any[]) serviceCounts.set(occurrence.serviceType, (serviceCounts.get(occurrence.serviceType) ?? 0) + 1);
    const totalMinutes = validAssessments.reduce((sum: number, item: any) => sum + item.onCameraMinutes, 0);
    const goodOrAbove = validAssessments.filter((item: any) => item.percentage >= 70).length;
    const reportOccurrenceIds = new Set(reports.filter((r: any) => r.serviceOccurrenceId && occurrenceMap.has(String(r.serviceOccurrenceId))).map((r: any) => String(r.serviceOccurrenceId)));
    const reportCoverage = filteredOccurrences.length ? round((reportOccurrenceIds.size / filteredOccurrences.length) * 100) : 0;

    return NextResponse.json({
      generatedAt: new Date().toISOString(), user: { id: String(user._id), role: user.role, name: `${user.fname ?? ""} ${user.lname ?? ""}`.trim() },
      summary: { teamAverage: validAssessments.length ? round(validAssessments.reduce((sum: number, item: any) => sum + item.percentage, 0) / validAssessments.length) : null, approvedAssessments: validAssessments.length, operatorsAssessed: operators.length, goodOrAbove, goodOrAboveRate: validAssessments.length ? round(goodOrAbove / validAssessments.length * 100) : null, completedServices: filteredOccurrences.length, checklistCompliance: compliance, checklistSubmissions: scopedChecklists.length, totalOnCameraMinutes: totalMinutes, reportCoverage, teamMembers: teamUsers.length },
      trend, cameras, ratingDistribution: bandCounts, criteria, operators,
      serviceBreakdown: [...serviceCounts.entries()].map(([key, value]) => ({ label: SERVICE_LABELS[key] ?? key, value })),
      checklist: { ...checklistStats, compliance, byService: checklistByService, itemsNeedingAttention: checklistItems, occurrenceCoverage: filteredOccurrences.length ? round(checklistOccurrenceIds.size / filteredOccurrences.length * 100) : 0 },
      recentAssessments: validAssessments.slice().sort((a: any, b: any) => b.serviceDate.localeCompare(a.serviceDate)).slice(0, 8),
      filters: { range, service, cutoffDate: cutoffKey },
      methodology: { assessmentStatus: "APPROVED", checklistStatus: "APPROVED", timezone: "Africa/Lagos" },
    });
  } catch (error) {
    console.error("Service analytics error:", error);
    return NextResponse.json({ error: "Unable to load service analytics." }, { status: 500 });
  }
}
