import { notFound } from "next/navigation";
import { CalendarDays, FileText, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getReportDetail } from "@/lib/services/service-history.service";
import { HistoryHeader } from "@/app/components/dashboard/service-history/HistoryHeader";


export default async function ReportDetailPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  const data = await getReportDetail(reportId);
  if (!data) notFound();
  const { report } = data;
  const publicView = report.status === "PUBLISHED" && report.visibility === "PUBLIC";
  const displaySummary = typeof report.summary === "string"
    ? report.summary
    : report.approvedPublicSummary;

  return <div className="mx-auto max-w-[1100px] space-y-6">
    <HistoryHeader eyebrow="REPORT ARCHIVE" title={report.title} description="Report details and publication information." backHref="/portal/service-history?view=reports" />
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2"><Badge variant="outline">{report.reportType.replaceAll("_", " ")}</Badge><Badge variant="outline">{report.status.replaceAll("_", " ")}</Badge><Badge variant="outline">{report.visibility}</Badge></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Meta icon={CalendarDays} label="Report date" value={report.date ? new Date(report.date).toLocaleDateString("en-NG", { dateStyle: "full", timeZone: "Africa/Lagos" }) : "Not specified"} />
        <Meta icon={ShieldCheck} label="Publication state" value={publicView ? "Published for general viewing" : "Internal / restricted report"} />
      </div>
    </div>
    {displaySummary ? <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><h2 className="font-semibold text-slate-900 dark:text-white">Report summary</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">{displaySummary}</p></section> : <section className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700"><FileText className="mx-auto mb-3 h-6 w-6" />{publicView ? "No public summary has been added." : "A public summary is not available for this report."}</section>}
    {report.highlights?.length ? <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><h2 className="font-semibold text-slate-900 dark:text-white">Highlights</h2><div className="mt-4 space-y-3">{report.highlights.map((item: any, index: number) => <div key={item._id || item.id || index} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p className="font-medium text-slate-900 dark:text-white">{item.title || item.label || `Highlight ${index + 1}`}</p>{item.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>}</div>)}</div></section> : null}
  </div>;
}

function Meta({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) { return <div className="flex gap-3"><Icon className="mt-0.5 h-5 w-5 text-[#00A3E0]" /><div><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{value}</p></div></div>; }
