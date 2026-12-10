export type AnalyticsServiceType =
  | "BUSINESS"
  | "CELEBRATION"
  | "MC_LIVE"
  | "WOW"
  | "SPECIAL_PROGRAMME";

export type AnalyticsPeriod = "WEEKLY" | "MONTHLY";

export type AnalyticsServiceFilter =
  | AnalyticsServiceType
  | "ALL";

export type AnalyticsRole = "admin" | "member";

export type CameraPosition =
  | "MASTER_CAM_1"
  | "MASTER_CAM_2"
  | "ROVE_CAM"
  | "CRANE_CAM";

export type RatingBand =
  | "Excellent"
  | "Very Good"
  | "Good"
  | "Fair"
  | "Needs Improvement";

export interface CameraCriterionScore {
  criterionId: string;
  label: string;
  score: number;
}

export interface CameraOperatorAssessment {
  id: string;
  operatorId: string;
  operatorName: string;
  cameraPosition: CameraPosition;
  cameraLabel: string;
  onCameraMinutes: number;
  totalScore: number;
  maximumScore: number;
  percentage: number;
  ratingBand: RatingBand;
  criteriaScores: CameraCriterionScore[];
  keyStrengths: string[];
  improvementAreas: string[];
  specificFeedback: string;
}

export interface CameraServiceReport {
  id: string;
  serviceDate: string;
  serviceType: AnalyticsServiceType;
  serviceLabel: string;
  eventLabel: string;
  serviceDurationMinutes: number;
  teamName: string;
  assessments: CameraOperatorAssessment[];
}

export interface ChecklistComplianceRow {
  periodStart: string;
  periodLabel: string;
  periodType: AnalyticsPeriod;
  serviceType: AnalyticsServiceType;
  completed: number;
  notCompleted: number;
  notApplicable: number;
  pendingReview: number;
}

export interface OperatorOption {
  userId: string;
  name: string;
}

export interface OperatorPerformanceRow {
  userId: string;
  operatorName: string;
  periodStart: string;
  periodLabel: string;
  periodType: AnalyticsPeriod;
  averagePercentage: number;
  assessmentCount: number;
  ratingBand: RatingBand;
  strengths?: string[];
  improvementAreas?: string[];
  actionItems?: string[];
}