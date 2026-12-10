"use client";
import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Award,
  CalendarDays,
  Camera,
  CheckCircle2,
  CircleHelp,
  Clock3,
  ClipboardCheck,
  FileCheck2,
  Gauge,
  RefreshCw,
  Target,
  TrendingUp,
} from "lucide-react";
import type { AnalyticsPayload } from "@/types/analytics";
import AnalyticsHeader from "./Header";
import AnalyticsTab, { type AnalyticsTabKey } from "./Tab";
import TeamInsights from "./TeamInsights";
import { card, EmptyChart, SectionHeading, MetricCard, formatDuration, scoreTone } from "./AnalyticsUI";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

type RangeKey = "90D" | "180D" | "365D" | "ALL";

const palette = [
  "#00A3E0",
  "#0B2265",
  "#FFC72C",
  "#00A859",
  "#E87722",
];

const BAND_ORDER = [
  "Excellent",
  "Very Good",
  "Good",
  "Fair",
  "Needs Improvement",
];

const bandColors: Record<string, string> = {
  Excellent: "#00A859",
  "Very Good": "#00A3E0",
  Good: "#FFC72C",
  Fair: "#E87722",
  "Needs Improvement": "#E05260",
};

export default function AnalyticsDashboard() {
  const [payload, setPayload] =
    useState<AnalyticsPayload | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [range, setRange] = useState<RangeKey>("365D");
  const [serviceFilter, setServiceFilter] = useState("ALL");

  const [activeTab, setActiveTab] =
    useState<AnalyticsTabKey>("overview");

  // Fetch analytics
  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const query = new URLSearchParams({
        range,
        service: serviceFilter,
      });

      const response = await fetch(
        `/api/analytics?${query.toString()}`,
        {
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to load analytics."
        );
      }

      setPayload(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [range, serviceFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  // Performance trend chart
  const trendOptions: ApexOptions = {
    chart: {
      type: "area",
      toolbar: { show: false },
      fontFamily: "inherit",
      foreColor: "#8492A6",
      zoom: { enabled: false },
    },
    colors: ["#00A3E0"],
    dataLabels: { enabled: false },
    stroke: {
      curve: "smooth",
      width: 3,
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.24,
        opacityTo: 0.02,
        stops: [0, 90, 100],
      },
    },
    markers: {
      size: 4,
      strokeWidth: 0,
      hover: { size: 6 },
    },
    xaxis: {
      categories: payload?.trend.map((item) => item.label) ?? [],
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 4,
      labels: {
        formatter: (value) =>
          value == null
            ? "—"
            : `${Number(value).toFixed(1)}%`,
      },
    },
    grid: {
      borderColor: "var(--border)",
      strokeDashArray: 4,
    },
    annotations: {
      yaxis: [
        {
          y: 70,
          borderColor: "#00A859",
          strokeDashArray: 4,
          label: {
            text: "Good · 70%",
            style: {
              background: "#00A859",
              color: "#fff",
              fontSize: "10px",
            },
          },
        },
      ],
    },
    tooltip: {
      y: {
        formatter: (value) =>
          value == null
            ? "—"
            : `${Number(value).toFixed(1)}%`,
      },
    },
  };

  // Camera position comparison chart
  const cameraOptions: ApexOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
      fontFamily: "inherit",
      foreColor: "#8492A6",
    },
    colors: ["#00A3E0"],
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 6,
        barHeight: "48%",
        distributed: true,
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (value) =>
        value == null
          ? "—"
          : `${Number(value).toFixed(1)}%`,
      style: {
        fontSize: "11px",
        colors: ["#fff"],
      },
    },
    xaxis: {
      categories: payload?.cameras.map((item) => item.label) ?? [],
      min: 0,
      max: 100,
      labels: {
        formatter: (value) => `${value}%`,
      },
    },
    yaxis: {
      labels: {
        style: { fontSize: "11px" },
      },
    },
    grid: {
      borderColor: "var(--border)",
      strokeDashArray: 4,
    },
    tooltip: {
      y: {
        formatter: (value) =>
          value == null
            ? "—"
            : `${Number(value).toFixed(1)}% average`,
      },
    },
    legend: { show: false },
  };

  // Rating distribution chart
  const ratingOptions: ApexOptions = {
    chart: {
      type: "donut",
      fontFamily: "inherit",
      foreColor: "#8492A6",
    },
    labels:
      payload?.ratingDistribution.map((item) => item.label) ?? [],
    colors: BAND_ORDER.map((band) => bandColors[band]),
    stroke: {
      width: 3,
      colors: ["var(--card)"],
    },
    dataLabels: { enabled: false },
    legend: {
      position: "bottom",
      fontSize: "11px",
      markers: { size: 5 },
      itemMargin: {
        horizontal: 8,
        vertical: 4,
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: "72%",
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "11px",
            },
            value: {
              show: true,
              fontSize: "22px",
              fontWeight: 700,
            },
            total: {
              show: true,
              label: "Assessments",
              formatter: (chart) =>
                String(
                  chart.globals.seriesTotals.reduce(
                    (total: number, value: number) =>
                      total + value,
                    0
                  )
                ),
            },
          },
        },
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value} assessments`,
      },
    },
  };

  // Technical criteria chart
  const criteriaOptions: ApexOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
      fontFamily: "inherit",
      foreColor: "#8492A6",
    },
    colors: ["#00A859"],
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 5,
        barHeight: "58%",
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (value) =>
        value == null
          ? "—"
          : `${Number(value).toFixed(1)}%`,
      style: { fontSize: "10px" },
    },
    xaxis: {
      min: 0,
      max: 100,
      tickAmount: 5,
      labels: {
        formatter: (value) => `${value}%`,
      },
    },
    yaxis: {
      labels: {
        maxWidth: 120,
        style: { fontSize: "11px" },
      },
    },
    grid: {
      borderColor: "var(--border)",
      strokeDashArray: 4,
    },
    tooltip: {
      y: {
        formatter: (value) =>
          value == null
            ? "—"
            : `${Number(value).toFixed(1)}% of available score`,
      },
    },
  };

  // Checklist compliance chart
  const complianceOptions: ApexOptions = {
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
      fontFamily: "inherit",
      foreColor: "#8492A6",
    },
    colors: ["#00A859", "#E05260"],
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 5,
        barHeight: "52%",
      },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories:
        payload?.checklist.byService.map((item) => item.label) ?? [],
      labels: {
        formatter: (value) => `${value}`,
      },
    },
    grid: {
      borderColor: "var(--border)",
      strokeDashArray: 4,
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      fontSize: "11px",
    },
    tooltip: {
      y: {
        formatter: (value) => `${value} checklist items`,
      },
    },
  };

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-3xl bg-muted" />

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl bg-muted"
            />
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-2xl bg-muted"
            />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div
        className={`${card} flex flex-col items-center p-10 text-center`}
      >
        <AlertTriangle
          className="mb-3 text-rose-500"
          size={28}
        />

        <h2 className="font-semibold text-foreground">
          Analytics could not be loaded
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          {error}
        </p>

        <button
          onClick={() => void load()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  if (!payload) return null;

  const hasAssessments =
    payload.summary.approvedAssessments > 0;

  const latestTrend = payload.trend.at(-1);
  const previousTrend = payload.trend.at(-2);

  const trendDelta =
    latestTrend && previousTrend
      ? latestTrend.average - previousTrend.average
      : null;

  return (
    <main className="space-y-7 pb-10">
      {/* Analytics Header */}
      <AnalyticsHeader
        range={range}
        setRange={setRange}
        serviceFilter={serviceFilter}
        setServiceFilter={setServiceFilter}
        onRefresh={() => void load()}
      />

      {/* Analytics Tabs */}
      <AnalyticsTab
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* KPI row */}
      <section className="my-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          label="Team average"
          value={
            payload.summary.teamAverage === null
              ? "—"
              : `${payload.summary.teamAverage.toFixed(1)}%`
          }
          note="Across approved camera assessments"
          icon={Gauge}
          tone="blue"
        />

        <MetricCard
          label="Approved assessments"
          value={String(payload.summary.approvedAssessments)}
          note={`${payload.summary.operatorsAssessed} operators represented`}
          icon={FileCheck2}
          tone="green"
        />

        <MetricCard
          label="Good rating or above"
          value={
            payload.summary.goodOrAboveRate === null
              ? "—"
              : `${payload.summary.goodOrAboveRate.toFixed(0)}%`
          }
          note={`${payload.summary.goodOrAbove} assessments at 70%+`}
          icon={Award}
          tone="gold"
        />

        <MetricCard
          label="Checklist compliance"
          value={
            payload.summary.checklistCompliance === null
              ? "—"
              : `${payload.summary.checklistCompliance.toFixed(0)}%`
          }
          note={`${payload.summary.checklistSubmissions} approved submissions`}
          icon={ClipboardCheck}
          tone="navy"
        />
      </section>

      {/* ================================================== */}
      {/* OVERVIEW TAB                                       */}
      {/* ================================================== */}

      {activeTab === "overview" && (
        <div className="space-y-7">
          {/* Performance trend and rating distribution */}
          <section className="my-4 grid gap-5 xl:grid-cols-[1.55fr_.85fr]">
            <div className={`${card} p-4 sm:p-6`}>
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <SectionHeading
                    title="Performance over time"
                    description="Monthly average score from approved technical assessments. The 70% line marks the Good threshold."
                    icon={TrendingUp}
                  />
                </div>

                {trendDelta !== null && (
                  <span
                    className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      trendDelta >= 0
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-rose-500/10 text-rose-600"
                    }`}
                  >
                    {trendDelta >= 0 ? (
                      <ArrowUpRight size={13} />
                    ) : (
                      <ArrowDownRight size={13} />
                    )}

                    {Math.abs(trendDelta).toFixed(1)} pts latest month
                  </span>
                )}
              </div>

              {payload.trend.length ? (
                <Chart
                  options={trendOptions}
                  series={[
                    {
                      name: "Average score",
                      data: payload.trend.map(
                        (item) => item.average
                      ),
                    },
                  ]}
                  type="area"
                  height={300}
                  width="100%"
                />
              ) : (
                <EmptyChart
                  title="Your trend line is waiting"
                  detail="Approved camera assessments will create a month-by-month performance picture here."
                />
              )}

              <div className="mt-2 flex flex-wrap gap-4 border-t border-border pt-4 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-2">
                  <i className="h-2 w-2 rounded-full bg-sky-500" />
                  Average assessment score
                </span>

                <span className="flex items-center gap-2">
                  <i className="h-2 w-2 border-t-2 border-dashed border-emerald-500" />
                  Good benchmark · 70%
                </span>
              </div>
            </div>

            <div className={`${card} p-4 sm:p-6`}>
              <SectionHeading
                title="Rating distribution"
                description="How approved assessments are spread across the five performance bands."
                icon={Award}
              />

              {hasAssessments ? (
                <Chart
                  options={ratingOptions}
                  series={payload.ratingDistribution.map(
                    (item) => item.value
                  )}
                  type="donut"
                  height={275}
                  width="100%"
                />
              ) : (
                <EmptyChart
                  title="No approved ratings yet"
                  detail="Once reviews are approved, this chart will show the team's rating mix."
                />
              )}

              <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2">
                {payload.ratingDistribution.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                      <i
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{
                          background: bandColors[item.label],
                        }}
                      />

                      <span className="truncate">
                        {item.label}
                      </span>
                    </span>

                    <b className="text-foreground">
                      {item.value}
                    </b>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Camera comparison and service activity */}
          <section className="my-4 grid gap-5 xl:grid-cols-2">
            <div className={`${card} p-4 sm:p-6`}>
              <SectionHeading
                title="Camera position comparison"
                description="Average approved score by camera position, with assessment volume for context."
                icon={Camera}
              />

              {payload.cameras.length ? (
                <Chart
                  options={cameraOptions}
                  series={[
                    {
                      name: "Average score",
                      data: payload.cameras.map(
                        (item) => item.average
                      ),
                    },
                  ]}
                  type="bar"
                  height={260}
                  width="100%"
                />
              ) : (
                <EmptyChart
                  title="Camera comparisons will appear here"
                  detail="No approved camera-position assessments are available yet."
                />
              )}

              <div className="mt-3 grid grid-cols-2 gap-2">
                {payload.cameras.map((camera) => (
                  <div
                    key={camera.key}
                    className="rounded-xl bg-muted/40 p-3"
                  >
                    <p className="text-xs font-semibold text-foreground">
                      {camera.label}
                    </p>

                    <p className="mt-1 text-lg font-bold text-primary">
                      {camera.average.toFixed(1)}%
                    </p>

                    <p className="text-[10px] text-muted-foreground">
                      {camera.count} assessments ·{" "}
                      {formatDuration(camera.minutes)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className={`${card} p-4 sm:p-6`}>
              <SectionHeading
                title="Service activity"
                description="Completed service occurrences represented in the historical records."
                icon={CalendarDays}
              />

              {payload.serviceBreakdown.length ? (
                <div className="space-y-4 pt-2">
                  {payload.serviceBreakdown.map(
                    (item, index) => {
                      const max = Math.max(
                        ...payload.serviceBreakdown.map(
                          (entry) => entry.value
                        ),
                        1
                      );

                      return (
                        <div key={item.label}>
                          <div className="mb-2 flex items-center justify-between text-xs">
                            <span className="font-medium text-foreground">
                              {item.label}
                            </span>

                            <span className="tabular-nums text-muted-foreground">
                              {item.value} services
                            </span>
                          </div>

                          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${(item.value / max) * 100}%`,
                                background:
                                  palette[index % palette.length],
                              }}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              ) : (
                <EmptyChart
                  title="No completed services found"
                  detail="Completed service occurrences will populate this section."
                />
              )}

              <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-sky-500/10 p-2 text-sky-600">
                    <Activity size={16} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      A note on interpretation
                    </p>

                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      Service counts describe completed occurrences,
                      while performance averages are based only on
                      approved camera assessments. The two totals are
                      not expected to match.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Technical criteria */}
          <section className={`${card} p-4 sm:p-6`}>
            <SectionHeading
              title="What is shaping image quality?"
              description="Average score by technical criterion. Use this to spot team-wide strengths and the skills that deserve more practice."
              icon={Target}
            />

            {payload.criteria.length ? (
              <div className="grid gap-5 lg:grid-cols-[1.35fr_.65fr]">
                <Chart
                  options={criteriaOptions}
                  series={[
                    {
                      name: "Criterion score",
                      data: payload.criteria.map(
                        (item) => item.average
                      ),
                    },
                  ]}
                  type="bar"
                  height={300}
                  width="100%"
                />

                <div className="space-y-3">
                  {payload.criteria
                    .slice()
                    .sort((a, b) => a.average - b.average)
                    .slice(0, 3)
                    .map((criterion, index) => (
                      <div
                        key={criterion.label}
                        className="rounded-xl border border-border p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-foreground">
                            {criterion.label}
                          </p>

                          <span
                            className={`text-sm font-bold ${scoreTone(
                              criterion.average
                            )}`}
                          >
                            {criterion.average.toFixed(0)}%
                          </span>
                        </div>

                        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                          {index === 0
                            ? "Highest-priority development opportunity based on the current average."
                            : "A useful area to reinforce through practice and peer feedback."}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              <EmptyChart
                title="Criterion insights need approved reviews"
                detail="Once assessment criteria are approved, this section will reveal strengths and development opportunities."
              />
            )}
          </section>
        </div>
      )}

      {/* ================================================== */}
      {/* PEOPLE & DEVELOPMENT TAB                           */}
      {/* ================================================== */}

      {activeTab === "operators" && (
        <TeamInsights payload={payload} />
      )}

      {/* ================================================== */}
      {/* PRODUCTION & READINESS TAB                         */}
      {/* ================================================== */}

      {activeTab === "production" && (
        <div className="space-y-7">
          {/* Production KPI cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Completed services"
              value={String(payload.summary.completedServices)}
              note="Occurrences marked completed"
              icon={CalendarDays}
            />

            <MetricCard
              label="Camera time recorded"
              value={formatDuration(
                payload.summary.totalOnCameraMinutes
              )}
              note="Combined time from approved assessments"
              icon={Clock3}
              tone="gold"
            />

            <MetricCard
              label="Report coverage"
              value={`${payload.summary.reportCoverage.toFixed(0)}%`}
              note="Completed occurrences with approved reports"
              icon={FileCheck2}
              tone="green"
            />

            <MetricCard
              label="Checklist coverage"
              value={`${payload.checklist.occurrenceCoverage.toFixed(0)}%`}
              note="Completed occurrences with approved checklist submissions"
              icon={ClipboardCheck}
              tone="navy"
            />
          </section>

          {/* Checklist compliance and completion */}
          <section className="grid gap-5 xl:grid-cols-2">
            <div className={`${card} p-4 sm:p-6`}>
              <SectionHeading
                title="Checklist compliance by service"
                description="Completed and missed checklist items from approved submissions. Not-applicable items are excluded from the compliance denominator."
                icon={ClipboardCheck}
              />

              {payload.checklist.byService.length ? (
                <Chart
                  options={complianceOptions}
                  series={[
                    {
                      name: "Completed",
                      data: payload.checklist.byService.map(
                        (item) => item.completed
                      ),
                    },
                    {
                      name: "Not completed",
                      data: payload.checklist.byService.map(
                        (item) => item.missed
                      ),
                    },
                  ]}
                  type="bar"
                  height={280}
                  width="100%"
                />
              ) : (
                <EmptyChart
                  title="Checklist data is not available yet"
                  detail="Approved checklist submissions will populate service-level compliance."
                />
              )}

              <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-2">
                  <i className="h-2 w-2 rounded-full bg-emerald-500" />
                  Completed
                </span>

                <span className="flex items-center gap-2">
                  <i className="h-2 w-2 rounded-full bg-rose-500" />
                  Not completed
                </span>
              </div>
            </div>

            <div className={`${card} p-4 sm:p-6`}>
              <SectionHeading
                title="Checklist completion"
                description="A roll-up of approved checklist item outcomes across the selected service history."
                icon={CheckCircle2}
              />

              {payload.checklist.compliance !== null ? (
                <div className="flex min-h-[240px] flex-col items-center justify-center">
                  <div
                    className="relative flex h-44 w-44 items-center justify-center rounded-full"
                    style={{
                      background: `conic-gradient(#00A859 ${payload.checklist.compliance}%, var(--muted) 0)`,
                    }}
                  >
                    <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-card">
                      <span className="text-3xl font-bold tracking-tight text-foreground">
                        {payload.checklist.compliance.toFixed(0)}%
                      </span>

                      <span className="mt-1 text-[10px] text-muted-foreground">
                        compliance
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 grid w-full grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-lg font-bold text-emerald-600">
                        {payload.checklist.completed}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Completed
                      </p>
                    </div>

                    <div>
                      <p className="text-lg font-bold text-rose-600">
                        {payload.checklist.missed}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Missed
                      </p>
                    </div>

                    <div>
                      <p className="text-lg font-bold text-muted-foreground">
                        {payload.checklist.notApplicable}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        N/A
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <EmptyChart
                  title="No approved checklist outcomes"
                  detail="The compliance gauge will appear when reviewed checklist submissions are available."
                />
              )}
            </div>
          </section>

          {/* Checklist items needing attention */}
          <section className={`${card} p-4 sm:p-6`}>
            <SectionHeading
              title="Checklist items needing attention"
              description="Items with the lowest completion rate across approved checklist submissions. Use these as prompts for better preparation and follow-through."
              icon={AlertTriangle}
            />

            {payload.checklist.itemsNeedingAttention.length ? (
              <div className="space-y-4">
                {payload.checklist.itemsNeedingAttention.map(
                  (item) => (
                    <div key={item.label}>
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-foreground">
                            {item.label}
                          </p>

                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {item.missed} missed of{" "}
                            {item.completed + item.missed} applicable
                            records
                          </p>
                        </div>

                        <span
                          className={`text-xs font-bold ${scoreTone(
                            item.rate
                          )}`}
                        >
                          {item.rate.toFixed(0)}% complete
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{
                            width: `${item.rate}%`,
                          }}
                        />
                      </div>
                    </div>
                  )
                )}
              </div>
            ) : (
              <EmptyChart
                title="No checklist gaps identified"
                detail="There are no approved checklist item records to assess yet."
              />
            )}
          </section>

          {/* Operational signals */}
          <section className={`${card} p-4 sm:p-6`}>
            <SectionHeading
              title="Operational signals"
              description="A quick reading of the wider production record, with each measure tied to an actual database source."
              icon={Activity}
            />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-xl bg-muted/30 p-4">
                <p className="text-xs font-semibold text-foreground">
                  Team capacity
                </p>

                <p className="mt-2 text-2xl font-bold text-foreground">
                  {payload.summary.teamMembers}
                </p>

                <p className="mt-1 text-[11px] text-muted-foreground">
                  Registered admins and members
                </p>
              </div>

              <div className="rounded-xl bg-muted/30 p-4">
                <p className="text-xs font-semibold text-foreground">
                  Operators assessed
                </p>

                <p className="mt-2 text-2xl font-bold text-foreground">
                  {payload.summary.operatorsAssessed}
                </p>

                <p className="mt-1 text-[11px] text-muted-foreground">
                  Distinct people with approved technical reviews
                </p>
              </div>

              <div className="rounded-xl bg-muted/30 p-4">
                <p className="text-xs font-semibold text-foreground">
                  Approved checklists
                </p>

                <p className="mt-2 text-2xl font-bold text-foreground">
                  {payload.checklist.submissions}
                </p>

                <p className="mt-1 text-[11px] text-muted-foreground">
                  Reviewed submissions included in compliance
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================================================== */}
      {/* DATA QUALITY AND METHODOLOGY                       */}
      {/* ================================================== */}

      <section className="mt-4 rounded-2xl border border-sky-500/20 bg-sky-500/[.045] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-sky-500/10 p-2 text-sky-600">
            <CircleHelp size={18} />
          </span>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground">
              How to read these insights
            </h3>

            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Official analytics include approved camera technical
              assessments and approved checklist submissions only.
              Drafts, pending reviews and rejected records are excluded
              so the figures remain suitable for team-wide evaluation.
              Service trends are grouped by the service occurrence date,
              not the date an assessment was entered. Checklist items
              marked Not Applicable are excluded from the compliance
              rate.
            </p>

            <p className="mt-2 text-[10px] text-muted-foreground">
              Last refreshed:{" "}
              {new Date(payload.generatedAt).toLocaleString("en-GB", {
                dateStyle: "medium",
                timeStyle: "short",
              })}{" "}
              · Africa/Lagos
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
