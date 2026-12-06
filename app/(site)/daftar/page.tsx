import { RegistrationWizard } from "@/components/pmi/registrationWizard";
import { EVENT } from "@/lib/pmi";
import { getEventSetting, isRegistrationOpen } from "@/services/pmi/settings";

export const metadata = { title: "Pendaftaran peserta — PMI Talent Qatar 2027" };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const setting = await getEventSetting();
  const open = isRegistrationOpen(setting);

  return (
    <div className="bg-white px-5 py-10 md:px-20 md:py-12">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3E3DF] pb-4">
          <p className="flex items-center gap-2.5 text-[14px] font-medium text-[#02010B]">
            <span className="size-2.5 rounded-[3px] bg-[#8A1538]" />
            {EVENT.title}
          </p>
          <p className="text-[12px] text-[#74737B]">
            Butuh bantuan?{" "}
            <a
              href={`https://wa.me/${EVENT.whatsappRaw}`}
              className="font-medium text-[#02010B] underline-offset-4 hover:underline"
            >
              WhatsApp panitia
            </a>
          </p>
        </div>

        <RegistrationWizard
          isOpen={open}
          fileserverUrl={process.env.NEXT_PUBLIC_FILESERVER_URL || ""}
        />
      </div>
    </div>
  );
}
