
"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  LoaderCircle,
  Plus,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";

type ServiceType =
  | "BUSINESS"
  | "CELEBRATION"
  | "MC_LIVE"
  | "WOW"
  | "SPECIAL_PROGRAMME";

type Manager = {
  id: string;
  name: string;
  email?: string;
  role: string;
  isPlaceholder?: boolean;
};

type Programme = {
  id: string;
  title: string;
  name?: string;
};

type ScheduledOccurrence = {
  id: string;
  serviceDateKey: string;
  title?: string;
  serviceType: string;
};

type SchedulePayload = {
  serviceType: ServiceType;
  serviceDateKey: string;
  title: string;
  startsAt: string;
  endsAt: string;
  assignedReporterId: string;
  specialProgrammeId?: string;
};

type Props = {
  role: string;
  managers: Manager[];
  specialProgrammes?: Programme[];
  scheduledOccurrences?: ScheduledOccurrence[];
  busy?: boolean;
  onSubmit: (payload: SchedulePayload) => Promise<void> | void;
  onClose?: () => void;
};

const SERVICE_OPTIONS: {
  value: ServiceType;
  label: string;
  description: string;
  defaultStart: string;
  defaultEnd: string;
}[] = [
  {
    value: "BUSINESS",
    label: "Business Service",
    description: "Sunday morning service",
    defaultStart: "08:00",
    defaultEnd: "10:00",
  },
  {
    value: "CELEBRATION",
    label: "Celebration Service",
    description: "Sunday celebration service",
    defaultStart: "10:00",
    defaultEnd: "12:00",
  },
  {
    value: "MC_LIVE",
    label: "MC Live",
    description: "Wednesday evening service",
    defaultStart: "18:00",
    defaultEnd: "20:00",
  },
  {
    value: "WOW",
    label: "WOW Worship",
    description: "Last Wednesday of the month",
    defaultStart: "18:00",
    defaultEnd: "20:00",
  },
  {
    value: "SPECIAL_PROGRAMME",
    label: "Special Programme",
    description: "Conferences, special services and events",
    defaultStart: "18:00",
    defaultEnd: "21:00",
  },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
}

function parseDateKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getTodayKey() {
  return dateKey(new Date());
}

