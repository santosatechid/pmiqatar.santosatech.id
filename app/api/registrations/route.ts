import { type NextRequest, NextResponse } from "next/server";

import { getStaffUser } from "@/services/pmi/guards";
import { clientIp, rateLimit } from "@/services/pmi/rateLimit";
import {
  RegistrationError,
  createRegistration,
  listRegistrations,
} from "@/services/pmi/registrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const ip = clientIp(request.headers);
  const limit = rateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { message: `Terlalu banyak percobaan. Coba lagi dalam ${limit.retryAfter} detik.` },
      { status: 429 },
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ message: "Isian pendaftaran tidak terbaca." }, { status: 400 });
    }
    const created = await createRegistration(body);
    return NextResponse.json(
      {
        registrationNo: created.registrationNo,
        fullName: created.fullName,
        email: created.email,
        category: created.category,
        groupName: created.groupName,
        status: created.status,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof RegistrationError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    console.error("[registrations:create]", error);
    return NextResponse.json(
      { message: "Pendaftaran gagal diproses. Coba lagi sebentar lagi." },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const staff = await getStaffUser(request.headers);
  if (!staff) {
    return NextResponse.json({ message: "Sesi panitia tidak ditemukan." }, { status: 401 });
  }

  const params = request.nextUrl.searchParams;
  const result = await listRegistrations({
    q: params.get("q") || undefined,
    category: params.get("category") || undefined,
    status: params.get("status") || undefined,
    page: Number(params.get("page") || 1),
    perPage: Number(params.get("perPage") || 12),
  });
  return NextResponse.json(result);
}
