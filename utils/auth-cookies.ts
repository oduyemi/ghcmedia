import "server-only";
import { cookies } from "next/headers";
import { getCurrentUserFromToken } from "@/utils/auth";


const TOKEN_COOKIE = "token";

export async function getCurrentUserFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get(TOKEN_COOKIE)?.value;

  return getCurrentUserFromToken(token);
}