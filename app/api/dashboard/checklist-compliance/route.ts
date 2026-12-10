import { NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import ChecklistSubmission from "@/models/checklistSubmission.model";
import ServiceOccurrence from "@/models/serviceOccurence.model";
import { authorize } from "@/utils/reporting";


type PeriodType = "WEEKLY" | "MONTHLY";


interface ComplianceAggregate {
  periodStart: string;
  periodLabel: string;
  periodType: PeriodType;
  serviceType: string;
  completed: number;
  notCompleted: number;
  notApplicable: number;
  pendingReview: number;
}

const noCacheHeaders = {
  "Cache-Control": "no-store, max-age=0",
};

function jsonResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: noCacheHeaders,
  });
}

function getWeekStart(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  const day = date.getUTCDay();
  const difference = day === 0 ? 6 : day - 1;

  date.setUTCDate(date.getUTCDate() - difference);

  return date.toISOString().slice(0, 10);
}

function formatPeriodLabel(
  dateKey: string,
  periodType: PeriodType
): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`);

  return periodType === "WEEKLY"
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(date)
    : new Intl.DateTimeFormat("en-GB", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
}

export async function GET() {
  try {
    const { user, forbidden } = await authorize([
      "admin",
      "member",
    ]);

    if (forbidden) return forbidden;

    if (!user) {
      return jsonResponse(
        { error: "Unauthorised." },
        401
      );
    }

    await dbConnect();

    const submissionFilter: Record<string, unknown> = {
      submissionStatus: {
        $in: ["SUBMITTED", "PENDING_REVIEW", "APPROVED"],
      },
    };

    // Members can only see their own submissions.
    if (user.role === "member") {
      submissionFilter.submittedBy = user._id;
    }

    const submissions = await ChecklistSubmission.find(
      submissionFilter
    )
      .select("serviceOccurrenceId items submissionStatus")
      .lean();

    if (!submissions.length) {
      return jsonResponse({ data: [] });
    }

    const occurrenceIds = [
      ...new Set(
        submissions.map((submission) =>
          submission.serviceOccurrenceId.toString()
        )
      ),
    ];

    const occurrences = await ServiceOccurrence.find({
      _id: { $in: occurrenceIds },
      status: { $ne: "CANCELLED" },
    })
      .select("_id serviceType serviceDateKey")
      .lean();

    const occurrenceMap = new Map(
      occurrences.map((occurrence) => [
        occurrence._id.toString(),
        {
          serviceType: occurrence.serviceType,
          serviceDateKey: occurrence.serviceDateKey,
        },
      ])
    );

    const aggregates = new Map<string, ComplianceAggregate>();

    for (const submission of submissions) {
      const occurrenceId =
        submission.serviceOccurrenceId.toString();

      const occurrence = occurrenceMap.get(occurrenceId);

      if (!occurrence?.serviceDateKey || !occurrence.serviceType) {
        continue;
      }

      const periodStarts: {
        type: PeriodType;
        start: string;
      }[] = [
        {
          type: "WEEKLY",
          start: getWeekStart(occurrence.serviceDateKey),
        },
        {
          type: "MONTHLY",
          start: `${occurrence.serviceDateKey.slice(0, 7)}-01`,
        },
      ];

      for (const period of periodStarts) {
        const key = `${period.type}:${period.start}:${occurrence.serviceType}`;

        let aggregate = aggregates.get(key);

        if (!aggregate) {
          aggregate = {
            periodStart: period.start,
            periodLabel: formatPeriodLabel(
              period.start,
              period.type
            ),
            periodType: period.type,
            serviceType: occurrence.serviceType,
            completed: 0,
            notCompleted: 0,
            notApplicable: 0,
            pendingReview: 0,
          };

          aggregates.set(key, aggregate);
        }

        for (const item of submission.items) {
          switch (item.status) {
            case "COMPLETED":
              aggregate.completed += 1;
              break;

            case "NOT_COMPLETED":
              aggregate.notCompleted += 1;
              break;

            case "NOT_APPLICABLE":
              aggregate.notApplicable += 1;
              break;

            case "PENDING_REVIEW":
              aggregate.pendingReview += 1;
              break;
          }
        }
      }
    }

    const data = [...aggregates.values()].sort((a, b) => {
      const dateComparison = a.periodStart.localeCompare(
        b.periodStart
      );

      if (dateComparison !== 0) return dateComparison;

      return a.serviceType.localeCompare(b.serviceType);
    });

    return jsonResponse({ data });
  } catch (error) {
    console.error(
      "Checklist compliance dashboard error:",
      error
    );

    return jsonResponse(
      { error: "Unable to load checklist compliance data." },
      500
    );
  }
}
