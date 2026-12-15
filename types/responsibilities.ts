export type PageMode = 
"assigned" 
| "checklist" 
| "assessment";

export type Row = { 
    id: string; 
    serviceType: string; 
    title: string; 
    serviceDateKey: string; 
    startsAt: string; 
    endsAt?: string | null; 
    status: string; 
    durationMinutes?: number | null; 
    assignee: { 
        id: string; 
        name: string; 
        email: string; 
        role: string 
    } | null; 
    checklistStatus: string; 
    assessmentCount: number; 
    isAssignedToMe: boolean 
};

export type Detail = { 
    occurrence: any; 
    checklistTemplate: any; 
    checklist: any; 
    assessmentTemplates: any[]; 
    members: any[]; 
    isAssignedToMe: boolean; 
    role: string 
};

export type CheckValue = { status: string; notes: string };
export type ScoreValue = { score: string; comment: string };
export type AssessmentFeedback = { 
    keyStrengths: string; 
    areasForImprovement: string; 
    specificFeedback: string; 
    actionPlan: string 
};
