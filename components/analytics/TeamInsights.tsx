
"use client";

import {
  CheckCircle2,
  FileCheck2,
  Lightbulb,
  Target,
  Trophy,
  Users,
  Video,
  ArrowUpRight,
  Medal,
  TrendingUp,
  Clock3,
  Sparkles,
  Award,
} from "lucide-react";

import type { AnalyticsPayload } from "@/types/analytics";

import {
  card,
  EmptyChart,
  SectionHeading,
  formatDate,
  formatDuration,
  scoreTone,
} from "./AnalyticsUI";

interface TeamInsightsProps {
  payload: AnalyticsPayload;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const rankStyles = [
  "bg-[#FFC72C]/20 text-[#A87900]",
  "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-200",
  "bg-[#E87722]/10 text-[#E87722]",
];

export default function TeamInsights({ payload }: TeamInsightsProps) {
  const isMember = payload.user.role === "member";

  const currentUser = payload.operators.find(
    (operator) => operator.userId === payload.user.id
  );

  const topOperator = payload.operators[0];

  return (
    <div className="space-y-6 sm:space-y-8">

      {/* OPERATOR PERFORMANCE */}
      <section className="grid gap-5 xl:grid-cols-[1.45fr_.75fr]">

        {/* Leaderboard */}
        <div className={`${card} overflow-hidden p-4 sm:p-6`}>
          <SectionHeading
            eyebrow="People & development"
            title="Operator performance"
            description="A team-wide view of approved assessment scores, performance and recent progress."
            icon={Users}
          />

          {payload.operators.length ? (
            <>
              <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Performance leaderboard
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Ranked by approved assessment average
                  </p>
                </div>

                <span className="rounded-full border border-border bg-muted/40 px-3 py-1.5 text-[10px] font-semibold text-muted-foreground">
                  {payload.operators.length} operators
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[570px] text-left">
                  <thead>
                    <tr className="border-y border-border bg-muted/30 text-[10px] uppercase tracking-wider text-muted-foreground">
                      <th className="px-3 py-3 font-semibold">Operator</th>
                      <th className="px-3 py-3 font-semibold">Average</th>
                      <th className="px-3 py-3 font-semibold">Best score</th>
                      <th className="px-3 py-3 font-semibold">Reviews</th>
                      <th className="px-3 py-3 font-semibold">Latest</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payload.operators.map((operator, index) => {
                      const isCurrentUser =
                        isMember && operator.userId === payload.user.id;

                      return (
                        <tr
                          key={operator.userId}
                          className={`border-b border-border/60 transition-colors last:border-0 hover:bg-muted/30 ${
                            isCurrentUser ? "bg-primary/[.045]" : ""
                          }`}
                        >
                          <td className="px-3 py-4">
                            <div className="flex items-center gap-3">
                              <div className="relative shrink-0">
                                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-[11px] font-bold text-primary">
                                  {getInitials(operator.name)}
                                </span>

                                {index < 3 && (
                                  <span
                                    className={`absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold ${rankStyles[index]}`}
                                  >
                                    {index + 1}
                                  </span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-foreground">
                                  {operator.name}

                                  {isCurrentUser && (
                                    <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary">
                                      You
                                    </span>
                                  )}
                                </p>

                                <p className="mt-1 text-[10px] text-muted-foreground">
                                  {index === 0
                                    ? "Leading average"
                                    : "Media operator"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-3 py-4">
                            <span
                              className={`text-sm font-bold tabular-nums ${scoreTone(
                                operator.average
                              )}`}
                            >
                              {operator.average.toFixed(1)}%
                            </span>
                          </td>

                          <td className="px-3 py-4">
                            <span className="text-xs font-semibold text-foreground">
                              {operator.best.toFixed(1)}%
                            </span>
                          </td>

                          <td className="px-3 py-4">
                            <span className="rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-muted-foreground">
                              {operator.count}
                            </span>
                          </td>

                          <td className="px-3 py-4">
                            <span className="text-[11px] text-muted-foreground">
                              {formatDate(operator.latestDate)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <EmptyChart
              title="Operator profiles are not available yet"
              detail="Approved camera assessments will build the team performance table."
            />
          )}
        </div>

        {/* Team recognition */}
        <div className={`${card} relative overflow-hidden p-5 sm:p-6`}>
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#FFC72C]/[.07] blur-2xl" />

          <SectionHeading
            title="Team recognition"
            description="Celebrating the strongest approved assessment average."
            icon={Trophy}
          />

          {topOperator ? (
            <div className="relative mt-5">
              <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#071744] via-[#0B2265] to-[#087FAF] p-5 text-white shadow-lg shadow-[#0B2265]/10 sm:p-6">
                <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full border border-white/10" />
                <div className="absolute -right-2 -top-2 h-24 w-24 rounded-full border border-white/10" />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold text-white/90">
                    <Sparkles size={12} className="text-[#FFC72C]" />
                    Top team average
                  </span>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFC72C]/15 text-[#FFC72C]">
                    <Trophy size={21} />
                  </div>
                </div>

                <div className="relative z-10 mt-8">
                  <p className="text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
                    {topOperator.average.toFixed(1)}
                    <span className="ml-1 text-2xl text-white/70">%</span>
                  </p>

                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-sm font-bold">
                      {getInitials(topOperator.name)}
                    </div>

                    <div>
                      <p className="text-sm font-bold">
                        {topOperator.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-sky-100/75">
                        Leading operator performance
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-6 flex items-center justify-between border-t border-white/15 pt-4">
                  <div>
                    <p className="text-[10px] text-sky-100/70">
                      Approved assessments
                    </p>
                    <p className="mt-1 text-lg font-bold tabular-nums">
                      {topOperator.count}
                    </p>
                  </div>

                  <Award size={26} className="text-[#FFC72C]" />
                </div>
              </div>

              <div className="mt-4 flex gap-3 rounded-xl border border-border bg-muted/20 p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <TrendingUp size={16} />
                </span>

                <p className="text-[11px] leading-5 text-muted-foreground">
                  Recognition reflects the highest recorded average. It
                  should be considered alongside contribution, teamwork
                  and overall operational readiness.
                </p>
              </div>
            </div>
          ) : (
            <EmptyChart
              title="Milestones will appear here"
              detail="There are no approved operator scores to compare yet."
            />
          )}
        </div>
      </section>

      {/* DEVELOPMENT AND FEEDBACK */}
      <section className={`${card} overflow-hidden p-4 sm:p-6`}>
        <SectionHeading
          title={
            isMember
              ? "Your development snapshot"
              : "Development themes across the team"
          }
          description={
            isMember
              ? "Your recorded strengths and opportunities for growth based on approved assessments."
              : "Recurring strengths and development opportunities captured in approved reviews."
          }
          icon={Lightbulb}
        />

        {currentUser && isMember ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2">

            {/* Strengths */}
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[.035] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                    <CheckCircle2 size={18} />
                  </span>

                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Strengths recorded
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      Areas where you perform well
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-600">
                  {currentUser.strengths.length}
                </span>
              </div>

              {currentUser.strengths.length ? (
                <div className="space-y-2">
                  {currentUser.strengths.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2.5 rounded-xl border border-emerald-500/10 bg-background/80 p-3"
                    >
                      <CheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <p className="text-xs leading-5 text-foreground">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-background/70 p-3 text-xs leading-5 text-muted-foreground">
                  No written strengths have been attached to your approved
                  assessments yet.
                </p>
              )}
            </div>

            {/* Improvement opportunities */}
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[.035] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                    <Target size={18} />
                  </span>

                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Growth opportunities
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      Areas to focus on next
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-600">
                  {currentUser.improvements.length}
                </span>
              </div>

              {currentUser.improvements.length ? (
                <div className="space-y-2">
                  {currentUser.improvements.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2.5 rounded-xl border border-amber-500/10 bg-background/80 p-3"
                    >
                      <Target
                        size={14}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <p className="text-xs leading-5 text-foreground">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-background/70 p-3 text-xs leading-5 text-muted-foreground">
                  No written improvement areas have been attached to your
                  approved assessments yet.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {payload.operators.slice(0, 4).map((operator) => (
              <div
                key={operator.userId}
                className="rounded-2xl border border-border bg-background p-4 transition-colors hover:bg-muted/20"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-[11px] font-bold text-primary">
                      {getInitials(operator.name)}
                    </span>

                    <p className="truncate text-xs font-bold text-foreground">
                      {operator.name}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 text-sm font-bold tabular-nums ${scoreTone(
                      operator.average
                    )}`}
                  >
                    {operator.average.toFixed(1)}%
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-emerald-500/[.045] p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-emerald-600">
                      <CheckCircle2 size={13} />
                      <p className="text-[9px] font-bold uppercase tracking-wider">
                        Strengths
                      </p>
                    </div>

                    <p className="text-[11px] leading-5 text-muted-foreground">
                      {operator.strengths[0] ??
                        "Awaiting written review feedback"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-amber-500/[.045] p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-amber-600">
                      <Target size={13} />
                      <p className="text-[9px] font-bold uppercase tracking-wider">
                        Improve next
                      </p>
                    </div>

                    <p className="text-[11px] leading-5 text-muted-foreground">
                      {operator.improvements[0] ??
                        "Awaiting written review feedback"}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {!payload.operators.length && (
              <div className="sm:col-span-2">
                <EmptyChart
                  title="Development insights are not available"
                  detail="Operator feedback will appear here after approved assessments."
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* RECENT APPROVED ASSESSMENTS */}
      <section className={`${card} overflow-hidden p-4 sm:p-6`}>
        <SectionHeading
          title="Recent approved assessments"
          description="A timeline of the latest reviewed camera assignments."
          icon={FileCheck2}
        />

        {payload.recentAssessments.length ? (
          <div className="mt-5 space-y-2">
            {payload.recentAssessments.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="group flex flex-col gap-3 rounded-2xl border border-transparent bg-muted/25 p-3 transition-all duration-200 hover:border-border hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between sm:px-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Video size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-foreground">
                      {item.operatorName}
                      <span className="font-normal text-muted-foreground">
                        {" "}· {item.cameraLabel}
                      </span>
                    </p>

                    <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span>{item.serviceLabel}</span>
                      <span className="text-border">•</span>
                      <span>{formatDate(item.serviceDate)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border/60 pt-3 sm:border-0 sm:pt-0">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock3 size={13} />
                    <span className="text-[11px] font-medium tabular-nums">
                      {formatDuration(item.onCameraMinutes)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-background px-2.5 py-1.5 text-xs font-bold tabular-nums text-foreground">
                      {item.percentage.toFixed(1)}%
                    </span>

                    <ArrowUpRight
                      size={15}
                      className="text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyChart
              title="No approved assessments to show"
              detail="Recent reviewed work will appear here when approvals are completed."
            />
          </div>
        )}
      </section>
    </div>
  );
}
