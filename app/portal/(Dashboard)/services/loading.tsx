import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return <div className="mx-auto max-w-[1500px] space-y-6">
    <Skeleton className="h-48 w-full rounded-3xl" />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
    <div className="grid gap-4 xl:grid-cols-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}</div>
    <Skeleton className="h-14 rounded-xl" />
    <Skeleton className="h-64 rounded-2xl" />
  </div>;
}
