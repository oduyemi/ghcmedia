export type UserRole = "admin" | "member";

export type ServiceType =
  | "BUSINESS"
  | "CELEBRATION"
  | "MC_LIVE"
  | "WOW"
  | "SPECIAL_PROGRAMME";

export type OccurrenceStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";
export type ReportType = "SERVICE" | "WEEKLY" | "MONTHLY" | "SPECIAL_PROGRAMME";
export type ReportStatus = "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "PUBLISHED";
export type ReportVisibility = "PRIVATE" | "PUBLIC";

export interface Viewer {
  id: string;
  role: UserRole;
}

export interface HistoryStats {
  completedServices: number;
  scheduledServices: number;
  publishedReports: number;
  reportsAwaitingReview: number;
  specialProgrammes: number;
}

export interface OccurrenceListItem {
  id: string;
  serviceType: ServiceType;
  serviceLabel: string;
  title: string;
  serviceDateKey: string;
  startsAt: string;
  endsAt?: string | null;
  status: OccurrenceStatus;
  assessmentCount: number;
  checklistCount: number;
  reportStatus?: ReportStatus | null;
  reportId?: string | null;
}

export interface ProgrammeListItem {
  id: string;
  title: string;
  category: string;
  slug: string;
  startDate: string;
  endDate: string;
  venue?: string;
  status: string;
  visibility: string;
  occurrenceCount: number;
  reportId?: string | null;
  reportStatus?: ReportStatus | null;
}

export interface ReportListItem {
  id: string;
  title: string;
  reportType: ReportType;
  serviceType?: ServiceType;
  date: string;
  status: ReportStatus;
  visibility: ReportVisibility;
  summary?: {
    approvedAverageRating?: number | null;
    checklistCompletionPercentage?: number | null;
    completedAssessments?: number;
    pendingAssessments?: number;
  };
  occurrenceId?: string | null;
  programmeId?: string | null;
  createdByName?: string;
}

export interface ChartPoint {
  label: string;
  count: number;
}

export interface ServiceHistoryPayload {
  stats: HistoryStats;
  occurrences: OccurrenceListItem[];
  programmes: ProgrammeListItem[];
  reports: ReportListItem[];
  serviceBreakdown: ChartPoint[];
  monthlyActivity: ChartPoint[];
  role: UserRole;
}
