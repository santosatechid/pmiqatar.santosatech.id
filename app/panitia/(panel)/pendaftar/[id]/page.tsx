import Link from "next/link";
import { notFound } from "next/navigation";

import { PanelTopBar } from "@/components/pmi/panelShell";
import { RegistrationActions } from "@/components/pmi/registrationActions";
import { StatusBadge, qatarDate, qatarDateTime } from "@/components/pmi/statusBadge";
import { categoryLabel, formatBytes } from "@/lib/pmi";
import { getRegistration } from "@/services/pmi/registrations";

export const dynamic = "force-dynamic";

export default async function RegistrationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const registration = await getRegistration(id);
  if (!registration) notFound();

  const photo = registration.files.find((file) => file.kind === "photo");
  const document = registration.files.find((file) => file.kind === "document");
  const video = registration.files.find((file) => file.kind === "video");
  const extras = registration.files.filter((file) => file.kind === "extra");

  const data: [string, string][] = [
    ["Email", registration.email],
    ["WhatsApp", registration.phone],
    ["Kategori umur", registration.ageGroup],
    ["Jenis kelamin", registration.gender],
    ["Kota", registration.city || "-"],
    ["Alamat", registration.address],
    ["Grup", registration.groupName || "-"],
    ["Anggota", registration.memberCount ? `${registration.memberCount} orang` : "-"],
    ["Judul", registration.performanceTitle || "-"],
    ["Sosmed", registration.socialLink || "-"],
    ["Didaftarkan", qatarDateTime(registration.createdAt)],
  ];

  return (
    <>
      <PanelTopBar title="Detail peserta">
        <Link href="/panitia/pendaftar" className="text-[11px] tracking-[0.8px] text-[#74737B]">
          ← PENDAFTAR
        </Link>
        <StatusBadge status={registration.status} />
      </PanelTopBar>

      <div className="grid gap-5 p-5 md:p-8 xl:grid-cols-[1fr_400px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-4 rounded-2xl border border-[#E3E3DF] bg-white p-5 sm:flex-row sm:items-center">
            <div className="grid h-20 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#F4F4F2]">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/registrations/${registration.id}/files/${photo.id}`}
                  alt={`Foto ${registration.fullName}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-[10px] text-[#74737B]">FOTO</span>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="font-display text-[24px] font-medium text-[#02010B]">
                {registration.fullName}
              </p>
              <p className="text-[12px] text-[#74737B]">
                {registration.registrationNo} · {categoryLabel(registration.category)}
                {registration.groupName ? ` (${registration.groupName})` : ""} · Daftar{" "}
                {qatarDate(registration.createdAt)}
              </p>
              <StatusBadge status={registration.status} />
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-[#E3E3DF] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] text-[#02010B]">Video penampilan</p>
              <span className="text-[11px] text-[#74737B]">
                {video ? `${formatBytes(video.size)} · ${video.originalName}` : "Tautan"}
              </span>
            </div>
            {video ? (
              <video
                controls
                preload="metadata"
                src={`/api/registrations/${registration.id}/files/${video.id}`}
                className="max-h-[320px] w-full rounded-lg bg-[#0E0D16]"
              />
            ) : registration.videoUrl ? (
              <a
                href={registration.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex h-11 items-center justify-center rounded-full border border-[#02010B] text-[12px] font-medium text-[#02010B] hover:bg-[#F4F4F2]"
              >
                BUKA TAUTAN VIDEO ↗
              </a>
            ) : (
              <p className="rounded-lg bg-[#FBEFE2] p-3 text-[12px] text-[#A85A0B]">
                Peserta belum mengunggah video atau tautan.
              </p>
            )}
          </div>

          <div className="flex flex-col rounded-2xl border border-[#E3E3DF] bg-white px-4 py-2">
            <div className="flex items-center justify-between py-3">
              <p className="text-[13px] text-[#02010B]">Berkas peserta</p>
              <span className="text-[11px] text-[#74737B]">Akses privat · hanya panitia</span>
            </div>
            {registration.files.length === 0 && (
              <p className="py-4 text-[12px] text-[#74737B]">Tidak ada berkas.</p>
            )}
            {registration.files.map((file) => (
              <div
                key={file.id}
                className="flex flex-wrap items-center gap-3 border-t border-[#E3E3DF] py-2.5"
              >
                <span className="min-w-0 flex-1 truncate text-[12px] text-[#02010B]">
                  {file.originalName}
                </span>
                <span className="text-[11px] text-[#74737B]">{formatBytes(file.size)}</span>
                <a
                  href={`/api/registrations/${registration.id}/files/${file.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] font-semibold tracking-[0.8px] text-[#8A1538]"
                >
                  BUKA
                </a>
              </div>
            ))}
            {extras.length > 0 && (
              <p className="border-t border-[#E3E3DF] py-2 text-[11px] text-[#74737B]">
                {extras.length} dokumen tambahan
              </p>
            )}
            {registration.socialLink && (
              <div className="flex items-center justify-between border-t border-[#E3E3DF] py-2.5">
                <span className="truncate text-[12px] text-[#02010B]">
                  {registration.socialLink}
                </span>
                <a
                  href={
                    registration.socialLink.startsWith("http")
                      ? registration.socialLink
                      : `https://${registration.socialLink}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] font-semibold tracking-[0.8px] text-[#8A1538]"
                >
                  BUKA
                </a>
              </div>
            )}
            {document && (
              <p className="border-t border-[#E3E3DF] py-2 text-[11px] text-[#74737B]">
                Dokumen identitas: {document.originalName}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col rounded-2xl border border-[#E3E3DF] bg-white px-5 py-2">
            <p className="py-3 text-[10px] font-semibold tracking-[1.2px] text-[#74737B]">
              DATA PESERTA
            </p>
            {data.map(([label, value]) => (
              <div
                key={label}
                className="flex gap-4 border-t border-[#E3E3DF] py-2.5 text-[12px]"
              >
                <span className="w-[100px] shrink-0 text-[#74737B]">{label}</span>
                <span className="break-words text-[#02010B]">{value}</span>
              </div>
            ))}
            <div className="border-t border-[#E3E3DF] py-2.5 text-[11px] text-[#74737B]">
              Konfirmasi email:{" "}
              {registration.confirmationSentAt ? "terkirim" : "belum terkirim"}
            </div>
          </div>

          <RegistrationActions
            id={registration.id}
            status={registration.status}
            notes={registration.notes}
          />
        </div>
      </div>
    </>
  );
}
