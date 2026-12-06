import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { sendContactNotice } from "@/services/pmi/mail";
import { clientIp, rateLimit } from "@/services/pmi/rateLimit";
import { prisma } from "@/services/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
  email: z.string().trim().email("Gunakan format nama@email.com."),
  registrationNo: z.string().trim().max(30).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter.").max(3000),
});

export async function POST(request: NextRequest) {
  const ip = clientIp(request.headers);
  const limit = rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { message: `Terlalu banyak pesan. Coba lagi dalam ${limit.retryAfter} detik.` },
      { status: 429 },
    );
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Pesan tidak valid." },
      { status: 422 },
    );
  }

  const data = parsed.data;
  await prisma.contactMessage.create({
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      registrationNo: data.registrationNo || null,
      message: data.message,
    },
  });
  await sendContactNotice(data);

  return NextResponse.json({ ok: true });
}
