import { ContactForm } from "@/components/pmi/contactForm";
import { Kicker, PageHeader } from "@/components/pmi/siteChrome";
import { EVENT } from "@/lib/pmi";
import { getEventSetting } from "@/services/pmi/settings";

export const metadata = { title: "Kontak — PMI Talent Qatar 2027" };
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const setting = await getEventSetting();
  const channels = [
    {
      label: "WhatsApp",
      value: setting.whatsapp,
      note: "Jalur tercepat. Buka 09.00—21.00 AST.",
      href: `https://wa.me/${EVENT.whatsappRaw}`,
    },
    {
      label: "Email",
      value: setting.email,
      note: "Untuk dokumen dan pertanyaan resmi.",
      href: `mailto:${setting.email}`,
    },
    {
      label: "Sekretariat",
      value: "Al Sadd 44, Doha, Qatar",
      note: "Kunjungan dengan janji temu.",
      href: EVENT.mapsUrl,
    },
    {
      label: "Jam layanan",
      value: "Senin—Jumat · 09.00—17.00 AST",
      note: "Balasan maksimal 1 hari kerja.",
    },
  ];

  return (
    <>
      <PageHeader
        crumb="KONTAK"
        title="Kontak"
        lead="Panitia menjawab pada hari kerja, 09.00—17.00 AST. Untuk urusan berkas, sertakan nomor pendaftaranmu."
      />

      <section className="px-5 py-12 md:px-20 md:py-16">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-10 lg:flex-row lg:gap-20">
          <div className="flex flex-1 flex-col gap-2">
            <Kicker>HUBUNGI PANITIA</Kicker>
            {channels.map((channel) => {
              const body = (
                <>
                  <span className="text-[11px] font-medium tracking-[0.6px] text-[#74737B]">
                    {channel.label}
                  </span>
                  <span className="font-display text-[20px] font-medium text-[#02010B] md:text-[22px]">
                    {channel.value}
                  </span>
                  <span className="text-[12px] text-[#74737B]">{channel.note}</span>
                </>
              );
              return channel.href ? (
                <a
                  key={channel.label}
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col gap-1 border-t border-[#E3E3DF] py-5 transition-colors hover:bg-[#F4F4F2] last:border-b"
                >
                  {body}
                </a>
              ) : (
                <div
                  key={channel.label}
                  className="flex flex-col gap-1 border-t border-[#E3E3DF] py-5 last:border-b"
                >
                  {body}
                </div>
              );
            })}
          </div>

          <div className="w-full lg:max-w-[560px]">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
