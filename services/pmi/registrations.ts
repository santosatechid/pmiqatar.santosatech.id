import ExcelJS from "exceljs";
import { z } from "zod";

import {
  AGE_GROUPS,
  CATEGORIES,
  EVENT,
  STATUS,
  STATUS_KEYS,
  type RegistrationStatus,
  categoryLabel,
} from "@/lib/pmi";
import { Prisma } from "@/prisma/generated/client";
import { prisma } from "@/services/prisma";
import { sendConfirmation } from "@/services/pmi/mail";
import { getEventSetting, isRegistrationOpen } from "@/services/pmi/settings";

export class RegistrationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export const registrationInput = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter.").max(120),
  email: z.string().trim().toLowerCase().email("Gunakan format nama@email.com."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s\-()]{6,20}$/, "Nomor WhatsApp tidak valid."),
  ageGroup: z.enum(AGE_GROUPS),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  address: z.string().trim().min(5, "Alamat minimal 5 karakter.").max(400),
  gender: z.enum(["perempuan", "laki-laki"]),
  category: z.string().min(2),
  groupName: z.string().trim().max(120).optional().or(z.literal("")),
  memberCount: z.coerce.number().int().min(1).max(40).optional(),
  performanceTitle: z.string().trim().max(160).optional().or(z.literal("")),
  socialLink: z.string().trim().max(300).optional().or(z.literal("")),
  videoUrl: z.string().trim().max(500).optional().or(z.literal("")),
  photoUploadId: z.string().min(1, "Foto peserta wajib diunggah."),
  documentUploadId: z.string().min(1, "Dokumen identitas wajib diunggah."),
  videoUploadId: z.string().optional().or(z.literal("")),
  extraUploadIds: z.array(z.string()).max(3).optional(),
  consent: z.boolean().refine((value) => value === true, {
    message: "Persetujuan wajib dicentang.",
  }),
  website: z.string().max(0).optional().or(z.literal("")),
});

export type RegistrationInput = z.infer<typeof registrationInput>;

export interface RegistrationSummary {
  id: string;
  registrationNo: string;
  fullName: string;
  email: string;
  phone: string;
  ageGroup: string;
  city: string | null;
  category: string;
  groupName: string | null;
  memberCount: number | null;
  status: string;
  createdAt: Date;
}

export interface RegistrationDetail extends RegistrationSummary {
  address: string;
  gender: string;
  performanceTitle: string | null;
  socialLink: string | null;
  videoUrl: string | null;
  notes: string | null;
  confirmationSentAt: Date | null;
  files: {
    id: string;
    kind: string;
    originalName: string;
    mimeType: string;
    size: number;
    createdAt: Date;
  }[];
}

function registrationNo(seq: number): string {
  return `${EVENT.registrationPrefix}-${String(seq).padStart(4, "0")}`;
}

