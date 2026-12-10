
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import {
  Activity,
  Camera,
  Clock3,
  Users,
  TrendingUp,
} from "lucide-react";
import CardBox from "../../shared/CardBox";
import type { CameraServiceReport } from "@/types/dashboard-analytics";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

const ratingStyles: Record<string, string> = {
  Excellent: "bg-emerald-500/10 text-emerald-600",
  "Very Good": "bg-cyan-500/10 text-cyan-600",
  Good: "bg-[#FFC72C]/15 text-amber-700",
  Fair: "bg-orange-500/10 text-orange-600",
  "Needs Improvement": "bg-red-500/10 text-red-600",
};

const formatDuration = (minutes: number) => {
  const safeMinutes = Math.max(0, minutes);
  const hours = Math.floor(safeMinutes / 60);
  const remainingMinutes = safeMinutes % 60;

  return hours > 0
    ? `${hours}h ${remainingMinutes}m`
    : `${remainingMinutes}m`;
};

export default function CameraOperations() {
  const [report, setReport] = useState<CameraServiceReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadReport() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/dashboard/camera-operations",
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to load camera operations."
          );
        }

        if (active) {
          setReport(result.report ?? null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading camera operations."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReport();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <CardBox className="flex h-full min-h-[300px] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading camera operations...
        </p>
      </CardBox>
    );
  }

  if (error) {
    return (
      <CardBox className="flex h-full min-h-[300px] flex-col items-center justify-center gap-2">
        <Camera size={24} className="text-muted-foreground" />

        <p className="text-sm font-medium text-foreground">
          Unable to load camera operations
        </p>

        <p className="max-w-sm text-center text-xs text-muted-foreground">
          {error}
        </p>
      </CardBox>
    );
  }

  if (!report) {
    return (
      <CardBox className="flex h-full min-h-[300px] flex-col items-center justify-center gap-2">
        <Camera size={24} className="text-muted-foreground" />

        <p className="text-sm font-medium text-foreground">
          No camera assessments available
        </p>

        <p className="max-w-sm text-center text-xs text-muted-foreground">
          Approved camera technical assessments will appear here
          after they have been linked to a service occurrence.
        </p>
      </CardBox>
    );
  }

  const assessments = report.assessments ?? [];

  const totalMinutes = assessments.reduce(
    (total, item) => total + (item.onCameraMinutes ?? 0),
    0
  );

  const serviceDuration = report.serviceDurationMinutes ?? 0;

  const teamAverage =
    assessments.length > 0
      ? assessments.reduce(
          (total, item) => total + item.percentage,
          0
        ) / assessments.length
      : 0;

  const goodCount = assessments.filter(
    (item) =>
      item.ratingBand === "Good" ||
      item.ratingBand === "Very Good" ||
      item.ratingBand === "Excellent"
  ).length;

  const totalAssessed = assessments.length;

  const reportDate = new Date(
    `${report.serviceDate}T12:00:00`
  ).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const hasAssessments = assessments.length > 0;
  const hasCameraTime = totalMinutes > 0;

  const stats = [
    {
      label: "Team average",
      value: `${teamAverage.toFixed(1)}%`,
      icon: Activity,
      accent: "text-[#00A3E0]",
      background: "bg-[#00A3E0]/10",
    },
    {
      label: "Operators assessed",
      value: totalAssessed.toString(),
      icon: Users,
      accent: "text-[#0B2265]",
      background: "bg-[#0B2265]/10",
    },
    {
      label: "Service duration",
      value:
        serviceDuration > 0
          ? formatDuration(serviceDuration)
          : "Not recorded",
      icon: Clock3,
      accent: "text-amber-600",
      background: "bg-[#FFC72C]/15",
    },
    {
      label: "Good or above",
      value: `${goodCount}/${totalAssessed}`,
      icon: TrendingUp,
      accent: "text-emerald-600",
      background: "bg-emerald-500/10",
    },
  ];

  const performanceOptions: ApexOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
      fontFamily: "inherit",
      foreColor: "#7C8FAC",
      height: 300,
      width: "100%",
    },
    colors: ["#00A3E0"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "38%",
        borderRadius: 5,
        borderRadiusApplication: "end",
      },
    },
    dataLabels: {
      enabled: false,
    },
    legend: {
      show: false,
    },
    xaxis: {
      categories: assessments.map((item) => item.operatorName),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: {
          fontSize: "11px",
          colors: "#7C8FAC",
        },
        trim: true,
        rotate: -25,
        rotateAlways: false,
      },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 5,
      labels: {
        formatter: (value) => `${Math.round(value)}%`,
        style: {
          colors: "#7C8FAC",
          fontSize: "11px",
        },
      },
    },
    grid: {
      borderColor: "var(--border)",
      strokeDashArray: 3,
      padding: {
        left: 4,
        right: 8,
      },
    },
    annotations: {
      yaxis: [
        {
          y: 70,
          borderColor: "#00A859",
          strokeDashArray: 4,
          label: {
            text: "Good · 70%",
            position: "right",
            style: {
              background: "#00A859",
              color: "#fff",
              fontSize: "10px",
              fontWeight: 500,
            },
          },
        },
      ],
    },
    tooltip: {
      theme: "dark",
      y: {
        formatter: (value) => `${Number(value).toFixed(1)}%`,
      },
    },
  };

  const timeOptions: ApexOptions = {
    chart: {
      type: "donut",
      fontFamily: "inherit",
      foreColor: "#7C8FAC",
    },
    labels: assessments.map((item) => item.operatorName),
    colors: [
      "#0B2265",
      "#00A3E0",
      "#FFC72C",
      "#00A859",
      "#E87722",
      "#94A3B8",
    ],
    stroke: {
      width: 3,
      colors: ["var(--card)"],
    },
    dataLabels: {
      enabled: true,
      formatter: (_value, opts) => {
        const seriesIndex = opts?.seriesIndex ?? -1;
      
        const value =
          seriesIndex >= 0
            ? assessments[seriesIndex]?.onCameraMinutes ?? 0
            : 0;
      
        return totalMinutes > 0
          ? `${((value / totalMinutes) * 100).toFixed(1)}%`
          : "0%";
      },
      style: {
        fontSize: "11px",
        fontWeight: 500,
      },
    },
    legend: {
      position: "bottom",
      fontSize: "11px",
      labels: {
        colors: "#7C8FAC",
      },
      itemMargin: {
        horizontal: 8,
        vertical: 5,
      },
      markers: {
        size: 5,
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
          labels: {
            show: true,
            name: {
              show: true,
              color: "#7C8FAC",
              fontSize: "11px",
            },
            value: {
              show: true,
              color: "var(--foreground)",
              fontSize: "20px",
              fontWeight: 600,
              formatter: (value) => `${value}m`,
            },
            total: {
              show: true,
              label: "Total time",
              color: "#7C8FAC",
              formatter: () => formatDuration(totalMinutes),
            },
          },
        },
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value} minutes`,
      },
    },
  };

  const performanceSeries = [
    {
      name: "Assessment score",
      data: assessments.map((item) => item.percentage),
    },
  ];

  const timeSeries = assessments.map(
    (item) => item.onCameraMinutes ?? 0
  );

  return (
    <CardBox className="h-full w-full pb-0">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#00A3E0]/10 p-2 text-[#00A3E0]">
              <Camera size={18} />
            </span>

            <h5 className="card-title">
              Camera Operations
            </h5>
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            {report.serviceLabel} · {report.eventLabel}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-lg border border-border bg-background px-3 py-2 sm:self-auto">
          <Clock3
            size={15}
            className="text-muted-foreground"
          />

          <div>
            <p className="text-[10px] text-muted-foreground">
              Report date
            </p>
            <p className="text-xs font-semibold text-foreground">
              {reportDate}
            </p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-border bg-background p-3 sm:p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  {item.label}
                </p>

                <span
                  className={`rounded-lg p-1.5 ${item.background} ${item.accent}`}
                >
                  <Icon size={15} />
                </span>
              </div>

              <p className="mt-3 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-7 xl:grid-cols-5">
        {/* Performance chart */}
        <div className="min-w-0 xl:col-span-3">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h6 className="font-semibold text-foreground">
                Performance by operator
              </h6>

              <p className="mt-1 text-xs text-muted-foreground">
                Assessment scores against the 70% Good benchmark
              </p>
            </div>

            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-[#00A3E0]" />
              Assessment score
            </span>
          </div>

          {hasAssessments ? (
            <Chart
              options={performanceOptions}
              series={performanceSeries}
              type="bar"
              height={300}
              width="100%"
            />
          ) : (
            <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-border">
              <p className="text-sm text-muted-foreground">
                No operator assessments available.
              </p>
            </div>
          )}
        </div>

        {/* Time distribution chart */}
        <div className="min-w-0 xl:col-span-2">
          <div className="mb-3">
            <h6 className="font-semibold text-foreground">
              On-camera time
            </h6>

            <p className="mt-1 text-xs text-muted-foreground">
              Time distribution across operators
            </p>
          </div>

          {hasCameraTime ? (
            <Chart
              options={timeOptions}
              series={timeSeries}
              type="donut"
              height={300}
              width="100%"
            />
          ) : (
            <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-border">
              <p className="text-sm text-muted-foreground">
                No camera time recorded.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Assessment table */}
      <div className="mt-7 border-t border-border pt-6">
        <div className="mb-4">
          <h6 className="font-semibold text-foreground">
            Operator assessment results
          </h6>

          <p className="mt-1 text-xs text-muted-foreground">
            Individual camera assignments and assessment outcomes
          </p>
        </div>

        {hasAssessments ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="px-3 py-3 font-medium">Operator</th>
                  <th className="px-3 py-3 font-medium">Camera</th>
                  <th className="px-3 py-3 font-medium">Time</th>
                  <th className="px-3 py-3 font-medium">Score</th>
                  <th className="px-3 py-3 font-medium">Rating</th>
                </tr>
              </thead>

              <tbody>
                {assessments.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-border/70 transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-3 py-3.5 font-medium text-foreground">
                      {item.operatorName}
                    </td>

                    <td className="px-3 py-3.5 text-muted-foreground">
                      {item.cameraLabel}
                    </td>

                    <td className="px-3 py-3.5 tabular-nums text-foreground">
                      {formatDuration(item.onCameraMinutes)}
                    </td>

                    <td className="px-3 py-3.5 font-medium tabular-nums text-foreground">
                      {item.percentage.toFixed(1)}%

                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        ({item.totalScore}/{item.maximumScore})
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                          ratingStyles[item.ratingBand] ??
                          "bg-muted text-muted-foreground"
                        }`}
                      >
                        {item.ratingBand}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center">
            <Camera
              size={22}
              className="mx-auto mb-2 text-muted-foreground"
            />

            <p className="text-sm font-medium text-foreground">
              No assessments recorded
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Operator results will appear here once assessments are submitted.
            </p>
          </div>
        )}
      </div>

      <p className="mt-5 border-t border-border py-4 text-xs text-muted-foreground">
        Baseline report. Historical comparisons will become available
        as additional approved service assessments are recorded.
      </p>
    </CardBox>
  );
}