import { NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import ServiceOccurrence from "@/models/serviceOccurence.model";
import { authorize } from "@/utils/reporting";

export async function GET() {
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
      // Calculate actual service duration.
      // Do not use operator on-camera minutes here.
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

        // Explicitly expose the populated references.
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

        // A convenient display title for dashboard components.
        eventTitle:
          eventTitle ||
          occurrence.serviceType.replaceAll("_", " "),

        // This is the duration of the entire service.
        serviceDurationMinutes,
      };
    });

    return NextResponse.json({
      services,
      total: services.length,
    });
  } catch (error) {
    console.error(
      "GET SERVICE OCCURRENCES ERROR:",
      error
    );

    return NextResponse.json(
      { error: "Unable to retrieve service occurrences." },
      { status: 500 }
    );
  }
}
