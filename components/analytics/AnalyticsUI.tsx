
"use client";

import {
  BarChart3,
  type LucideIcon,
  ArrowUpRight,
} from "lucide-react";

export const card =
  "rounded-2xl border border-border/80 bg-card shadow-sm transition-shadow duration-300";

const toneStyles: Record<string, string> = {
  blue: "bg-[#00A3E0]/10 text-[#008FC5]",
  green: "bg-[#00A859]/10 text-[#008B4C]",
  gold: "bg-[#FFC72C]/20 text-[#A87900]",
  navy: "bg-[#0B2265]/10 text-[#0B2265] dark:text-[#7EA4FF]",
  orange: "bg-[#E87722]/10 text-[#D36518]",
  red: "bg-red-500/10 text-red-600",
};

export function EmptyChart({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) {
  return (
    <div className="relative flex min-h-[250px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-primary/[.035]" />
      <div className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-primary/[.035]" />

      <div className="relative z-10">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/10 bg-primary/[.07] text-primary shadow-sm">
          <BarChart3 size={25} strokeWidth={1.7} />
        </div>

        <p className="text-sm font-bold tracking-tight text-foreground">
          {title}
        </p>

        <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-muted-foreground">
          {detail}
        </p>
      </div>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  icon: Icon,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mb-5 flex items-start gap-3 sm:gap-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/[.07] text-primary">
        <Icon size={20} strokeWidth={1.8} />
      </span>

      <div className="min-w-0 flex-1">
        {eyebrow && (
          <p className="mb-1 text-[9px] font-bold uppercase tracking-[.16em] text-primary sm:text-[10px]">
            {eyebrow}
          </p>
        )}

        <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
          {title}
        </h2>

        <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground sm:text-[13px] sm:leading-6">
          {description}
        </p>
      </div>
    </div>
  );
}

export function MetricCard({
  label,
  value,
  note,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
  tone?: string;
}) {
  const iconTone = toneStyles[tone] ?? toneStyles.blue;

  return (
    <div
      className={`${card} group relative overflow-hidden p-4 sm:p-5 hover:-translate-y-0.5 hover:shadow-md`}
    >
      {/* Decorative accent */}
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-muted/60 transition-transform duration-500 group-hover:scale-125" />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted-foreground">
            {label}
          </p>

          <p className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-foreground sm:text-[30px]">
            {value}
          </p>
        </div>

        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
        >
          <Icon size={19} strokeWidth={1.8} />
        </span>
      </div>

      <div className="relative z-10 mt-2 flex items-center justify-between gap-2">
        <p className="text-[11px] leading-5 text-muted-foreground">
          {note}
        </p>

        <ArrowUpRight
          size={14}
          className="shrink-0 text-muted-foreground/50 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
        />
      </div>
    </div>
  );
}

export function formatDate(date: string) {
  if (!date) return "—";

  const parsedDate = new Date(`${date.slice(0, 10)}T12:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDuration(minutes: number) {
  if (!Number.isFinite(minutes) || minutes < 0) return "—";

  const totalMinutes = Math.floor(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  if (hours && remainingMinutes) {
    return `${hours}h ${remainingMinutes}m`;
  }

  if (hours) {
    return `${hours}h`;
  }

  return `${remainingMinutes}m`;
}

export function scoreTone(score: number) {
  if (!Number.isFinite(score)) return "text-muted-foreground";

  if (score >= 80) return "text-emerald-600";
  if (score >= 70) return "text-[#008FC5]";
  if (score >= 60) return "text-amber-600";

  return "text-red-600";
}
