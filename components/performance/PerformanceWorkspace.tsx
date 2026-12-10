"use client";
import { useCallback, useEffect, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Award, BarChart3, CalendarDays, Target, Users } from "lucide-react";
import { MetricCard } from "./PerformanceUI";
import PerformanceHeader from "./PerformanceHeader";
import PerformanceVisuals from "./PerformanceVisuals";
import type { Analytics, Props } from "@/types/performance";

export default function PerformanceWorkspace({ role }: Props) {
  const isAdmin = role === "admin";
  const [period, setPeriod] = useState("6m");
  const [serviceType, setServiceType] = useState("ALL");
  const [operatorId, setOperatorId] = useState("ALL");
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ period, serviceType });
      if (isAdmin && operatorId !== "ALL") query.set("operatorId", operatorId);
      const response = await fetch(`/api/portal/performance?${query.toString()}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load performance data.");
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [period, serviceType, operatorId, isAdmin]);

  useEffect(() => { void loadData(); }, [loadData]);

  const change = data?.overview.change;
  const hasData = Boolean(data && data.overview.assessments > 0);

  return <div className="my-4 space-y-7 my-4">
    <PerformanceHeader isAdmin={isAdmin} period={period} serviceType={serviceType} operatorId={operatorId}
      data={data} loading={loading} onPeriodChange={setPeriod} onServiceTypeChange={setServiceType}
      onOperatorChange={setOperatorId} onRefresh={() => void loadData()} />

    {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Average performance" value={hasData ? `${data!.overview.average.toFixed(1)}%` : "—"} detail="Approved assessments" icon={Target} accent="bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300" />
      <MetricCard label="Assessments analysed" value={String(data?.overview.assessments ?? "—")} detail="Within selected period" icon={Activity} accent="bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300" />
      <MetricCard label={isAdmin ? "Operators assessed" : "Your rating"}
        value={isAdmin ? String(data?.overview.operators ?? "—") : hasData ? `${data!.operatorComparison[0]?.average.toFixed(1) ?? "—"}%` : "—"}
        detail={isAdmin ? "With approved assessments" : "Average technical score"} icon={isAdmin ? Users : Award}
        accent="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300" />
      <MetricCard label="Change vs previous period"
        value={change === null || change === undefined ? "—" : `${change > 0 ? "+" : ""}${change.toFixed(1)}%`}
        detail={change === null || change === undefined ? "Not enough comparison data" : change >= 0 ? "Improvement" : "Decline"}
        icon={change !== null && change !== undefined && change < 0 ? ArrowDownRight : ArrowUpRight}
        accent="bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300" />
    </div>

    {loading && !data ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 dark:border-white/[0.07] dark:bg-[#111a29] dark:text-slate-400">Preparing performance analysis…</div>
      : !hasData ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-white/10 dark:bg-[#111a29]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300"><BarChart3 size={22} /></div>
        <h2 className="font-semibold text-slate-900 dark:text-white">No approved assessment data yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">Performance charts will appear when technical assessments have been approved. Drafts and assessments awaiting review are not included in performance scores.</p>
      </div> : <PerformanceVisuals data={data!} isAdmin={isAdmin} operatorId={operatorId} />}

    <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs leading-5 text-blue-800 dark:border-blue-400/15 dark:bg-blue-500/[0.06] dark:text-blue-200">
      <CalendarDays size={15} className="mt-0.5 shrink-0" />
      <p>Analytics use approved camera technical assessments only. Scores are based on the assessment percentage stored in the database; criteria analysis uses the recorded 1–5 criterion scores.</p>
    </div>
  </div>;
}
