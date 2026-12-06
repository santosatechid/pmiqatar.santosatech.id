import Link from "next/link";

import { PanelTopBar } from "@/components/pmi/panelShell";
import { StatusBadge, qatarDate } from "@/components/pmi/statusBadge";
import { CATEGORIES, STATUS, categoryLabel } from "@/lib/pmi";
import { prisma } from "@/services/prisma";
import { getEventSetting, isRegistrationOpen } from "@/services/pmi/settings";
import { getStats, recentRegistrations } from "@/services/pmi/registrations";

export const dynamic = "force-dynamic";

export default async function SummaryPage() {
  const [stats, recent, setting, statusRows] = await Promise.all([
    getStats(),
    recentRegistrations(5),
    getEventSetting(),
    prisma.registration.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const open = isRegistrationOpen(setting);
  const maxCategory = Math.max(1, ...stats.byCategory.map((row) => row.count));
  const statusCount = (key: string) =>
    statusRows.find((row) => row.status === key)?._count._all ?? 0;

  return (
    <>
      <PanelTopBar title="Ringkasan">
        <span
          className={`rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-[0.6px] ${
            open ? "bg-[#E7F4ED] text-[#0B7A4B]" : "bg-[#FBECEA] text-[#B42318]"
          }`}
        >
          {open ? "PENDAFTARAN DIBUKA" : "PENDAFTARAN DITUTUP"}
        </span>
        <span className="hidden text-[12px] text-[#74737B] sm:inline">
          Deadline {qatarDate(setting.deadline)}
        </span>
        <a
          href="/api/registrations/export"
          className="flex h-9 items-center rounded-full bg-[#02010B] px-4 text-[12px] font-medium text-white hover:bg-[#14131C]"
        >
          Export Excel
        </a>
      </PanelTopBar>

      <div className="flex flex-col gap-5 p-5 md:p-8">
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "PENDAFTAR", value: stats.total.toLocaleString("id-ID"), dot: "#02010B" },
            { label: "TERVERIFIKASI", value: stats.verified.toLocaleString("id-ID"), dot: "#0B7A4B" },
            { label: "MENUNGGU BERKAS", value: stats.waiting.toLocaleString("id-ID"), dot: "#A85A0B" },
            { label: "DITOLAK", value: stats.rejected.toLocaleString("id-ID"), dot: "#B42318" },
          ].map((card) => (
            <div
              key={card.label}
              className="flex flex-col gap-2 rounded-2xl border border-[#E3E3DF] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[1.2px] text-[#74737B]">
                  {card.label}
                </span>
                <span className="size-1.5 rounded-full" style={{ background: card.dot }} />
              </div>
              <span className="font-display text-[34px] font-medium text-[#02010B]">
                {card.value}
              </span>
            </div>
          ))}
        </div>

        <div className="grid gap-3.5 lg:grid-cols-[1.6fr_1fr]">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E3E3DF] bg-white p-5">
            <p className="text-[13px] text-[#02010B]">Pendaftar per kategori</p>
            {stats.byCategory.map((row) => (
              <div key={row.category} className="flex items-center gap-3">
                <span className="w-[62px] shrink-0 text-[12px] text-[#74737B]">{row.label}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F4F4F2]">
                  <span
                    className="block h-full rounded-full bg-[#02010B]"
                    style={{ width: `${Math.max(2, (row.count / maxCategory) * 100)}%` }}
                  />
                </span>
                <span className="w-10 text-right text-[12px] text-[#02010B]">{row.count}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1 rounded-2xl border border-[#E3E3DF] bg-white p-5">
            <p className="mb-1 text-[13px] text-[#02010B]">Status pendaftaran</p>
            {(Object.keys(STATUS) as (keyof typeof STATUS)[]).map((key) => (
              <div
                key={key}
                className="flex items-center justify-between border-t border-[#E3E3DF] py-2.5 first:border-t-0"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="size-1.5 rounded-full"
                    style={{
                      background:
                        key === "terverifikasi"
                          ? "#0B7A4B"
                          : key === "menunggu"
                            ? "#A85A0B"
                            : key === "ditolak"
                              ? "#B42318"
                              : "#02010B",
                    }}
                  />
                  <span className="text-[13px] text-[#02010B]">{STATUS[key].label}</span>
                </span>
                <span className="text-[13px] text-[#02010B]">{statusCount(key)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E3E3DF] bg-white">
          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-[13px] text-[#02010B]">Pendaftar terbaru</p>
            <Link
              href="/panitia/pendaftar"
              className="text-[10px] font-semibold tracking-[0.8px] text-[#8A1538]"
            >
              LIHAT SEMUA ↗
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="bg-[#F4F4F2] text-[10px] font-semibold tracking-[1px] text-[#74737B]">
                  <th className="px-5 py-2.5">PESERTA</th>
                  <th className="px-5 py-2.5">KATEGORI</th>
                  <th className="px-5 py-2.5">TANGGAL</th>
                  <th className="px-5 py-2.5">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((row) => (
                  <tr key={row.id} className="border-t border-[#E3E3DF]">
                    <td className="px-5 py-3">
                      <Link href={`/panitia/pendaftar/${row.id}`} className="group">
                        <span className="block text-[13px] text-[#02010B] group-hover:text-[#8A1538]">
                          {row.fullName}
                        </span>
                        <span className="block text-[11px] text-[#74737B]">{row.email}</span>
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-[12px] text-[#74737B]">
                      {categoryLabel(row.category)}
                    </td>
                    <td className="px-5 py-3 text-[12px] text-[#74737B]">
                      {qatarDate(row.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
                {recent.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-[13px] text-[#74737B]">
                      Belum ada pendaftar. Data muncul setelah peserta pertama mengirim formulir.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Link
              key={category.key}
              href={`/panitia/pendaftar?category=${category.key}`}
              className="rounded-full border border-[#E3E3DF] bg-white px-4 py-2 text-[12px] text-[#02010B] hover:border-[#02010B]"
            >
              Lihat {category.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
