import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function requireAdmin() {
  const session = await auth();

  if (session?.user?.role !== "admin") {
    redirect("/unauthorized");
  }

  return session;
}

// For server actions: server actions can be called directly over HTTP by
// anyone, so admin-only actions must check the role themselves. Throws instead
// of redirecting so callers' try/catch blocks return a clean error message.
export async function assertAdmin() {
  const session = await auth();

  if (session?.user?.role !== "admin") {
    throw new Error("You are not authorized to perform this action");
  }

  return session;
}
