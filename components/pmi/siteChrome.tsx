"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Mail, Menu, MessageCircle, Music2, X, Youtube } from "lucide-react";
import { type ReactNode, useState } from "react";

import { EVENT } from "@/lib/pmi";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang" },
  { href: "/lokasi", label: "Lokasi" },
  { href: "/timeline", label: "Timeline" },
  { href: "/kontak", label: "Kontak" },
];

export function Wordmark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const text =
    size === "lg"
      ? "text-[20px]"
      : size === "sm"
        ? "text-[13px]"
        : "text-[15px] sm:text-[17px]";
  return (
    <span className="flex min-w-0 items-center gap-2 sm:gap-2.5">
      <span className="block size-2.5 shrink-0 rounded-[3px] bg-[#8A1538] sm:size-3" />
      <span className="flex items-center gap-1 truncate sm:gap-1.5">
        <span className={`font-display font-semibold tracking-[-0.2px] text-white ${text}`}>
          TALENT QATAR
        </span>
        <span className={`font-display font-semibold tracking-[-0.2px] text-[#8A1538] ${text}`}>
          2027
        </span>
      </span>
    </span>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {NAV.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`text-[13px] transition-colors hover:text-white ${
              active ? "text-white" : "text-white/65"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="bg-[#02010B] px-4 sm:px-5 md:px-20">
      <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between gap-3 border-b border-white/15 sm:h-[76px]">
        <Link href="/" aria-label="PMI Talent Qatar 2027">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-[30px] lg:flex">
          <NavLinks />
        </nav>

        <div className="hidden items-center gap-2.5 sm:flex">
          <Link
            href="/daftar"
            className="flex h-11 items-center justify-center rounded-full bg-[#8A1538] px-7 text-[13px] font-medium tracking-[0.4px] text-white transition-colors hover:bg-[#5E0E26]"
          >
            DAFTAR
          </Link>
          <Link
            href="/panitia/login"
            className="flex h-11 items-center justify-center rounded-full border border-white/50 px-7 text-[13px] font-medium tracking-[0.4px] text-white transition-colors hover:border-white hover:bg-white hover:text-[#02010B]"
          >
            LOGIN PANITIA
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:hidden">
          <Link
            href="/daftar"
            className="flex h-9 items-center rounded-full bg-[#8A1538] px-4 text-[11px] font-medium text-white"
          >
            DAFTAR
          </Link>
          <button
            type="button"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid size-10 place-items-center rounded-full border border-white/30 text-white"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="mx-auto flex w-full max-w-[1280px] flex-col gap-1 pb-5 sm:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-3 text-[14px] text-white/80"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/panitia/login"
            onClick={() => setOpen(false)}
            className="mt-1 rounded-full border border-white/30 px-4 py-3 text-center text-[12px] tracking-[0.6px] text-white"
          >
            LOGIN PANITIA
          </Link>
        </nav>
      )}
    </header>
  );
}

const SOCIALS = [
  { label: "Instagram", icon: Instagram, href: "https://instagram.com" },
  { label: "YouTube", icon: Youtube, href: "https://youtube.com" },
  { label: "TikTok", icon: Music2, href: "https://tiktok.com" },
  { label: "Email", icon: Mail, href: `mailto:${EVENT.email}` },
];

export function SiteFooter() {
  return (
    <footer className="bg-[#02010B] px-5 md:px-20">
      <div className="mx-auto w-full max-w-[1280px] border-t border-white/15 pt-14">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="flex max-w-[360px] flex-col gap-3">
            <Wordmark size="lg" />
            <p className="text-[13px] leading-[21px] text-white/60">
              Program penjaringan talenta seni Indonesia untuk panggung Qatar 2027.
              Diselenggarakan bersama PB PMI dan Qatar Foundation.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="text-[10px] font-semibold tracking-[1.4px] text-white/50">HALAMAN</p>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] leading-5 text-white/85 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="text-[10px] font-semibold tracking-[1.4px] text-white/50">PESERTA</p>
            <Link href="/daftar" className="text-[13px] leading-5 text-white/85 hover:text-white">
              Pendaftaran
            </Link>
            <Link href="/tentang#aturan" className="text-[13px] leading-5 text-white/85 hover:text-white">
              Kategori & aturan
            </Link>
            <Link href="/timeline" className="text-[13px] leading-5 text-white/85 hover:text-white">
              Timeline
            </Link>
            <Link href="/kontak" className="text-[13px] leading-5 text-white/85 hover:text-white">
              Bantuan
            </Link>
          </div>

          <div className="flex max-w-[260px] flex-col gap-2.5">
            <p className="text-[10px] font-semibold tracking-[1.4px] text-white/50">KONTAK</p>
            <a href={`mailto:${EVENT.email}`} className="text-[13px] leading-5 text-white/85 hover:text-white">
              {EVENT.email}
            </a>
            <a
              href={`https://wa.me/${EVENT.whatsappRaw}`}
              className="text-[13px] leading-5 text-white/85 hover:text-white"
            >
              {EVENT.whatsapp}
            </a>
            <p className="text-[13px] leading-5 text-white/85">{EVENT.venueAddress}</p>
            <p className="text-[13px] leading-5 text-white/85">Doha · Al Sadd 44</p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/15 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-white/50">
            © 2027 Talent Qatar. Semua hak dilindungi.
          </p>
          <div className="flex items-center gap-2">
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="grid size-[34px] place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:text-white"
              >
                <social.icon className="size-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  return (
    <a
      href={`https://wa.me/${EVENT.whatsappRaw}`}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#8A1538] px-4 py-3 text-[12px] font-medium text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-[#5E0E26]"
    >
      <MessageCircle className="size-4" />
      <span className="hidden sm:inline">WhatsApp panitia</span>
    </a>
  );
}

export function PageHeader({
  crumb,
  title,
  lead,
}: {
  crumb: string;
  title: string;
  lead: string;
}) {
  return (
    <div className="bg-[#02010B] px-5 pb-14 pt-12 md:px-20 md:pb-16 md:pt-14">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-[18px]">
        <p className="text-[10px] font-semibold tracking-[1.6px] text-white/55">
          BERANDA / {crumb}
        </p>
        <h1 className="font-display text-[44px] font-medium leading-[1.02] tracking-[-1.5px] text-white sm:text-[60px] md:text-[76px]">
          {title}
        </h1>
        <p className="max-w-[720px] text-[15px] leading-[26px] text-white/60 md:text-[16px]">
          {lead}
        </p>
      </div>
    </div>
  );
}

export function Kicker({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <p
      className={`text-[10px] font-semibold tracking-[1.6px] ${
        light ? "text-[#E4A0B4]" : "text-[#8A1538]"
      }`}
    >
      {children}
    </p>
  );
}
