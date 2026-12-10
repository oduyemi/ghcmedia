import type { Person, ReportStatus, Stats } from "@/types/reports";

export const EMPTY_STATS: Stats = {
  total: 0,
  pendingReview: 0,
  approved: 0,
  published: 0,
  drafts: 0,
};

export const statusLabels: Record<ReportStatus, string> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Pending review",
  APPROVED: "Approved",
  PUBLISHED: "Published",
};

export function personName(value?: Person | string) {
  if (!value || typeof value === "string") return "Unknown";
  return [value.fname, value.lname].filter(Boolean).join(" ") || "Member";
}

export function dateLabel(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
}

export function statusStyle(status: ReportStatus) {
  switch (status) {
    case "PUBLISHED":
      return "bg-emerald-50 text-emerald-700 ring-emerald-600/15";
    case "APPROVED":
      return "bg-blue-50 text-blue-700 ring-blue-600/15";
    case "PENDING_REVIEW":
      return "bg-amber-50 text-amber-700 ring-amber-600/15";
    default:
      return "bg-slate-100 text-slate-600 ring-slate-500/10";
  }
}