export async function createRegistration(raw: unknown) {
  const parsed = registrationInput.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? "Isian tidak valid.";
    throw new RegistrationError(first, 422);
  }
  const input = parsed.data;

  const setting = await getEventSetting();
  if (!isRegistrationOpen(setting)) {
    throw new RegistrationError(
      "Pendaftaran sudah ditutup. Hubungi panitia lewat WhatsApp.",
      403,
    );
  }
  const category = CATEGORIES.find((c) => c.key === input.category);
  if (!category || !setting.activeCategories.includes(category.key)) {
    throw new RegistrationError("Kategori kompetisi tidak tersedia.", 422);
  }
  if (!input.videoUploadId && !input.videoUrl) {
    throw new RegistrationError(
      "Unggah video penampilan atau tempel tautannya.",
      422,
    );
  }

  const uploadIds = [
    input.photoUploadId,
    input.documentUploadId,
    input.videoUploadId,
    ...(input.extraUploadIds ?? []),
  ].filter(Boolean) as string[];

  const uploads = await prisma.upload.findMany({
    where: { id: { in: uploadIds }, registrationId: null },
    select: { id: true, kind: true },
  });
  const missing = uploadIds.find((id) => !uploads.some((u) => u.id === id));
  if (missing) {
    throw new RegistrationError(
      "Berkas belum terunggah atau sudah dipakai. Unggah ulang berkas tersebut.",
      409,
    );
  }
  const kindOf = (id: string) => uploads.find((u) => u.id === id)?.kind;
  const expect = (id: string, kind: string, label: string) => {
    if (kindOf(id) !== kind) {
      throw new RegistrationError(`Berkas ${label} tidak sesuai.`, 422);
    }
  };
  expect(input.photoUploadId, "photo", "foto");
  expect(input.documentUploadId, "document", "dokumen");
  if (input.videoUploadId) expect(input.videoUploadId, "video", "video");
  for (const id of input.extraUploadIds ?? []) expect(id, "extra", "tambahan");

  let created: RegistrationSummary;
  try {
    created = await prisma.$transaction(async (tx) => {
      const counter = await tx.eventSetting.update({
        where: { id: "main" },
        data: { registrationSeq: { increment: 1 } },
        select: { registrationSeq: true },
      });
      const registration = await tx.registration.create({
        data: {
          registrationNo: registrationNo(counter.registrationSeq),
          fullName: input.fullName,
          email: input.email,
          phone: input.phone,
          ageGroup: input.ageGroup,
          city: input.city || null,
          address: input.address,
          gender: input.gender,
          category: category.key,
          groupName: input.groupName || null,
          memberCount: input.memberCount,
          performanceTitle: input.performanceTitle || null,
          socialLink: input.socialLink || null,
          videoUrl: input.videoUrl || null,
        },
        select: {
          id: true,
          registrationNo: true,
          fullName: true,
          email: true,
          phone: true,
          ageGroup: true,
          city: true,
          category: true,
          groupName: true,
          memberCount: true,
          status: true,
          createdAt: true,
        },
      });
      await tx.upload.updateMany({
        where: { id: { in: uploadIds }, registrationId: null },
        data: { registrationId: registration.id },
      });
      return registration;
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new RegistrationError(
        "Email ini sudah terdaftar. Gunakan nomor pendaftaran yang dikirim lewat email.",
        409,
      );
    }
    throw error;
  }

  const sent = await sendConfirmation(created);
  if (sent) {
    await prisma.registration.updateMany({
      where: { id: created.id },
      data: { confirmationSentAt: new Date() },
    });
  }

  return created;
}

export interface ListFilters {
  q?: string;
  category?: string;
  status?: string;
  page?: number;
  perPage?: number;
}

