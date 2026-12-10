import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { authorize } from "@/utils/reporting";
import {dbConnect} from "@/utils/db";
import { registerModels } from "@/models/registerModels";


type ServiceType =
  | "BUSINESS"
  | "CELEBRATION"
  | "MC_LIVE"
  | "WOW"
  | "SPECIAL_PROGRAMME";

const SERVICE_TYPES: ServiceType[] = [
  "BUSINESS",
  "CELEBRATION",
  "MC_LIVE",
  "WOW",
  "SPECIAL_PROGRAMME",
];

const PERIODS = ["3m", "6m", "12m", "all"] as const;
type Period = (typeof PERIODS)[number];

function getStartDate(period: Period): Date | null {
  if (period === "all") return null;
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setMonth(start.getMonth() - Number.parseInt(period, 10));
  return start;
}

function getRatingBand(percentage: number) {
  if (percentage >= 90) return "Excellent";
  if (percentage >= 80) return "Very Good";
  if (percentage >= 70) return "Good";
  if (percentage >= 60) return "Fair";
  return "Needs Improvement";
}

function dateKey(value: Date) {
  return value.toISOString().slice(0, 10);
}

function weekLabel(value: Date) {
  const date = new Date(value);
  const day = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - day);
  return dateKey(date);
}

function monthLabel(value: Date) {
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function GET(request: NextRequest) {
  try {
    const { user, forbidden } = await authorize(["admin", "member"]);
    if (forbidden) return forbidden;
    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    await dbConnect();
    const { Assessment, User } = registerModels();

    const params = request.nextUrl.searchParams;
    const requestedPeriod = params.get("period") ?? "6m";
    const period: Period = PERIODS.includes(requestedPeriod as Period)
      ? (requestedPeriod as Period)
      : "6m";
    const requestedService = params.get("serviceType") ?? "ALL";
    const serviceType =
      requestedService === "ALL" ||
      SERVICE_TYPES.includes(requestedService as ServiceType)
        ? requestedService
        : "ALL";
    const requestedOperator = params.get("operatorId");

    const isAdmin = user.role === "admin";
    if (isAdmin && requestedOperator && requestedOperator !== "ALL" && !Types.ObjectId.isValid(requestedOperator)) {
      return NextResponse.json({ error: "Invalid operator filter." }, { status: 400 });
    }
    const subjectUserId = isAdmin && requestedOperator && Types.ObjectId.isValid(requestedOperator)
      ? new Types.ObjectId(requestedOperator)
      : !isAdmin
        ? new Types.ObjectId(String(user._id))
        : null;

    const startDate = getStartDate(period);
    const query: Record<string, unknown> = {
      kind: "CAMERA_TECHNICAL",
      status: "APPROVED",
      percentage: { $ne: null },
    };

    if (subjectUserId) query.subjectUserId = subjectUserId;
    if (startDate) query.reviewedAt = { $gte: startDate };

    const assessments = await Assessment.find(query)
      .select(
        "subjectUserId assessorUserId serviceOccurrenceId cameraPosition criteriaScores percentage ratingBand reviewedAt createdAt keyStrengths areasForImprovement"
      )
      .populate({ path: "subjectUserId", select: "name firstName lastName email image" })
      .populate({ path: "serviceOccurrenceId", select: "serviceType serviceDateKey title startsAt" })
      .sort({ reviewedAt: 1, createdAt: 1 })
      .lean();

    const filteredAssessments = assessments.filter((assessment: any) => {
      if (serviceType === "ALL") return true;
      return assessment.serviceOccurrenceId?.serviceType === serviceType;
    });

    const subjectIds = [
      ...new Set(
        filteredAssessments.map((item: any) =>
          String(item.subjectUserId?._id ?? item.subjectUserId)
        )
      ),
    ];

    const operators = await User.find({
      _id: { $in: subjectIds.map((id) => new Types.ObjectId(id)) },
    })
      .select("name firstName lastName email")
      .lean();

    const operatorName = (person: any) =>
      person?.name ||
      [person?.firstName, person?.lastName].filter(Boolean).join(" ") ||
      person?.email ||
      "Unknown operator";

    const scoreValues = filteredAssessments
      .map((item: any) => Number(item.percentage))
      .filter((value: number) => Number.isFinite(value));

    const average = scoreValues.length
      ? Math.round((scoreValues.reduce((sum: number, value: number) => sum + value, 0) / scoreValues.length) * 10) / 10
      : 0;

    const previousStart = startDate
      ? new Date(startDate.getTime() - (Date.now() - startDate.getTime()))
      : null;

    let previousAverage: number | null = null;
    if (startDate && previousStart) {
      const previousQuery: Record<string, unknown> = {
        kind: "CAMERA_TECHNICAL",
        status: "APPROVED",
        percentage: { $ne: null },
        reviewedAt: { $gte: previousStart, $lt: startDate },
      };
      if (!isAdmin) previousQuery.subjectUserId = new Types.ObjectId(String(user._id));
      else if (subjectUserId) previousQuery.subjectUserId = subjectUserId;

      const previous = await Assessment.find(previousQuery).select("percentage serviceOccurrenceId").populate({
        path: "serviceOccurrenceId",
        select: "serviceType",
      }).lean();

      const previousFiltered = previous.filter((item: any) =>
        serviceType === "ALL" || item.serviceOccurrenceId?.serviceType === serviceType
      );
      const previousScores = previousFiltered
        .map((item: any) => Number(item.percentage))
        .filter(Number.isFinite);

      previousAverage = previousScores.length
        ? Math.round((previousScores.reduce((sum: number, value: number) => sum + value, 0) / previousScores.length) * 10) / 10
        : null;
    }

    const trendMap = new Map<string, { total: number; count: number }>();
    const operatorMap = new Map<string, { name: string; total: number; count: number }>();
    const criteriaMap = new Map<string, { total: number; count: number }>();
    const serviceMap = new Map<string, { total: number; count: number }>();
    const ratingMap = new Map<string, number>();

    for (const assessment of filteredAssessments as any[]) {
      const reviewedAt = assessment.reviewedAt
        ? new Date(assessment.reviewedAt)
        : new Date(assessment.createdAt);
      const key = period === "all" ? monthLabel(reviewedAt) : weekLabel(reviewedAt);

      const trend = trendMap.get(key) ?? { total: 0, count: 0 };
      trend.total += Number(assessment.percentage);
      trend.count += 1;
      trendMap.set(key, trend);

      const person = assessment.subjectUserId;
      const id = String(person?._id ?? person);
      const operator = operatorMap.get(id) ?? {
        name: operatorName(person),
        total: 0,
        count: 0,
      };
      operator.total += Number(assessment.percentage);
      operator.count += 1;
      operatorMap.set(id, operator);

      for (const criterion of assessment.criteriaScores ?? []) {
        const label = String(criterion.label || criterion.criterionId || "Criterion");
        const item = criteriaMap.get(label) ?? { total: 0, count: 0 };
        item.total += Number(criterion.score);
        item.count += 1;
        criteriaMap.set(label, item);
      }

      const service = assessment.serviceOccurrenceId?.serviceType ?? "UNASSIGNED";
      const serviceItem = serviceMap.get(service) ?? { total: 0, count: 0 };
      serviceItem.total += Number(assessment.percentage);
      serviceItem.count += 1;
      serviceMap.set(service, serviceItem);

      const band = assessment.ratingBand || getRatingBand(Number(assessment.percentage));
      ratingMap.set(band, (ratingMap.get(band) ?? 0) + 1);
    }

    const trends = [...trendMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({
        date,
        average: Math.round((value.total / value.count) * 10) / 10,
        assessments: value.count,
      }));

    const operatorComparison = [...operatorMap.entries()]
      .map(([id, value]) => ({
        operatorId: id,
        name: value.name,
        average: Math.round((value.total / value.count) * 10) / 10,
        assessments: value.count,
      }))
      .sort((a, b) => b.average - a.average);

    const criteria = [...criteriaMap.entries()]
      .map(([criterion, value]) => ({
        criterion,
        average: Math.round((value.total / value.count) * 100) / 100,
        assessments: value.count,
      }))
      .sort((a, b) => a.criterion.localeCompare(b.criterion));

    const services = [...serviceMap.entries()]
      .map(([serviceType, value]) => ({
        serviceType,
        average: Math.round((value.total / value.count) * 10) / 10,
        assessments: value.count,
      }))
      .sort((a, b) => b.average - a.average);

    const ratingOrder = ["Excellent", "Very Good", "Good", "Fair", "Needs Improvement"];
    const ratingDistribution = ratingOrder.map((rating) => ({
      rating,
      count: ratingMap.get(rating) ?? 0,
    }));

    const workflowQuery: Record<string, unknown> = { kind: "CAMERA_TECHNICAL" };
    if (!isAdmin) workflowQuery.subjectUserId = new Types.ObjectId(String(user._id));
    else if (subjectUserId) workflowQuery.subjectUserId = subjectUserId;

    const workflowRows = await Assessment.aggregate([
      { $match: workflowQuery },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const workflow = Object.fromEntries(
      workflowRows.map((row: any) => [row._id, row.count])
    );

    const operatorOptions = isAdmin
      ? await User.find({ role: { $in: ["member", "admin"] } })
          .select("name firstName lastName email")
          .sort({ name: 1, firstName: 1 })
          .lean()
          .then((rows: any[]) =>
            rows.map((person) => ({
              id: String(person._id),
              name: operatorName(person),
            }))
          )
      : [];

    return NextResponse.json({
      success: true,
      filters: { period, serviceType, operatorId: subjectUserId ? String(subjectUserId) : "ALL" },
      overview: {
        average,
        assessments: filteredAssessments.length,
        operators: operatorComparison.length,
        change: previousAverage === null ? null : Math.round((average - previousAverage) * 10) / 10,
        previousAverage,
      },
      trends,
      operatorComparison,
      criteria,
      services,
      ratingDistribution,
      workflow: {
        DRAFT: workflow.DRAFT ?? 0,
        SUBMITTED: workflow.SUBMITTED ?? 0,
        PENDING_REVIEW: workflow.PENDING_REVIEW ?? 0,
        APPROVED: workflow.APPROVED ?? 0,
        REJECTED: workflow.REJECTED ?? 0,
      },
      operatorOptions,
    });
  } catch (error) {
    console.error("Performance analytics GET error:", error);
    return NextResponse.json(
      { error: "Unable to load performance analytics." },
      { status: 500 }
    );
  }
}
