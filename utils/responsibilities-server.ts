import "server-only";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";
import { registerModels } from "@/models/registerModels";

export async function getResponsibilityContext(request: NextRequest) {
  await dbConnect();
  const user = await getCurrentUser(request);
  if (!user) {
    return { user: null, models: null, response: NextResponse.json({ success: false, message: "Unauthorised." }, { status: 401 }) };
  }
  const role = String(user.role || "").toLowerCase();
  if (!["admin", "member"].includes(role)) {
    return { user: null, models: null, response: NextResponse.json({ success: false, message: "You do not have access to this area." }, { status: 403 }) };
  }
  return { user, models: registerModels() as any, response: null };
}

export const objectId = (value: unknown) => mongoose.Types.ObjectId.isValid(String(value || ""));
export const uid = (user: any) => String(user?._id || user?.id || "");

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function requireAssignedOccurrence(models: any, occurrenceId: string, userId: string) {
  if (!objectId(occurrenceId)) return { error: "Invalid service occurrence ID.", status: 400 };
  const occurrence = await models.ServiceOccurrence.findById(occurrenceId);
  if (!occurrence) return { error: "Service occurrence not found.", status: 404 };
  if (String(occurrence.assignedReporterId || "") !== userId) {
    return { error: "You are not authorised to submit assessments or checklists for this service. Only the assigned service reporter can submit these records.", status: 403 };
  }
  if (occurrence.status === "CANCELLED") return { error: "This service has been cancelled.", status: 409 };
  return { occurrence };
}

export async function notify(models: any, input: {
  recipient: string; actor?: string; type: string; title: string; message: string;
  resourceType: string; resourceId: string; href: string; eventKey: string;
}) {
  try {
    await models.notification.updateOne(
      { recipient: input.recipient, eventKey: input.eventKey },
      { $setOnInsert: { ...input, actor: input.actor || null, read: false, readAt: null } },
      { upsert: true }
    );
  } catch (error) {
    // A duplicate eventKey is harmless; notifications must not block the primary action.
    console.error("Responsibility notification error:", error);
  }
}

export async function notifyAdmins(models: any, input: Omit<Parameters<typeof notify>[1], "recipient">) {
  const admins = await models.User.find({ role: "admin" }).select("_id").lean();
  await Promise.all(admins.map((admin: any) => notify(models, { ...input, recipient: String(admin._id) })));
}

export function ratingBand(percentage: number) {
  if (percentage >= 90) return "Excellent";
  if (percentage >= 80) return "Very Good";
  if (percentage >= 70) return "Good";
  if (percentage >= 60) return "Fair";
  return "Needs Improvement";
}



export const pretty = (s = "") => s.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, x => x.toUpperCase());
export const dateLabel = (s: string) => s ? new Date(`${s}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Date pending";
export const badge = (s: string) => s === "APPROVED" ? "bg-emerald-50 text-emerald-700" : s === "REJECTED" ? "bg-rose-50 text-rose-700" : s === "PENDING_REVIEW" || s === "SUBMITTED" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600";

