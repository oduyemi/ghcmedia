export type AnalyticsPayload = {
  generatedAt: string;
  user: { id: string; role: "admin" | "member"; name: string };
  summary: {
    teamAverage: number | null; approvedAssessments: number; operatorsAssessed: number;
    goodOrAbove: number; goodOrAboveRate: number | null; completedServices: number;
    checklistCompliance: number | null; checklistSubmissions: number; totalOnCameraMinutes: number;
    reportCoverage: number; teamMembers: number;
  };
  trend: { key: string; label: string; average: number; count: number }[];
  cameras: { key: string; label: string; average: number; count: number; minutes: number }[];
  ratingDistribution: { label: string; value: number }[];
  criteria: { label: string; average: number; rawAverage: number; count: number }[];
  operators: { userId: string; name: string; avatar: string | null; average: number; count: number; best: number; latestDate: string; ratingBand: string; strengths: string[]; improvements: string[] }[];
  serviceBreakdown: { label: string; value: number }[];
  checklist: { submissions: number; completed: number; missed: number; notApplicable: number; total: number; compliance: number | null; occurrenceCoverage: number; byService: { label: string; completed: number; missed: number; notApplicable: number; rate: number }[]; itemsNeedingAttention: { label: string; completed: number; missed: number; rate: number }[] };
  recentAssessments: { id: string; userId: string; operatorName: string; serviceDate: string; serviceType: string; serviceLabel: string; cameraPosition: string; cameraLabel: string; onCameraMinutes: number; percentage: number; ratingBand: string; totalScore: number; maximumScore: number; criteriaScores: { criterionId: string; label: string; score: number }[]; keyStrengths: string; areasForImprovement: string }[];
};
