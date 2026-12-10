import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import ReportFeedback from "@/models/reportFeedback.model";
import ServiceReport from "@/models/serviceReport.model";
import Notification from "@/models/notification.model";
import User from "@/models/user.model";
import { sendFeedbackMail } from "@/helper/sendFeedbackMail";


const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;
const PORTAL_URL = (
  process.env.APP_URL || "https://ghcmedia.vercel.app"
).replace(/\/+$/, "");

const str = (value: unknown) => typeof value === "string" ? value.trim() : "";
const canViewPortal = (role: string) => ["member", "admin", "pastor", "leader"].includes(role);


export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 },
      );
    }

    if (!canViewPortal(user.role)) {
      return NextResponse.json(
        { success: false, message: "You are not authorised to view feedback." },
        { status: 403 },
      );
    }

    const params = request.nextUrl.searchParams;
    const requestedStatus = str(params.get("status")).toUpperCase();
    const search = str(params.get("search")).slice(0, 120);
    const reportId = str(params.get("reportId"));
    const isAdmin = user.role === "admin";
    const validStatuses = ["ALL", "VISIBLE", "HIDDEN"] as const;
    const status = validStatuses.includes(
      requestedStatus as (typeof validStatuses)[number],
    )
      ? requestedStatus
      : "ALL";

    const filter: Record<string, unknown> = {};
    // Non-admin users can only see visible feedback.
    if (!isAdmin) {
      filter.status = "VISIBLE";
    } else if (status !== "ALL") {
      filter.status = status;
    }

    if (reportId) {
      if (!OBJECT_ID_REGEX.test(reportId)) {
        return NextResponse.json(
          { success: false, message: "Invalid report ID." },
          { status: 400 },
        );
      }

      filter.reportId = new mongoose.Types.ObjectId(reportId);
    }

    const [items, reports, visible, hidden, total] = await Promise.all([
      ReportFeedback.find(filter)
        .sort({ createdAt: -1 })
        .limit(250)
        .populate({
          path: "reportId",
          select:
            "title reportType serviceType date periodStart periodEnd publishedAt",
        })
        .populate({
          path: "authorId",
          select: "fname lname email role image",
        })
        .populate({
          path: "respondedBy",
          select: "fname lname role image",
        })
        .lean(),

      // Only pastors and leaders need the published-report submission list.
      ["pastor", "leader"].includes(user.role)
        ? ServiceReport.find({
            status: "PUBLISHED",
            visibility: "PUBLIC",
          })
            .select(
              "title reportType serviceType date periodStart periodEnd publishedAt",
            )
            .sort({ publishedAt: -1, date: -1, createdAt: -1 })
            .limit(100)
            .lean()
        : Promise.resolve([]),

      ReportFeedback.countDocuments({
        ...(isAdmin ? {} : { status: "VISIBLE" }),
        status: "VISIBLE",
      }),

      isAdmin
        ? ReportFeedback.countDocuments({ status: "HIDDEN" })
        : Promise.resolve(0),

      isAdmin
        ? ReportFeedback.countDocuments({})
        : ReportFeedback.countDocuments({ status: "VISIBLE" }),
    ]);

    const feedback = items
      .map((item: any) => {
        const author = item.authorId;
        const report = item.reportId;
        const responder = item.respondedBy;

        return {
          id: String(item._id),
          reportId: report?._id ? String(report._id) : null,
          report: report
            ? {
                id: String(report._id),
                title: report.title,
                reportType: report.reportType,
                serviceType: report.serviceType,
                date: report.date,
                periodStart: report.periodStart,
                periodEnd: report.periodEnd,
                publishedAt: report.publishedAt,
              }
            : null,
          author: author
            ? {
                id: String(author._id),
                fname: author.fname,
                lname: author.lname,
                email: author.email,
                role: author.role,
                image: author.image,
              }
            : null,
          message: item.message,
          status: item.status,
          adminResponse: item.adminResponse || null,
          respondedBy: responder
            ? {
                id: String(responder._id),
                fname: responder.fname,
                lname: responder.lname,
                role: responder.role,
                image: responder.image,
              }
            : null,
          respondedAt: item.respondedAt || null,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        };
      })
      .filter((item) => {
        if (!search) return true;

        const searchable = [
          item.message,
          item.adminResponse,
          item.author?.fname,
          item.author?.lname,
          item.report?.title,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchable.includes(search.toLowerCase());
      });

    return NextResponse.json({
      success: true,
      feedback,
      reports,
      stats: {
        total,
        visible,
        hidden,
      },
      limited: items.length === 250,
    });
  } catch (error) {
    console.error("GET /api/portal/feedback error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load feedback at this time." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const user = await getCurrentUser(request);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 },
      );
    }

    if (!["pastor", "leader"].includes(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only pastors and leaders can submit report feedback.",
        },
        { status: 403 },
      );
    }

    let body: { reportId?: unknown; message?: unknown };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    const reportId = str(body.reportId);
    const message = str(body.message);

    if (!OBJECT_ID_REGEX.test(reportId)) {
      return NextResponse.json(
        { success: false, message: "A valid report ID is required." },
        { status: 400 },
      );
    }

    if (message.length < 3 || message.length > 3000) {
      return NextResponse.json(
        {
          success: false,
          message: "Feedback must contain between 3 and 3000 characters.",
        },
        { status: 400 },
      );
    }

    const report = await ServiceReport.findOne({
      _id: new mongoose.Types.ObjectId(reportId),
      status: "PUBLISHED",
      visibility: "PUBLIC",
    })
      .select("_id title")
      .lean();

    if (!report) {
      return NextResponse.json(
        {
          success: false,
          message: "The requested public report was not found.",
        },
        { status: 404 },
      );
    }

    const feedback = await ReportFeedback.create({
      reportId: report._id,
      authorId: user._id,
      message,
      status: "VISIBLE",
    });

    // Notify every admin in-app. Each notification is independent.
    const admins = await User.find({ role: "admin" })
      .select("_id")
      .lean();

    const eventKey = `report-feedback:${feedback._id}`;

    const notificationResults = await Promise.allSettled(
      admins.map((admin) =>
        Notification.updateOne(
          { recipient: admin._id, eventKey },
          {
            $setOnInsert: {
              recipient: admin._id,
              actor: user._id,
              type: "REPORT_FEEDBACK_SUBMITTED",
              title: "New report feedback",
              message: `New feedback was submitted on "${report.title}".`,
              resourceType: "REPORT_FEEDBACK",
              resourceId: feedback._id,
              href: `/portal/ratings/${report._id}`,
              eventKey,
              read: false,
              readAt: null,
            },
          },
          { upsert: true },
        ),
      ),
    );

    notificationResults.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(
          `Failed to create feedback notification for admin ${admins[index]._id}:`,
          result.reason,
        );
      }
    });

    // Email all members and admins. Email failures do not undo feedback.
    const recipients = await User.find({
      role: { $in: ["member", "admin"] },
      email: { $exists: true, $ne: "" },
    })
      .select("email fname")
      .lean();

      const emailResults = await Promise.allSettled(
        recipients.map((recipient) =>
          sendFeedbackMail({
            recipient: recipient.email,
            recipientName: recipient.fname || "there",
            authorName: `${user.fname} ${user.lname}`.trim(),
            reportTitle: report.title,
            reportId: report._id.toString(),
            message,
          }),
        ),
      );

    const failedEmails = emailResults.filter(
      (result) => result.status === "rejected",
    );

    if (failedEmails.length) {
      console.error(
        `${failedEmails.length} feedback notification email(s) failed.`,
        failedEmails,
      );
    }

    const populatedFeedback = await ReportFeedback.findById(feedback._id)
      .populate({
        path: "reportId",
        select: "title reportType serviceType date periodStart periodEnd",
      })
      .populate({
        path: "authorId",
        select: "fname lname email role image",
      })
      .lean();

    return NextResponse.json(
      {
        success: true,
        message: "Your feedback has been submitted successfully.",
        feedback: populatedFeedback,
        emailSummary: {
          attempted: recipients.length,
          failed: failedEmails.length,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/portal/feedback error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to submit feedback at this time." },
      { status: 500 },
    );
  }
}