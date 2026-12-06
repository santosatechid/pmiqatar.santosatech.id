import Link from "next/link";

import { Kicker, PageHeader } from "@/components/pmi/siteChrome";
import { CATEGORIES, EVENT } from "@/lib/pmi";

export const metadata = { title: "Tentang acara — PMI Talent Qatar 2027" };

const FACTS = [
  { label: "Penyelenggara", value: "PB PMI Qatar" },
  { label: "Mitra", value: "Qatar Foundation" },
  { label: "Lokasi final", value: EVENT.venueShort },
  { label: "Tanggal", value: EVENT.dateLabel },
  { label: "Peserta", value: "PMI di Qatar, 18 tahun ke atas" },
  { label: "Biaya", value: "Gratis" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        crumb="TENTANG"
        title="Tentang acara"
        lead="PMI Talent Qatar 2027 adalah panggung tahunan bagi pekerja migran Indonesia di Qatar untuk menunjukkan karya seni mereka — dari suara, gerak, sampai tradisi."
      />

      <section className="px-5 py-14 md:px-20 md:py-[72px]">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-12 lg:flex-row lg:gap-20">
          <div className="flex flex-1 flex-col gap-5">
            <Kicker>LATAR BELAKANG</Kicker>
            <h2 className="font-display text-[30px] font-medium leading-[1.15] tracking-[-0.8px] text-[#02010B] md:text-[38px] md:leading-[44px]">
              Budaya yang dibawa jauh dari rumah, lalu dipanggungkan.
            </h2>
            <p className="text-[15px] leading-[26px] text-[#74737B]">
              Lebih dari 100 ribu pekerja migran Indonesia tinggal di Qatar. Banyak di antara
              mereka membawa tradisi seni yang jarang punya ruang tampil. PMI Talent Qatar hadir
              untuk memberi ruang itu: satu panggung besar, penonton lintas negara, dan rekaman
              profesional untuk setiap finalis.
            </p>
            <p className="text-[15px] leading-[26px] text-[#74737B]">
              Pendaftaran sepenuhnya online dan gratis. Peserta cukup menyiapkan video penampilan,
              dokumen identitas, dan satu foto. Panitia memverifikasi berkas dalam sepuluh hari
              kerja, lalu mengumumkan finalis lewat email dan situs ini.
            </p>
            <Link
              href="/daftar"
              className="mt-2 flex h-12 w-fit items-center rounded-full bg-[#8A1538] px-7 text-[13px] font-medium tracking-[0.4px] text-white transition-colors hover:bg-[#5E0E26]"
            >
              DAFTAR SEKARANG
            </Link>
          </div>

          <div className="flex w-full flex-col lg:max-w-[460px]">
            {FACTS.map((fact) => (
              <div
                key={fact.label}
                className="flex items-center justify-between gap-6 border-t border-[#E3E3DF] py-[18px] last:border-b"
              >
                <span className="text-[13px] text-[#74737B]">{fact.label}</span>
                <span className="text-right text-[13px] text-[#02010B]">{fact.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="aturan" className="bg-[#F4F4F2] px-5 py-14 md:px-20 md:py-16">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="font-display text-[28px] font-medium tracking-[-0.6px] text-[#02010B] md:text-[32px]">
              Aturan singkat per kategori
            </h2>
            <p className="text-[11px] font-semibold tracking-[0.8px] text-[#74737B]">
              SATU PESERTA · SATU KATEGORI
            </p>
          </div>

          {CATEGORIES.map((category) => (
            <div
              key={category.key}
              className="flex flex-col gap-2 border-t border-[#E3E3DF] py-5 sm:flex-row sm:items-start sm:gap-6"
            >
              <span className="font-display text-[20px] font-medium text-[#02010B] sm:w-[200px]">
                {category.label}
              </span>
              <p className="flex-1 text-[13px] leading-[21px] text-[#74737B]">{category.rule}</p>
              <span className="text-[12px] text-[#02010B] sm:w-[90px] sm:text-right">
                {category.duration}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 py-14 md:px-20">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 rounded-2xl bg-[#02010B] px-6 py-10 md:px-12">
          <Kicker light>SETELAH DIKIRIM</Kicker>
          <h2 className="font-display text-[26px] font-medium text-white md:text-[32px]">
            Apa yang terjadi selanjutnya
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Verifikasi berkas", desc: "Panitia memeriksa foto, dokumen, dan video. Maksimal 10 hari kerja." },
              { title: "Pengumuman finalis", desc: "Hasil dikirim ke email pada 20 Maret 2027." },
              { title: "Briefing & soundcheck", desc: "Technical meeting daring pada 5 April 2027." },
              { title: "Hari-H", desc: `Tampil di ${EVENT.venueShort}, 16—17 April 2027.` },
            ].map((step, index) => (
              <div key={step.title} className="flex flex-col gap-2 border-t border-white/15 pt-3">
                <span className="text-[10px] font-semibold tracking-[1px] text-[#E4A0B4]">
                  0{index + 1}
                </span>
                <span className="text-[14px] text-white">{step.title}</span>
                <span className="text-[12px] leading-[18px] text-white/55">{step.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
