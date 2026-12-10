import type { FormEvent } from "react";
import { Send, ThumbsUp } from "lucide-react";
import type { Report } from "@/types/feedback";

type Props = {
  reports: Report[]; reportId: string; message: string; submitting: boolean;
  onReportChange: (value: string) => void; onMessageChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function FeedbackForm({ reports, reportId, message, submitting, onReportChange, onMessageChange, onSubmit }: Props) {
  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300"><ThumbsUp size={19} /></div>
        <div><h2 className="font-semibold text-slate-900 dark:text-white">Share your feedback</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose a published report and tell us what you think.</p></div>
      </div>
      <label htmlFor="feedback-report" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Published report</label>
      <select id="feedback-report" value={reportId} onChange={(e) => onReportChange(e.target.value)} className="mb-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
        <option value="">Select a report</option>
        {reports.map((report) => <option key={report._id} value={report._id}>{report.title} · {report.reportType.replaceAll("_", " ")}</option>)}
      </select>
      <label htmlFor="feedback-message" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Your feedback</label>
      <textarea id="feedback-message" value={message} onChange={(e) => onMessageChange(e.target.value)} minLength={3} maxLength={3000} rows={4} placeholder="Share your observations, appreciation, or suggestions..." className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-400">{message.length.toLocaleString()} / 3,000 characters</span>
        <button type="submit" disabled={submitting || !reportId || message.trim().length < 3} className="inline-flex items-center gap-2 rounded-xl bg-[#123B8D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B2265] disabled:cursor-not-allowed disabled:opacity-50"><Send size={15} />{submitting ? "Submitting..." : "Submit feedback"}</button>
      </div>
    </form>
  );
}
