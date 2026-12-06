import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getStaffUser } from "@/services/pmi/guards";
import {
  RegistrationError,
  getRegistration,
  updateRegistration,
} from "@/services/pmi/registrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const staff = await getStaffUser(request.headers);
  if (!staff) {
    return NextResponse.json({ message: "Sesi panitia tidak ditemukan." }, { status: 401 });
  }
  const { id } = await params;
  const registration = await getRegistration(id);
  if (!registration) {
    return NextResponse.json({ message: "Pendaftar tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json(registration);
}

const patchSchema = z.object({
  status: z.string().optional(),
  notes: z.string().max(2000).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const staff = await getStaffUser(request.headers);
  if (!staff) {
    return NextResponse.json({ message: "Sesi panitia tidak ditemukan." }, { status: 401 });
  }
  const { id } = await params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Perubahan tidak valid." }, { status: 422 });
  }
  try {
    const updated = await updateRegistration(id, parsed.data);
    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof RegistrationError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    console.error("[registrations:update]", error);
    return NextResponse.json({ message: "Status gagal disimpan." }, { status: 500 });
  }
}
