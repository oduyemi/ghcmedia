
"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  LoaderCircle,
  UserRound,
  Users,
  AlertCircle,
  ClipboardCheck,
} from "lucide-react";

import type { PageMode, Row } from "@/types/responsibilities";
import { badge, dateLabel, pretty } from "@/utils/responsibilities";

type Member = {
  id: string;
  name: string;
  role: string;
  email?: string;
};

type Props = {
  mode: PageMode;
  role: string;
  rows: Row[];
  loading: boolean;
  assignee?: string;
  members: Member[];
  onAssigneeChange?: (value: string) => void;
  onAssign: (occurrenceId: string, userId: string) => Promise<void> | void;
  onOpen: (id: string) => void;
};

const SERVICE_TIMES: Record<string, string> = {
  BUSINESS: "08:00",
  CELEBRATION: "10:00",
  MC_LIVE: "18:00",
  WOW: "18:00",
};

function getServiceTime(row: Row) {
  if (row.startsAt) {
    const date = new Date(row.startsAt);

    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Lagos",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(date);
    }
  }

  return SERVICE_TIMES[row.serviceType] || null;
}

function getServiceDate(dateKey: string) {
  if (!dateKey) return null;

  const [year, month, day] = dateKey.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
}

function isUpcoming(dateKey: string) {
  const date = getServiceDate(dateKey);
  if (!date) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  return date >= today;
}

