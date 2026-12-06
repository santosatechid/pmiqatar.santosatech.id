import nodemailer, { type Transporter } from "nodemailer";

import { EVENT, categoryLabel } from "@/lib/pmi";

let transporter: Transporter | null | undefined;

function getTransport(): Transporter | null {
  if (transporter !== undefined) return transporter;
  if (!process.env.SMTP_HOST) {
    transporter = null;
    return transporter;
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
  return transporter;
}

const FROM = () =>
  process.env.RESEND_FROM_EMAIL ||
  process.env.MAIL_FROM ||
  `PMI Talent Qatar 2027 <${EVENT.email}>`;

interface MailInput {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

/** Resend REST API — no SDK needed, uses RESEND_API_KEY from .env. */
async function sendViaResend(input: MailInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM(),
        to: [input.to],
        subject: input.subject,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });
    if (!response.ok) {
      console.error("[mail] Resend menolak email:", await response.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("[mail] Resend gagal:", error);
    return false;
  }
}

async function sendViaSmtp(input: MailInput): Promise<boolean> {
  const transport = getTransport();
  if (!transport) return false;
  try {
    await transport.sendMail({
      from: FROM(),
      to: input.to,
      subject: input.subject,
      text: input.text,
      ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    });
    return true;
  } catch (error) {
    console.error("[mail] SMTP gagal:", error);
    return false;
  }
}

async function sendMail(input: MailInput): Promise<boolean> {
  if (!process.env.RESEND_API_KEY && !process.env.SMTP_HOST) {
    console.warn(
      "[mail] RESEND_API_KEY / SMTP_HOST belum diatur — email tidak dikirim.",
    );
    return false;
  }
  if (await sendViaResend(input)) return true;
  return sendViaSmtp(input);
}

export async function sendConfirmation(registration: {
  email: string;
  fullName: string;
  registrationNo: string;
  category: string;
  groupName?: string | null;
}): Promise<boolean> {
  const category = `${categoryLabel(registration.category)}${
    registration.groupName ? ` — ${registration.groupName}` : ""
  }`;
  const text = [
    `Halo ${registration.fullName},`,
    "",
    `Pendaftaranmu untuk ${EVENT.title} sudah kami terima.`,
    `Nomor pendaftaran: ${registration.registrationNo}`,
    `Kategori: ${category}`,
    "",
    "Panitia memverifikasi berkas maksimal 10 hari kerja. Pengumuman finalis 20 Maret 2027.",
    `Butuh bantuan? WhatsApp ${EVENT.whatsapp} atau email ${EVENT.email}.`,
    "",
    `— Panitia ${EVENT.title}`,
  ].join("\n");

  return sendMail({
    to: registration.email,
    subject: `[${registration.registrationNo}] Pendaftaran ${EVENT.title} diterima`,
    text,
  });
}

export async function sendContactNotice(message: {
  name: string;
  email: string;
  registrationNo?: string | null;
  message: string;
}): Promise<void> {
  const text = [
    `Nama: ${message.name}`,
    `Email: ${message.email}`,
    `No. pendaftaran: ${message.registrationNo || "-"}`,
    "",
    message.message,
  ].join("\n");

  await sendMail({
    to: process.env.MAIL_TO || process.env.RESEND_TO_EMAIL || EVENT.email,
    replyTo: message.email,
    subject: `Pesan baru dari ${message.name}`,
    text,
  });
}
