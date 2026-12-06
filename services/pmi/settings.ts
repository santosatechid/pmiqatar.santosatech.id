import { prisma } from "@/services/prisma";
import { CATEGORIES, EVENT } from "@/lib/pmi";

const DEFAULTS = {
  isOpen: true,
  deadline: new Date(EVENT.deadlineISO),
  activeCategories: CATEGORIES.map((c) => c.key),
  whatsapp: EVENT.whatsapp,
  email: EVENT.email,
};

export async function getEventSetting() {
  return prisma.eventSetting.upsert({
    where: { id: "main" },
    create: { id: "main", ...DEFAULTS },
    update: {},
  });
}

export function isRegistrationOpen(setting: {
  isOpen: boolean;
  deadline: Date;
}): boolean {
  return setting.isOpen && new Date(setting.deadline).getTime() > Date.now();
}

export async function getPublicEvent() {
  const setting = await getEventSetting();
  const open = isRegistrationOpen(setting);
  return {
    isOpen: open,
    deadline: setting.deadline,
    activeCategories: setting.activeCategories,
    whatsapp: setting.whatsapp,
    email: setting.email,
  };
}
