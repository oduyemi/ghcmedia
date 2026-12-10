"use client";
import { MessageSquareText, ShieldCheck, Sparkles } from "lucide-react";
import type { Role } from "@/types/feedback";

export default function FeedbackHeader({ role }: { role: Role }) {
  const admin = role === "admin";
  return (
    <header className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0B2265] via-[#123B8D] to-[#1766B1] p-6 text-white shadow-sm sm:p-8">
      <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
      <div className="relative z-10 max-w-2xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50">
          {admin ? <ShieldCheck size={14} /> : <Sparkles size={14} />}
          {admin ? "FEEDBACK MODERATION" : "YOUR VOICE MATTERS"}
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{admin ? "Community feedback" : "Report feedback"}</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
          {admin ? "Review members’ responses to published media reports and manage what remains visible." : "Share thoughtful feedback on published media reports and keep track of your submissions."}
        </p>
      </div>
      <MessageSquareText className="absolute bottom-5 right-7 hidden h-20 w-20 text-white/10 sm:block" strokeWidth={1} />
    </header>
  );
}
