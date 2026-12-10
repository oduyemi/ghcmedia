import User from "./user.model";
import Assessment from "./assessment.model";
import AssessmentTemplate from "./assessmentTemplate.model";
import ChecklistTemplate from "./checklistTemplate.model";
import ServiceOccurrence from "./serviceOccurence.model";
import ChecklistSubmission from "./checklistSubmission.model";
import ServiceReport from "./serviceReport.model";
import reportFeedback from "./reportFeedback.model";
import message from "./message.model";
import notification from "./notification.model";
import SpecialProgramme from "./specialProgramme.model";


export function registerModels() {
  return {
    User,
    Assessment,
    AssessmentTemplate,
    ChecklistTemplate,
    ServiceOccurrence,
    ChecklistSubmission,
    ServiceReport,
    SpecialProgramme,
    reportFeedback,
    message,
    notification
  };
}