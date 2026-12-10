
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCurrentUserFromToken } from "@/utils/auth";

async function ProtectedDashboard({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const user = await getCurrentUserFromToken(token);

  if (!user) {
    redirect("/admin/login");
  }

  if (user.role !== "admin") {
    redirect("/portal");
  }

  return <>{children}</>;
}

function DashboardFallback() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
        <p className="text-sm text-muted-foreground">
          Loading dashboard...
        </p>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <ProtectedDashboard>
        {children}
      </ProtectedDashboard>
    </Suspense>
  );
}
