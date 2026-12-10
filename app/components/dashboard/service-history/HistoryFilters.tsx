"use client";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { OccurrenceListItem } from "@/types/service-history";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function HistoryFilters({
  items,
  onChange,
}: {
  items: OccurrenceListItem[];
  onChange: (items: OccurrenceListItem[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [service, setService] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const filtered = useMemo(() => items.filter((item) => {
    const query = search.trim().toLowerCase();
    const matchesQuery = !query || `${item.title} ${item.serviceLabel} ${item.serviceDateKey}`.toLowerCase().includes(query);
    const matchesService = service === "ALL" || item.serviceType === service;
    const matchesStatus = status === "ALL" || item.status === status;
    return matchesQuery && matchesService && matchesStatus;
  }), [items, search, service, status]);

  // Notify the parent after the filtered result changes; never update parent state during render.
  useEffect(() => { onChange(filtered); }, [filtered, onChange]);

  const clear = () => { setSearch(""); setService("ALL"); setStatus("ALL"); };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search service, title or date..." className="h-10 border-slate-200 pl-9 dark:border-slate-700" />
        </div>
        <Select value={service} onValueChange={(value) => setService(value ?? "ALL")}>
          <SelectTrigger className="h-10 w-full lg:w-52"><SelectValue placeholder="All service types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All service types</SelectItem>
            <SelectItem value="BUSINESS">Business Service</SelectItem>
            <SelectItem value="CELEBRATION">Celebration Service</SelectItem>
            <SelectItem value="MC_LIVE">MC Live</SelectItem>
            <SelectItem value="WOW">WOW</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(value) => setStatus(value ?? "ALL")}>
          <SelectTrigger className="h-10 w-full lg:w-44"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="SCHEDULED">Scheduled</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Button type="button" variant="outline" className="h-10 gap-2" onClick={clear}><X className="h-4 w-4" /> Clear</Button>
      </div>
      <p className="mt-2 flex items-center gap-1.5 px-1 text-xs text-slate-500"><SlidersHorizontal className="h-3.5 w-3.5" /> Showing {filtered.length} of {items.length} services</p>
    </div>
  );
}
