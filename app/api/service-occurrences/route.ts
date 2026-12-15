
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { dbConnect } from "@/utils/db";
import { authorize } from "@/utils/reporting";

import ServiceOccurrence from "@/models/serviceOccurence.model";
import SpecialProgramme from "@/models/specialProgramme.model";
import User from "@/models/user.model";

import type {
  OccurrenceServiceType,
} from "@/models/serviceOccurence.model";

const TIME_ZONE = "Africa/Lagos";

type ScheduleBody = {
  serviceType: OccurrenceServiceType;
  serviceDateKey: string;
  startsAt: string;
  endsAt: string;
  title?: string;
  notes?: string;
  assignedReporterId: string;
  specialProgrammeId?: string;
};

function jsonError(message: string, status = 400) {
  return NextResponse.json(
    { success: false, message },
    { status }
  );
}

function isRealDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function dateKeyInLagos(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function getWeekday(dateKey: string): number {
  const [year, month, day] = dateKey.split("-").map(Number);

  return new Date(
    Date.UTC(year, month - 1, day)
  ).getUTCDay();
}

function isLastWednesday(dateKey: string): boolean {
  const [year, month, day] = dateKey.split("-").map(Number);

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (date.getUTCDay() !== 3) return false;

  const daysInMonth = new Date(
    Date.UTC(year, month, 0)
  ).getUTCDate();

  return day + 7 > daysInMonth;
}

function validateRegularServiceDate(
  serviceType: OccurrenceServiceType,
  dateKey: string
): string | null {
  const weekday = getWeekday(dateKey);
  const lastWednesday = isLastWednesday(dateKey);

  switch (serviceType) {
    case "BUSINESS":
    case "CELEBRATION":
      if (weekday !== 0) {
        return "Business and Celebration services can only be scheduled on Sundays.";
      }
      break;

    case "MC_LIVE":
      if (weekday !== 3) {
        return "MC Live can only be scheduled on Wednesdays.";
      }

      if (lastWednesday) {
        return "MC Live is replaced by WOW Worship on the last Wednesday of the month.";
      }
      break;

    case "WOW":
      if (!lastWednesday) {
        return "WOW Worship can only be scheduled on the last Wednesday of the month.";
      }
      break;

    case "SPECIAL_PROGRAMME":
      break;

    default:
      return "Invalid service type.";
  }

  return null;
}

// --------------------------------------------------
// GET: ADMIN SERVICE REGISTER
// --------------------------------------------------

export async function GET() {
  try {
    const { user, forbidden } = await authorize(["admin"]);

    if (forbidden) return forbidden;

    if (!user) {
      return jsonError("Authentication required.", 401);
    }

    await dbConnect();

    const occurrences = await ServiceOccurrence.find({})
      .sort({ startsAt: -1 })
      .populate({
        path: "assignedReporterId",
        select: "fname lname email image",
      })
      .populate({
        path: "specialProgrammeId",
        select: "title",
      })
      .lean();

    const services = occurrences.map((occurrence) => {
      const startsAt = occurrence.startsAt
        ? new Date(occurrence.startsAt)
        : null;

      const endsAt = occurrence.endsAt
        ? new Date(occurrence.endsAt)
        : null;

      let serviceDurationMinutes: number | null = null;

      if (startsAt && endsAt) {
        const duration =
          endsAt.getTime() - startsAt.getTime();

        if (Number.isFinite(duration) && duration >= 0) {
          serviceDurationMinutes = Math.round(
            duration / 60000
          );
        }
      }

      const reporter = occurrence.assignedReporterId as
        | {
            _id: unknown;
            fname?: string;
            lname?: string;
            email?: string;
            image?: string;
          }
        | null;

      const programme = occurrence.specialProgrammeId as
        | {
            _id: unknown;
            title?: string;
          }
        | null;

      const reporterName = reporter
        ? [reporter.fname, reporter.lname]
            .filter(Boolean)
            .join(" ")
        : null;

      const eventTitle =
        programme?.title?.trim() ||
        occurrence.title?.trim() ||
        null;

      return {
        ...occurrence,

        assignedReporter: reporter
          ? {
              id: String(reporter._id),
              name: reporterName || "Unknown reporter",
              email: reporter.email ?? null,
              image: reporter.image ?? null,
            }
          : null,

        specialProgramme: programme
          ? {
              id: String(programme._id),
              title: programme.title ?? "Special Programme",
            }
          : null,

        eventTitle:
          eventTitle ||
          occurrence.serviceType.replaceAll("_", " "),

        serviceDurationMinutes,
      };
    });

    return NextResponse.json({
      success: true,
      services,
      total: services.length,
    });
  } catch (error) {
    console.error("GET SERVICE OCCURRENCES ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve service occurrences.",
      },
      { status: 500 }
    );
  }
}

