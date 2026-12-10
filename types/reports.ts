export type ReportStatus = "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "PUBLISHED";
export type ReportType = "SERVICE" | "WEEKLY" | "MONTHLY" | "SPECIAL_PROGRAMME";

export type Person = {
  _id?: string;
  fname?: string;
  lname?: string;
  email?: string;
};

export type Occurrence = {
  _id: string;
  title?: string;
  serviceType: string;
  startsAt: string;
  serviceDateKey?: string;
};

export type ReportSummary = {
  completedAssessments?: number;
  pendingAssessments?: number;
  approvedAverageRating?: number | null;
  checklistCompletionPercentage?: number | null;
};

export type Report = {
  _id: string;
  title: string;
  reportType: ReportType;
  serviceType?: string;
  date: string;
  status: ReportStatus;
  visibility: "PRIVATE" | "PUBLIC";
  summary?: ReportSummary;
  createdBy?: Person | string;
  approvedBy?: Person | string;
  serviceOccurrenceId?: Occurrence | string | null;
  approvedPublicSummary?: string;
  createdAt: string;
};

export type Stats = {
  total: number;
  pendingReview: number;
  approved: number;
  published: number;
  drafts: number;
};

export type SourceAssessment = {
  _id: string;
  percentage?: number;
  ratingBand?: string;
  subject?: { id: string; name: string };
  subjectUserId?: { fname?: string; lname?: string };
  cameraPosition?: string;
};

export type Checklist = {
  _id: string;
  checklistTitle?: string;
  title?: string;
  submissionStatus?: string;
};

export type OccurrencePayload = {
  occurrence: Occurrence;
  assessments: SourceAssessment[];
  checklists: Checklist[];
};

export type ReportDetail = Omit<Report, "serviceOccurrenceId"> & {
  serviceOccurrenceId?: Occurrence | string | null;
  sourceAssessmentIds?: SourceAssessment[];
  sourceChecklistSubmissionIds?: Checklist[];
  highlights?: Array<{
    highlightId: string;
    title: string;
    description: string;
    category?: string;
  }>;
};

export type ReportAction = "APPROVE" | "PUBLISH";
