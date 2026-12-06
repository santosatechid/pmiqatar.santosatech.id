import { PageHeader } from "@/components/pmi/siteChrome";
import { TIMELINE } from "@/lib/pmi";

export const metadata = { title: "Timeline — PMI Talent Qatar 2027" };
export const dynamic = "force-dynamic";

const START_MS = (day: string, month: string) => {
  const months: Record<string, number> = {
    JAN: 0,
    FEB: 1,
    MAR: 2,
    APR: 3,
    MAY: 4,
    JUN: 5,
    JUL: 6,
    AUG: 7,
    SEP: 8,
    OCT: 9,
    NOV: 10,
    DEC: 11,
  };
  const year = Number(month.split(" ")[1]);
  return Date.UTC(year, months[month.split(" ")[0]] ?? 0, Number(day));
};

export default function TimelinePage() {
  const now = Date.now();
  const dates = TIMELINE.map((item) => START_MS(item.day, item.month));
  const nextIndex = dates.findIndex((date) => date > now);

  return (
    <>
      <PageHeader
        crumb="TIMELINE"
        title="Timeline"
        lead="Seluruh jadwal dalam waktu Qatar (AST, UTC+3). Tanggal dapat berubah dan akan diumumkan lewat email peserta."
      />

      <section className="px-5 py-12 md:px-20 md:py-[56px]">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col">
          {TIMELINE.map((item, index) => {
            const done = dates[index] < now;
            const upcoming = index === nextIndex;
            return (
              <div
                key={item.date}
                className="flex flex-col gap-3 border-t border-[#E3E3DF] py-6 last:border-b sm:flex-row sm:gap-8"
              >
                <div className="flex w-full flex-col gap-0.5 sm:w-[120px]">
                  <span
                    className={`text-[10px] font-semibold tracking-[1px] ${
                      upcoming ? "text-[#8A1538]" : "text-[#74737B]"
                    }`}
                  >
                    {item.month}
                  </span>
                  <span
                    className={`font-display text-[40px] leading-[44px] ${
                      upcoming ? "text-[#8A1538]" : "text-[#02010B]"
                    }`}
                  >
                    {item.day}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-[22px] font-medium text-[#02010B] md:text-[26px]">
                      {item.title}
                    </h2>
                    <span
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.6px] ${
                        done
                          ? "bg-[#E7F4ED] text-[#0B7A4B]"
                          : upcoming
                            ? "bg-[#F7EAEE] text-[#8A1538]"
                            : "bg-[#F4F4F2] text-[#4A4A52]"
                      }`}
                    >
                      {done ? "SELESAI" : upcoming ? "BERIKUTNYA" : "AKAN DATANG"}
                    </span>
                  </div>
                  <p className="max-w-[820px] text-[13px] leading-[21px] text-[#74737B]">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
