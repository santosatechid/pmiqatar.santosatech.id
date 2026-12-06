"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EVENT, categoryLabel } from "@/lib/pmi";

interface Summary {
  registrationNo: string;
  fullName?: string;
  category?: string;
  groupName?: string | null;
}

export default function SuccessPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fallback = params.get("no");
    try {
      const raw = sessionStorage.getItem("pmi-last-registration");
      if (raw) {
        setSummary(JSON.parse(raw) as Summary);
        return;
      }
    } catch {
      /* ignore */
    }
    if (fallback) setSummary({ registrationNo: fallback });
  }, []);

  const number = summary?.registrationNo;

  return (
    <>
      <div className="bg-white px-5 pb-16 pt-14 md:px-20 md:pb-20 md:pt-16">
        <div className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-7 text-center">
          <h1 className="font-display text-[40px] font-medium leading-[1.05] tracking-[-1.2px] text-[#02010B] md:text-[56px]">
            Pendaftaran terkirim.
          </h1>
          <p className="max-w-[620px] text-[15px] leading-[25px] text-[#74737B]">
            {summary?.fullName ? `Terima kasih, ${summary.fullName}. ` : "Terima kasih. "}
            Simpan nomor pendaftaranmu untuk cek status dan korespondensi. Email konfirmasi dikirim
            ke alamat yang kamu isi.
          </p>

          <div className="flex w-full max-w-[520px] flex-col items-center gap-3 rounded-3xl border border-[#E3E3DF] bg-[#F4F4F2] px-8 py-7">
            <p className="text-[10px] font-semibold tracking-[1.4px] text-[#74737B]">
              NOMOR PENDAFTARAN
            </p>
            <p className="font-display text-[38px] font-medium tracking-[-0.5px] text-[#02010B] md:text-[48px]">
              {number || "PTQ27-XXXX"}
            </p>
            {number && (
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(number);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="text-[10px] font-semibold tracking-[1px] text-[#8A1538]"
              >
                {copied ? "TERSALIN" : "SALIN NOMOR"}
              </button>
            )}
          </div>

          <div className="grid w-full gap-3 sm:grid-cols-3">
            {[
              {
                label: "KATEGORI",
                value: summary?.category
                  ? `${categoryLabel(summary.category)}${summary.groupName ? ` — ${summary.groupName}` : ""}`
                  : "-",
              },
              { label: "STATUS", value: "Baru · menunggu verifikasi" },
              { label: "DEADLINE BERKAS", value: EVENT.deadlineLabel },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-1.5 rounded-[10px] border border-[#E3E3DF] px-5 py-4 text-left"
              >
                <span className="text-[10px] font-semibold tracking-[1px] text-[#74737B]">
                  {item.label}
                </span>
                <span className="text-[13px] text-[#02010B]">{item.value}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-12 items-center rounded-full bg-[#02010B] px-7 text-[13px] font-medium text-white hover:bg-[#14131C]"
            >
              UNDUH BUKTI (PRINT/PDF)
            </button>
            <a
              href={`https://wa.me/${EVENT.whatsappRaw}?text=${encodeURIComponent(
                `Halo panitia, saya sudah mendaftar dengan nomor ${number || ""}.`,
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex h-12 items-center rounded-full border border-[#02010B] px-7 text-[13px] font-medium text-[#02010B] hover:bg-[#F4F4F2]"
            >
              HUBUNGI PANITIA
            </a>
          </div>

          <p className="text-[12px] text-[#74737B]">
            Belum menerima email? Periksa folder spam atau hubungi panitia dengan nomor di atas.
          </p>

          <Link href="/" className="text-[12px] font-medium text-[#02010B] underline underline-offset-4">
            Kembali ke beranda
          </Link>
        </div>
      </div>

      <section className="bg-[#F4F4F2] px-5 py-12 md:px-20 md:py-14">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-5">
          <h2 className="font-display text-[26px] font-medium text-[#02010B] md:text-[28px]">
            Apa yang terjadi selanjutnya
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Verifikasi berkas", desc: "Panitia memeriksa foto, dokumen, dan video. Maksimal 10 hari kerja." },
              { title: "Pengumuman finalis", desc: "Hasil dikirim ke email pada 20 Maret 2027." },
              { title: "Briefing & soundcheck", desc: "Technical meeting daring pada 5 April 2027." },
              { title: "Hari-H", desc: "Tampil di Lusail Cultural Center, 16—17 April 2027." },
            ].map((step, index) => (
              <div
                key={step.title}
                className="flex flex-col gap-2 rounded-2xl border border-[#E3E3DF] bg-white p-5"
              >
                <span className="text-[10px] font-semibold tracking-[1px] text-[#8A1538]">
                  0{index + 1}
                </span>
                <span className="text-[16px] text-[#02010B]">{step.title}</span>
                <span className="text-[12px] leading-[18px] text-[#74737B]">{step.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
