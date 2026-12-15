import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCurrentUserFromToken } from "@/utils/auth";

export default async function AdminLayout({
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


  return <>{children}</>;
}