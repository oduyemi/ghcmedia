
import { NextRequest, NextResponse } from "next/server";
import {
  getResponsibilityContext,
  jsonError,
  objectId,
  uid,
  notify,
} from "@/utils/responsibilities-server";

const LAGOS_OFFSET = "+01:00";

function parseDateOnly(value: unknown): Date | null {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const date = new Date(`${value}T00:00:00${LAGOS_OFFSET}`);

  if (Number.isNaN(date.getTime())) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    // The UTC components differ because of the +01:00 offset.
    // Validate the calendar date independently below instead.
  }

  const calendarDate = new Date(Date.UTC(year, month - 1, day));

  if (
    calendarDate.getUTCFullYear() !== year ||
    calendarDate.getUTCMonth() !== month - 1 ||
    calendarDate.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * Accepts either:
 * - YYYY-MM-DDTHH:mm from a datetime-local input (Lagos time)
 * - An ISO datetime containing an explicit timezone offset.
 */
function parseLagosDateTime(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const localDateTimePattern =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

  const hasExplicitOffset =
    /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);

  const normalized = localDateTimePattern.test(value)
    ? `${value}:00${LAGOS_OFFSET}`
    : hasExplicitOffset
      ? value
      : "";

  if (!normalized) return null;

  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) return null;

  return date;
}

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

