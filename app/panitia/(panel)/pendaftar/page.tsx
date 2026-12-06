import Link from "next/link";
import { Search } from "lucide-react";

import { PanelTopBar } from "@/components/pmi/panelShell";
import { StatusBadge, qatarDate } from "@/components/pmi/statusBadge";
import { CATEGORIES, STATUS, categoryLabel } from "@/lib/pmi";
import { listRegistrations } from "@/services/pmi/registrations";

export const dynamic = "force-dynamic";

interface SearchParams {
  q?: string;
  category?: string;
  status?: string;
  page?: string;
}

const control =
  "h-[38px] rounded-full border border-[#E3E3DF] bg-white px-4 text-[12px] text-[#02010B] outline-none focus:border-[#02010B]";

export default async function RegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Number(params.page || 1) || 1;
  const result = await listRegistrations({
    q: params.q,
    category: params.category,
    status: params.status,
    page,
    perPage: 12,
  });

  const pageLink = (target: number) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.category) query.set("category", params.category);
    if (params.status) query.set("status", params.status);
    query.set("page", String(target));
    return `/panitia/pendaftar?${query.toString()}`;
  };

  return (
    <>
      <PanelTopBar title="Pendaftar">
        <a
          href="/api/registrations/export"
          className="flex h-9 items-center rounded-full bg-[#02010B] px-4 text-[12px] font-medium text-white hover:bg-[#14131C]"
        >
          Export Excel ({result.total})
        </a>
      </PanelTopBar>

      <div className="flex flex-col gap-4 p-5 md:p-8">
        <form
          action="/panitia/pendaftar"
          className="flex flex-wrap items-center gap-2.5"
        >
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#74737B]" />
            <input
              name="q"
              defaultValue={params.q}
              placeholder="Cari nama, email, nomor…"
              className="h-[38px] w-full rounded-[10px] border border-[#E3E3DF] bg-white pl-9 pr-3 text-[13px] text-[#02010B] outline-none placeholder:text-[#74737B] focus:border-[#02010B] sm:w-[320px]"
            />
          </label>

          <select name="category" defaultValue={params.category || ""} className={control}>
            <option value="">Kategori · Semua</option>
            {CATEGORIES.map((category) => (
              <option key={category.key} value={category.key}>
                {category.label}
              </option>
            ))}
          </select>

          <select name="status" defaultValue={params.status || ""} className={control}>
            <option value="">Status · Semua</option>
            {Object.entries(STATUS).map(([key, entry]) => (
              <option key={key} value={key}>
                {entry.label}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="h-[38px] rounded-full bg-[#8A1538] px-5 text-[12px] font-medium text-white hover:bg-[#5E0E26]"
          >
            Terapkan
          </button>

          {(params.q || params.category || params.status) && (
            <Link
              href="/panitia/pendaftar"
              className="text-[12px] text-[#74737B] underline-offset-4 hover:underline"
            >
              Reset filter
            </Link>
          )}

          <span className="ml-auto text-[12px] text-[#74737B]">{result.total} hasil</span>
        </form>

        <div className="overflow-hidden rounded-2xl border border-[#E3E3DF] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="bg-[#F4F4F2] text-[10px] font-semibold tracking-[1px] text-[#74737B]">
                  <th className="px-4 py-3">PESERTA</th>
                  <th className="px-4 py-3">NO. DAFTAR</th>
                  <th className="px-4 py-3">KATEGORI</th>
                  <th className="px-4 py-3">UMUR</th>
                  <th className="px-4 py-3">STATUS</th>
                  <th className="px-4 py-3">TANGGAL</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => (
                  <tr key={row.id} className="border-t border-[#E3E3DF] hover:bg-[#FAFAF8]">
                    <td className="px-4 py-3">
                      <Link href={`/panitia/pendaftar/${row.id}`} className="group block">
                        <span className="block text-[13px] text-[#02010B] group-hover:text-[#8A1538]">
                          {row.fullName}
                        </span>
                        <span className="block text-[11px] text-[#74737B]">{row.email}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-[#02010B]">{row.registrationNo}</td>
                    <td className="px-4 py-3 text-[12px] text-[#74737B]">
                      {categoryLabel(row.category)}
                      {row.groupName ? ` · ${row.groupName}` : ""}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-[#74737B]">{row.ageGroup}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3 text-[12px] text-[#74737B]">
                      {qatarDate(row.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/panitia/pendaftar/${row.id}`}
                        aria-label={`Buka ${row.fullName}`}
                        className="inline-grid size-8 place-items-center rounded-lg bg-[#F4F4F2] text-[#02010B] hover:bg-[#E3E3DF]"
                      >
                        →
                      </Link>
                    </td>
                  </tr>
                ))}
                {result.rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-14 text-center">
                      <p className="text-[16px] text-[#02010B]">Belum ada pendaftar</p>
                      <p className="mx-auto mt-1 max-w-[420px] text-[12px] leading-[18px] text-[#74737B]">
                        Data muncul setelah peserta pertama mengirim formulir. Filter yang dipilih
                        mungkin terlalu sempit.
                      </p>
                      <Link
                        href="/panitia/pendaftar"
                        className="mt-4 inline-flex h-10 items-center rounded-full border border-[#02010B] px-5 text-[11px] font-semibold tracking-[0.8px] text-[#02010B]"
                      >
                        RESET FILTER
                      </Link>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#E3E3DF] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[12px] text-[#74737B]">
              Menampilkan {result.rows.length === 0 ? 0 : (result.page - 1) * result.perPage + 1}—
              {(result.page - 1) * result.perPage + result.rows.length} dari {result.total}{" "}
              pendaftar
            </span>
            <div className="flex items-center gap-1.5">
              {result.page > 1 && (
                <Link
                  href={pageLink(result.page - 1)}
                  className="grid size-8 place-items-center rounded-lg border border-[#E3E3DF] text-[12px] text-[#02010B]"
                >
                  ←
                </Link>
              )}
              {Array.from({ length: Math.min(5, result.pages) }, (_, index) => {
                const start = Math.max(1, Math.min(result.page - 2, result.pages - 4));
                return start + index;
              }).map((number) => (
                <Link
                  key={number}
                  href={pageLink(number)}
                  className={`grid size-8 place-items-center rounded-lg border text-[12px] ${
                    number === result.page
                      ? "border-[#02010B] bg-[#02010B] text-white"
                      : "border-[#E3E3DF] text-[#02010B]"
                  }`}
                >
                  {number}
                </Link>
              ))}
              {result.page < result.pages && (
                <Link
                  href={pageLink(result.page + 1)}
                  className="grid size-8 place-items-center rounded-lg border border-[#E3E3DF] text-[12px] text-[#02010B]"
                >
                  →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