// --------------------------------------------------
// POST: CREATE SERVICE OCCURRENCE
// --------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    const { user, forbidden } = await authorize(["admin"]);

    if (forbidden) return forbidden;

    if (!user) {
      return jsonError("Authentication required.", 401);
    }

    await dbConnect();

    const body = (await request.json()) as ScheduleBody;

    const {
      serviceType,
      serviceDateKey,
      startsAt: startsAtValue,
      endsAt: endsAtValue,
      assignedReporterId,
      specialProgrammeId,
    } = body;

    const allowedTypes: OccurrenceServiceType[] = [
      "BUSINESS",
      "CELEBRATION",
      "MC_LIVE",
      "WOW",
      "SPECIAL_PROGRAMME",
    ];

    if (!allowedTypes.includes(serviceType)) {
      return jsonError("Invalid service type.");
    }

    // ----------------------------------------------
    // DATE VALIDATION
    // ----------------------------------------------

    if (!serviceDateKey || !isRealDateKey(serviceDateKey)) {
      return jsonError(
        "A valid service date in YYYY-MM-DD format is required."
      );
    }

    const startsAt = new Date(startsAtValue);
    const endsAt = new Date(endsAtValue);

    if (
      !startsAtValue ||
      !endsAtValue ||
      !Number.isFinite(startsAt.getTime()) ||
      !Number.isFinite(endsAt.getTime())
    ) {
      return jsonError(
        "Valid service start and end times are required."
      );
    }

    if (endsAt <= startsAt) {
      return jsonError(
        "The service end time must be later than its start time."
      );
    }

    if (dateKeyInLagos(startsAt) !== serviceDateKey) {
      return jsonError(
        "The service start time does not match the selected Lagos calendar date."
      );
    }

    // ----------------------------------------------
    // REGULAR SERVICE SCHEDULING RULES
    // ----------------------------------------------

    const schedulingError = validateRegularServiceDate(
      serviceType,
      serviceDateKey
    );

    if (schedulingError) {
      return jsonError(schedulingError);
    }

    // ----------------------------------------------
    // MANAGER VALIDATION
    // ----------------------------------------------

    if (
      !assignedReporterId ||
      !mongoose.Types.ObjectId.isValid(assignedReporterId)
    ) {
      return jsonError(
        "Select a valid service manager."
      );
    }

    const manager = await User.findOne({
      _id: assignedReporterId,
      role: { $in: ["member", "admin"] },
      isPlaceholder: { $ne: true },
    })
      .select("_id fname lname email role")
      .lean();

    if (!manager) {
      return jsonError(
        "The selected manager is not eligible. Only non-placeholder members and administrators can be assigned."
      );
    }

    // ----------------------------------------------
    // SPECIAL PROGRAMME VALIDATION
    // ----------------------------------------------

    let programmeId: mongoose.Types.ObjectId | null = null;
    let programmeTitle = "";

    if (serviceType === "SPECIAL_PROGRAMME") {
      if (
        !specialProgrammeId ||
        !mongoose.Types.ObjectId.isValid(specialProgrammeId)
      ) {
        return jsonError(
          "Select a valid special programme."
        );
      }

      const programme = await SpecialProgramme.findById(
        specialProgrammeId
      )
        .select("title startDate endDate")
        .lean();

      if (!programme) {
        return jsonError(
          "The selected special programme could not be found.",
          404
        );
      }

      const programmeStart = dateKeyInLagos(
        new Date(programme.startDate)
      );

      const programmeEnd = dateKeyInLagos(
        new Date(programme.endDate)
      );

      if (
        serviceDateKey < programmeStart ||
        serviceDateKey > programmeEnd
      ) {
        return jsonError(
          `This occurrence must fall within the special programme dates (${programmeStart} to ${programmeEnd}).`
        );
      }

      programmeId = programme._id;
      programmeTitle = programme.title;
    } else if (specialProgrammeId) {
      return jsonError(
        "A special programme reference cannot be attached to a regular service."
      );
    }

    // ----------------------------------------------
    // CREATE OCCURRENCE
    // ----------------------------------------------

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    const notes =
      typeof body.notes === "string"
        ? body.notes.trim()
        : "";

    const occurrence = await ServiceOccurrence.create({
      serviceType,
      serviceDateKey,
      startsAt,
      endsAt,
      title:
        title ||
        (serviceType === "SPECIAL_PROGRAMME"
          ? programmeTitle
          : null),
      notes: notes || null,
      specialProgrammeId: programmeId,
      assignedReporterId: manager._id,
      status: "SCHEDULED",
      createdBy: user._id,
    });

    const reporterName = [
      manager.fname,
      manager.lname,
    ]
      .filter(Boolean)
      .join(" ");

    return NextResponse.json(
      {
        success: true,
        message: "Service scheduled and manager assigned successfully.",
        occurrence: {
          id: String(occurrence._id),
          serviceType: occurrence.serviceType,
          serviceDateKey: occurrence.serviceDateKey,
          startsAt: occurrence.startsAt,
          endsAt: occurrence.endsAt,
          title: occurrence.title,
          status: occurrence.status,
          assignedReporter: {
            id: String(manager._id),
            name: reporterName || "Unknown manager",
            email: manager.email,
            role: manager.role,
          },
          specialProgrammeId: occurrence.specialProgrammeId,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST SERVICE OCCURRENCE ERROR:", error);

    if (error?.code === 11000) {
      return jsonError(
        "An occurrence of this regular service has already been scheduled for that date.",
        409
      );
    }

    if (error?.name === "ValidationError") {
      return jsonError(error.message);
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to schedule this service.",
      },
      { status: 500 }
    );
  }
}
