
"use client";

import {
  CheckCircle2,
  Clock3,
  FileClock,
  XCircle,
} from "lucide-react";

import type { AssessmentStatus } from "@/types/assessment";

const config: Record<
  AssessmentStatus,
  {
    label: string;
    style: string;
    icon: typeof Clock3;
  }
> = {
  DRAFT: {
    label: "Draft",
    style:
      "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300",
    icon: FileClock,
  },

  SUBMITTED: {
    label: "Submitted",
    style:
      "border-blue-200/80 bg-blue-50 text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300",
    icon: Clock3,
  },

  PENDING_REVIEW: {
    label: "Awaiting review",
    style:
      "border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300",
    icon: Clock3,
  },

  APPROVED: {
    label: "Approved",
    style:
      "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300",
    icon: CheckCircle2,
  },

  REJECTED: {
    label: "Needs revision",
    style:
      "border-red-200/80 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300",
    icon: XCircle,
  },
};

export function StatusPill({
  status,
}: {
  status: AssessmentStatus;
}) {
  const item = config[status] ?? config.DRAFT;
  const Icon = item.icon;

  return (
    <span
      role="status"
      className={`
        inline-flex w-fit shrink-0 items-center gap-1.5
        rounded-full border px-2.5 py-1
        text-[11px] font-semibold leading-4 tracking-[0.01em]
        transition-colors duration-200
        ${item.style}
      `}
    >
      <Icon
        size={13}
        strokeWidth={2.2}
        className="shrink-0"
        aria-hidden="true"
      />

      <span>{item.label}</span>
    </span>
  );
}
