import { Filter, RefreshCw, Search } from "lucide-react";
import type { FeedbackStatusFilter, Role } from "@/types/feedback";

type Props = {
  role: Role; search: string; status: FeedbackStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: FeedbackStatusFilter) => void;
  onRefresh: () => void;
};

export default function FeedbackFilters({ role, search, status, onSearchChange, onStatusChange, onRefresh }: Props) {
  const admin = role === "admin";
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder={admin ? "Search feedback or member..." : "Search your feedback..."} className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64 dark:border-slate-700 dark:bg-slate-950 dark:text-white" /></div>
      <div className="relative"><Filter size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><select value={status} onChange={(e) => onStatusChange(e.target.value as FeedbackStatusFilter)} className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-blue-500 sm:w-40 dark:border-slate-700 dark:bg-slate-950 dark:text-white"><option value="ALL">All statuses</option><option value="VISIBLE">Visible</option><option value="HIDDEN">Hidden</option></select></div>
      <button type="button" onClick={onRefresh} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"><RefreshCw size={15} />Refresh</button>
    </div>
  );
}
