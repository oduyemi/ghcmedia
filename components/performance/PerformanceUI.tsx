import type { MetricCardProps, PanelProps } from "@/types/performance";


export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accent,
}: MetricCardProps) {
  return (
    <article className="group relative isolate min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/[0.04] dark:border-white/[0.07] dark:bg-[#111a29] dark:hover:border-white/[0.12] dark:hover:shadow-black/20">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-10 -top-12 -z-10 h-36 w-36 rounded-full bg-slate-100/70 transition-transform duration-500 group-hover:scale-125 dark:bg-white/[0.025]" />

      <div className="pointer-events-none absolute -bottom-16 -left-10 -z-10 h-28 w-28 rounded-full bg-slate-50 transition-transform duration-500 group-hover:scale-110 dark:bg-white/[0.015]" />

      {/* Card header */}
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-slate-200 transition-colors duration-300 group-hover:bg-[#00A3E0] dark:bg-white/10 dark:group-hover:bg-[#41B6E6]" />
      </div>

      {/* Metric content */}
      <div className="mt-6 min-w-0">
        <p className="truncate text-sm font-medium tracking-tight text-slate-500 dark:text-slate-400">
          {label}
        </p>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <p className="min-w-0 text-3xl font-bold leading-none tracking-tight text-slate-900 dark:text-white sm:text-[2rem]">
            {value}
          </p>

          {detail && (
            <p className="max-w-full text-right text-xs font-medium leading-relaxed text-slate-500 dark:text-slate-400 sm:max-w-[55%]">
              {detail}
            </p>
          )}
        </div>
      </div>

      {/* Bottom accent */}
      <div className="absolute inset-x-5 bottom-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:via-white/10" />
    </article>
  );
}

export function Panel({
  title,
  subtitle,
  children,
  className = "",
}: PanelProps) {
  return (
    <section
      className={`mb-4 relative min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/[0.07] dark:bg-[#111a29] ${className}`}
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 dark:border-white/[0.06] sm:px-6 sm:py-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 h-5 w-1 shrink-0 rounded-full bg-[#00A3E0]" />

          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-500 dark:text-slate-400 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Panel content */}
      <div className="min-w-0 p-5 sm:p-6">
        {children}
      </div>
    </section>
  );
}
