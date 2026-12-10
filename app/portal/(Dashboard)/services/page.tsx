import { HistoryHeader } from "@/app/components/dashboard/service-history/HistoryHeader";
import { HistoryStats } from "@/app/components/dashboard/service-history/HistoryStats";
import { HistoryCharts } from "@/app/components/dashboard/service-history/HistoryCharts";
import { HistoryTabs } from "@/app/components/dashboard/service-history/HistoryTabs";
import { HistoryFilters } from "@/app/components/dashboard/service-history/HistoryFilters";
import { OccurrenceList } from "@/app/components/dashboard/service-history/OccurrenceList";
import { ProgrammeArchive } from "@/app/components/dashboard/service-history/ProgrammeArchive";
import { ReportArchive } from "@/app/components/dashboard/service-history/ReportArchive";
import { getServiceHistory } from "@/lib/services/service-history.service";
import { ServiceHistoryView } from "@/app/components/dashboard/service-history/ServiceHistoryView";


export default async function ServiceHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const [{ view = "services" }, data] = await Promise.all([searchParams, getServiceHistory()]);
  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6">
      <HistoryHeader />
      <div className="mt-3">
        <HistoryStats stats={data.stats} isAdmin={data.role === "admin"} />
      </div>
      <div className="mt-2">
        <HistoryCharts serviceBreakdown={data.serviceBreakdown} monthlyActivity={data.monthlyActivity} />
      </div>
      <div className="mt-3">
        <HistoryTabs active={["services", "programmes", "reports"].includes(view) ? view : "services"} />
      </div>
      <div className="mt-3">
        <ServiceHistoryView view={view} data={data} />
      </div>
    </div>
  );
}
