import { Readable } from "node:stream";
import { type NextRequest, NextResponse } from "next/server";

import { getStaffUser } from "@/services/pmi/guards";
import { uploadReadStream } from "@/services/pmi/storage";
import { prisma } from "@/services/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; fileId: string }> },
) {
  const staff = await getStaffUser(request.headers);
  if (!staff) {
    return NextResponse.json({ message: "Sesi panitia tidak ditemukan." }, { status: 401 });
  }
  const { id, fileId } = await params;
  const file = await prisma.upload.findFirst({
    where: { id: fileId, registrationId: id },
    select: { id: true, storedName: true, originalName: true, mimeType: true, size: true },
  });
  if (!file) {
    return NextResponse.json({ message: "Berkas tidak ditemukan." }, { status: 404 });
  }

  const inline = file.mimeType.startsWith("image/") || file.mimeType === "application/pdf";
  const safeName = file.originalName.replace(/["\\\r\n]/g, "_");
  return new NextResponse(Readable.toWeb(uploadReadStream(file.storedName)) as ReadableStream, {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(file.size),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
