import { NextRequest, NextResponse } from "next/server";
import { protectRoute } from "@/utils/routeguard";


export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith("/portal")) {
    return protectRoute(request, ["admin", "member"]);
  }

  return NextResponse.next();
}




export const config = {
  matcher: ["/portal/:path*"],
};
