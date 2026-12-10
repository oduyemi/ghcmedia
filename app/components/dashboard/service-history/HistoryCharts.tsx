"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ChartPoint } from "@/types/service-history";

function ChartPanel({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5">
        <h2 className="font-semibold text-slate-900 dark:text-white">{title}</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

export function HistoryCharts({ serviceBreakdown, monthlyActivity }: { serviceBreakdown: ChartPoint[]; monthlyActivity: ChartPoint[] }) {
  const hasServices = serviceBreakdown.some((item) => item.count > 0);
  const hasMonths = monthlyActivity.some((item) => item.count > 0);
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartPanel title="Services by category" subtitle="Distribution of service occurrences in the archive">
        {hasServices ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serviceBreakdown} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#00A3E0", opacity: 0.08 }} />
                <Bar dataKey="count" name="Services" fill="#00A3E0" radius={[7, 7, 0, 0]} maxBarSize={54} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <ChartEmpty message="Service category data will appear here when occurrences are recorded." />}
      </ChartPanel>
      <ChartPanel title="Service activity" subtitle="Recorded service occurrences by month">
        {hasMonths ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyActivity} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#FFC72C", opacity: 0.12 }} />
                <Bar dataKey="count" name="Occurrences" fill="#0B2265" radius={[7, 7, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <ChartEmpty message="Monthly activity will appear as service history accumulates." />}
      </ChartPanel>
    </div>
  );
}

function ChartEmpty({ message }: { message: string }) {
  return <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 text-center text-sm text-slate-500 dark:border-slate-700">{message}</div>;
}
