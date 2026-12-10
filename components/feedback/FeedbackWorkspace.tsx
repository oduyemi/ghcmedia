"use client";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import FeedbackAlerts from "./FeedbackAlerts";
import FeedbackFilters from "./FeedbackFilters";
import FeedbackForm from "./FeedbackForm";
import FeedbackHeader from "./FeedbackHeader";
import FeedbackList from "./FeedbackList";
import FeedbackStats from "./FeedbackStats";
import type { Feedback, FeedbackData, FeedbackStatusFilter, Role, Status } from "@/types/feedback";

const initialData: FeedbackData = {
  feedback: [], reports: [], stats: { total: 0, visible: 0, hidden: 0 },
};


export default function FeedbackWorkspace({ role }: { role: Role }) {
  const admin = role === "admin";
  const [data, setData] = useState<FeedbackData>(initialData);
  const [status, setStatus] = useState<FeedbackStatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [reportId, setReportId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({ status, search });
      const response = await fetch(`/api/portal/feedback?${query}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load feedback.");
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load feedback.");
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => { void load(); }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!reportId) { setError("Choose a published report first."); return; }
    if (message.trim().length < 3) { setError("Please enter at least 3 characters."); return; }
    setSubmitting(true);
    try {
      const response = await fetch("/api/portal/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, message: message.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Feedback could not be submitted.");
      setMessage("");
      setReportId("");
      setNotice("Your feedback has been submitted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Feedback could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  async function moderate(item: Feedback) {
    const next: Status = item.status === "VISIBLE" ? "HIDDEN" : "VISIBLE";
    setUpdating(item._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/portal/feedback/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update feedback.");
      setNotice(next === "HIDDEN" ? "Feedback hidden." : "Feedback restored.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update feedback.");
    } finally {
      setUpdating("");
    }
  }

  return (
    <div className="space-y-7 pb-10">
      <FeedbackHeader role={role} />
      <FeedbackStats stats={data.stats} />
      {!admin && <FeedbackForm reports={data.reports} reportId={reportId} message={message} submitting={submitting} onReportChange={setReportId} onMessageChange={setMessage} onSubmit={submit} />}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{admin ? "Feedback register" : "Your submissions"}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{admin ? "Search and moderate member feedback." : "A record of the feedback you have submitted."}</p>
          </div>
          <FeedbackFilters role={role} search={search} status={status} onSearchChange={setSearch} onStatusChange={setStatus} onRefresh={() => void load()} />
        </div>
        <FeedbackAlerts notice={notice} error={error} />
        <FeedbackList role={role} feedback={data.feedback} loading={loading} updatingId={updating} onModerate={(item) => void moderate(item)} />
        {data.limited && <p className="mt-4 text-xs text-slate-400">Showing the latest 250 entries. Narrow your search to find older feedback.</p>}
      </section>
    </div>
  );
}