function getAssigneeInitials(name?: string) {
  if (!name) return "—";

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function ServiceRegister({
  mode,
  role,
  rows,
  loading,
  assignee,
  members,
  onAssigneeChange,
  onAssign,
  onOpen,
}: Props) {
  const isAdmin = role.toLowerCase() === "admin";

  const [selectedUsers, setSelectedUsers] = useState<Record<string, string>>({});
  const [editingRows, setEditingRows] = useState<Record<string, boolean>>({});
  const [savingRows, setSavingRows] = useState<Record<string, boolean>>({});
  const [savedRows, setSavedRows] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const visible = useMemo(() => {
    return rows
      .filter((row) =>
        mode === "assigned" || row.isAssignedToMe || isAdmin
      )
      .sort((a, b) =>
        a.serviceDateKey.localeCompare(b.serviceDateKey)
      );
  }, [rows, mode, isAdmin]);

  const summary = useMemo(() => {
    const upcoming = visible.filter((row) =>
      isUpcoming(row.serviceDateKey)
    );

    return {
      total: visible.length,
      upcoming: upcoming.length,
      assigned: visible.filter((row) => Boolean(row.assignee)).length,
      unassigned: visible.filter((row) => !row.assignee).length,
    };
  }, [visible]);

  const getSelectedUser = (row: Row) =>
    selectedUsers[row.id] ??
    row.assignee?.id ??
    (visible.length === 1 ? assignee || "" : "");

  const handleUserChange = (rowId: string, userId: string) => {
    setSelectedUsers((current) => ({
      ...current,
      [rowId]: userId,
    }));

    onAssigneeChange?.(userId);

    setSavedRows((current) => ({
      ...current,
      [rowId]: false,
    }));

    setErrors((current) => ({
      ...current,
      [rowId]: "",
    }));
  };

  const handleAssign = async (row: Row) => {
    const userId = getSelectedUser(row);

    if (!userId) {
      setErrors((current) => ({
        ...current,
        [row.id]: "Please select a team member first.",
      }));
      return;
    }

    setSavingRows((current) => ({
      ...current,
      [row.id]: true,
    }));

    setErrors((current) => ({
      ...current,
      [row.id]: "",
    }));

    try {
      await onAssign(row.id, userId);

      setSavedRows((current) => ({
        ...current,
        [row.id]: true,
      }));

      setEditingRows((current) => ({
        ...current,
        [row.id]: false,
      }));
    } catch (error) {
      setErrors((current) => ({
        ...current,
        [row.id]:
          error instanceof Error
            ? error.message
            : "Unable to save this assignment. Please try again.",
      }));
    } finally {
      setSavingRows((current) => ({
        ...current,
        [row.id]: false,
      }));
    }
  };

  const openAssignment = (row: Row) => {
    setEditingRows((current) => ({
      ...current,
      [row.id]: !current[row.id],
    }));

    setErrors((current) => ({
      ...current,
      [row.id]: "",
    }));

    setSavedRows((current) => ({
      ...current,
      [row.id]: false,
    }));
  };

  return (
    <section className="space-y-5 mt-3">
      {/* Register */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900">

        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="text-blue-600" />
              <h2 className="font-semibold text-slate-900 dark:text-white">
                {mode === "assigned"
                  ? "Service planning & assignments"
                  : "Service schedule"}
              </h2>
            </div>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {isAdmin
                ? "Plan upcoming services and assign a responsible team member ahead of each service."
                : "View upcoming services and see who is responsible for managing them."}
            </p>
          </div>

          <span className="inline-flex w-fit items-center rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
            Africa/Lagos · {visible.length} services
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-14 text-sm text-slate-500">
            <LoaderCircle size={18} className="animate-spin" />
            Loading service schedule...
          </div>
        ) : !visible.length ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5">
              <CalendarDays size={22} className="text-slate-400" />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
              No services scheduled yet
            </h3>

            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              Service occurrences will appear here once they have been created
              in the service schedule.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/10">
            {visible.map((row) => {
              const selectedUser = getSelectedUser(row);
              const editing = Boolean(editingRows[row.id]);
              const saving = Boolean(savingRows[row.id]);
              const saved = Boolean(savedRows[row.id]);
              const error = errors[row.id];
              const upcoming = isUpcoming(row.serviceDateKey);
              const time = getServiceTime(row);

              const selectedMember = members.find(
                (member) => member.id === selectedUser
              );

              return (
                <article
                  key={row.id}
                  className="p-5 transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                >
                  <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(220px,0.8fr)_auto] xl:items-center">

                    {/* Service information */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                          {pretty(row.serviceType)}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${badge(row.status)}`}
                        >
                          {pretty(row.status)}
                        </span>

                        {upcoming && (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                            Upcoming
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 truncate text-base font-semibold text-slate-900 dark:text-white">
                        {row.title || pretty(row.serviceType)}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {dateLabel(row.serviceDateKey)}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={14} />
                          {time ? `${time} WAT` : "Time to be confirmed"}
                        </span>
                      </div>
                    </div>

                    {/* Assigned reporter */}
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Service manager
                      </p>

                      {row.assignee ? (
                        <div className="mt-2 flex min-w-0 items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                            {getAssigneeInitials(row.assignee.name)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                              {row.assignee.name}
                            </p>
                            <p className="truncate text-xs capitalize text-slate-500">
                              {row.assignee.role}
                              {row.assignee.email
                                ? ` · ${row.assignee.email}`
                                : ""}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                            <UserRound size={17} />
                          </div>

                          <div>
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              Awaiting assignment
                            </p>
                            <p className="text-xs text-slate-500">
                              No service manager selected
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-1 text-[10px] font-medium ${badge(row.checklistStatus)}`}
                        >
                          Checklist: {pretty(row.checklistStatus)}
                        </span>

                        <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                          {row.assessmentCount} assessments
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                      {isAdmin && mode === "assigned" && (
                        <button
                          type="button"
                          onClick={() => openAssignment(row)}
                          className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/20"
                        >
                          <Users size={14} />
                          {row.assignee ? "Change manager" : "Assign manager"}
                          <ChevronDown
                            size={13}
                            className={`transition-transform ${editing ? "rotate-180" : ""}`}
                          />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpen(row.id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 dark:bg-white dark:text-slate-950 dark:hover:bg-blue-100"
                      >
                        Open service
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Assignment editor */}
                  {isAdmin && mode === "assigned" && editing && (
                    <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 dark:border-blue-500/20 dark:bg-blue-500/[0.04]">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <label
                            htmlFor={`assignee-${row.id}`}
                            className="mb-2 block text-xs font-semibold text-slate-800 dark:text-slate-200"
                          >
                            Assign a service manager
                          </label>

                          <select
                            id={`assignee-${row.id}`}
                            value={selectedUser}
                            onChange={(event) =>
                              handleUserChange(row.id, event.target.value)
                            }
                            disabled={saving}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 disabled:opacity-60 dark:border-white/10 dark:bg-slate-950 dark:text-white lg:max-w-md"
                          >
                            <option value="">
                              Select a member or administrator
                            </option>

                            {members.map((member) => (
                              <option key={member.id} value={member.id}>
                                {member.name} · {pretty(member.role)}
                              </option>
                            ))}
                          </select>

                          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                            The assigned person will be responsible for the
                            pre-service checklist, service assessments and
                            service report.
                          </p>

                          {selectedMember && (
                            <p className="mt-2 text-xs font-medium text-blue-700 dark:text-blue-300">
                              Selected: {selectedMember.name}
                              {selectedMember.email
                                ? ` · ${selectedMember.email}`
                                : ""}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingRows((current) => ({
                                ...current,
                                [row.id]: false,
                              }))
                            }
                            disabled={saving}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300"
                          >
                            Cancel
                          </button>

                          <button
                            type="button"
                            onClick={() => handleAssign(row)}
                            disabled={saving || !selectedUser}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {saving ? (
                              <>
                                <LoaderCircle
                                  size={14}
                                  className="animate-spin"
                                />
                                Saving...
                              </>
                            ) : (
                              <>
                                <Check size={14} />
                                Save assignment
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {error && (
                        <p className="mt-3 flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                          <AlertCircle size={14} />
                          {error}
                        </p>
                      )}

                      {saved && (
                        <p className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          <Check size={14} />
                          Assignment saved successfully.
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {!loading && visible.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-white/10 dark:bg-white/[0.02]">
            <p className="text-[11px] leading-relaxed text-slate-500">
              {isAdmin
                ? "Assignments can be updated before the service. The assigned manager is responsible for completing the required service documentation."
                : "The service register shows the person responsible for managing each scheduled service."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
