"use client";
import type { AnalyticsPeriod, AnalyticsServiceFilter, AnalyticsServiceType } from "@/types/dashboard-analytics";

interface AnalyticsFiltersProps {
  period: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
  service?: AnalyticsServiceFilter;
  onServiceChange?: (service: AnalyticsServiceFilter) => void;
  showService?: boolean;
}

const services: {
  value: AnalyticsServiceType;
  label: string;
}[] = [
  { value: "BUSINESS", label: "Business Service" },
  { value: "CELEBRATION", label: "Celebration Service" },
  { value: "MC_LIVE", label: "MC Live" },
  { value: "WOW", label: "WOW" },
  { value: "SPECIAL_PROGRAMME", label: "Special Programme" },
];

const selectClass =
  "h-10 rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground outline-none transition focus:border-[#00A3E0] focus:ring-2 focus:ring-[#00A3E0]/15";

export function AnalyticsFilters({
  period,
  onPeriodChange,
  service = "ALL",
  onServiceChange,
  showService = false,
}: AnalyticsFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {showService && onServiceChange && (
        <select
          aria-label="Filter by service"
          value={service}
          onChange={(event) =>
            onServiceChange(
              event.target.value as AnalyticsServiceFilter
            )
          }
          className={`${selectClass} min-w-[165px]`}
        >
          <option value="ALL">All services</option>
          {services.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      )}

      <select
        aria-label="Select reporting period"
        value={period}
        onChange={(event) =>
          onPeriodChange(event.target.value as AnalyticsPeriod)
        }
        className={selectClass}
      >
        <option value="WEEKLY">Weekly</option>
        <option value="MONTHLY">Monthly</option>
      </select>
    </div>
  );
}

export function getServiceLabel(service: AnalyticsServiceType) {
  const labels: Record<AnalyticsServiceType, string> = {
    BUSINESS: "Business",
    CELEBRATION: "Celebration",
    MC_LIVE: "MC Live",
    WOW: "WOW",
    SPECIAL_PROGRAMME: "Special Programme"
  };

  return labels[service];
}