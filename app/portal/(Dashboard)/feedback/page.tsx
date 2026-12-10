import { redirect } from "next/navigation";
import FeedbackWorkspace from "@/components/feedback/FeedbackWorkspace";
import { getCurrentUser, requireRole } from "@/utils/auth";


export default async function FeedbackWa(request: Request) {
  const user = await getCurrentUser(request);
  if (!user) redirect("/login");
  const forbidden = requireRole(user, ["admin", "member"]);
  if (forbidden) redirect("/portal");
  return <FeedbackWorkspace role={user.role === "admin" ? "admin" : "member"} />;
}
