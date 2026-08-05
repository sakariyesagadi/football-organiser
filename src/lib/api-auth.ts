import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Guards an API route. Returns the session when authenticated, otherwise a
 * 401 NextResponse the caller should return immediately.
 *
 *   const session = await requireSession();
 *   if (session instanceof NextResponse) return session;
 */
export async function requireSession() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session;
}
