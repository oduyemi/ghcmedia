
"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Target,
  Users,
} from "lucide-react";

import CardBox from "../../shared/CardBox";
import { AnalyticsFilters } from "./Filters";

import type {
  AnalyticsPeriod,
  AnalyticsRole,
  OperatorOption,
  OperatorPerformanceRow,
} from "@/types/dashboard-analytics";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

interface OperatorPerformanceProps {
  role: AnalyticsRole;
  currentUserId: string;
}

const ratingStyles: Record<string, string> = {
  Excellent: "bg-[#00A859]/10 text-[#00A859]",
  "Very Good": "bg-[#00A3E0]/10 text-[#0085B8]",
  Good: "bg-[#FFC72C]/15 text-[#A16207]",
  Fair: "bg-[#E87722]/10 text-[#C45B12]",
  "Needs Improvement": "bg-red-500/10 text-red-600",
};

function formatPercentage(value: number | null | undefined) {
  return value == null ? "—" : `${value.toFixed(1)}%`;
}

export default function OperatorPerformance({
  role,
  currentUserId,
}: OperatorPerformanceProps) {
  const [period, setPeriod] = useState<AnalyticsPeriod>("WEEKLY");
  const [selectedUserId, setSelectedUserId] = useState(currentUserId);

  const [operators, setOperators] = useState<OperatorOption[]>([]);
  const [data, setData] = useState<OperatorPerformanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch operator options and performance history.
  useEffect(() => {
    let active = true;

    async function loadPerformance() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/dashboard/operator-performance",
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to load operator performance."
          );
        }

        if (!active) return;

        const loadedOperators: OperatorOption[] =
          result.operators ?? [];

        setOperators(loadedOperators);
        setData(result.data ?? []);

        if (role === "admin") {
          setSelectedUserId((currentSelection) => {
            const selectionExists = loadedOperators.some(
              (operator) => operator.userId === currentSelection
            );

            return selectionExists
              ? currentSelection
              : loadedOperators[0]?.userId ?? "";
          });
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading operator performance."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPerformance();

    return () => {
      active = false;
    };
  }, [role]);

  const effectiveUserId =
    role === "admin" ? selectedUserId : currentUserId;

  const selectedOperator = operators.find(
    (operator) => operator.userId === effectiveUserId
  );

  // Filter the selected operator's performance by period.
  const operatorData = useMemo(
    () =>
      data
        .filter((item) => item.userId === effectiveUserId)
        .filter((item) => item.periodType === period)
        .sort(
          (a, b) =>
            new Date(a.periodStart).getTime() -
            new Date(b.periodStart).getTime()
        ),
    [data, effectiveUserId, period]
  );

  // Calculate weighted average and period-to-period change.
  const summary = useMemo(() => {
    const assessmentCount = operatorData.reduce(
      (total, item) => total + item.assessmentCount,
      0
    );

    const weightedTotal = operatorData.reduce(
      (total, item) =>
        total + item.averagePercentage * item.assessmentCount,
      0
    );

    const average =
      assessmentCount > 0 ? weightedTotal / assessmentCount : 0;

    const latest = operatorData.at(-1);
    const previous = operatorData.at(-2);

    const change =
      latest && previous
        ? latest.averagePercentage - previous.averagePercentage
        : null;

    return {
      average,
      assessmentCount,
      latest,
      previous,
      change,
    };
  }, [operatorData]);

  const latestRating = summary.latest?.ratingBand;

  const changeIsPositive =
    summary.change !== null && summary.change >= 0;

  const hasHistory = operatorData.length > 0;

  const chartOptions: ApexOptions = {
    chart: {
      id: "operator-performance",
      type: "area",
      height: 75,
      sparkline: {
        enabled: true,
      },
      fontFamily: "inherit",
      animations: {
        enabled: true,
        speed: 700,
      },
      toolbar: {
        show: false,
      },
    },
    colors: ["#00A3E0"],
    stroke: {
      curve: "smooth",
      width: 2.5,
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 0,
        inverseColors: false,
        opacityFrom: 0.2,
        opacityTo: 0.01,
        stops: [20, 100],
      },
    },
    markers: {
      size: 0,
      hover: {
        size: 5,
      },
    },
    dataLabels: {
      enabled: false,
    },
    yaxis: {
      min: 0,
      max: 100,
    },
    tooltip: {
      theme: "dark",
      fixed: {
        enabled: true,
        position: "right",
      },
      x: {
        show: true,
        formatter: (_value, opts) => {
          const index = opts?.dataPointIndex ?? -1;

          return index >= 0
            ? operatorData[index]?.periodLabel ?? ""
            : "";
        },
      },
      y: {
        title: {
          formatter: () => "Score",
        },
        formatter: (value) => formatPercentage(value),
      },
    },
  };

  const chartSeries = [
    {
      name: "Performance",
      data: operatorData.map((item) =>
        Number(item.averagePercentage.toFixed(1))
      ),
    },
  ];

  const StatIcon =
    summary.change === null
      ? Activity
      : changeIsPositive
        ? ArrowUpRight
        : ArrowDownRight;

  // Loading state.
  if (loading) {
    return (
      <CardBox className="mt-0 flex h-full min-h-[300px] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading operator performance...
        </p>
      </CardBox>
    );
  }

  // Error state.
  if (error) {
    return (
      <CardBox className="mt-0 flex h-full min-h-[300px] flex-col items-center justify-center gap-2">
        <Activity size={24} className="text-muted-foreground" />

        <p className="text-sm font-medium text-foreground">
          Unable to load operator performance
        </p>

        <p className="max-w-sm text-center text-xs text-muted-foreground">
          {error}
        </p>
      </CardBox>
    );
  }

  return (
    <CardBox className="mt-0 h-full w-full p-0">
      {/* Header */}
      <div className="px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="mb-2 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B2265] text-white">
              <Award size={19} />
            </span>

            <div className="min-w-0">
              <h5 className="card-title mb-0">
                Operator Performance
              </h5>

              <p className="mt-0.5 text-xs text-muted-foreground">
                Assessment overview
              </p>
            </div>
          </div>

          {latestRating && (
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:text-xs ${
                ratingStyles[latestRating] ??
                "bg-muted text-muted-foreground"
              }`}
            >
              {latestRating}
            </span>
          )}
        </div>

        {/* Operator and filters */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              {role === "admin" ? "Selected operator" : "My performance"}
            </p>

            <p className="mt-1 truncate text-sm font-semibold text-foreground">
              {selectedOperator?.name ??
                operatorData[0]?.operatorName ??
                (role === "member"
                  ? "My performance"
                  : "No operator selected")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {role === "admin" && (
              <select
                aria-label="Select camera operator"
                value={effectiveUserId}
                disabled={operators.length === 0}
                onChange={(event) =>
                  setSelectedUserId(event.target.value)
                }
                className="h-9 min-w-0 max-w-full rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground outline-none focus:border-[#00A3E0] focus:ring-2 focus:ring-[#00A3E0]/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {operators.length > 0 ? (
                  operators.map((operator) => (
                    <option
                      key={operator.userId}
                      value={operator.userId}
                    >
                      {operator.name}
                    </option>
                  ))
                ) : (
                  <option value="">
                    No operators available
                  </option>
                )}
              </select>
            )}

            <AnalyticsFilters
              period={period}
              onPeriodChange={setPeriod}
            />
          </div>
        </div>

        {/* Main performance figure */}
        <div className="mt-5 grid grid-cols-12 items-end gap-3">
          <div className="col-span-7 min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Average performance
            </p>

            <div className="mt-1 flex items-baseline gap-1">
              <h3 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {formatPercentage(summary.average)}
              </h3>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  summary.change === null
                    ? "bg-muted text-muted-foreground"
                    : changeIsPositive
                      ? "bg-[#00A859]/10 text-[#00A859]"
                      : "bg-[#E87722]/10 text-[#E87722]"
                }`}
              >
                <StatIcon size={14} />
              </span>

              <span
                className={`text-xs font-semibold ${
                  summary.change === null
                    ? "text-muted-foreground"
                    : changeIsPositive
                      ? "text-[#00A859]"
                      : "text-[#E87722]"
                }`}
              >
                {summary.change === null
                  ? "No comparison"
                  : `${summary.change > 0 ? "+" : ""}${summary.change.toFixed(1)}%`}
              </span>

              <span className="text-xs text-muted-foreground">
                vs previous period
              </span>
            </div>
          </div>

          <div className="col-span-5 min-w-0">
            {hasHistory ? (
              <Chart
                options={chartOptions}
                series={chartSeries}
                type="area"
                height={75}
                width="100%"
              />
            ) : (
              <div className="flex h-[75px] items-center justify-center rounded-lg bg-muted/30">
                <span className="text-[10px] text-muted-foreground">
                  No trend data
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom summary */}
      <div className="mt-5 grid grid-cols-2 divide-x divide-border border-t border-border bg-muted/20">
        <div className="px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Target size={15} className="text-[#00A3E0]" />
            <p className="text-xs">Latest score</p>
          </div>

          <p className="mt-2 text-lg font-semibold text-foreground">
            {summary.latest
              ? formatPercentage(summary.latest.averagePercentage)
              : "—"}
          </p>
        </div>

        <div className="px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users size={15} className="text-[#00A3E0]" />
            <p className="text-xs">Assessments</p>
          </div>

          <p className="mt-2 text-lg font-semibold text-foreground">
            {summary.assessmentCount}
          </p>
        </div>
      </div>

      {/* Latest assessment insights */}
      {summary.latest && (
        <div className="space-y-4 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-2">
            <CheckCircle2
              size={16}
              className="text-[#00A859]"
            />

            <h6 className="text-sm font-semibold text-foreground">
              Latest assessment insights
            </h6>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-foreground">
                Strengths
              </p>

              {summary.latest.strengths?.length ? (
                <ul className="mt-2 space-y-1.5">
                  {summary.latest.strengths.map((item, index) => (
                    <li
                      key={`${index}-${item}`}
                      className="text-xs leading-relaxed text-muted-foreground"
                    >
                      <span className="mr-1.5 text-[#00A859]">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">
                  No strengths recorded.
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-foreground">
                Improvement areas
              </p>

              {summary.latest.improvementAreas?.length ? (
                <ul className="mt-2 space-y-1.5">
                  {summary.latest.improvementAreas.map(
                    (item, index) => (
                      <li
                        key={`${index}-${item}`}
                        className="text-xs leading-relaxed text-muted-foreground"
                      >
                        <span className="mr-1.5 text-[#E87722]">•</span>
                        {item}
                      </li>
                    )
                  )}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">
                  No improvement areas recorded.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {!summary.latest && (
        <div className="border-t border-border px-5 py-5 text-center sm:px-6">
          <Activity
            size={22}
            className="mx-auto text-muted-foreground"
          />

          <p className="mt-2 text-sm font-medium text-foreground">
            No performance history available
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Approved assessments will appear here.
          </p>
        </div>
      )}

      <div className="border-t border-border px-5 py-3 sm:px-6">
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Based on approved technical assessment percentages. Operators
          with different maximum scores are compared using percentages,
          not raw totals.
        </p>
      </div>
    </CardBox>
  );
}
