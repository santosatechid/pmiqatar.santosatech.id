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
  process.env.MAIL_FROM || `PMI Talent Qatar 2027 <${EVENT.email}>`;

export async function sendConfirmation(registration: {
  email: string;
  fullName: string;
  registrationNo: string;
  category: string;
  groupName?: string | null;
}): Promise<boolean> {
  const transport = getTransport();
  if (!transport) {
    console.warn(
      "[mail] SMTP_HOST belum diatur — email konfirmasi tidak dikirim.",
    );
    return false;
  }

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

  try {
    await transport.sendMail({
      from: FROM(),
      to: registration.email,
      subject: `[${registration.registrationNo}] Pendaftaran ${EVENT.title} diterima`,
      text,
    });
    return true;
  } catch (error) {
    console.error("[mail] gagal mengirim konfirmasi", error);
    return false;
  }
}

export async function sendContactNotice(message: {
  name: string;
  email: string;
  registrationNo?: string | null;
  message: string;
}): Promise<void> {
  const transport = getTransport();
  if (!transport) return;
  try {
    await transport.sendMail({
      from: FROM(),
      to: process.env.MAIL_TO || EVENT.email,
      replyTo: message.email,
      subject: `Pesan baru dari ${message.name}`,
      text: [
        `Nama: ${message.name}`,
        `Email: ${message.email}`,
        `No. pendaftaran: ${message.registrationNo || "-"}`,
        "",
        message.message,
      ].join("\n"),
    });
  } catch (error) {
    console.error("[mail] gagal mengirim pemberitahuan kontak", error);
  }
}
