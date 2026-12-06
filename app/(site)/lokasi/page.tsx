import { Kicker, PageHeader } from "@/components/pmi/siteChrome";
import { EVENT } from "@/lib/pmi";

export const metadata = { title: "Lokasi — PMI Talent Qatar 2027" };

const DIRECTIONS = [
  {
    title: "Dari Doha sentral",
    desc: "25 menit lewat Al Khor Coastal Road. Ikuti papan Lusail Boulevard.",
  },
  {
    title: "Parkir",
    desc: "Zona B dan C di sisi utara venue. Gratis untuk pemegang tiket.",
  },
  {
    title: "Taksi & Karwa",
    desc: "Drop-off di gerbang 2. Ada jalur khusus setelah 18.00 AST.",
  },
  {
    title: "Bus antar-jemput",
    desc: "Berangkat dari Souq Waqif tiap 30 menit mulai 16.30 AST.",
  },
];

const INFO = [
  { label: "Kapasitas", value: "1.062 kursi" },
  { label: "Gerbang", value: "Dibuka 17.00 AST" },
  { label: "Mulai", value: "19.00 AST" },
  { label: "Kontak venue", value: "+974 4412 8800" },
];

export default function LocationPage() {
  return (
    <>
      <PageHeader
        crumb="LOKASI"
        title="Lokasi"
        lead="Grand final digelar di Lusail Cultural Center, Doha. Gerbang dibuka 17.00 AST, acara mulai 19.00 AST."
      />

      <section className="relative h-[320px] overflow-hidden bg-[#0B0913] md:h-[440px]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_32%_32%,#2b1c2b_0%,#0b0913_55%,#02010B_100%)]" />
        <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(#ffffff14_1px,transparent_1px),linear-gradient(90deg,#ffffff14_1px,transparent_1px)] [background-size:52px_52px]" />
        <div className="absolute left-[30%] top-[40%] size-3 rounded-full bg-[#8A1538] ring-8 ring-[#8A1538]/20" />

        <div className="absolute bottom-0 left-5 w-[calc(100%-40px)] max-w-[420px] translate-y-1/3 rounded-2xl bg-white p-6 shadow-xl md:left-20">
          <Kicker>VENUE UTAMA</Kicker>
          <h2 className="mt-1 font-display text-[24px] font-medium text-[#02010B]">
            {EVENT.venueShort}
          </h2>
          <p className="mt-1 text-[13px] leading-5 text-[#74737B]">{EVENT.venueAddress}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={EVENT.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center rounded-full bg-[#02010B] px-6 text-[13px] font-medium text-white hover:bg-[#14131C]"
            >
              BUKA GOOGLE MAPS
            </a>
            <span className="text-[11px] text-[#74737B]">{EVENT.venueCoords}</span>
          </div>
        </div>
      </section>

      <section className="px-5 pb-14 pt-24 md:px-20 md:pb-[72px] md:pt-32">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-12 lg:flex-row lg:gap-[72px]">
          <div className="flex flex-1 flex-col gap-[18px]">
            <Kicker>CARA KE LOKASI</Kicker>
            <h2 className="font-display text-[28px] font-medium tracking-[-0.6px] text-[#02010B] md:text-[32px]">
              Kendaraan, parkir, dan akses.
            </h2>
            <div className="flex flex-col">
              {DIRECTIONS.map((item, index) => (
                <div
                  key={item.title}
                  className="flex gap-5 border-t border-[#E3E3DF] py-4 last:border-b"
                >
                  <span className="w-10 shrink-0 text-[11px] font-medium text-[#74737B]">
                    0{index + 1}
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="text-[14px] text-[#02010B]">{item.title}</span>
                    <span className="text-[13px] leading-5 text-[#74737B]">{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex w-full flex-col gap-4 rounded-3xl border border-[#E3E3DF] bg-[#F4F4F2] p-7 lg:max-w-[420px]">
            <p className="text-[10px] font-semibold tracking-[1.4px] text-[#74737B]">
              INFORMASI VENUE
            </p>
            {INFO.map((item) => (
              <div
                key={item.label}
                className="flex items-start justify-between gap-4 border-t border-[#E3E3DF] py-2.5"
              >
                <span className="text-[13px] text-[#74737B]">{item.label}</span>
                <span className="text-right text-[13px] text-[#02010B]">{item.value}</span>
              </div>
            ))}
            <p className="text-[12px] leading-[19px] text-[#74737B]">
              Kursi roda tersedia di gerbang 1. Hubungi panitia dua hari sebelum acara.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
