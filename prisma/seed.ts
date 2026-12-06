import "dotenv/config";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "./generated/client";
import { DEFAULT_PLANS } from "../lib/pricing";
import { CATEGORIES, EVENT } from "../lib/pmi";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

for (const plan of DEFAULT_PLANS) {
  await prisma.plan.upsert({
    where: { slug: plan.slug },
    create: plan,
    update: plan,
  });
}

await prisma.eventSetting.upsert({
  where: { id: "main" },
  create: {
    id: "main",
    isOpen: true,
    deadline: new Date(EVENT.deadlineISO),
    activeCategories: CATEGORIES.map((c) => c.key),
    whatsapp: EVENT.whatsapp,
    email: EVENT.email,
  },
  update: {},
});

const adminEmail = (process.env.SEED_ADMIN_EMAIL || "adi@pmiqatar.id").toLowerCase();
const adminPassword = process.env.SEED_ADMIN_PASSWORD || "PmiQatar2027!";
const adminName = process.env.SEED_ADMIN_NAME || "Adi Nugraha";

const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
if (!existingAdmin) {
  const userId = randomUUID();
  const now = new Date();
  await prisma.$transaction([
    prisma.user.create({
      data: {
        id: userId,
        name: adminName,
        email: adminEmail,
        emailVerified: true,
        role: "admin",
        banned: false,
        createdAt: now,
        updatedAt: now,
      },
    }),
    prisma.account.create({
      data: {
        id: randomUUID(),
        accountId: userId,
        providerId: "credential",
        issuer: "local:credential",
        userId,
        password: await hashPassword(adminPassword),
        createdAt: now,
        updatedAt: now,
      },
    }),
  ]);
  console.log(`Admin dibuat: ${adminEmail} / ${adminPassword} (ganti setelah login).`);
} else {
  await prisma.account.updateMany({
    where: { userId: existingAdmin.id, providerId: "credential", issuer: null },
    data: { issuer: "local:credential" },
  });
  const hasPassword = await prisma.account.findFirst({
    where: { userId: existingAdmin.id, providerId: "credential" },
    select: { id: true },
  });
  if (!hasPassword) {
    await prisma.account.create({
      data: {
        id: randomUUID(),
        accountId: existingAdmin.id,
        providerId: "credential",
        issuer: "local:credential",
        userId: existingAdmin.id,
        password: await hashPassword(adminPassword),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    console.log(`Password admin diatur untuk: ${adminEmail}`);
  } else if (process.env.SEED_ADMIN_PASSWORD) {
    await prisma.account.updateMany({
      where: { userId: existingAdmin.id, providerId: "credential" },
      data: { password: await hashPassword(adminPassword) },
    });
    console.log(`Password admin diperbarui dari SEED_ADMIN_PASSWORD: ${adminEmail}`);
  } else {
    console.log(`Admin sudah ada: ${adminEmail}`);
  }
}

const count = await prisma.plan.count();
console.log(`Seed selesai: ${count} plan tersedia.`);

await prisma.$disconnect();
