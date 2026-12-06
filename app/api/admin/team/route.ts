import { randomUUID } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";

import { getStaffUser, isAdmin } from "@/services/pmi/guards";
import { prisma } from "@/services/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STAFF_ROLES = ["admin", "panitia"] as const;

export async function GET(request: NextRequest) {
  const staff = await getStaffUser(request.headers);
  if (!staff) {
    return NextResponse.json({ message: "Sesi panitia tidak ditemukan." }, { status: 401 });
  }
  const users = await prisma.user.findMany({
    where: { role: { in: [...STAFF_ROLES] } },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return NextResponse.json(users);
}

const createSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
  email: z.string().trim().toLowerCase().email("Gunakan format nama@email.com."),
  password: z.string().min(8, "Password minimal 8 karakter.").max(200),
  role: z.enum(STAFF_ROLES),
});

export async function POST(request: NextRequest) {
  const staff = await getStaffUser(request.headers);
  if (!staff) {
    return NextResponse.json({ message: "Sesi panitia tidak ditemukan." }, { status: 401 });
  }
  if (!isAdmin(staff)) {
    return NextResponse.json({ message: "Hanya admin yang dapat menambah akun." }, { status: 403 });
  }

  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Data akun tidak valid." },
      { status: 422 },
    );
  }
  const { name, email, password, role } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return NextResponse.json({ message: "Email sudah dipakai akun lain." }, { status: 409 });
  }

  const userId = randomUUID();
  const now = new Date();
  await prisma.$transaction([
    prisma.user.create({
      data: {
        id: userId,
        name,
        email,
        emailVerified: true,
        role,
        banned: false,
        createdAt: now,
        updatedAt: now,
      },
    }),
    prisma.account.create({
      data: {
        id: randomUUID(),
        accountId: userId,
        providerId: "credential",
        issuer: "local:credential",
        userId,
        password: await hashPassword(password),
        createdAt: now,
        updatedAt: now,
      },
    }),
  ]);

  return NextResponse.json(
    { id: userId, name, email, role, createdAt: now },
    { status: 201 },
  );
}
