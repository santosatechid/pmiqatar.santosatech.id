import { PrismaClient } from "@/prisma/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin, openAPI } from "better-auth/plugins";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";
const appURL = process.env.NEXT_PUBLIC_APP_URL || baseURL;

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  baseURL,
  trustedOrigins: [...new Set([baseURL, appURL])],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  emailAndPassword: {
    enabled: true,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 30 * 60,
      strategy: "compact",
    },
  },
  // Enabled only when .env actually has both values. Google sign-in is for
  // panitia whose email already exists in `user` — no implicit account
  // creation, so a random Google account cannot land in the panel as "user".
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            disableImplicitSignUp: true,
          },
        },
      }
    : {}),
  plugins: [
    openAPI(),
    admin({
      defaultRole: "user",
      adminRole: "admin",
      teacherRole: "teacher",
      studentRole: "student",
      parentRole: "parent",
    }),
    nextCookies(), // ✅ MOVED: Cookie plugin MUST be last
  ],
});
