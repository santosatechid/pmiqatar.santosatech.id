import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { CATEGORIES } from "@/lib/pmi";
import { getStaffUser, isAdmin } from "@/services/pmi/guards";
import { getEventSetting, getPublicEvent } from "@/services/pmi/settings";
import { prisma } from "@/services/prisma";

export async function GET() {
  return NextResponse.json(await getPublicEvent());
}

const patchSchema = z.object({
  isOpen: z.boolean(),
  deadline: z.string().datetime({ offset: true }),
  activeCategories: z.array(z.string()).max(CATEGORIES.length),
  whatsapp: z.string().trim().min(6).max(40),
  email: z.string().trim().email(),
});

export async function PATCH(request: NextRequest) {
  const staff = await getStaffUser(request.headers);
  if (!staff) {
    return NextResponse.json({ message: "Sesi panitia tidak ditemukan." }, { status: 401 });
  }
  if (!isAdmin(staff)) {
    return NextResponse.json({ message: "Hanya admin yang dapat mengubah pengaturan." }, { status: 403 });
  }

  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Isian pengaturan tidak valid." },
      { status: 422 },
    );
  }
  const valid: string[] = CATEGORIES.map((c) => c.key);
  const activeCategories = parsed.data.activeCategories.filter((key) => valid.includes(key));

  const updated = await prisma.eventSetting.update({
    where: { id: "main" },
    data: {
      isOpen: parsed.data.isOpen,
      deadline: new Date(parsed.data.deadline),
      activeCategories,
      whatsapp: parsed.data.whatsapp,
      email: parsed.data.email,
    },
  });
  await getEventSetting();

  return NextResponse.json({
    isOpen: updated.isOpen,
    deadline: updated.deadline,
    activeCategories: updated.activeCategories,
    whatsapp: updated.whatsapp,
    email: updated.email,
  });
}

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
