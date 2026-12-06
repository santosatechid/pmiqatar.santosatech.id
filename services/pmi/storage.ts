import { mkdir, open, unlink } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

import { UPLOAD_RULES } from "@/lib/pmi";

export const UPLOAD_ROOT = process.env.UPLOAD_DIR
  ? path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "storage", "uploads");

/** Where the browser sends files when set; falls back to local disk. */
export const FILESERVER_URL = process.env.NEXT_PUBLIC_FILESERVER_URL;

export function isAllowedRemoteUrl(value: string): boolean {
  if (!FILESERVER_URL) return false;
  try {
    const file = new URL(value);
    const server = new URL(FILESERVER_URL);
    return file.protocol === server.protocol && file.host === server.host;
  } catch {
    return false;
  }
}

/** Only extensions a participant may hand us; never trust the client string. */
const EXTENSION_BY_MIME: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "application/pdf": [".pdf"],
  "video/mp4": [".mp4"],
};

export class UploadError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function saveUploadStream(
  body: ReadableStream<Uint8Array> | null,
  options: { kind: string; fileName: string; mimeType: string },
): Promise<{ storedName: string; size: number; mimeType: string }> {
  const rule = UPLOAD_RULES[options.kind];
  if (!rule) throw new UploadError("Jenis berkas tidak dikenal.");
  if (!body) throw new UploadError("Berkas kosong.");

  const mime = options.mimeType.split(";")[0].trim().toLowerCase();
  if (!rule.mimes.includes(mime)) {
    throw new UploadError(
      `Format berkas tidak didukung. Gunakan ${rule.accept.replaceAll(",", ", ")}.`,
    );
  }

  const requested = path.extname(options.fileName).toLowerCase();
  const allowed = EXTENSION_BY_MIME[mime] ?? [];
  const ext = allowed.includes(requested) ? requested : allowed[0];
  if (!ext) throw new UploadError("Format berkas tidak didukung.");

  await mkdir(UPLOAD_ROOT, { recursive: true });
  const storedName = `${randomUUID()}${ext}`;
  const target = path.join(UPLOAD_ROOT, storedName);
  const handle = await open(target, "w");
  const reader = body.getReader();
  const maxBytes = rule.maxMB * 1024 * 1024;
  let size = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        throw new UploadError(
          `Ukuran ${rule.label.toLowerCase()} maksimal ${rule.maxMB} MB.`,
          413,
        );
      }
      await handle.write(value);
    }
  } catch (error) {
    await handle.close();
    await removeUpload(storedName);
    throw error;
  }

  await handle.close();
  return { storedName, size, mimeType: mime };
}

export function uploadFilePath(storedName: string): string {
  // Stored names are generated, but never let a traversal slip through.
  if (!/^[a-f0-9-]+\.[a-z0-9]+$/i.test(storedName)) {
    throw new UploadError("Nama berkas tidak valid.");
  }
  return path.join(UPLOAD_ROOT, storedName);
}

export function uploadReadStream(storedName: string) {
  return createReadStream(uploadFilePath(storedName));
}

export async function removeUpload(storedName: string) {
  await unlink(uploadFilePath(storedName)).catch(() => undefined);
}
