"use client";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import { CheckCircle2, ClipboardCheck, Clock3, XCircle, CircleHelp } from "lucide-react";
import CardBox from "../../shared/CardBox";
import { AnalyticsFilters } from "./Filters";
import type { AnalyticsPeriod, AnalyticsServiceFilter, ChecklistComplianceRow } from "@/types/dashboard-analytics";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

function MetricCard({
  label,
  value,
  icon: Icon,
  color,
  bg,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  bg: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3.5 transition-colors hover:bg-muted/30">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${bg} ${color}`}
        >
          <Icon size={16} />
        </span>

        <span className="text-xl font-bold tracking-tight text-foreground">
          {value}
        </span>
      </div>

      <p className="mt-3 truncate text-xs font-medium text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

export default function ChecklistCompliance() {
  const [period, setPeriod] =
    useState<AnalyticsPeriod>("WEEKLY");

  const [service, setService] =
    useState<AnalyticsServiceFilter>("ALL");

  const [data, setData] = useState<ChecklistComplianceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCompliance() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/dashboard/checklist-compliance",
          { cache: "no-store" }
        );

        const result = (await response.json()) as {
          data?: ChecklistComplianceRow[];
          error?: string;
        };

        if (!response.ok) {
          throw new Error(
            result.error ||
              "Unable to load checklist compliance data."
          );
        }

        if (!active) return;

        setData(result.data ?? []);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading checklist compliance."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCompliance();

    return () => {
      active = false;
    };
  }, []);

  const totals = useMemo(() => {
    const selected = data.filter(
      (item) =>
        item.periodType === period &&
        (service === "ALL" || item.serviceType === service)
    );

    return selected.reduce(
      (result, item) => ({
        completed: result.completed + item.completed,
        notCompleted:
          result.notCompleted + item.notCompleted,
        notApplicable:
          result.notApplicable + item.notApplicable,
        pendingReview:
          result.pendingReview + item.pendingReview,
      }),
      {
        completed: 0,
        notCompleted: 0,
        notApplicable: 0,
        pendingReview: 0,
      }
    );
  }, [data, period, service]);

  const complianceBase =
    totals.completed + totals.notCompleted;

  const compliance =
    complianceBase > 0
      ? (totals.completed / complianceBase) * 100
      : 0;

  const totalItems =
    totals.completed +
    totals.notCompleted +
    totals.notApplicable;

  const hasData = totalItems > 0;

  const chartSeries = [
    {
      name: "Completed",
      data: [totals.completed],
    },
    {
      name: "Not completed",
      data: [totals.notCompleted],
    },
    {
      name: "Not applicable",
      data: [totals.notApplicable],
    },
  ];

  const chartOptions: ApexOptions = {
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
      fontFamily: "inherit",
      animations: { enabled: true },
    },

    colors: ["#00A859", "#E87722", "#94A3B8"],

    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: "48%",
        borderRadius: 5,
        borderRadiusApplication: "end",
      },
    },

    dataLabels: {
      enabled: false,
    },

    xaxis: {
      categories: ["Checklist"],
      labels: { show: false },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },

    yaxis: {
      show: false,
    },

    grid: {
      show: false,
      padding: {
        top: -15,
        bottom: -15,
        left: -10,
        right: -10,
      },
    },

    legend: {
      show: false,
    },

    stroke: {
      width: 0,
    },

    tooltip: {
      theme: "dark",
      y: {
        formatter: (value) => `${value} items`,
      },
    },
  };

  return (
    <CardBox className="mt-0! overflow-hidden p-0!">
      <div className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00A859]/10 text-[#00A859]">
              <ClipboardCheck size={18} />
            </div>

            <div className="min-w-0">
              <h5 className="text-sm font-semibold text-foreground">
                Checklist Compliance
              </h5>

              <p className="text-xs text-muted-foreground">
                Pre-service readiness
              </p>
            </div>
          </div>

          <div className="max-w-full">
            <AnalyticsFilters
              period={period}
              onPeriodChange={setPeriod}
              service={service}
              onServiceChange={setService}
              showService
            />
          </div>
        </div>

        {loading ? (
          <div className="mt-5 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-border">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-muted border-t-[#00A859]" />

            <p className="mt-3 text-xs text-muted-foreground">
              Loading checklist compliance...
            </p>
          </div>
        ) : error ? (
          <div className="mt-5 flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 text-center">
            <ClipboardCheck
              size={24}
              className="text-muted-foreground"
            />

            <p className="mt-2 text-sm font-medium text-foreground">
              Unable to load compliance data
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {error}
            </p>
          </div>
        ) : (
          <>
            {/* Compliance score */}
            <div className="mt-5 rounded-xl border border-border bg-muted/20 p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    Overall compliance
                  </p>

                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold tracking-tight text-foreground">
                      {compliance.toFixed(1)}
                    </span>

                    <span className="text-lg font-semibold text-muted-foreground">
                      %
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {totals.completed} of {complianceBase} applicable
                    items completed
                  </p>
                </div>

                {/* Circular progress */}
                <div
                  className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#00A859 ${
                      compliance * 3.6
                    }deg, var(--border) 0deg)`,
                  }}
                >
                  <div className="absolute inset-[6px] flex flex-col items-center justify-center rounded-full bg-card">
                    <CheckCircle2
                      size={19}
                      className="text-[#00A859]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-[11px] text-muted-foreground">
                  <span>Completion progress</span>

                  <span className="font-semibold text-foreground">
                    {compliance.toFixed(1)}%
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-[#00A859] transition-all duration-700"
                    style={{ width: `${compliance}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Metrics */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <MetricCard
                label="Completed"
                value={totals.completed}
                icon={CheckCircle2}
                color="text-[#00A859]"
                bg="bg-[#00A859]/10"
              />

              <MetricCard
                label="Not completed"
                value={totals.notCompleted}
                icon={XCircle}
                color="text-[#E87722]"
                bg="bg-[#E87722]/10"
              />

              <MetricCard
                label="Pending review"
                value={totals.pendingReview}
                icon={Clock3}
                color="text-[#B7791F]"
                bg="bg-[#FFC72C]/15"
              />
            </div>

            {/* Checklist breakdown */}
            <div className="mt-5 border-t border-border pt-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h6 className="text-sm font-semibold text-foreground">
                    Checklist breakdown
                  </h6>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Distribution of checklist outcomes
                  </p>
                </div>

                <span className="text-xs text-muted-foreground">
                  {totalItems} items
                </span>
              </div>

              {hasData ? (
                <>
                  <div className="mt-4">
                    <Chart
                      options={chartOptions}
                      series={chartSeries}
                      type="bar"
                      height={65}
                      width="100%"
                    />
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {[
                      {
                        label: "Completed",
                        value: totals.completed,
                        color: "#00A859",
                      },
                      {
                        label: "Incomplete",
                        value: totals.notCompleted,
                        color: "#E87722",
                      },
                      {
                        label: "Not applicable",
                        value: totals.notApplicable,
                        color: "#94A3B8",
                      },
                    ].map((item) => (
                      <div key={item.label} className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{
                              backgroundColor: item.color,
                            }}
                          />

                          <span className="truncate text-[10px] text-muted-foreground">
                            {item.label}
                          </span>
                        </div>

                        <p className="mt-1 pl-3.5 text-sm font-semibold text-foreground">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="mt-4 flex min-h-[100px] flex-col items-center justify-center rounded-xl border border-dashed border-border">
                  <ClipboardCheck
                    size={24}
                    className="text-muted-foreground"
                  />

                  <p className="mt-2 text-xs text-muted-foreground">
                    No checklist data available for this period
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-5 flex items-start gap-2 border-t border-border pt-4">
              <CircleHelp
                size={15}
                className="mt-0.5 shrink-0 text-muted-foreground"
              />

              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Compliance excludes not applicable items and pending
                reviews. Calculated as completed ÷ (completed + not
                completed).
              </p>
            </div>
          </>
        )}
      </div>
    </CardBox>
  );
}
