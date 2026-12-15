import PerformanceWorkspace from "@/components/performance/PerformanceWorkspace";
import { requireRole } from "@/utils/auth";
import { getCurrentUserFromCookies } from "@/utils/auth-cookies";
import { redirect } from "next/navigation";


export default async function PerformancePage() {
  const user = await getCurrentUserFromCookies();
  if (!user) {
    redirect("/login?callbackUrl=/portal/performance");
  }

  const forbidden = requireRole(user, ["admin", "member"]);
  if (forbidden) {
    redirect("/portal");
  }

  return (
    <PerformanceWorkspace
      role={user.role === "admin" ? "admin" : "member"}
      currentUserId={String(user._id)}
    />
  );
}
