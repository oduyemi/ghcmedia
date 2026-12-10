import { Eye, EyeOff, MessageSquareText, RefreshCw } from "lucide-react";
import type { Feedback, Role } from "@/types/feedback";
import { authorName, formatDate } from "@/utils/feedback";

type Props = { role: Role; feedback: Feedback[]; loading: boolean; updatingId: string; onModerate: (item: Feedback) => void };

export default function FeedbackList({ role, feedback, loading, updatingId, onModerate }: Props) {
  const admin = role === "admin";
  if (loading) return <div className="flex items-center justify-center gap-2 py-14 text-sm text-slate-500"><RefreshCw size={17} className="animate-spin" />Loading feedback...</div>;
  if (!feedback.length) return (
    <div className="rounded-xl border border-dashed border-slate-200 px-5 py-14 text-center dark:border-slate-700">
      <MessageSquareText className="mx-auto h-8 w-8 text-slate-300" />
      <p className="mt-3 font-medium text-slate-700 dark:text-slate-200">No feedback found</p>
      <p className="mt-1 text-sm text-slate-400">{admin ? "Member feedback will appear here when submitted." : "Your submitted feedback will appear here."}</p>
    </div>
  );
  return <div className="space-y-3">
    {feedback.map((item) => <article key={item._id} className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">{item.reportId?.title || "Report no longer available"}</h3>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.status === "VISIBLE" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>{item.status}</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">{item.reportId?.reportType?.replaceAll("_", " ") || "Report"} · {formatDate(item.createdAt)}{admin ? ` · ${authorName(item.authorId)}` : ""}</p>
        </div>
        {admin && <button type="button" onClick={() => onModerate(item)} disabled={updatingId === item._id} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          {item.status === "VISIBLE" ? <EyeOff size={14} /> : <Eye size={14} />}
          {updatingId === item._id ? "Updating..." : item.status === "VISIBLE" ? "Hide feedback" : "Restore feedback"}
        </button>}
      </div>
      <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">{item.message}</p>
    </article>)}
  </div>;
}
