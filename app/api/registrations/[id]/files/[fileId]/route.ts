import { Readable } from "node:stream";
import { type NextRequest, NextResponse } from "next/server";

import { getStaffUser } from "@/services/pmi/guards";
import { isAllowedRemoteUrl, uploadReadStream } from "@/services/pmi/storage";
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
    select: {
      id: true,
      storedName: true,
      remoteUrl: true,
      originalName: true,
      mimeType: true,
      size: true,
    },
  });
  if (!file) {
    return NextResponse.json({ message: "Berkas tidak ditemukan." }, { status: 404 });
  }

  const inline = file.mimeType.startsWith("image/") || file.mimeType === "application/pdf";
  const safeName = file.originalName.replace(/["\\\r\n]/g, "_");
  const headers = new Headers({
    "Content-Type": file.mimeType,
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });

  // Fileserver uploads: proxy through this authenticated route so the raw
  // public URL never reaches the browser. Range is forwarded for video seeking.
  if (file.remoteUrl) {
    if (!isAllowedRemoteUrl(file.remoteUrl)) {
      return NextResponse.json({ message: "URL berkas tidak diizinkan." }, { status: 502 });
    }
    const range = request.headers.get("range");
    let upstream: Response;
    try {
      upstream = await fetch(file.remoteUrl, {
        headers: range ? { Range: range } : undefined,
        cache: "no-store",
      });
    } catch (error) {
      console.error("[files] gagal mengambil berkas remote", error);
      return NextResponse.json({ message: "Berkas remote tidak bisa diambil." }, { status: 502 });
    }
    if (!upstream.ok && upstream.status !== 206) {
      return NextResponse.json({ message: "Berkas remote tidak ditemukan." }, { status: 502 });
    }
    for (const key of ["content-length", "content-range", "accept-ranges"]) {
      const value = upstream.headers.get(key);
      if (value) headers.set(key, value);
    }
    return new NextResponse(upstream.body, { status: upstream.status, headers });
  }

  if (!file.storedName) {
    return NextResponse.json({ message: "Berkas tidak ditemukan." }, { status: 404 });
  }
  headers.set("Content-Length", String(file.size));
  return new NextResponse(
    Readable.toWeb(uploadReadStream(file.storedName)) as ReadableStream,
    { headers },
  );
}
