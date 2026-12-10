export type Role = "admin" | "member";
export type Status = "VISIBLE" | "HIDDEN";
export type FeedbackStatusFilter = "ALL" | Status;

export type Report = {
  _id: string; title: string; reportType: string; serviceType?: string;
  date?: string; periodStart?: string; periodEnd?: string; publishedAt?: string;
};

export type Feedback = {
  _id: string; message: string; status: Status; createdAt: string;
  reportId: Report | null;
  authorId: { _id: string; name?: string; firstName?: string; lastName?: string; email?: string } | null;
};

export type FeedbackData = {
  feedback: Feedback[]; reports: Report[];
  stats: { total: number; visible: number; hidden: number };
  limited?: boolean;
};
