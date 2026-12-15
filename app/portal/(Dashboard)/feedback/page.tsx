import { redirect } from "next/navigation";
import FeedbackWorkspace from "@/components/feedback/FeedbackWorkspace";
import { requireRole } from "@/utils/auth";
import { getCurrentUserFromCookies } from "@/utils/auth-cookies";


export default async function FeedbackWa() {
  const user = await getCurrentUserFromCookies();
  if (!user) redirect("/login");
  const forbidden = requireRole(user, ["admin", "member"]);
  if (forbidden) redirect("/portal");
  return <FeedbackWorkspace role={user.role === "admin" ? "admin" : "member"} />;
}
