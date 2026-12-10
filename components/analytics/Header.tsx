
"use client";

import {
  CalendarDays,
  ChevronDown,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

type RangeKey = "90D" | "180D" | "365D" | "ALL";

const RANGE_OPTIONS: { label: string; value: RangeKey }[] = [
  { label: "Last 90 days", value: "90D" },
  { label: "6 months", value: "180D" },
  { label: "12 months", value: "365D" },
  { label: "All time", value: "ALL" },
];

const serviceOptions = [
  { value: "ALL", label: "All services" },
  { value: "BUSINESS", label: "Business" },
  { value: "CELEBRATION", label: "Celebration" },
  { value: "MC_LIVE", label: "MC Live" },
  { value: "WOW", label: "WOW" },
  { value: "SPECIAL_PROGRAMME", label: "Special Programme" },
];

interface AnalyticsHeaderProps {
  range: RangeKey;
  setRange: (value: RangeKey) => void;
  serviceFilter: string;
  setServiceFilter: (value: string) => void;
  onRefresh: () => void;
}

export default function AnalyticsHeader({
  range,
  setRange,
  serviceFilter,
  setServiceFilter,
  onRefresh,
}: AnalyticsHeaderProps) {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#081B3B] px-5 py-7 text-white shadow-lg sm:px-8 sm:py-9">
        <div className="absolute -right-16 -top-28 -z-10 h-80 w-80 rounded-full border-[42px] border-white/[.045]" />
        <div className="absolute -bottom-32 right-[22%] -z-10 h-64 w-64 rounded-full bg-[#00A3E0]/15 blur-3xl" />

        <div className="grid items-center gap-7 lg:grid-cols-[1.35fr_.65fr]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-sky-200">
              Media team intelligence
            </div>

            <h1 className="max-w-2xl text-2xl font-bold leading-tight tracking-tight text-gray-300 dark:text-white sm:text-3xl lg:text-[38px]">
              Service Analytics
              <span className="text-[#41B6E6]">.</span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-[15px]">
              A clearer picture of how we serve, what is working well, and
              where focused improvement can make the biggest difference.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-slate-200">
                <ShieldCheck size={14} className="text-emerald-300" />
                Approved records only
              </span>

              <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-slate-200">
                <CalendarDays size={14} className="text-sky-300" />
                Africa/Lagos
              </span>
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-[310px] lg:block">
            <svg
              viewBox="0 0 320 220"
              className="w-full"
              role="img"
              aria-label="Illustration of a media production camera and performance analytics"
            >
              <defs>
                <linearGradient id="analyticsGlow" x1="0" x2="1">
                  <stop offset="0" stopColor="#00A3E0" />
                  <stop offset="1" stopColor="#FFC72C" />
                </linearGradient>
              </defs>

              <circle cx="166" cy="108" r="92" fill="#fff" opacity=".045" />
              <circle
                cx="166"
                cy="108"
                r="70"
                fill="none"
                stroke="#fff"
                opacity=".12"
                strokeDasharray="4 7"
              />
              <rect
                x="66"
                y="72"
                width="154"
                height="94"
                rx="18"
                fill="#122D54"
                stroke="#5D85B4"
                strokeWidth="2"
              />
              <rect
                x="82"
                y="58"
                width="45"
                height="18"
                rx="6"
                fill="#21456E"
              />
              <path
                d="M220 92h32l22 21v12l-22 20h-32z"
                fill="#21456E"
                stroke="#5D85B4"
                strokeWidth="2"
              />
              <circle
                cx="156"
                cy="119"
                r="37"
                fill="#07152D"
                stroke="url(#analyticsGlow)"
                strokeWidth="5"
              />
              <circle
                cx="156"
                cy="119"
                r="23"
                fill="#0D345B"
                stroke="#41B6E6"
                strokeWidth="2"
              />
              <circle
                cx="156"
                cy="119"
                r="9"
                fill="#41B6E6"
                opacity=".8"
              />
              <path
                d="M87 150h-16v22h42"
                stroke="#5D85B4"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M127 187h58"
                stroke="#5D85B4"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M105 44l17-15 17 15M224 44l17-15 17 15"
                fill="none"
                stroke="#FFC72C"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M42 190l28-18 21 8 24-30 25 10 26-38 24 10 27-36"
                fill="none"
                stroke="#41B6E6"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="216" cy="96" r="5" fill="#FFC72C" />
              <circle cx="96" cy="72" r="4" fill="#00A859" />
            </svg>

            <div className="absolute bottom-0 right-0 rounded-xl border border-white/10 bg-[#10294D]/90 px-3 py-2 backdrop-blur">
              <p className="text-[9px] uppercase tracking-wider text-slate-400">
                Focus
              </p>
              <p className="text-xs font-semibold text-white">
                Excellence in every frame
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Controls */}
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore performance patterns and operational consistency.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">Filter service</span>
            <select
              value={serviceFilter}
              onChange={(event) => setServiceFilter(event.target.value)}
              className="h-10 appearance-none rounded-xl border border-border bg-card pl-3 pr-9 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/30"
            >
              {serviceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-3 top-3 text-muted-foreground"
            />
          </label>

          <label className="relative">
            <span className="sr-only">Filter date range</span>
            <select
              value={range}
              onChange={(event) =>
                setRange(event.target.value as RangeKey)
              }
              className="h-10 appearance-none rounded-xl border border-border bg-card pl-3 pr-9 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/30"
            >
              {RANGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-3 top-3 text-muted-foreground"
            />
          </label>

          <button
            onClick={onRefresh}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition hover:bg-muted"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>
    </>
  );
}
