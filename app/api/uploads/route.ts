import { type NextRequest, NextResponse } from "next/server";

import { UPLOAD_RULES } from "@/lib/pmi";
import { getEventSetting, isRegistrationOpen } from "@/services/pmi/settings";
import { UploadError, saveUploadStream } from "@/services/pmi/storage";
import { clientIp, rateLimit } from "@/services/pmi/rateLimit";
import { prisma } from "@/services/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const ip = clientIp(request.headers);
  const limit = rateLimit(`upload:${ip}`, 40, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { message: `Terlalu banyak unggahan. Coba lagi dalam ${limit.retryAfter} detik.` },
      { status: 429 },
    );
  }

  const setting = await getEventSetting();
  if (!isRegistrationOpen(setting)) {
    return NextResponse.json(
      { message: "Pendaftaran sudah ditutup." },
      { status: 403 },
    );
  }

  const kind = request.headers.get("x-file-kind") || "";
  const fileName = decodeURIComponent(request.headers.get("x-file-name") || "");
  const mimeType = request.headers.get("content-type") || "";
  const rule = UPLOAD_RULES[kind];
  if (!rule) {
    return NextResponse.json({ message: "Jenis berkas tidak dikenal." }, { status: 400 });
  }
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > rule.maxMB * 1024 * 1024) {
    return NextResponse.json(
      { message: `Ukuran ${rule.label.toLowerCase()} maksimal ${rule.maxMB} MB.` },
      { status: 413 },
    );
  }

  try {
    const stored = await saveUploadStream(request.body, {
      kind,
      fileName,
      mimeType,
    });
    const upload = await prisma.upload.create({
      data: {
        kind,
        originalName: fileName.slice(0, 200) || stored.storedName,
        storedName: stored.storedName,
        mimeType: stored.mimeType,
        size: stored.size,
      },
      select: { id: true, originalName: true, mimeType: true, size: true },
    });
    return NextResponse.json(upload, { status: 201 });
  } catch (error) {
    if (error instanceof UploadError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    console.error("[upload]", error);
    return NextResponse.json(
      { message: "Berkas gagal diunggah. Periksa koneksi lalu coba lagi." },
      { status: 500 },
    );
  }
}


