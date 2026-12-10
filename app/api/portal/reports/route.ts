import { NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import { authorize } from "@/utils/reporting";
import { registerModels } from "@/models/registerModels";

const REPORT_STATUSES = ["DRAFT", "PENDING_REVIEW", "APPROVED", "PUBLISHED"] as const;
const REPORT_TYPES = ["SERVICE", "WEEKLY", "MONTHLY", "SPECIAL_PROGRAMME"] as const;
const SERVICE_TYPES = ["BUSINESS", "CELEBRATION", "MC_LIVE", "WOW", "SPECIAL_PROGRAMME"] as const;

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    const { user, forbidden } = await authorize(["admin", "member"]);
    if (forbidden) return forbidden;
    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    await dbConnect();
    const { ServiceReport } = registerModels();
    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status") || "";
    const reportType = searchParams.get("reportType") || "";
    const serviceType = searchParams.get("serviceType") || "";
    const search = (searchParams.get("search") || "").trim();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));

    const filter: Record<string, unknown> = {};
    if (user.role !== "admin") filter.createdBy = user._id;

    if (REPORT_STATUSES.includes(status as (typeof REPORT_STATUSES)[number])) {
      filter.status = status;
    }
    if (REPORT_TYPES.includes(reportType as (typeof REPORT_TYPES)[number])) {
      filter.reportType = reportType;
    }
    if (SERVICE_TYPES.includes(serviceType as (typeof SERVICE_TYPES)[number])) {
      filter.serviceType = serviceType;
    }
    if (search) {
      filter.title = { $regex: escapeRegex(search), $options: "i" };
    }

    const [reports, total, statusCounts] = await Promise.all([
      ServiceReport.find(filter)
        .populate("createdBy", "fname lname email")
        .populate("approvedBy", "fname lname")
        .populate("serviceOccurrenceId", "title serviceType startsAt endsAt serviceDateKey")
        .sort({ date: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ServiceReport.countDocuments(filter),
      ServiceReport.aggregate([
        { $match: user.role === "admin" ? {} : { createdBy: user._id } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    const stats = {
      total: statusCounts.reduce((sum, item) => sum + item.count, 0),
      pendingReview: statusCounts.find((item) => item._id === "PENDING_REVIEW")?.count || 0,
      approved: statusCounts.find((item) => item._id === "APPROVED")?.count || 0,
      published: statusCounts.find((item) => item._id === "PUBLISHED")?.count || 0,
      drafts: statusCounts.find((item) => item._id === "DRAFT")?.count || 0,
    };

    return NextResponse.json({
      role: user.role,
      reports,
      stats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("GET PORTAL REPORTS ERROR:", error);
    return NextResponse.json(
      { error: "Unable to retrieve reports." },
      { status: 500 }
    );
  }
}