function formatDate(value: string) {
  if (!value) return "Choose a date";

  return parseDateKey(value).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

/**
 * GHC operates in Africa/Lagos (UTC+01:00).
 * The timezone has no daylight-saving transition.
 */
function lagosDateTime(date: string, time: string) {
  return new Date(`${date}T${time}:00+01:00`).toISOString();
}

export default function ServiceScheduler({
  role,
  managers,
  specialProgrammes = [],
  scheduledOccurrences = [],
  busy = false,
  onSubmit,
  onClose,
}: Props) {
  const today = getTodayKey();

  const [selectedDate, setSelectedDate] = useState(today);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [serviceType, setServiceType] =
    useState<ServiceType>("BUSINESS");

  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("10:00");
  const [managerId, setManagerId] = useState("");
  const [programmeId, setProgrammeId] = useState("");

  const [error, setError] = useState("");

  const eligibleManagers = useMemo(
    () =>
      managers
        .filter(
          (manager) =>
            ["member", "admin"].includes(
              manager.role.toLowerCase(),
            ) && !manager.isPlaceholder,
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    [managers],
  );

  const selectedService = SERVICE_OPTIONS.find(
    (service) => service.value === serviceType,
  )!;

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Monday-first calendar.
    const offset = (firstDay.getDay() + 6) % 7;

    return [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ];
  }, [visibleMonth]);

  const occurrencesByDate = useMemo(() => {
    const grouped: Record<string, ScheduledOccurrence[]> = {};

    scheduledOccurrences.forEach((occurrence) => {
      if (!grouped[occurrence.serviceDateKey]) {
        grouped[occurrence.serviceDateKey] = [];
      }

      grouped[occurrence.serviceDateKey].push(occurrence);
    });

    return grouped;
  }, [scheduledOccurrences]);

  const selectedOccurrences = occurrencesByDate[selectedDate] || [];

  const selectedManager = eligibleManagers.find(
    (manager) => manager.id === managerId,
  );

  const canGoBack =
    visibleMonth.getFullYear() > new Date(today).getFullYear() ||
    visibleMonth.getMonth() > new Date(today).getMonth() &&
      visibleMonth.getFullYear() === new Date(today).getFullYear();

  function changeMonth(direction: number) {
    setVisibleMonth(
      (current) =>
        new Date(
          current.getFullYear(),
          current.getMonth() + direction,
          1,
        ),
    );
  }

  function selectService(value: ServiceType) {
    setServiceType(value);

    const option = SERVICE_OPTIONS.find(
      (service) => service.value === value,
    );

    if (option) {
      setStartTime(option.defaultStart);
      setEndTime(option.defaultEnd);
    }

    if (value !== "SPECIAL_PROGRAMME") {
      setProgrammeId("");
    }

    setError("");
  }

  async function handleSubmit() {
    setError("");

    if (!selectedDate) {
      setError("Please select a service date.");
      return;
    }

    if (selectedDate < today) {
      setError("You cannot schedule a service in the past.");
      return;
    }

    if (!title.trim()) {
      setError("Please provide a service title or tag.");
      return;
    }

    if (!startTime || !endTime || endTime <= startTime) {
      setError("The service end time must be later than its start time.");
      return;
    }

    if (!managerId) {
      setError("Please assign a service manager.");
      return;
    }

    if (
      serviceType === "SPECIAL_PROGRAMME" &&
      !programmeId
    ) {
      setError("Please select the special programme.");
      return;
    }

    const payload: SchedulePayload = {
      serviceType,
      serviceDateKey: selectedDate,
      title: title.trim(),
      startsAt: lagosDateTime(selectedDate, startTime),
      endsAt: lagosDateTime(selectedDate, endTime),
      assignedReporterId: managerId,
      ...(serviceType === "SPECIAL_PROGRAMME"
        ? { specialProgrammeId: programmeId }
        : {}),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to schedule this service.",
      );
    }
  }

  if (role.toLowerCase() !== "admin") return null;

  return (
    <div className="overflow-hidden rounded-3xl mt-3 border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 dark:border-white/10 sm:px-7">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
            <CalendarDays size={21} />
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
              Administration
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-950 dark:text-white sm:text-xl">
              Schedule a service
            </h2>

            <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
              Create a service occurrence and appoint the person
              responsible for its coordination and reporting.
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close scheduler"
            className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5"
          >
            <X size={17} />
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-[1fr_1.05fr]">
        {/* Calendar */}
        <div className="border-b border-slate-100 p-5 dark:border-white/10 sm:p-7 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                SELECT A DATE
              </p>

              <h3 className="mt-1 text-lg font-bold text-slate-950 dark:text-white">
                {MONTHS[visibleMonth.getMonth()]}{" "}
                {visibleMonth.getFullYear()}
              </h3>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                disabled={!canGoBack}
                aria-label="Previous month"
                className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
              >
                <ArrowLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* Calendar grid */}
          <div className="mt-6 grid grid-cols-7 gap-y-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="pb-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-400"
              >
                {day}
              </div>
            ))}

            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} />;
              }

              const date = new Date(
                visibleMonth.getFullYear(),
                visibleMonth.getMonth(),
                day,
              );

              const key = dateKey(date);
              const isPast = key < today;
              const isSelected = selectedDate === key;
              const isToday = key === today;
              const hasEvents = Boolean(occurrencesByDate[key]?.length);

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isPast || busy}
                  onClick={() => {
                    setSelectedDate(key);
                    setError("");
                  }}
                  className={`relative mx-auto flex aspect-square w-full max-w-11 flex-col items-center justify-center rounded-xl text-sm font-semibold transition
                    ${
                      isSelected
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                        : isPast
                          ? "cursor-not-allowed text-slate-300 dark:text-slate-700"
                          : "text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-200 dark:hover:bg-blue-500/10 dark:hover:text-blue-300"
                    }
                    ${isToday && !isSelected ? "ring-1 ring-blue-500" : ""}
                  `}
                >
                  {day}

                  {hasEvents && (
                    <span
                      className={`absolute bottom-1 size-1 rounded-full ${
                        isSelected ? "bg-white" : "bg-emerald-500"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Calendar legend */}
          <div className="mt-5 flex flex-wrap gap-4 border-t border-slate-100 pt-4 dark:border-white/10">
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="size-2.5 rounded-full bg-blue-600" />
              Selected date
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="size-2.5 rounded-full bg-emerald-500" />
              Existing service
            </div>
          </div>

          {/* Selected date summary */}
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.04]">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
              <CalendarDays size={16} />

              <span className="text-[10px] font-bold uppercase tracking-wider">
                Selected date
              </span>
            </div>

            <p className="mt-2 text-sm font-bold text-slate-950 dark:text-white">
              {formatDate(selectedDate)}
            </p>

            {selectedOccurrences.length > 0 ? (
              <div className="mt-3 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Already scheduled
                </p>

                {selectedOccurrences.map((occurrence) => (
                  <div
                    key={occurrence.id}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-slate-900"
                  >
                    <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />

                    <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                      {occurrence.title ||
                        occurrence.serviceType.replaceAll("_", " ")}
                    </span>

                    <span className="shrink-0 text-[9px] font-semibold text-slate-400">
                      {occurrence.serviceType.replaceAll("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                No existing service occurrence is listed for this date.
              </p>
            )}
          </div>
        </div>

        {/* Form */}
        <div className="space-y-6 p-5 sm:p-7">
          {/* Service type */}
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Service type
                </p>

                <p className="mt-1 text-[11px] text-slate-500">
                  Choose the type of occurrence you are scheduling.
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                Required
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SERVICE_OPTIONS.map((service) => {
                const active = serviceType === service.value;

                return (
                  <button
                    key={service.value}
                    type="button"
                    disabled={busy}
                    onClick={() => selectService(service.value)}
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500/20 dark:border-blue-400 dark:bg-blue-500/10"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold ${
                          active
                            ? "text-blue-700 dark:text-blue-300"
                            : "text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {service.label}
                      </span>

                      {active && (
                        <Check
                          size={14}
                          className="shrink-0 text-blue-600 dark:text-blue-400"
                        />
                      )}
                    </div>

                    <p className="mt-1 text-[9px] leading-4 text-slate-500">
                      {service.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Special programme */}
          {serviceType === "SPECIAL_PROGRAMME" && (
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Special programme
              </label>

              <div className="relative">
                <select
                  value={programmeId}
                  onChange={(event) =>
                    setProgrammeId(event.target.value)
                  }
                  disabled={busy}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-3 pr-10 text-sm text-slate-800 outline-none transition focus:border-blue-500 dark:border-white/10 dark:bg-slate-950 dark:text-white"
                >
                  <option value="">Select a programme</option>

                  {specialProgrammes.map((programme) => (
                    <option key={programme.id} value={programme.id}>
                      {programme.title || programme.name}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              {specialProgrammes.length === 0 && (
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                  No available special programmes were supplied.
                </p>
              )}
            </div>
          )}

          {/* Service title */}
          <div>
            <label
              htmlFor="service-title"
              className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Service title / tag
            </label>

            <input
              id="service-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={busy}
              placeholder={
                serviceType === "SPECIAL_PROGRAMME"
                  ? "e.g. Annual Thanksgiving Service"
                  : "e.g. Sunday Celebration Service"
              }
              maxLength={120}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-950 dark:text-white"
            />

            <p className="mt-1.5 text-[10px] text-slate-400">
              This title will identify the occurrence throughout the portal.
            </p>
          </div>

          {/* Time */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Service time
              </label>

              <span className="flex items-center gap-1 text-[10px] text-slate-400">
                <Clock3 size={12} />
                Africa/Lagos
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="service-start"
                  className="mb-1.5 block text-[10px] font-medium text-slate-500"
                >
                  Starts at
                </label>

                <input
                  id="service-start"
                  type="time"
                  value={startTime}
                  onChange={(event) =>
                    setStartTime(event.target.value)
                  }
                  disabled={busy}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="service-end"
                  className="mb-1.5 block text-[10px] font-medium text-slate-500"
                >
                  Ends at
                </label>

                <input
                  id="service-end"
                  type="time"
                  value={endTime}
                  onChange={(event) =>
                    setEndTime(event.target.value)
                  }
                  disabled={busy}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Manager */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Assign service manager
              </label>

              <span className="flex items-center gap-1 text-[10px] text-slate-400">
                <Users size={12} />
                {eligibleManagers.length} eligible
              </span>
            </div>

            <div className="relative">
              <select
                value={managerId}
                onChange={(event) =>
                  setManagerId(event.target.value)
                }
                disabled={busy}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-3 pr-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 dark:border-white/10 dark:bg-slate-950 dark:text-white"
              >
                <option value="">Choose a service manager</option>

                {eligibleManagers.map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {manager.name} · {manager.role}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {selectedManager && (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3 dark:border-blue-400/20 dark:bg-blue-500/[0.07]">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-[11px] font-bold text-white">
                  {getInitials(selectedManager.name)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {selectedManager.name}
                  </p>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {selectedManager.email || selectedManager.role}
                  </p>
                </div>

                <span className="rounded-full bg-white px-2 py-1 text-[9px] font-bold uppercase text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                  Selected
                </span>
              </div>
            )}

            {eligibleManagers.length === 0 && (
              <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                No eligible members or administrators are available.
              </p>
            )}

            <p className="mt-2 text-[10px] leading-4 text-slate-400">
              Only active member and admin accounts can be assigned as
              service managers. Placeholder accounts are excluded.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Summary */}
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Sparkles
                size={15}
                className="text-blue-600 dark:text-blue-400"
              />

              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Schedule overview
              </p>
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">Service</span>

                <span className="text-right font-semibold text-slate-800 dark:text-slate-200">
                  {title.trim() || selectedService.label}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">Date</span>

                <span className="text-right font-semibold text-slate-800 dark:text-slate-200">
                  {selectedDate
                    ? parseDateKey(selectedDate).toLocaleDateString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        },
                      )
                    : "Not selected"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">Time</span>

                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {startTime} – {endTime}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">Manager</span>

                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {selectedManager?.name || "Not assigned"}
                </span>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={
              busy ||
              !managerId ||
              !title.trim() ||
              (serviceType === "SPECIAL_PROGRAMME" &&
                !programmeId)
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/15 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Creating service…
              </>
            ) : (
              <>
                <Plus size={17} />
                Schedule service & assign manager
              </>
            )}
          </button>

          <p className="text-center text-[10px] leading-4 text-slate-400">
            The assigned manager will become responsible for this service's
            checklist, assessments and reporting.
          </p>
        </div>
      </div>
    </div>
  );
}