async function createUniqueSlug(
  SpecialProgramme: any,
  title: string,
  dateKey: string
): Promise<string> {
  const base = slugify(`${title}-${dateKey}`) || "special-programme";

  let candidate = base;
  let suffix = 2;

  while (
    await SpecialProgramme.exists({ slug: candidate })
  ) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

// --------------------------------------------------
// GET SPECIAL PROGRAMMES
// --------------------------------------------------

export async function GET(request: NextRequest) {
  try {
    const ctx = await getResponsibilityContext(request);

    if (ctx.response) return ctx.response;

    const { user, models } = ctx;

    if (user.role !== "admin") {
      return jsonError(
        "Only administrators can view this programme register.",
        403
      );
    }

    const params = request.nextUrl.searchParams;
    const status = params.get("status") || "ALL";

    const query: Record<string, any> = {};

    if (status !== "ALL") {
      query.status = status;
    }

    const programmes = await models.SpecialProgramme.find(query)
      .populate("createdBy", "fname lname email")
      .sort({ startDate: -1 })
      .lean();

    const programmeIds = programmes.map(
      (programme: any) => programme._id
    );

    const occurrences = await models.ServiceOccurrence.find({
      specialProgrammeId: { $in: programmeIds },
    })
      .populate("assignedReporterId", "fname lname email role image")
      .sort({ startsAt: 1 })
      .lean();

    const occurrenceMap = new Map<string, any[]>();

    occurrences.forEach((occurrence: any) => {
      const programmeId = String(occurrence.specialProgrammeId);

      const existing = occurrenceMap.get(programmeId) || [];

      existing.push({
        id: String(occurrence._id),
        serviceDateKey: occurrence.serviceDateKey,
        startsAt: occurrence.startsAt,
        endsAt: occurrence.endsAt,
        status: occurrence.status,
        title: occurrence.title || "",
        assignedReporter: occurrence.assignedReporterId
          ? {
              id: String(occurrence.assignedReporterId._id),
              name: [
                occurrence.assignedReporterId.fname,
                occurrence.assignedReporterId.lname,
              ]
                .filter(Boolean)
                .join(" "),
              email: occurrence.assignedReporterId.email,
              role: occurrence.assignedReporterId.role,
            }
          : null,
      });

      occurrenceMap.set(programmeId, existing);
    });

    const rows = programmes.map((programme: any) => ({
      id: String(programme._id),
      title: programme.title,
      slug: programme.slug,
      category: programme.category,
      startDate: programme.startDate,
      endDate: programme.endDate,
      description: programme.description,
      venue: programme.venue,
      status: programme.status,
      visibility: programme.visibility,
      reportId: programme.reportId
        ? String(programme.reportId)
        : null,
      createdAt: programme.createdAt,
      createdBy: programme.createdBy
        ? {
            id: String(programme.createdBy._id),
            name: [
              programme.createdBy.fname,
              programme.createdBy.lname,
            ]
              .filter(Boolean)
              .join(" "),
          }
        : null,
      occurrences:
        occurrenceMap.get(String(programme._id)) || [],
    }));

    return NextResponse.json({
      success: true,
      programmes: rows,
      total: rows.length,
    });
  } catch (error) {
    console.error("GET special programmes:", error);

    return jsonError(
      "Unable to load special programmes.",
      500
    );
  }
}

// --------------------------------------------------
// CREATE SPECIAL PROGRAMME + SERVICE OCCURRENCE
// --------------------------------------------------

export async function POST(request: NextRequest) {
  let createdProgrammeId = "";

  try {
    const ctx = await getResponsibilityContext(request);

    if (ctx.response) return ctx.response;

    const { user, models } = ctx;

    if (user.role !== "admin") {
      return jsonError(
        "Only administrators can create special programmes.",
        403
      );
    }

    const body = await request.json();

    const title = String(body.title || "").trim();
    const category = String(body.category || "").trim();
    const description = String(body.description || "").trim();
    const venue = String(body.venue || "").trim();

    const startDate = parseDateOnly(body.startDate);
    const endDate = parseDateOnly(body.endDate);

    const startsAt = parseLagosDateTime(body.startsAt);
    const endsAt = body.endsAt
      ? parseLagosDateTime(body.endsAt)
      : null;

    const notes = String(body.notes || "").trim();

    const assigneeId = String(body.assigneeId || "").trim();

    // Basic field validation.
    if (!title || title.length > 200) {
      return jsonError(
        "Enter a programme title of no more than 200 characters."
      );
    }

    if (!category || category.length > 100) {
      return jsonError(
        "Enter a programme category of no more than 100 characters."
      );
    }

    if (!description || description.length > 10000) {
      return jsonError(
        "Enter a programme description of no more than 10,000 characters."
      );
    }

    if (!venue || venue.length > 300) {
      return jsonError(
        "Enter a venue of no more than 300 characters."
      );
    }

    if (!startDate || !endDate) {
      return jsonError(
        "Provide valid programme start and end dates."
      );
    }

    if (!startsAt) {
      return jsonError(
        "Provide a valid service start date and time."
      );
    }

    if (body.endsAt && !endsAt) {
      return jsonError(
        "Provide a valid service end date and time."
      );
    }

    if (endDate < startDate) {
      return jsonError(
        "Programme end date cannot precede its start date."
      );
    }

    if (endsAt && endsAt < startsAt) {
      return jsonError(
        "Service end time cannot precede its start time."
      );
    }

    if (
      startsAt < startDate ||
      startsAt > new Date(endDate.getTime() + 24 * 60 * 60 * 1000)
    ) {
      return jsonError(
        "The service session must fall within the programme dates."
      );
    }

    if (notes.length > 3000) {
      return jsonError(
        "Service notes cannot exceed 3,000 characters."
      );
    }

    // Validate optional manager assignment.
    let assignee: any = null;

    if (assigneeId) {
      if (!objectId(assigneeId)) {
        return jsonError("Choose a valid service manager.");
      }

      assignee = await models.User.findById(assigneeId)
        .select("_id fname lname email role isPlaceholder");

      if (
        !assignee ||
        !["member", "admin"].includes(String(assignee.role)) ||
        assignee.isPlaceholder
      ) {
        return jsonError(
          "The service manager must be an active member or administrator."
        );
      }
    }

    const dateKey = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(startsAt);

    const slug = await createUniqueSlug(
      models.SpecialProgramme,
      title,
      dateKey
    );

    // Create the programme record first.
    const programme = await models.SpecialProgramme.create({
      title,
      slug,
      category,
      startDate,
      endDate,
      description,
      venue,
      status: "DRAFT",
      visibility: "PRIVATE",
      createdBy: user._id,
    });

    createdProgrammeId = String(programme._id);

    try {
      // Create its corresponding service occurrence.
      const occurrence = await models.ServiceOccurrence.create({
        serviceType: "SPECIAL_PROGRAMME",
        serviceDateKey: dateKey,
        startsAt,
        endsAt: endsAt || null,
        status: "SCHEDULED",
        specialProgrammeId: programme._id,
        title,
        notes: notes || null,
        assignedReporterId: assignee?._id || null,
        createdBy: user._id,
      });

      // Notify the assigned manager, if one was selected.
      if (assignee) {
        try {
          await notify(models, {
            recipient: String(assignee._id),
            actor: uid(user),
            type: "REPORTER_ASSIGNED",
            title: "Special programme responsibility assigned",
            message: `You have been assigned to manage ${title} on ${dateKey}. Complete its pre-service checklist and submit the required assessments and report.`,
            resourceType: "CHECKLIST",
            resourceId: String(occurrence._id),
            href: "/portal/responsibilities/assigned-services",
            eventKey: `REPORTER_ASSIGNED:${occurrence._id}:${assignee._id}`,
          });
        } catch (notificationError) {
          console.error(
            "Special programme assignment notification:",
            notificationError
          );
        }
      }

      return NextResponse.json(
        {
          success: true,
          message: "Special programme and service occurrence created successfully.",
          programme: {
            id: String(programme._id),
            title: programme.title,
            slug: programme.slug,
            category: programme.category,
            startDate: programme.startDate,
            endDate: programme.endDate,
            description: programme.description,
            venue: programme.venue,
            status: programme.status,
            visibility: programme.visibility,
          },
          occurrence: {
            id: String(occurrence._id),
            serviceType: occurrence.serviceType,
            serviceDateKey: occurrence.serviceDateKey,
            startsAt: occurrence.startsAt,
            endsAt: occurrence.endsAt,
            status: occurrence.status,
            assignee: assignee
              ? {
                  id: String(assignee._id),
                  name: [
                    assignee.fname,
                    assignee.lname,
                  ]
                    .filter(Boolean)
                    .join(" "),
                  email: assignee.email,
                  role: assignee.role,
                }
              : null,
          },
        },
        { status: 201 }
      );
    } catch (occurrenceError) {
      // Avoid leaving an orphaned programme if its session
      // could not be created.
      await models.SpecialProgramme.findByIdAndDelete(
        programme._id
      );

      createdProgrammeId = "";

      throw occurrenceError;
    }
  } catch (error: any) {
    console.error("POST special programme:", error);

    if (error?.code === 11000) {
      return jsonError(
        "A programme with this slug already exists. Please try again.",
        409
      );
    }

    return jsonError(
      "Unable to create the special programme.",
      500
    );
  }
}
