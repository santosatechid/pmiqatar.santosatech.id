import { type NextRequest, NextResponse } from "next/server";

import { EVENT } from "@/lib/pmi";
import { getStaffUser } from "@/services/pmi/guards";
import { buildExportWorkbook } from "@/services/pmi/registrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const staff = await getStaffUser(request.headers);
  if (!staff) {
    return NextResponse.json({ message: "Sesi panitia tidak ditemukan." }, { status: 401 });
  }
  const workbook = await buildExportWorkbook();
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(Buffer.from(workbook), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="pendaftar-${EVENT.registrationPrefix}-${stamp}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
