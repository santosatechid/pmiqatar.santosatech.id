import Link from "next/link";

import { Countdown } from "@/components/pmi/countdown";
import { Kicker } from "@/components/pmi/siteChrome";
import { CATEGORIES, EVENT, TIMELINE } from "@/lib/pmi";
import { getEventSetting } from "@/services/pmi/settings";
import { getStats } from "@/services/pmi/registrations";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [setting, stats] = await Promise.all([getEventSetting(), getStats()]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#02010B]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_130%_at_82%_0%,#4a1a2c_0%,#170c17_42%,#02010B_78%)]" />
        <div className="pointer-events-none absolute -right-24 top-10 hidden h-[420px] w-[520px] rotate-[-8deg] rounded-[32px] border border-white/10 bg-white/[0.04] md:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#02010B] to-transparent" />

        <div className="relative mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-5 pb-12 pt-16 md:px-0 md:pb-12 md:pt-24 lg:h-[700px] lg:justify-end lg:pt-0">
          <div className="flex items-center gap-3">
            <span className="size-1.5 rounded-full bg-[#8A1538]" />
            <p className="text-[11px] font-semibold tracking-[1.4px] text-white">
              PENDAFTARAN {setting.isOpen ? "DIBUKA" : "DITUTUP"} · {EVENT.registrationPeriod}
            </p>
          </div>

          <h1 className="font-display text-[38px] font-semibold leading-[1] tracking-[-1.4px] text-white sm:text-[60px] sm:tracking-[-2px] lg:text-[92px] lg:leading-[88px]">
            <span className="block">Talenta Indonesia,</span>
            <span className="block">panggung Qatar.</span>
          </h1>

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <p className="max-w-[480px] text-[15px] leading-[26px] text-white/75 sm:text-[16px]">
              Lomba seni untuk Pekerja Migran Indonesia di Qatar. Nyanyi, tari, nasyid, dan
              rebana — didaftarkan online dalam sepuluh menit.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/daftar"
                className="flex h-12 items-center rounded-full bg-[#8A1538] px-7 text-[13px] font-medium tracking-[0.4px] text-white transition-colors hover:bg-[#5E0E26]"
              >
                DAFTAR SEKARANG
              </Link>
              <Link
                href="/tentang#aturan"
                className="flex h-12 items-center rounded-full border border-white/50 px-7 text-[13px] font-medium tracking-[0.4px] text-white transition-colors hover:bg-white hover:text-[#02010B]"
              >
                BACA ATURAN
              </Link>
            </div>
          </div>

          <div className="h-px w-full bg-white/20" />

          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <Countdown deadline={new Date(setting.deadline).toISOString()} />
            <div className="flex flex-wrap gap-8">
              {[
                { label: "LOKASI", value: EVENT.venue },
                { label: "TANGGAL", value: EVENT.dateLabel },
                { label: "BIAYA", value: "Gratis untuk peserta" },
              ].map((meta) => (
                <div key={meta.label} className="flex flex-col gap-1">
                  <p className="text-[10px] font-semibold tracking-[1.4px] text-white/55">
                    {meta.label}
                  </p>
                  <p className="text-[13px] text-white">{meta.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-white px-5 py-14 md:px-20 md:py-16">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2.5">
              <Kicker>KATEGORI LOMBA</Kicker>
              <h2 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.8px] text-[#02010B] md:text-[44px]">
                Empat panggung, satu malam final.
              </h2>
            </div>
            <Link
              href="/tentang#aturan"
              className="text-[11px] font-semibold tracking-[0.8px] text-[#02010B] hover:text-[#8A1538]"
            >
              LIHAT ATURAN LOMBA ↗
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => (
              <Link
                key={category.key}
                href="/daftar"
                className="group flex h-[236px] flex-col justify-between rounded-2xl border border-[#E3E3DF] bg-[#F4F4F2] p-6 transition-colors hover:border-[#8A1538] hover:bg-[#F7EAEE]"
              >
                <span className="text-[11px] font-medium tracking-[0.6px] text-[#74737B]">
                  {category.index}
                </span>
                <span className="flex flex-col gap-1.5">
                  <span className="font-display text-[26px] font-medium text-[#02010B]">
                    {category.label}
                  </span>
                  <span className="text-[13px] leading-5 text-[#74737B]">{category.desc}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About strip */}
      <section className="border-t border-[#E3E3DF] bg-white px-5 py-14 md:px-20 md:py-20">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-12 lg:flex-row lg:gap-16">
          <div className="flex flex-1 flex-col gap-5">
            <Kicker>TENTANG ACARA</Kicker>
            <h2 className="font-display text-[30px] font-medium leading-[1.15] tracking-[-0.8px] text-[#02010B] md:text-[40px] md:leading-[46px]">
              Program penjaringan talenta seni Indonesia untuk panggung Qatar 2027.
            </h2>
            <p className="max-w-[600px] text-[15px] leading-[26px] text-[#74737B]">
              Diselenggarakan bersama PB PMI dan Qatar Foundation, ajang ini memberi ruang bagi
              pekerja migran Indonesia untuk tampil, bersaing sehat, dan memperkenalkan budaya
              Nusantara di Doha.
            </p>
            <Link
              href="/tentang"
              className="flex h-12 w-fit items-center rounded-full border border-[#02010B] px-7 text-[13px] font-medium text-[#02010B] transition-colors hover:bg-[#02010B] hover:text-white"
            >
              SELENGKAPNYA
            </Link>
          </div>

          <div className="flex w-full max-w-[520px] flex-col">
            {[
              { label: "Kategori lomba", value: String(CATEGORIES.length) },
              { label: "Pendaftar terverifikasi", value: stats.verified.toLocaleString("id-ID") },
              { label: "Kursi untuk penonton", value: "1.062" },
              { label: "Tidak ada biaya pendaftaran", value: "Gratis" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between border-t border-[#E3E3DF] py-6 last:border-b"
              >
                <span className="text-[14px] text-[#74737B]">{stat.label}</span>
                <span className="font-display text-[30px] font-medium text-[#02010B]">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline strip */}
      <section className="bg-[#F4F4F2] px-5 py-14 md:px-20 md:py-[72px]">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-9">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2.5">
              <Kicker>TIMELINE</Kicker>
              <h2 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.8px] text-[#02010B] md:text-[44px]">
                Dari formulir ke panggung.
              </h2>
            </div>
            <Link
              href="/timeline"
              className="text-[11px] font-semibold tracking-[0.8px] text-[#02010B] hover:text-[#8A1538]"
            >
              TIMELINE LENGKAP ↗
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
            {TIMELINE.slice(0, 5).map((step) => (
              <div
                key={step.date}
                className="flex flex-col gap-2 border-t border-[#02010B] pt-4"
              >
                <span className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-[#8A1538]" />
                  <span className="text-[10px] font-semibold tracking-[0.8px] text-[#74737B]">
                    {step.date.toUpperCase()}
                  </span>
                </span>
                <span className="font-display text-[18px] font-medium text-[#02010B]">
                  {step.title}
                </span>
                <span className="text-[12px] leading-[19px] text-[#74737B]">{step.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location strip */}
      <section className="bg-[#02010B]">
        <div className="mx-auto grid w-full max-w-[1280px] lg:grid-cols-2">
          <div className="relative h-[260px] overflow-hidden bg-[#0B0913] lg:h-[460px]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#2b1c2b_0%,#0b0913_55%,#02010B_100%)]" />
            <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(#ffffff14_1px,transparent_1px),linear-gradient(90deg,#ffffff14_1px,transparent_1px)] [background-size:52px_52px]" />
            <div className="absolute left-[28%] top-[38%] size-3 rounded-full bg-[#8A1538] ring-8 ring-[#8A1538]/20" />
          </div>
          <div className="flex flex-col justify-center gap-[18px] px-5 py-12 md:px-12 lg:px-16">
            <Kicker light>LOKASI ACARA</Kicker>
            <h2 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.8px] text-white md:text-[40px] md:leading-[45px]">
              {EVENT.venueShort}, Doha.
            </h2>
            <p className="max-w-[460px] text-[14px] leading-[22px] text-white/60">
              {EVENT.venueAddress}. 25 menit dari Doha sentral, parkir tersedia di zona B.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={EVENT.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex h-11 items-center rounded-full border border-white/50 px-6 text-[13px] font-medium text-white transition-colors hover:bg-white hover:text-[#02010B]"
              >
                BUKA GOOGLE MAPS
              </a>
              <span className="text-[12px] text-white/60">{EVENT.timezone} · 19.00</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-[#8A1538] px-5 py-14 md:px-20 md:py-16">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="flex max-w-[720px] flex-col gap-2.5">
            <p className="text-[10px] font-semibold tracking-[1.4px] text-[#F3CBD6]">
              PENDAFTARAN DITUTUP {EVENT.deadlineLabel.toUpperCase()}
            </p>
            <h2 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.8px] text-white md:text-[40px]">
              Siap tampil di Lusail?
            </h2>
            <p className="max-w-[620px] text-[14px] leading-[22px] text-[#F3CBD6]">
              Isi formulir sekarang. Simpan draf kapan saja, unggah berkas dari HP, dan terima
              nomor pendaftaran.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/daftar"
              className="flex h-12 items-center rounded-full bg-white px-7 text-[13px] font-medium tracking-[0.4px] text-[#02010B] transition-colors hover:bg-[#F7EAEE]"
            >
              DAFTAR SEKARANG
            </Link>
            <a
              href={`https://wa.me/${EVENT.whatsappRaw}`}
              target="_blank"
              rel="noreferrer"
              className="flex h-12 items-center rounded-full border border-white/50 px-7 text-[13px] font-medium tracking-[0.4px] text-white transition-colors hover:bg-white hover:text-[#02010B]"
            >
              WHATSAPP PANITIA
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
