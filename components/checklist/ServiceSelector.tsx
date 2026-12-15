import { CalendarDays, Check, Clock3, Radio } from "lucide-react";
import { services } from "@/data/checklist";
import type { ServiceFilter } from "@/types/checklist";


type ServiceSelectorProps = {
  value: ServiceFilter;
  onChange: (value: ServiceFilter) => void;
};

const options: {
  value: ServiceFilter;
  label: string;
}[] = [
  { value: "ALL", label: "All Services" },
  { value: "BUSINESS", label: "Business Service" },
  { value: "CELEBRATION", label: "Celebration Service" },
  { value: "MC_LIVE", label: "MC Live" },
  { value: "WOW", label: "WOW" },
];

export const ServiceSelector = ({
  value,
  onChange,
}: ServiceSelectorProps) => {
  return (
    <section aria-labelledby="service-selector-title">
      <div>
        <p className="mt-12 text-xs font-bold uppercase tracking-[0.16em] text-[#007FAF]">
          Services
        </p>

        <h2
          id="service-selector-title"
          className="mt-2 text-xl font-bold tracking-tight text-[#0C2340] dark:text-slate-100"
        >
          Explore by service
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Select a service to narrow the checklist records.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                active
                  ? "border-[#0C2340] bg-[#0C2340] text-white shadow-sm dark:border-[#00A3E0] dark:bg-[#007FAF]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-[#00A3E0]/50 hover:text-[#0C2340] dark:border-slate-700 dark:bg-[#102137] dark:text-slate-300 dark:hover:border-[#00A3E0]/60 dark:hover:text-white"
              }`}
            >
              {active && <Check className="h-3.5 w-3.5" />}
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {services.map((service) => {
          const active = value === service.id;

          return (
            <button
              key={service.id}
              type="button"
              onClick={() => onChange(service.id)}
              aria-pressed={active}
              className={`group rounded-2xl border p-4 text-left transition sm:p-5 ${
                active
                  ? "border-[#00A3E0]/60 bg-[#00A3E0]/[0.04] ring-2 ring-[#00A3E0]/10 dark:bg-[#00A3E0]/[0.10] dark:ring-[#00A3E0]/15"
                  : "border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-sm dark:border-slate-700/80 dark:bg-[#102137] dark:hover:border-slate-600 dark:hover:bg-[#14283D]"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? "bg-[#00A3E0]/10 text-[#007FAF] dark:bg-[#00A3E0]/15 dark:text-[#41B6E6]"
                      : "bg-slate-100 text-slate-500 group-hover:bg-[#00A3E0]/10 group-hover:text-[#007FAF] dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-[#00A3E0]/15 dark:group-hover:text-[#41B6E6]"
                  }`}
                >
                  {service.id === "WOW" ? (
                    <Radio className="h-5 w-5" />
                  ) : (
                    <CalendarDays className="h-5 w-5" />
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[#0C2340] dark:text-slate-100">
                    {service.name}
                  </span>

                  <span className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#007FAF] dark:text-[#41B6E6]">
                    <Clock3 className="h-3.5 w-3.5" />
                    {service.schedule}
                  </span>

                  <span className="mt-3 block text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {service.description}
                  </span>
                </span>

                <span
                  className={`mt-1 h-4 w-4 shrink-0 rounded-full border ${
                    active
                      ? "border-[#00A3E0] bg-[#00A3E0] shadow-[inset_0_0_0_3px_white]"
                      : "border-slate-300 dark:border-slate-600"
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/25">
        <p className="text-sm font-semibold text-[#0C2340] dark:text-amber-100">
          Important: Wednesday service classification
        </p>

        <p className="mt-1.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
          Worship on Wednesday (WOW) takes place on the last Wednesday
          of each month in place of the regular MC Live service.
          Reports should identify that date as WOW, not MC Live.
        </p>
      </div>
    </section>
  );
};
