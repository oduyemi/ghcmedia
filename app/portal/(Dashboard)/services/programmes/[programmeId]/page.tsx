import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, FileText, MapPin, RadioTower } from "lucide-react";
import { HistoryHeader } from "@/app/components/dashboard/service-history/HistoryHeader";
import { Badge } from "@/components/ui/badge";
import { getProgrammeDetail } from "@/lib/services/service-history.service";


export default async function ProgrammeDetailPage({ params }: { params: Promise<{ programmeId: string }> }) {
  const { programmeId } = await params;
  const data = await getProgrammeDetail(programmeId);
  if (!data) notFound();
  const { programme, occurrences, reports } = data;
  const fmt = (value: string) => new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(new Date(value));

  return <div className="mx-auto max-w-[1300px] space-y-6">
    <HistoryHeader eyebrow="SPECIAL PROGRAMME" title={programme.title} description={programme.description || "Programme overview, associated services and reports."} backHref="/portal/service-history?view=programmes" />
    <div className="grid gap-4 md:grid-cols-3">
      <Info icon={CalendarDays} label="Programme dates" value={`${fmt(programme.startDate)} – ${fmt(programme.endDate)}`} />
      <Info icon={MapPin} label="Venue" value={programme.venue || "Not specified"} />
      <Info icon={RadioTower} label="Category" value={programme.category} />
    </div>
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3"><h2 className="font-semibold text-slate-900 dark:text-white">Programme status</h2><Badge variant="outline">{programme.status} · {programme.visibility}</Badge></div>
      {programme.description && <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{programme.description}</p>}
    </section>
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="font-semibold text-slate-900 dark:text-white">Related service occurrences</h2>
      <div className="mt-4 space-y-3">{occurrences.length ? occurrences.map((item: any) => <Link key={item.id} href={`/portal/service-history/${item.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 hover:border-[#00A3E0]/50 dark:border-slate-800"><div><p className="font-medium text-slate-900 dark:text-white">{item.title}</p><p className="mt-1 text-xs text-slate-500">{fmt(item.startsAt)} · {item.serviceType.replaceAll("_", " ")}</p></div><Badge variant="outline">{item.status}</Badge></Link>) : <Empty text="No service occurrences are linked to this programme yet." />}</div>
    </section>
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="font-semibold text-slate-900 dark:text-white">Programme reports</h2>
      <div className="mt-4 space-y-3">{reports.length ? reports.map((item: any) => <Link key={item.id} href={`/portal/service-history/reports/${item.id}`} className="flex items-center justify-between rounded-xl border border-slate-100 p-4 hover:border-[#00A3E0]/50 dark:border-slate-800"><span className="flex items-center gap-2 text-sm font-medium"><FileText className="h-4 w-4 text-[#00A3E0]" />{item.title}</span><Badge variant="outline">{item.status}</Badge></Link>) : <Empty text="No programme-level reports are available." />}</div>
    </section>
  </div>;
}

function Info({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) { return <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><Icon className="h-5 w-5 text-[#00A3E0]" /><p className="mt-3 text-xs text-slate-500">{label}</p><p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{value}</p></div>; }
function Empty({ text }: { text: string }) { return <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">{text}</div>; }
