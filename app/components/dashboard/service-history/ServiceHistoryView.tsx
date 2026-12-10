"use client";
import { useState } from "react";
import { HistoryFilters } from "./HistoryFilters";
import { OccurrenceList } from "./OccurrenceList";
import { ProgrammeArchive } from "./ProgrammeArchive";
import { ReportArchive } from "./ReportArchive";
import type { ServiceHistoryPayload } from "@/types/service-history";

export function ServiceHistoryView({ view, data }: { view: string; data: ServiceHistoryPayload }) {
  const [filteredItems, setFilteredItems] = useState(data.occurrences);
  if (view === "programmes") return <ProgrammeArchive items={data.programmes} />;
  if (view === "reports") return <ReportArchive items={data.reports} />;
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Service archive</h2>
        <p className="mt-1 text-sm text-slate-500">Browse individual service occurrences and their related records.</p>
      </div>
      <HistoryFilters items={data.occurrences} onChange={setFilteredItems} />
      <OccurrenceList items={filteredItems} />
    </div>
  );
}
