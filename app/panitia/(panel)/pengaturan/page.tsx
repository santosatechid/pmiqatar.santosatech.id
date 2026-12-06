import { headers } from "next/headers";

import { PanelTopBar } from "@/components/pmi/panelShell";
import { SettingsForm, TeamManager } from "@/components/pmi/settingsForms";
import { getStaffUser, isAdmin } from "@/services/pmi/guards";
import { getEventSetting } from "@/services/pmi/settings";
import { prisma } from "@/services/prisma";

export const dynamic = "force-dynamic";

function qatarInput(date: Date): string {
  const value = date.toLocaleString("sv-SE", { timeZone: "Asia/Qatar" });
  return value.slice(0, 16).replace(" ", "T");
}

export default async function SettingsPage() {
  const user = await getStaffUser(await headers());
  const [setting, team] = await Promise.all([
    getEventSetting(),
    prisma.user.findMany({
      where: { role: { in: ["admin", "panitia"] } },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, role: true },
    }),
  ]);

  return (
    <>
      <PanelTopBar title="Pengaturan">
        <span className="text-[12px] text-[#74737B]">Khusus admin</span>
      </PanelTopBar>

      <div className="flex flex-col gap-5 p-5 md:p-8">
        {!isAdmin(user) ? (
          <div className="flex max-w-[900px] flex-col gap-2 rounded-2xl border border-[#E3E3DF] bg-white p-6">
            <p className="text-[13px] text-[#02010B]">Akses terbatas</p>
            <p className="text-[12px] leading-[18px] text-[#74737B]">
              Pengaturan pendaftaran dan akun panitia hanya dapat diubah oleh admin. Hubungi admin
              sekretariat bila perlu membuka atau menutup pendaftaran.
            </p>
          </div>
        ) : (
          <>
            <SettingsForm
              initial={{
                isOpen: setting.isOpen,
                deadline: qatarInput(setting.deadline),
                activeCategories: setting.activeCategories,
                whatsapp: setting.whatsapp,
                email: setting.email,
              }}
            />
            <div id="akun">
              <TeamManager
                members={team.map((member) => ({
                  id: member.id,
                  name: member.name,
                  email: member.email,
                  role: member.role || "user",
                }))}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}
