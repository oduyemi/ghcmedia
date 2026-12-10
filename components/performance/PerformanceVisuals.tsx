"use client";
import { useMemo } from "react";
import dynamic from "next/dynamic";
import { Panel } from "./PerformanceUI";
import { chartBase, formatPeriod, getRatingLabel, ratingColors, serviceLabels } from "@/constants/performance";
import type { Analytics } from "@/types/performance";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

type Props = { data: Analytics; isAdmin: boolean; operatorId: string };

export default function PerformanceVisuals({ data, isAdmin, operatorId }: Props) {
  const lineOptions = useMemo(() => ({
    ...chartBase,
    stroke: { curve: "smooth" as const, width: 3 },
    markers: { size: 4, strokeWidth: 0, hover: { size: 6 } },
    xaxis: { categories: data.trends.map(item => formatPeriod(item.date)), labels: { style: { colors: "#94a3b8" } } },
    yaxis: { min: 0, max: 100, tickAmount: 5, labels: { style: { colors: "#94a3b8" }, formatter: (value: number) => `${value}%` } },
    colors: ["#3478f6"],
    tooltip: { ...chartBase.tooltip, y: { formatter: (value: number) => `${value.toFixed(1)}%` } },
  }), [data]);

  const barOptions = useMemo(() => ({
    ...chartBase,
    plotOptions: { bar: { horizontal: true, borderRadius: 5, barHeight: "55%", distributed: false } },
    xaxis: { min: 0, max: 100, labels: { style: { colors: "#94a3b8" }, formatter: (value: string) => `${value}%` } },
    yaxis: { labels: { style: { colors: "#94a3b8" } } },
    colors: ["#14b8a6"],
    tooltip: { ...chartBase.tooltip, y: { formatter: (value: number) => `${value.toFixed(1)}%` } },
  }), []);

  const radarOptions = useMemo(() => ({
    ...chartBase,
    chart: { ...chartBase.chart, offsetY: 0 },
    xaxis: { categories: data.criteria.map(item => item.criterion), labels: { style: { colors: "#94a3b8", fontSize: "11px" } } },
    yaxis: { min: 0, max: 5, tickAmount: 5, labels: { style: { colors: "#94a3b8" } } },
    colors: ["#8b5cf6"], stroke: { width: 2 }, fill: { opacity: 0.18 }, markers: { size: 3 },
  }), [data]);

  const ratingOptions = useMemo(() => ({
    chart: { toolbar: { show: false }, fontFamily: "inherit" },
    labels: data.ratingDistribution.map(item => item.rating),
    colors: data.ratingDistribution.map(item => ratingColors[item.rating] ?? "#94a3b8"),
    legend: { position: "bottom" as const, labels: { colors: "#94a3b8" }, fontSize: "11px" },
    dataLabels: { enabled: true }, stroke: { width: 2, colors: ["transparent"] },
    tooltip: { theme: "dark" as const },
  }), [data]);

  const serviceBarOptions = {
    ...barOptions,
    plotOptions: { bar: { horizontal: false, columnWidth: "48%", borderRadius: 5 } },
    xaxis: { categories: data.services.map(item => serviceLabels[item.serviceType] ?? item.serviceType), labels: { style: { colors: "#94a3b8" } } },
    yaxis: { min: 0, max: 100, labels: { style: { colors: "#94a3b8" }, formatter: (value: number) => `${value}%` } },
  };

  const workflowRows = [
    ["Approved", data.workflow.APPROVED ?? 0, "bg-emerald-500"],
    ["Pending review", data.workflow.PENDING_REVIEW ?? 0, "bg-amber-500"],
    ["Submitted", data.workflow.SUBMITTED ?? 0, "bg-blue-500"],
    ["Draft", data.workflow.DRAFT ?? 0, "bg-slate-400"],
    ["Rejected", data.workflow.REJECTED ?? 0, "bg-rose-500"],
  ] as const;
  const workflowTotal = Object.values(data.workflow).reduce((sum, value) => sum + value, 0);

  return <>
    <div className="my-4 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
      <Panel title="Performance over time" subtitle="Average approved technical assessment score. Weekly view is used for selected date ranges; all-time view is grouped by month.">
        <Chart type="line" height={300} options={lineOptions} series={[{ name: "Average score", data: data.trends.map(item => item.average) }]} />
        <div className="mt-2 flex items-center justify-between text-xs text-slate-400"><span>{data.trends.length} reporting periods</span><span>Scale: 0–100%</span></div>
      </Panel>
      <Panel title="Rating distribution" subtitle="How approved assessments are distributed across rating bands.">
        <Chart type="donut" height={290} options={ratingOptions} series={data.ratingDistribution.map(item => item.count)} />
      </Panel>
    </div>

    {isAdmin && operatorId === "ALL" && <Panel title="Operator comparison" subtitle="Average approved technical score by camera operator.">
      {data.operatorComparison.length ? <Chart type="bar" height={Math.max(220, data.operatorComparison.length * 48)}
        options={{ ...barOptions, xaxis: { ...barOptions.xaxis, categories: data.operatorComparison.map(item => item.name) } }}
        series={[{ name: "Average score", data: data.operatorComparison.map(item => item.average) }]} />
        : <p className="py-10 text-center text-sm text-slate-500">No operator comparison data available.</p>}
    </Panel>}

    <div className="grid gap-5 xl:grid-cols-2">
      <Panel title="Technical criteria" subtitle="Average score for each camera-operation criterion, measured on a 1–5 scale.">
        {data.criteria.length ? <Chart type="radar" height={330} options={radarOptions} series={[{ name: "Average criterion score", data: data.criteria.map(item => item.average) }]} />
          : <p className="py-10 text-center text-sm text-slate-500">No criterion scores available.</p>}
      </Panel>
      <Panel title="Performance by service" subtitle="Average approved technical score grouped by service type.">
        {data.services.length ? <Chart type="bar" height={330} options={serviceBarOptions} series={[{ name: "Average score", data: data.services.map(item => item.average) }]} />
          : <p className="py-10 text-center text-sm text-slate-500">No service breakdown available.</p>}
      </Panel>
    </div>

    <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
      <Panel title={isAdmin && operatorId === "ALL" ? "Operator performance register" : "Assessment trend details"} subtitle="A concise view of the figures behind the charts.">
        {isAdmin && operatorId === "ALL" ? <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead><tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-white/[0.07]">
              <th className="pb-3 font-medium">Operator</th><th className="pb-3 text-right font-medium">Average</th><th className="pb-3 text-right font-medium">Assessments</th><th className="pb-3 text-right font-medium">Rating</th>
            </tr></thead>
            <tbody>{data.operatorComparison.map(item => <tr key={item.operatorId} className="border-b border-slate-50 last:border-0 dark:border-white/[0.05]">
              <td className="py-3 font-medium text-slate-700 dark:text-slate-200">{item.name}</td>
              <td className="py-3 text-right font-semibold text-slate-900 dark:text-white">{item.average.toFixed(1)}%</td>
              <td className="py-3 text-right text-slate-500 dark:text-slate-400">{item.assessments}</td>
              <td className="py-3 text-right text-slate-500 dark:text-slate-400">{getRatingLabel(item.average)}</td>
            </tr>)}</tbody>
          </table>
        </div> : <div className="space-y-3">
          {data.trends.slice(-8).reverse().map(item => <div key={item.date} className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3 dark:bg-white/[0.035]">
            <div><p className="text-sm font-medium text-slate-700 dark:text-slate-200">{formatPeriod(item.date)}</p><p className="mt-0.5 text-xs text-slate-400">{item.assessments} assessment{item.assessments === 1 ? "" : "s"}</p></div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.average.toFixed(1)}%</p>
          </div>)}
        </div>}
      </Panel>
      <Panel title="Assessment workflow" subtitle="All technical assessments in the selected operator scope, regardless of approval status.">
        <div className="space-y-4">{workflowRows.map(([label, count, color]) => {
          const percentage = workflowTotal ? (Number(count) / workflowTotal) * 100 : 0;
          return <div key={label}>
            <div className="mb-1.5 flex justify-between text-xs"><span className="text-slate-500 dark:text-slate-400">{label}</span><span className="font-semibold text-slate-800 dark:text-slate-200">{count}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]"><div className={`h-full rounded-full ${color}`} style={{ width: `${percentage}%` }} /></div>
          </div>;
        })}</div>
      </Panel>
    </div>
  </>;
}
