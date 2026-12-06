import { type NextRequest, NextResponse } from "next/server";

import { UPLOAD_RULES } from "@/lib/pmi";
import { getEventSetting, isRegistrationOpen } from "@/services/pmi/settings";
import {
  UploadError,
  isAllowedRemoteUrl,
  saveUploadStream,
} from "@/services/pmi/storage";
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

  const contentType = request.headers.get("content-type") || "";

  // Fileserver mode: the browser already uploaded to NEXT_PUBLIC_FILESERVER_URL.
  // We only record the resulting URL after checking host, kind and size.
  if (contentType.includes("application/json")) {
    const body = (await request.json().catch(() => null)) as
      | { kind?: string; fileUrl?: string; originalName?: string; size?: number; mimeType?: string }
      | null;
    const kind = body?.kind || "";
    const rule = UPLOAD_RULES[kind];
    if (!rule) {
      return NextResponse.json({ message: "Jenis berkas tidak dikenal." }, { status: 400 });
    }
    const fileUrl = body?.fileUrl || "";
    if (!isAllowedRemoteUrl(fileUrl)) {
      return NextResponse.json(
        { message: "URL berkas bukan dari fileserver yang diizinkan." },
        { status: 422 },
      );
    }
    const mimeType = (body?.mimeType || "").split(";")[0].trim().toLowerCase();
    if (!rule.mimes.includes(mimeType)) {
      return NextResponse.json(
        { message: `Format berkas tidak didukung. Gunakan ${rule.accept.replaceAll(",", ", ")}.` },
        { status: 422 },
      );
    }
    const size = Number(body?.size || 0);
    if (!Number.isFinite(size) || size <= 0) {
      return NextResponse.json({ message: "Ukuran berkas tidak valid." }, { status: 422 });
    }
    if (size > rule.maxMB * 1024 * 1024) {
      return NextResponse.json(
        { message: `Ukuran ${rule.label.toLowerCase()} maksimal ${rule.maxMB} MB.` },
        { status: 413 },
      );
    }

    const upload = await prisma.upload.create({
      data: {
        kind,
        originalName: (body?.originalName || "berkas").slice(0, 200),
        storedName: null,
        remoteUrl: fileUrl,
        mimeType,
        size,
      },
      select: { id: true, originalName: true, mimeType: true, size: true },
    });
    return NextResponse.json(upload, { status: 201 });
  }

  const kind = request.headers.get("x-file-kind") || "";
  const fileName = decodeURIComponent(request.headers.get("x-file-name") || "");
  const mimeType = contentType || "";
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
