/**
 * Single source of truth for everything PMI Talent Qatar 2027.
 * Copy and dates come from PRD.md + the template.html design system.
 */

export const EVENT = {
  name: "PMI Talent Qatar",
  year: "2027",
  title: "PMI Talent Qatar 2027",
  registrationPrefix: "PTQ27",
  venue: "Lusail Cultural Center, Doha",
  venueShort: "Lusail Cultural Center",
  venueAddress: "Al Khor Coastal Road, Lusail, Qatar",
  venueCoords: "25.4106° N, 51.4880° E",
  dateLabel: "16 — 17 April 2027",
  registrationPeriod: "01 JAN — 28 FEB 2027",
  deadlineISO: "2027-02-28T23:59:00+03:00",
  deadlineLabel: "28 Feb 2027 · 23.59 AST",
  whatsapp: "+974 5555 0127",
  whatsappRaw: "97455550127",
  email: "info@pmitalentqatar.com",
  timezone: "AST (UTC+3)",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Lusail+Cultural+Center+Doha",
} as const;

export type CategoryKey = "nyanyi" | "tari" | "nasyid" | "rebana";

export const CATEGORIES: {
  key: CategoryKey;
  index: string;
  label: string;
  meta: string;
  desc: string;
  rule: string;
  duration: string;
}[] = [
  {
    key: "nyanyi",
    index: "01",
    label: "Nyanyi",
    meta: "Solo · Duet · Grup",
    desc: "Solo, duet, atau grup. Bebas genre, maksimal 5 menit.",
    rule:
      "Solo, duet, atau grup maksimal 5 orang. Satu lagu bebas, maksimal 5 menit. Minus one diperbolehkan.",
    duration: "5 menit",
  },
  {
    key: "tari",
    index: "02",
    label: "Tari",
    meta: "Tradisional · Kreasi",
    desc: "Tradisional atau kreasi, 3—8 penari.",
    rule: "Tradisional atau kreasi, 3—8 penari. Kostum wajib, musik dalam format MP3.",
    duration: "7 menit",
  },
  {
    key: "nasyid",
    index: "03",
    label: "Nasyid",
    meta: "Grup 5—8 orang",
    desc: "Grup 5—8 orang, tanpa alat musik tiup.",
    rule: "Grup 5—8 orang. Tanpa alat musik tiup. Lagu wajib bernuansa religi.",
    duration: "6 menit",
  },
  {
    key: "rebana",
    index: "04",
    label: "Rebana",
    meta: "Grup 6—12 orang",
    desc: "Grup 6—12 orang, alat rebana standar.",
    rule:
      "Grup 6—12 orang. Alat rebana standar panitia. Boleh menambahkan perkusi ringan.",
    duration: "8 menit",
  },
];

export const AGE_GROUPS = ["18—25", "26—35", "36+"] as const;
export const GENDERS = [
  { value: "perempuan", label: "Perempuan" },
  { value: "laki-laki", label: "Laki-laki" },
] as const;

export const TIMELINE = [
  {
    date: "01 Jan 2027",
    day: "01",
    month: "JAN 2027",
    title: "Pendaftaran dibuka",
    desc: "Formulir online aktif. Peserta mengisi data diri dan mengunggah berkas.",
  },
  {
    date: "28 Feb 2027",
    day: "28",
    month: "FEB 2027",
    title: "Deadline pendaftaran",
    desc: "Pukul 23.59 AST. Setelah tanggal ini formulir tertutup otomatis.",
  },
  {
    date: "10 Mar 2027",
    day: "10",
    month: "MAR 2027",
    title: "Seleksi berkas",
    desc: "Panitia memverifikasi identitas, video penampilan, dan kelengkapan dokumen.",
  },
  {
    date: "20 Mar 2027",
    day: "20",
    month: "MAR 2027",
    title: "Pengumuman finalis",
    desc: "Finalis diumumkan lewat email dan halaman pengumuman.",
  },
  {
    date: "05 Apr 2027",
    day: "05",
    month: "APR 2027",
    title: "Briefing finalis",
    desc: "Technical meeting daring: urutan tampil, soundcheck, dan aturan panggung.",
  },
  {
    date: "16 Apr 2027",
    day: "16",
    month: "APR 2027",
    title: "Grand final hari pertama",
    desc: "Babak penyisihan empat kategori di Lusail Cultural Center.",
  },
  {
    date: "17 Apr 2027",
    day: "17",
    month: "APR 2027",
    title: "Grand final & malam juara",
    desc: "Final seluruh kategori, penampilan tamu, dan pengumuman pemenang.",
  },
];

export const STATUS = {
  baru: { label: "Baru", className: "bg-[#F4F4F2] text-[#4A4A52]" },
  menunggu: { label: "Menunggu berkas", className: "bg-[#FBEFE2] text-[#A85A0B]" },
  terverifikasi: { label: "Terverifikasi", className: "bg-[#E7F4ED] text-[#0B7A4B]" },
  ditolak: { label: "Ditolak", className: "bg-[#FBECEA] text-[#B42318]" },
} as const;

export type RegistrationStatus = keyof typeof STATUS;

export const STATUS_KEYS = Object.keys(STATUS) as RegistrationStatus[];

export const UPLOAD_RULES: Record<
  string,
  { label: string; accept: string; maxMB: number; mimes: string[]; required: boolean }
> = {
  photo: {
    label: "Foto peserta 3×4",
    accept: "image/jpeg,image/png",
    maxMB: 5,
    mimes: ["image/jpeg", "image/png"],
    required: true,
  },
  document: {
    label: "Paspor / Qatar ID",
    accept: "application/pdf,image/jpeg,image/png",
    maxMB: 10,
    mimes: ["application/pdf", "image/jpeg", "image/png"],
    required: true,
  },
  video: {
    label: "Video penampilan",
    accept: "video/mp4",
    maxMB: 200,
    mimes: ["video/mp4"],
    required: false,
  },
  extra: {
    label: "Dokumen tambahan",
    accept: "application/pdf,image/jpeg,image/png",
    maxMB: 10,
    mimes: ["application/pdf", "image/jpeg", "image/png"],
    required: false,
  },
};

export const EXTRA_DOCS = [
  "Surat izin majikan / sponsor",
  "Daftar nama anggota grup",
  "Sertifikat lomba sebelumnya",
];

export function categoryLabel(key: string): string {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function registrationDeadline(deadline?: Date | string | null): Date {
  return deadline ? new Date(deadline) : new Date(EVENT.deadlineISO);
}
