import type {CameraServiceReport, ChecklistComplianceRow, OperatorOption, OperatorPerformanceRow} from "@/types/dashboard-analytics";


export const demoCameraReport: CameraServiceReport = {
  id: "demo-camera-report-2026-11-22",
  serviceDate: "2026-11-22",
  serviceType: "CELEBRATION",
  serviceLabel: "Celebration Service",
  serviceDurationMinutes: 285,
  eventLabel: "Executive Boardroom service",
  teamName: "GHC Maryland Media",

  assessments: [
    {
      id: "demo-assessment-israel",
      operatorId: "demo-israel",
      operatorName: "Israel",
      cameraPosition: "MASTER_CAM_1",
      cameraLabel: "Master Cam 1 (Medium shot)",
      onCameraMinutes: 280,
      totalScore: 27,
      maximumScore: 40,
      percentage: 67.5,
      ratingBand: "Fair",

      criteriaScores: [
        { criterionId: "angle", label: "Angle", score: 4 },
        { criterionId: "headroom", label: "Headroom", score: 4 },
        { criterionId: "framing", label: "Framing", score: 4 },
        { criterionId: "stability", label: "Stability", score: 2.5 },
        { criterionId: "panning", label: "Panning", score: 4 },
        { criterionId: "focus", label: "Focus", score: 3.5 },
        { criterionId: "composition", label: "Composition", score: 2 },
        { criterionId: "consistency", label: "Consistency", score: 3 },
      ],

      keyStrengths: [
        "Completed the full service assignment.",
        "Performed well in other assessed areas.",
      ],

      improvementAreas: [
        "Maintain concentration while operating.",
        "Avoid phone distractions at the camera stand.",
        "Improve composition and stability.",
      ],

      specificFeedback:
        "Israel needs better concentration. Using his phone while on the camera stand distracted him considerably. However, he pulled through the entire service, and aside from the distraction he did well in other areas.",
    },

    {
      id: "demo-assessment-emmanuel",
      operatorId: "demo-emmanuel",
      operatorName: "Emmanuel",
      cameraPosition: "MASTER_CAM_2",
      cameraLabel: "Master Cam 2 (Wide shot)",
      onCameraMinutes: 300,
      totalScore: 29.2,
      maximumScore: 40,
      percentage: 73,
      ratingBand: "Good",

      criteriaScores: [
        { criterionId: "angle", label: "Angle", score: 4 },
        { criterionId: "headroom", label: "Headroom", score: 3 },
        { criterionId: "framing", label: "Framing", score: 3.5 },
        { criterionId: "stability", label: "Stability", score: 3.5 },
        { criterionId: "panning", label: "Panning", score: 4 },
        { criterionId: "focus", label: "Focus", score: 4 },
        { criterionId: "composition", label: "Composition", score: 3.5 },
        { criterionId: "consistency", label: "Consistency", score: 3.7 },
      ],

      keyStrengths: [
        "Performed well over an extended camera assignment.",
        "Adapted well when switching to another Master Cam.",
      ],

      improvementAreas: [
        "Continue improving overall camera operation.",
      ],

      specificFeedback:
        "Emmanuel performed quite well on camera over an impressive 300 minutes, though there is still room for improvement. At one point he switched to Master Cam and was on point there as well.",
    },

    {
      id: "demo-assessment-favour-girl",
      operatorId: "demo-favour-girl",
      operatorName: "Favour (Girl)",
      cameraPosition: "MASTER_CAM_2",
      cameraLabel: "Master Cam 2 (Wide shot)",
      onCameraMinutes: 40,
      totalScore: 31.5,
      maximumScore: 40,
      percentage: 78.8,
      ratingBand: "Good",

      criteriaScores: [
        { criterionId: "angle", label: "Angle", score: 4 },
        { criterionId: "headroom", label: "Headroom", score: 3.5 },
        { criterionId: "framing", label: "Framing", score: 4 },
        { criterionId: "stability", label: "Stability", score: 4 },
        { criterionId: "panning", label: "Panning", score: 4 },
        { criterionId: "focus", label: "Focus", score: 4 },
        { criterionId: "composition", label: "Composition", score: 4 },
        { criterionId: "consistency", label: "Consistency", score: 4 },
      ],

      keyStrengths: [
        "Strong performance across the assessed criteria.",
        "Showing improvement and gaining stamina.",
      ],

      improvementAreas: [
        "Continue building stamina through more camera time.",
      ],

      specificFeedback:
        "Favour was spot on today. She is improving well and gaining stamina.",
    },

    {
      id: "demo-assessment-favour-boy",
      operatorId: "demo-favour-boy",
      operatorName: "Favour (Boy)",
      cameraPosition: "ROVE_CAM",
      cameraLabel: "Rove Cam",
      onCameraMinutes: 265,
      totalScore: 33,
      maximumScore: 45,
      percentage: 73.3,
      ratingBand: "Good",

      criteriaScores: [
        { criterionId: "angle", label: "Angle", score: 3.7 },
        { criterionId: "headroom", label: "Headroom", score: 3.8 },
        { criterionId: "framing", label: "Framing", score: 4 },
        { criterionId: "stability", label: "Stability", score: 3.2 },
        { criterionId: "panning", label: "Panning", score: 3.8 },
        { criterionId: "focus", label: "Focus", score: 3.5 },
        { criterionId: "tracking", label: "Tracking", score: 4 },
        { criterionId: "composition", label: "Composition", score: 3.5 },
        { criterionId: "consistency", label: "Consistency", score: 3.5 },
      ],

      keyStrengths: [
        "Performed well overall.",
        "Adapted well when moved to Master Cam 1.",
      ],

      improvementAreas: [
        "Improve camera stability and reduce shaking.",
        "Maintain consistent focus.",
        "Manage ISO exposure more effectively.",
      ],

      specificFeedback:
        "Favour did well; however, the ISO light was too high at times, with frequent shaking and the footage going in and out of focus. At one point he moved to Master Cam 1 and did well.",
    },
  ],
};

export const demoOperators: OperatorOption[] =
  demoCameraReport.assessments.map((assessment) => ({
    userId: assessment.operatorId,
    name: assessment.operatorName,
  }));

// Deliberately empty: no checklist results were supplied in the report.
export const demoChecklistCompliance: ChecklistComplianceRow[] = [];

// One baseline point per operator.
// These are not historical weekly or monthly trends.
export const demoOperatorPerformance: OperatorPerformanceRow[] =
  demoCameraReport.assessments.map((assessment) => ({
    userId: assessment.operatorId,
    operatorName: assessment.operatorName,
    periodStart: demoCameraReport.serviceDate,
    periodLabel: "22 Nov",
    periodType: "WEEKLY",
    averagePercentage: assessment.percentage,
    assessmentCount: 1,
    ratingBand: assessment.ratingBand,
    strengths: assessment.keyStrengths,
    improvementAreas: assessment.improvementAreas,
  }));