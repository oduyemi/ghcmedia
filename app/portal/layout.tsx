
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/utils/auth";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/portal");
  }

  if (user.role !== "admin") {
    redirect("/portal");
  }

  return <>{children}</>;
}
