
"use client";

import { motion } from "framer-motion";
import {
  LayoutDashboard,
  UsersRound,
  ChartNoAxesCombined,
} from "lucide-react";

export type AnalyticsTabKey =
  | "overview"
  | "operators"
  | "production";

interface AnalyticsTabProps {
  activeTab: AnalyticsTabKey;
  setActiveTab: (tab: AnalyticsTabKey) => void;
}

const tabs = [
  {
    label: "Overview & trends",
    description: "Performance insights",
    value: "overview",
    icon: LayoutDashboard,
  },
  {
    label: "People & development",
    description: "Team performance",
    value: "operators",
    icon: UsersRound,
  },
  {
    label: "Production & readiness",
    description: "Operational insights",
    value: "production",
    icon: ChartNoAxesCombined,
  },
] as const;

export default function AnalyticsTab({
  activeTab,
  setActiveTab,
}: AnalyticsTabProps) {
  return (
    <div className="my-5">
      <div className="relative overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-50/80 p-1.5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex min-w-max items-center gap-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.value;
            const Icon = tab.icon;

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                aria-pressed={isActive}
                className={`relative flex min-w-[190px] items-center gap-3 rounded-xl px-4 py-3 text-left outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#00A3E0] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:min-w-[210px] ${
                  isActive
                    ? "text-[#0B2265] dark:text-white"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="analytics-tab-active"
                    className="absolute inset-0 rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 35,
                    }}
                  />
                )}

                <span
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
                    isActive
                      ? "bg-[#0B2265]/[0.07] text-[#0B2265] dark:bg-[#00A3E0]/15 dark:text-[#41B6E6]"
                      : "bg-slate-200/60 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  <Icon size={19} strokeWidth={1.9} />
                </span>

                <span className="relative z-10 flex min-w-0 flex-col gap-0.5">
                  <span className="whitespace-nowrap text-xs font-bold tracking-tight sm:text-sm">
                    {tab.label}
                  </span>

                  <span
                    className={`whitespace-nowrap text-[10px] font-medium sm:text-[11px] ${
                      isActive
                        ? "text-slate-500 dark:text-slate-400"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {tab.description}
                  </span>
                </span>

                {isActive && (
                  <motion.span
                    layoutId="analytics-tab-indicator"
                    className="absolute bottom-1.5 right-3 z-10 h-1.5 w-1.5 rounded-full bg-[#00A3E0]"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 35,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
