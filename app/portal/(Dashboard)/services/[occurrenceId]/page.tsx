import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ClipboardCheck, FileText, UserRound, Video } from "lucide-react";
import { HistoryHeader } from "@/app/components/dashboard/service-history/HistoryHeader";
import { Badge } from "@/components/ui/badge";
import { getOccurrenceDetail } from "@/lib/services/service-history.service";


function Panel({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <div className="mb-4 flex items-center gap-2"><Icon className="h-5 w-5 text-[#00A3E0]" /><h2 className="font-semibold text-slate-900 dark:text-white">{title}</h2></div>
    {children}
  </section>;
}

export default async function OccurrenceDetailPage({ params }: { params: Promise<{ occurrenceId: string }> }) {
  const { occurrenceId } = await params;
  const data = await getOccurrenceDetail(occurrenceId);
  if (!data) notFound();
  const { occurrence, assessments, checklists, reports } = data;
  const date = new Intl.DateTimeFormat("en-NG", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(occurrence.startsAt));

  return <div className="mx-auto max-w-[1300px] space-y-6">
    <HistoryHeader eyebrow={occurrence.serviceType} title={occurrence.title || occurrence.serviceType} description="Service occurrence record and associated media-team activity." backHref="/portal/service-history" />
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-slate-500">{occurrence.serviceType.replaceAll("_", " ")}</p><h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{occurrence.title || "Service occurrence"}</h2><p className="mt-2 text-sm text-slate-500">{date}</p></div><Badge variant="outline">{occurrence.status}</Badge></div>
      {occurrence.notes && <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{occurrence.notes}</p>}
    </section>
    <div className="grid gap-4 md:grid-cols-3">
      <MiniStat icon={Video} label="Approved assessments" value={assessments.length} />
      <MiniStat icon={ClipboardCheck} label="Checklist submissions" value={checklists.length} />
      <MiniStat icon={FileText} label="Available reports" value={reports.length} />
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      <Panel title="Camera assessments" icon={Video}>
        {assessments.length ? <div className="space-y-3">{assessments.map((item: any) => <div key={item.id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800"><div className="flex items-start justify-between gap-3"><div><p className="font-medium text-slate-900 dark:text-white">{item.cameraPosition?.replaceAll("_", " ") || "Camera assessment"}</p><p className="mt-1 text-xs text-slate-500">Assessment record · {new Date(item.createdAt).toLocaleDateString("en-NG", { timeZone: "Africa/Lagos" })}</p></div><div className="text-right"><p className="font-bold text-[#0B2265] dark:text-[#55C8EF]">{item.percentage ?? "—"}{item.percentage != null ? "%" : ""}</p><p className="text-xs text-slate-500">{item.ratingBand || "Not rated"}</p></div></div>{item.keyStrengths?.length > 0 && <p className="mt-3 text-sm text-slate-600 dark:text-slate-300"><strong>Strengths:</strong> {item.keyStrengths.join(", ")}</p>}{item.areasForImprovement?.length > 0 && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300"><strong>Development areas:</strong> {item.areasForImprovement.join(", ")}</p>}{item.specificFeedback && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">{item.specificFeedback}</p>}</div>)}</div> : <Empty text="No assessment records are available to you for this service." />}
      </Panel>
      <Panel title="Checklist submissions" icon={ClipboardCheck}>
        {checklists.length ? <div className="space-y-3">{checklists.map((item: any) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 dark:border-slate-800"><div><p className="font-medium text-slate-900 dark:text-white">{item.title}</p><p className="mt-1 text-xs text-slate-500">Submitted {item.submittedAt ? new Date(item.submittedAt).toLocaleString("en-NG", { timeZone: "Africa/Lagos" }) : "—"}</p></div><Badge variant="outline">{item.status}</Badge></div>)}</div> : <Empty text="No checklist submissions are available to you for this service." />}
      </Panel>
    </div>
    <Panel title="Service reports" icon={FileText}>
      {reports.length ? <div className="space-y-3">{reports.map((item: any) => <Link key={item.id} href={`/portal/service-history/reports/${item.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 hover:border-[#00A3E0]/50 dark:border-slate-800"><div><p className="font-medium text-slate-900 dark:text-white">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.date ? new Date(item.date).toLocaleDateString("en-NG", { timeZone: "Africa/Lagos" }) : ""}</p></div><div className="flex items-center gap-2"><Badge variant="outline">{item.status}</Badge><ArrowUpRight className="h-4 w-4 text-slate-400" /></div></Link>)}</div> : <Empty text="No reports are available for this service." />}
    </Panel>
    <Panel title="Activity history" icon={UserRound}><Empty text="A reliable activity timeline will be available when an audit/event-history model is introduced. This page does not infer historical actions from the current record." /></Panel>
  </div>;
}

function MiniStat({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: number }) {
  return <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center gap-2 text-slate-500"><Icon className="h-4 w-4" /><span className="text-xs">{label}</span></div><p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{value}</p></div>;
}
function Empty({ text }: { text: string }) { return <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">{text}</div>; }
