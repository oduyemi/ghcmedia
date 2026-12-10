import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function FeedbackAlerts({ notice, error }: { notice: string; error: string }) {
  return <>
    {notice && <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"><CheckCircle2 size={16} />{notice}</div>}
    {error && <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300"><AlertCircle size={16} />{error}</div>}
  </>;
}
