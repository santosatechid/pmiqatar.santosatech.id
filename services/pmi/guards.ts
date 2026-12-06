import { auth } from "@/services/auth/auth";
import { prisma } from "@/services/prisma";

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export async function getSessionUser(headers: Headers) {
  return auth.api.getSession({ headers });
}

/**
 * Panitia panel access: admin (full) and panitia (read + verify).
 * Anything else — including a normal participant account — is refused.
 */
export async function getStaffUser(headers: Headers): Promise<StaffUser | null> {
  const session = await auth.api.getSession({ headers });
  if (!session?.user) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!user) return null;
  const role = (user.role || "user").toLowerCase();
  if (role !== "admin" && role !== "panitia") return null;
  return { ...user, role };
}

export function isAdmin(user: StaffUser | null): boolean {
  return user?.role === "admin";
}
