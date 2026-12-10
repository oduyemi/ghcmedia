"use client";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const tabs = [
  { value: "services", label: "All services", href: "/portal/service-history" },
  { value: "programmes", label: "Special programmes", href: "/portal/service-history?view=programmes" },
  { value: "reports", label: "Reports", href: "/portal/service-history?view=reports" },
];

export function HistoryTabs({ active }: { active: string }) {
  return (
    <Tabs value={active} className="w-full">
      <TabsList className="grid h-auto w-full grid-cols-3 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} asChild className="rounded-lg py-2 text-xs data-[state=active]:bg-white data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700 sm:text-sm">
            <Link href={tab.href}>{tab.label}</Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
