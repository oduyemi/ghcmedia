export type AssessmentKind = "CAMERA_TECHNICAL" | "MONTHLY_PERFORMANCE";
export type AssessmentStatus = "DRAFT" | "SUBMITTED" | "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export interface Person { id: string; name: string; email?: string; profileImage?: string }
export interface AssessmentRecord {
  id: string; kind: AssessmentKind; status: AssessmentStatus;
  subject?: Person | null; assessor?: Person | null; reviewer?: Person | null;
  serviceOccurrence?: { id: string; serviceType?: string; title?: string; serviceDateKey?: string; serviceDate?: string | Date | null; durationMinutes?: number | null } | null;
  template?: { id: string; name: string; kind?: string; frequency?: string; version?: number | null } | null;
  cameraPosition?: string; onCameraMinutes?: number; periodStart?: string | Date | null; periodEnd?: string | Date | null;
  criteriaScores?: Array<{ criterionId?: string; label?: string; score?: number; maximumScore?: number; comment?: string }>;
  totalScore?: number; maximumScore?: number; percentage?: number; ratingBand?: string;
  feedback?: string; actionPlan?: string; reviewSummary?: string;
  submittedAt?: string | Date | null; reviewedAt?: string | Date | null; createdAt?: string | Date | null;
}
export interface AssessmentsResponse {
  success: boolean; role: "admin" | "member"; assessments: AssessmentRecord[];
  summary: { total: number; pending: number; approved: number; rejected: number; averageScore: number };
  message?: string;
}
