import { Eye, EyeOff, MessageSquareText } from "lucide-react";

export default function FeedbackStats({ stats }: { stats: { total: number; visible: number; hidden: number } }) {
  const items = [
    { label: "All feedback", value: stats.total, icon: MessageSquareText },
    { label: "Visible", value: stats.visible, icon: Eye },
    { label: "Hidden", value: stats.hidden, icon: EyeOff },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#174A9C] dark:bg-blue-950/60 dark:text-blue-300"><stat.icon size={19} /></span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{stat.value.toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
}
