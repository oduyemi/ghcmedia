import PerformanceWorkspace from "@/components/performance/PerformanceWorkspace";
import { getCurrentUser, requireRole } from "@/utils/auth";
import { redirect } from "next/navigation";


export default async function PerformancePage(request: Request) {
  const user = await getCurrentUser(request);
  if (!user) redirect("/login");
  const forbidden = requireRole(user, ["admin", "member"]);
  if (forbidden) redirect("/portal");

  return (
    <PerformanceWorkspace
      role={user.role === "admin" ? "admin" : "member"}
      currentUserId={String(user._id)}
    />
  );
}