export async function listRegistrations(filters: ListFilters) {
  const perPage = Math.min(Math.max(filters.perPage ?? 12, 1), 100);
  const page = Math.max(filters.page ?? 1, 1);
  const where: Prisma.RegistrationWhereInput = {};
  if (filters.q) {
    where.OR = [
      { fullName: { contains: filters.q, mode: "insensitive" } },
      { email: { contains: filters.q, mode: "insensitive" } },
      { registrationNo: { contains: filters.q, mode: "insensitive" } },
      { phone: { contains: filters.q } },
    ];
  }
  if (filters.category) where.category = filters.category;
  if (filters.status) where.status = filters.status;

  const [total, rows] = await Promise.all([
    prisma.registration.count({ where }),
    prisma.registration.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      select: {
        id: true,
        registrationNo: true,
        fullName: true,
        email: true,
        phone: true,
        ageGroup: true,
        city: true,
        category: true,
        groupName: true,
        memberCount: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  return { rows, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getRegistration(id: string) {
  return prisma.registration.findUnique({
    where: { id },
    select: {
      id: true,
      registrationNo: true,
      fullName: true,
      email: true,
      phone: true,
      ageGroup: true,
      city: true,
      address: true,
      gender: true,
      category: true,
      groupName: true,
      memberCount: true,
      performanceTitle: true,
      socialLink: true,
      videoUrl: true,
      status: true,
      notes: true,
      confirmationSentAt: true,
      createdAt: true,
      files: {
        select: {
          id: true,
          kind: true,
          originalName: true,
          mimeType: true,
          size: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function updateRegistration(
  id: string,
  data: { status?: string; notes?: string },
) {
  if (data.status && !STATUS_KEYS.includes(data.status as RegistrationStatus)) {
    throw new RegistrationError("Status tidak dikenal.", 422);
  }
  const exists = await prisma.registration.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!exists) throw new RegistrationError("Pendaftar tidak ditemukan.", 404);
  return prisma.registration.update({
    where: { id },
    data: {
      ...(data.status ? { status: data.status } : {}),
      ...(typeof data.notes === "string" ? { notes: data.notes.slice(0, 2000) } : {}),
    },
    select: { id: true, status: true, notes: true },
  });
}

export interface Stats {
  total: number;
  verified: number;
  waiting: number;
  rejected: number;
  byCategory: { category: string; label: string; count: number }[];
}

export async function getStats(): Promise<Stats> {
  const [total, byStatus, byCategory, categoryRows] = await Promise.all([
    prisma.registration.count(),
    prisma.registration.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.registration.groupBy({ by: ["category"], _count: { _all: true } }),
    Promise.resolve(CATEGORIES),
  ]);
  const statusCount = (key: string) =>
    byStatus.find((row) => row.status === key)?._count._all ?? 0;
  return {
    total,
    verified: statusCount("terverifikasi"),
    waiting: statusCount("menunggu") + statusCount("baru"),
    rejected: statusCount("ditolak"),
    byCategory: categoryRows.map((c) => ({
      category: c.key,
      label: c.label,
      count: byCategory.find((row) => row.category === c.key)?._count._all ?? 0,
    })),
  };
}

export async function recentRegistrations(limit = 5) {
  return prisma.registration.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      registrationNo: true,
      fullName: true,
      email: true,
      category: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function buildExportWorkbook(): Promise<Uint8Array> {
  const rows = await prisma.registration.findMany({
    orderBy: { createdAt: "asc" },
    include: { files: { select: { kind: true, originalName: true } } },
  });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = EVENT.title;
  workbook.created = new Date();
  const sheet = workbook.addWorksheet("Pendaftar");

  sheet.columns = [
    { header: "No. Pendaftaran", key: "registrationNo", width: 18 },
    { header: "Nama lengkap", key: "fullName", width: 28 },
    { header: "Email", key: "email", width: 30 },
    { header: "WhatsApp", key: "phone", width: 20 },
    { header: "Kategori umur", key: "ageGroup", width: 14 },
    { header: "Jenis kelamin", key: "gender", width: 15 },
    { header: "Kota", key: "city", width: 18 },
    { header: "Alamat", key: "address", width: 40 },
    { header: "Kategori lomba", key: "category", width: 16 },
    { header: "Nama grup", key: "groupName", width: 24 },
    { header: "Jumlah anggota", key: "memberCount", width: 15 },
    { header: "Judul penampilan", key: "performanceTitle", width: 24 },
    { header: "Sosmed", key: "socialLink", width: 30 },
    { header: "Video", key: "video", width: 32 },
    { header: "Foto", key: "photo", width: 28 },
    { header: "Dokumen", key: "document", width: 28 },
    { header: "Dokumen tambahan", key: "extras", width: 34 },
    { header: "Status", key: "status", width: 16 },
    { header: "Catatan internal", key: "notes", width: 32 },
    { header: "Tanggal daftar", key: "createdAt", width: 20 },
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFF4F4F2" },
  };
  sheet.views = [{ state: "frozen", ySplit: 1 }];

  const fileOf = (row: (typeof rows)[number], kind: string) =>
    row.files.filter((f) => f.kind === kind).map((f) => f.originalName).join(", ");

  for (const row of rows) {
    sheet.addRow({
      registrationNo: row.registrationNo,
      fullName: row.fullName,
      email: row.email,
      phone: row.phone,
      ageGroup: row.ageGroup,
      gender: row.gender,
      city: row.city ?? "",
      address: row.address,
      category: categoryLabel(row.category),
      groupName: row.groupName ?? "",
      memberCount: row.memberCount ?? "",
      performanceTitle: row.performanceTitle ?? "",
      socialLink: row.socialLink ?? "",
      video: row.videoUrl || fileOf(row, "video"),
      photo: fileOf(row, "photo"),
      document: fileOf(row, "document"),
      extras: fileOf(row, "extra"),
      status: STATUS[row.status as RegistrationStatus]?.label ?? row.status,
      notes: row.notes ?? "",
      createdAt: row.createdAt.toLocaleString("id-ID", { timeZone: "Asia/Qatar" }),
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}
