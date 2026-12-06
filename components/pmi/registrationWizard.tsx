"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

import {
  AGE_GROUPS,
  CATEGORIES,
  EVENT,
  EXTRA_DOCS,
  GENDERS,
  UPLOAD_RULES,
  formatBytes,
} from "@/lib/pmi";

type UploadMeta = { id: string; originalName: string; size: number };
type Step = 1 | 2 | 3 | 4;

interface Draft {
  step: Step;
  fullName: string;
  email: string;
  phone: string;
  ageGroup: string;
  city: string;
  address: string;
  gender: string;
  category: string;
  groupName: string;
  memberCount: string;
  performanceTitle: string;
  socialLink: string;
  videoUrl: string;
  consent: boolean;
  photo?: UploadMeta;
  document?: UploadMeta;
  video?: UploadMeta;
  extras: Record<string, UploadMeta | undefined>;
}

const DRAFT_KEY = "pmi-registration-draft-v1";
const SUMMARY_KEY = "pmi-last-registration";

const EMPTY: Draft = {
  step: 1,
  fullName: "",
  email: "",
  phone: "",
  ageGroup: "",
  city: "",
  address: "",
  gender: "",
  category: "",
  groupName: "",
  memberCount: "",
  performanceTitle: "",
  socialLink: "",
  videoUrl: "",
  consent: false,
  extras: {},
};

const fieldClass =
  "h-12 w-full rounded-[10px] border border-[#E3E3DF] bg-white px-3.5 text-[14px] text-[#02010B] outline-none placeholder:text-[#74737B] focus:border-[#02010B]";
const labelClass = "text-[12px] text-[#02010B]";
const helperClass = "text-[12px] leading-[17px] text-[#74737B]";

const FileserverContext = createContext("");

interface UploadTask {
  promise: Promise<UploadMeta>;
  abort: () => void;
}

/**
 * Videos and friends go straight to NEXT_PUBLIC_FILESERVER_URL when set;
 * otherwise the file streams to our own API. Either way the browser only gets
 * an upload id back — the remote URL stays server-side.
 */
function createUploadTask(
  file: File,
  kind: keyof typeof UPLOAD_RULES,
  onProgress: (percent: number) => void,
  fileserver: string,
): UploadTask {
  const xhr = new XMLHttpRequest();

  const { promise, resolve, reject } = Promise.withResolvers<UploadMeta>();

  xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onerror = () =>
      reject(new Error("Koneksi terputus saat mengunggah. Coba lagi."));
    xhr.onabort = () => reject(new Error("Unggahan dibatalkan."));
    xhr.onload = async () => {
      try {
        if (xhr.status < 200 || xhr.status >= 300) {
          let message = "Berkas gagal diunggah.";
          try {
            const error = JSON.parse(xhr.responseText) as { message?: string };
            if (error.message) message = error.message;
          } catch {
            /* non-JSON error */
          }
          throw new Error(message);
        }

        if (fileserver) {
          const payload = JSON.parse(xhr.responseText) as { fileUrl?: string };
          if (!payload.fileUrl) throw new Error("Fileserver tidak mengembalikan URL.");
          const response = await fetch("/api/uploads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              kind,
              fileUrl: payload.fileUrl,
              originalName: file.name,
              size: file.size,
              mimeType: file.type,
            }),
          });
          const meta = (await response.json()) as UploadMeta & { message?: string };
          if (!response.ok) throw new Error(meta.message || "Berkas gagal dicatat.");
          resolve({ id: meta.id, originalName: meta.originalName, size: meta.size });
          return;
        }

        const payload = JSON.parse(xhr.responseText) as UploadMeta & { message?: string };
        resolve({ id: payload.id, originalName: payload.originalName, size: payload.size });
      } catch (error) {
        reject(error instanceof Error ? error : new Error("Berkas gagal diunggah."));
      }
    };

    if (fileserver) {
      const form = new FormData();
      form.append("file", file);
      xhr.open("POST", fileserver);
      xhr.send(form);
    } else {
      xhr.open("POST", "/api/uploads");
      xhr.setRequestHeader("x-file-kind", kind);
      xhr.setRequestHeader("x-file-name", encodeURIComponent(file.name));
      xhr.setRequestHeader("Content-Type", file.type);
      xhr.send(file);
  }

  return { promise, abort: () => xhr.abort() };
}

function Field({
  label,
  required,
  helper,
  children,
}: {
  label: string;
  required?: boolean;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className={labelClass}>
        {label} {required && <span className="text-[#8A1538]">*</span>}
      </span>
      {children}
      {helper && <span className={helperClass}>{helper}</span>}
    </label>
  );
}

function UploadBox({
  kind,
  value,
  onChange,
  title,
  note,
  optional,
}: {
  kind: keyof typeof UPLOAD_RULES;
  value?: UploadMeta;
  onChange: (value: UploadMeta | undefined) => void;
  title: string;
  note: string;
  optional?: boolean;
}) {
  const rule = UPLOAD_RULES[kind];
  const fileserver = useContext(FileserverContext);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const taskRef = useRef<UploadTask | null>(null);

  const pick = (file: File) => {
    setError("");
    if (!rule.mimes.includes(file.type)) {
      setError(`Format tidak didukung. Gunakan ${rule.accept.replaceAll(",", ", ")}.`);
      return;
    }
    if (file.size > rule.maxMB * 1024 * 1024) {
      setError(`Ukuran maksimal ${rule.maxMB} MB.`);
      return;
    }

    setProgress(0);
    const task = createUploadTask(file, kind, setProgress, fileserver);
    taskRef.current = task;
    task.promise
      .then(onChange)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Berkas gagal diunggah.");
      })
      .finally(() => setProgress(null));
  };

  const uploaded = Boolean(value);
  const border = uploaded ? "border-[#0B7A4B] bg-[#E7F4ED]" : "border-dashed border-[#E3E3DF] bg-white";
  const metaColor = uploaded ? "text-[#0B7A4B]" : "text-[#74737B]";

  return (
    <div
      className={`flex min-h-[150px] w-full flex-col items-center justify-center gap-2 rounded-2xl border px-5 py-6 text-center ${border}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={rule.accept}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) pick(file);
          event.target.value = "";
        }}
      />
      <p className="text-[14px] text-[#02010B]">{value?.originalName || title}</p>
      <p className={`text-[12px] leading-[18px] ${metaColor}`}>
        {progress !== null
          ? `Mengunggah ${progress}%`
          : value
            ? `Terunggah · ${formatBytes(value.size)} · ganti atau hapus`
            : note}
      </p>
      {progress !== null && (
        <div className="mt-1 h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-[#E3E3DF]">
          <div
            className="h-full rounded-full bg-[#8A1538] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      {error && <p className="text-[11px] text-[#B42318]">{error}</p>}
      <div className="mt-1 flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="text-[11px] font-semibold tracking-[0.6px] text-[#8A1538] underline-offset-2 hover:underline"
        >
          {value ? "GANTI" : optional ? "TAMBAH BERKAS" : "PILIH BERKAS"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => {
              taskRef.current?.abort();
              setProgress(null);
              onChange(undefined);
            }}
            className="text-[11px] font-semibold tracking-[0.6px] text-[#74737B] underline-offset-2 hover:underline"
          >
            HAPUS
          </button>
        )}
      </div>
    </div>
  );
}

function StepIndicator({ step }: { step: Step }) {
  const steps = ["Data diri", "Kategori", "Berkas", "Review"];
  return (
    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
      {steps.map((label, index) => {
        const number = index + 1;
        const done = number < step;
        const active = number === step;
        return (
          <div key={label} className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`grid size-7 place-items-center rounded-full text-[12px] ${
                  done
                    ? "bg-[#02010B] text-white"
                    : active
                      ? "bg-[#8A1538] text-white"
                      : "border border-[#E3E3DF] text-[#74737B]"
                }`}
              >
                {done ? "✓" : number}
              </span>
              <span
                className={`text-[12px] sm:text-[13px] ${
                  done || active ? "text-[#02010B]" : "text-[#74737B]"
                }`}
              >
                {label}
              </span>
            </div>
            {index < steps.length - 1 && <span className="hidden h-px w-6 bg-[#E3E3DF] sm:block" />}
          </div>
        );
      })}
    </div>
  );
}

export function RegistrationWizard({
  isOpen,
  fileserverUrl,
}: {
  isOpen: boolean;
  fileserverUrl: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [ready, setReady] = useState(false);
  const [savedAt, setSavedAt] = useState<string>("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Draft>;
        setDraft({ ...EMPTY, ...parsed, extras: parsed.extras ?? {} });
      }
    } catch {
      /* corrupt draft is just ignored */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setSavedAt(
        new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      );
    }, 400);
    return () => clearTimeout(id);
  }, [draft, ready]);

  const update = useCallback(
    <K extends keyof Draft>(key: K, value: Draft[K]) =>
      setDraft((current) => ({ ...current, [key]: value })),
    [],
  );

  const goto = (step: Step) => {
    setError("");
    setDraft((current) => ({ ...current, step }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    setError("");
    if (draft.step === 1) {
      if (draft.fullName.trim().length < 2) return setError("Isi nama lengkap dulu.");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft.email)) return setError("Email belum valid.");
      if (!/^\+?[0-9][0-9\s\-()]{6,20}$/.test(draft.phone)) return setError("Nomor WhatsApp belum valid.");
      if (!draft.ageGroup) return setError("Pilih kategori umur.");
      if (draft.address.trim().length < 5) return setError("Alamat minimal 5 karakter.");
      if (!draft.gender) return setError("Pilih jenis kelamin.");
      goto(2);
    } else if (draft.step === 2) {
      if (!draft.category) return setError("Pilih satu kategori kompetisi.");
      goto(3);
    } else if (draft.step === 3) {
      if (!draft.photo) return setError("Foto peserta wajib diunggah.");
      if (!draft.document) return setError("Dokumen identitas wajib diunggah.");
      if (!draft.video && !draft.videoUrl.trim())
        return setError("Unggah video penampilan atau tempel tautannya.");
      goto(4);
    }
  };

  const back = () => {
    if (draft.step > 1) goto((draft.step - 1) as Step);
  };

  const submit = async () => {
    setError("");
    if (!draft.consent) return setError("Centang persetujuan sebelum mengirim.");
    if (!isOpen) return setError("Pendaftaran sudah ditutup.");
    setSubmitting(true);
    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: draft.fullName,
          email: draft.email,
          phone: draft.phone,
          ageGroup: draft.ageGroup,
          city: draft.city,
          address: draft.address,
          gender: draft.gender,
          category: draft.category,
          groupName: draft.groupName,
          memberCount: draft.memberCount ? Number(draft.memberCount) : undefined,
          performanceTitle: draft.performanceTitle,
          socialLink: draft.socialLink,
          videoUrl: draft.videoUrl,
          photoUploadId: draft.photo?.id,
          documentUploadId: draft.document?.id,
          videoUploadId: draft.video?.id,
          extraUploadIds: Object.values(draft.extras).flatMap((upload) =>
            upload ? [upload.id] : [],
          ),
          consent: draft.consent,
          website: "",
        }),
      });
      const payload = (await response.json()) as {
        registrationNo?: string;
        category?: string;
        groupName?: string | null;
        fullName?: string;
        message?: string;
      };
      if (!response.ok || !payload.registrationNo) {
        throw new Error(payload.message || "Pendaftaran gagal dikirim.");
      }
      sessionStorage.setItem(
        SUMMARY_KEY,
        JSON.stringify({
          registrationNo: payload.registrationNo,
          fullName: payload.fullName,
          category: payload.category,
          groupName: payload.groupName,
        }),
      );
      localStorage.removeItem(DRAFT_KEY);
      router.push(`/daftar/sukses?no=${encodeURIComponent(payload.registrationNo)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pendaftaran gagal dikirim.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = CATEGORIES.find((c) => c.key === draft.category);

  if (!isOpen) {
    return (
      <div className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-4 rounded-3xl border border-[#E3E3DF] bg-[#F4F4F2] px-6 py-14 text-center md:px-12">
        <p className="text-[10px] font-semibold tracking-[1.4px] text-[#8A1538]">PENDAFTARAN DITUTUP</p>
        <h1 className="font-display text-[32px] font-medium leading-tight text-[#02010B]">
          Terima kasih atas antusiasmenya.
        </h1>
        <p className="text-[14px] leading-[22px] text-[#74737B]">
          Pendaftaran {EVENT.title} sudah ditutup. Hubungi panitia lewat WhatsApp untuk pertanyaan
          berkas atau status pendaftaran.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <a
            href={`https://wa.me/${EVENT.whatsappRaw}`}
            className="flex h-11 items-center rounded-full bg-[#8A1538] px-6 text-[12px] font-medium text-white"
          >
            WHATSAPP PANITIA
          </a>
          <Link
            href="/timeline"
            className="flex h-11 items-center rounded-full border border-[#02010B] px-6 text-[12px] font-medium text-[#02010B]"
          >
            LIHAT TIMELINE
          </Link>
        </div>
      </div>
    );
  }

  return (
    <FileserverContext.Provider value={fileserverUrl}>
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-14">
      <div className="flex min-w-0 flex-1 flex-col gap-7">
        <StepIndicator step={draft.step} />

        <div className="flex flex-col gap-2">
          <p className="text-[10px] font-semibold tracking-[1.4px] text-[#8A1538]">
            LANGKAH {draft.step} DARI 4
          </p>
          <h1 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.8px] text-[#02010B] md:text-[40px]">
            {draft.step === 1 && "Data diri"}
            {draft.step === 2 && "Kategori kompetisi"}
            {draft.step === 3 && "Unggah berkas"}
            {draft.step === 4 && "Review & kirim"}
          </h1>
          <p className="max-w-[640px] text-[14px] leading-[22px] text-[#74737B]">
            {draft.step === 1 &&
              "Isi sesuai dokumen resmi. Nama dan tanggal akan dipakai pada sertifikat finalis."}
            {draft.step === 2 &&
              "Pilih satu kategori. Kategori tidak dapat diubah setelah berkas dikirim."}
            {draft.step === 3 &&
              "Unggah langsung dari HP. Koneksi terputus? Draf isian tersimpan di perangkat ini."}
            {draft.step === 4 &&
              "Periksa sekali lagi. Setelah dikirim, perubahan hanya bisa lewat panitia."}
          </p>
        </div>

        {error && (
          <p className="rounded-[10px] bg-[#FBECEA] px-4 py-3 text-[12px] text-[#B42318]">{error}</p>
        )}

        {draft.step === 1 && (
          <div className="flex flex-col gap-5">
            <Field label="Nama lengkap" required helper="Sesuai KTP atau paspor.">
              <input
                value={draft.fullName}
                onChange={(e) => update("fullName", e.target.value)}
                placeholder="Masukkan nama lengkap"
                className={fieldClass}
                autoComplete="name"
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email" required helper="Konfirmasi pendaftaran dikirim ke email ini.">
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="nama@email.com"
                  className={fieldClass}
                  autoComplete="email"
                />
              </Field>
              <Field label="Nomor WhatsApp" required helper="Format internasional, +974 atau +62.">
                <input
                  value={draft.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+974 5555 0127"
                  className={fieldClass}
                  autoComplete="tel"
                />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Kategori umur" required helper={AGE_GROUPS.join(" · ")}>
                <select
                  value={draft.ageGroup}
                  onChange={(e) => update("ageGroup", e.target.value)}
                  className={fieldClass}
                >
                  <option value="">Pilih kategori umur</option>
                  {AGE_GROUPS.map((age) => (
                    <option key={age} value={age}>
                      {age}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Kota di Qatar" helper="Doha · Al Rayyan · Al Khor">
                <input
                  value={draft.city}
                  onChange={(e) => update("city", e.target.value)}
                  placeholder="Pilih atau tulis kota"
                  className={fieldClass}
                />
              </Field>
            </div>

            <Field
              label="Alamat"
              required
              helper="Contoh: Street 22, Zone 55, Al Sadd, Doha / Jl. Melati 4, Malang."
            >
              <textarea
                value={draft.address}
                onChange={(e) => update("address", e.target.value)}
                rows={3}
                placeholder="Alamat di Qatar dan/atau alamat asal di Indonesia"
                className="w-full resize-none rounded-[10px] border border-[#E3E3DF] bg-white p-3.5 text-[14px] leading-[21px] text-[#02010B] outline-none placeholder:text-[#74737B] focus:border-[#02010B]"
              />
            </Field>

            <div className="flex flex-col gap-2.5">
              <span className={labelClass}>Jenis kelamin *</span>
              <div className="flex gap-7">
                {GENDERS.map((gender) => (
                  <label key={gender.value} className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="radio"
                      name="gender"
                      checked={draft.gender === gender.value}
                      onChange={() => update("gender", gender.value)}
                      className="sr-only"
                    />
                    <span
                      className={`grid size-5 place-items-center rounded-full border ${
                        draft.gender === gender.value
                          ? "border-2 border-[#8A1538]"
                          : "border-[#E3E3DF]"
                      }`}
                    >
                      {draft.gender === gender.value && (
                        <span className="size-2.5 rounded-full bg-[#8A1538]" />
                      )}
                    </span>
                    <span className="text-[13px] text-[#02010B]">{gender.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {draft.step === 2 && (
          <div className="flex flex-col gap-5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              {CATEGORIES.map((category) => {
                const selected = draft.category === category.key;
                return (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => update("category", category.key)}
                    className={`flex flex-col gap-3.5 rounded-2xl border p-5 text-left transition-colors ${
                      selected
                        ? "border-[1.5px] border-[#8A1538] bg-[#F7EAEE]"
                        : "border-[#E3E3DF] bg-white hover:border-[#74737B]"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-medium ${
                        selected ? "text-[#8A1538]" : "text-[#74737B]"
                      }`}
                    >
                      {category.index}
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="font-display text-[22px] font-medium text-[#02010B]">
                        {category.label}
                      </span>
                      <span className="text-[12px] text-[#74737B]">{category.meta}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-1 rounded-[10px] bg-[#EDEDEA] px-4 py-3.5">
              <p className="text-[13px] text-[#02010B]">
                Kategori grup: satu pendaftaran mewakili satu grup
              </p>
              <p className="text-[12px] leading-[17px] text-[#74737B]">
                Isi nama grup dan jumlah anggota. Daftar nama anggota diunggah pada langkah berkas.
              </p>
            </div>

            <Field label="Nama grup / penampilan" helper="Kosongkan jika kamu tampil solo.">
              <input
                value={draft.groupName}
                onChange={(e) => update("groupName", e.target.value)}
                placeholder="Sanggar Nusantara Doha"
                className={fieldClass}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Jumlah anggota" helper="Termasuk kamu.">
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={draft.memberCount}
                  onChange={(e) => update("memberCount", e.target.value)}
                  placeholder="1"
                  className={fieldClass}
                />
              </Field>
              <Field label="Judul penampilan" helper="Boleh diubah sebelum deadline.">
                <input
                  value={draft.performanceTitle}
                  onChange={(e) => update("performanceTitle", e.target.value)}
                  placeholder="Contoh: Yamko Rambe Yamko"
                  className={fieldClass}
                />
              </Field>
            </div>
          </div>
        )}

        {draft.step === 3 && (
          <div className="flex flex-col gap-5">
            <UploadBox
              kind="photo"
              value={draft.photo}
              onChange={(value) => update("photo", value)}
              title="Foto peserta 3×4"
              note="JPG atau PNG · maksimal 5 MB · wajib"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <UploadBox
                kind="document"
                value={draft.document}
                onChange={(value) => update("document", value)}
                title="Paspor / Qatar ID"
                note="PDF atau JPG · maksimal 10 MB · wajib"
              />
              <UploadBox
                kind="video"
                value={draft.video}
                onChange={(value) => update("video", value)}
                title="Video penampilan"
                note="MP4 · maksimal 200 MB · atau tempel tautan"
                optional
              />
            </div>

            <Field
              label="Tautan video (YouTube / Drive)"
              helper="Wajib jika tidak mengunggah video. Opsional jika video sudah diunggah."
            >
              <input
                value={draft.videoUrl}
                onChange={(e) => update("videoUrl", e.target.value)}
                placeholder="https://youtube.com/..."
                className={fieldClass}
              />
            </Field>

            <Field
              label="Tautan sosial media / contoh karya"
              helper="Instagram, TikTok, YouTube, atau Google Drive. Opsional."
            >
              <input
                value={draft.socialLink}
                onChange={(e) => update("socialLink", e.target.value)}
                placeholder="instagram.com/namamu"
                className={fieldClass}
              />
            </Field>

            <div className="flex flex-col gap-1 rounded-[10px] bg-[#EDEDEA] px-4 py-3.5">
              <p className="text-[13px] text-[#02010B]">Video lebih dari 200 MB?</p>
              <p className="text-[12px] leading-[17px] text-[#74737B]">
                Unggah video ke YouTube sebagai Unlisted atau Google Drive, lalu tempel tautannya di
                kolom di atas.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl bg-[#F4F4F2] p-5">
              <p className="text-[10px] font-semibold tracking-[1.4px] text-[#74737B]">
                DOKUMEN TAMBAHAN (OPSIONAL)
              </p>
              {EXTRA_DOCS.map((label) => {
                const upload = draft.extras[label];
                return (
                  <div
                    key={label}
                    className="flex flex-col gap-2 border-t border-[#E3E3DF] py-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="text-[13px] text-[#02010B]">
                      {label}
                      {upload && (
                        <span className="ml-2 text-[11px] text-[#0B7A4B]">
                          {upload.originalName} · {formatBytes(upload.size)}
                        </span>
                      )}
                    </span>
                    <ExtraUpload
                      label={label}
                      value={upload}
                      onChange={(value) =>
                        update("extras", { ...draft.extras, [label]: value })
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {draft.step === 4 && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-[#E3E3DF] bg-[#F4F4F2] px-6 py-2">
              {[
                ["Nama lengkap", draft.fullName],
                ["Email", draft.email],
                ["WhatsApp", draft.phone],
                ["Kategori umur", draft.ageGroup],
                ["Kota", draft.city || "-"],
                ["Alamat", draft.address],
                ["Jenis kelamin", draft.gender],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-col gap-1 border-t border-[#E3E3DF] py-3 first:border-t-0 sm:flex-row sm:justify-between"
                >
                  <span className="text-[12px] text-[#74737B] sm:w-[180px]">{label}</span>
                  <span className="break-words text-[13px] text-[#02010B]">{value}</span>
                </div>
              ))}

              <div className="flex flex-col gap-2 border-t border-[#02010B] py-4">
                <span className="text-[10px] font-semibold tracking-[1.2px] text-[#74737B]">
                  KOMPETISI
                </span>
                <span className="font-display text-[20px] text-[#02010B]">
                  {selectedCategory?.label}
                  {draft.groupName ? ` — ${draft.groupName}` : ""}
                </span>
                <span className="text-[12px] text-[#74737B]">
                  {draft.memberCount ? `${draft.memberCount} anggota · ` : ""}
                  {draft.performanceTitle || "Judul belum diisi"}
                </span>
              </div>

              <div className="flex flex-col gap-2 border-t border-[#02010B] py-4">
                <span className="text-[10px] font-semibold tracking-[1.2px] text-[#74737B]">
                  BERKAS
                </span>
                {[
                  draft.photo && ["Foto", draft.photo],
                  draft.document && ["Dokumen", draft.document],
                  draft.video && ["Video", draft.video],
                  draft.videoUrl && ["Tautan video", { originalName: draft.videoUrl, size: 0 }],
                  draft.socialLink && ["Sosmed", { originalName: draft.socialLink, size: 0 }],
                ]
                  .filter(Boolean)
                  .map((entry) => {
                    const [label, meta] = entry as [string, UploadMeta];
                    return (
                      <div
                        key={label}
                        className="flex flex-wrap justify-between gap-2 text-[12px]"
                      >
                        <span className="break-all text-[#02010B]">{meta.originalName}</span>
                        <span className="text-[#74737B]">
                          {label === "Foto" || label === "Dokumen" || label === "Video"
                            ? formatBytes(meta.size)
                            : "tautan"}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-[10px] px-1 py-3">
              <input
                type="checkbox"
                checked={draft.consent}
                onChange={(e) => update("consent", e.target.checked)}
                className="sr-only"
              />
              <span
                className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-[5px] ${
                  draft.consent ? "bg-[#02010B] text-white" : "border border-[#E3E3DF] bg-white"
                }`}
              >
                {draft.consent && "✓"}
              </span>
              <span className="text-[13px] leading-5 text-[#02010B]">
                Saya menyetujui syarat lomba dan kebijakan privasi, dan menyatakan data yang saya
                isi benar.
              </span>
            </label>
          </div>
        )}

        <div className="flex flex-col gap-4 border-t border-[#E3E3DF] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[12px] text-[#74737B]">
            {draft.step === 4
              ? "Nomor pendaftaran dibuat otomatis setelah dikirim, misalnya PTQ27-0148."
              : "Data disimpan sebagai draf di browser ini sampai kamu mengirim."}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {draft.step > 1 && (
              <button
                type="button"
                onClick={back}
                className="flex h-11 items-center rounded-full bg-[#F4F4F2] px-6 text-[13px] font-medium text-[#02010B]"
              >
                KEMBALI
              </button>
            )}
            {draft.step < 4 ? (
              <button
                type="button"
                onClick={next}
                className="flex h-11 items-center rounded-full bg-[#8A1538] px-6 text-[13px] font-medium text-white hover:bg-[#5E0E26]"
              >
                LANJUT: {draft.step === 1 ? "KATEGORI" : draft.step === 2 ? "BERKAS" : "REVIEW"}
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="flex h-11 items-center rounded-full bg-[#8A1538] px-6 text-[13px] font-medium text-white hover:bg-[#5E0E26] disabled:opacity-60"
              >
                {submitting ? "MENGIRIM…" : "KIRIM PENDAFTARAN"}
              </button>
            )}
          </div>
        </div>
      </div>

      <aside className="flex w-full flex-col gap-4 lg:max-w-[360px]">
        <div className="flex flex-col gap-3.5 rounded-2xl border border-[#E3E3DF] bg-[#F4F4F2] p-6">
          <p className="text-[10px] font-semibold tracking-[1.4px] text-[#74737B]">RINGKASAN</p>
          {["Data diri", "Kategori", "Berkas", "Review"].map((label, index) => {
            const number = (index + 1) as Step;
            const state =
              number < draft.step ? "selesai" : number === draft.step ? "sedang diisi" : "belum";
            return (
              <div
                key={label}
                className="flex items-center gap-2.5 border-t border-[#E3E3DF] py-2"
              >
                <span
                  className={`text-[11px] ${
                    number === draft.step ? "text-[#8A1538]" : "text-[#74737B]"
                  }`}
                >
                  0{number}
                </span>
                <span className="flex-1 text-[13px] text-[#02010B]">{label}</span>
                <span
                  className={`text-[11px] ${
                    number === draft.step ? "text-[#8A1538]" : "text-[#74737B]"
                  }`}
                >
                  {state}
                </span>
              </div>
            );
          })}
          <p className="text-[12px] leading-[18px] text-[#74737B]">
            Data disimpan sebagai draf di browser ini sampai kamu menekan Kirim.
          </p>
        </div>

        {selectedCategory && (
          <div className="flex flex-col gap-2 rounded-2xl bg-[#F7EAEE] p-6">
            <p className="text-[10px] font-semibold tracking-[1.4px] text-[#8A1538]">TERPILIH</p>
            <p className="font-display text-[22px] text-[#02010B]">
              {selectedCategory.label}
              {draft.groupName ? ` — ${draft.groupName}` : ""}
            </p>
            <p className="text-[12px] leading-[18px] text-[#5E0E26]">
              {selectedCategory.meta} · durasi maksimal {selectedCategory.duration}
            </p>
            {(draft.memberCount || draft.performanceTitle) && (
              <p className="text-[12px] leading-[18px] text-[#5E0E26]">
                {draft.memberCount ? `Jumlah anggota: ${draft.memberCount}` : ""}
                {draft.memberCount && draft.performanceTitle ? " · " : ""}
                {draft.performanceTitle ? `Judul: ${draft.performanceTitle}` : ""}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2.5 rounded-2xl bg-[#02010B] p-6">
          <p className="text-[10px] font-semibold tracking-[1.4px] text-white/55">BUTUH BANTUAN?</p>
          <p className="font-display text-[20px] leading-[25px] text-white">
            Panitia siap membantu lewat WhatsApp.
          </p>
          <a
            href={`https://wa.me/${EVENT.whatsappRaw}`}
            className="text-[13px] text-white underline-offset-4 hover:underline"
          >
            {EVENT.whatsapp}
          </a>
          <p className="text-[11px] text-white/55">Senin—Jumat, 09.00—17.00 AST</p>
        </div>

        <p className="text-[11px] text-[#74737B]">
          {savedAt ? `Draf tersimpan otomatis · ${savedAt}` : "Draf tersimpan otomatis"}
        </p>
      </aside>
    </div>
    </FileserverContext.Provider>
  );
}

function ExtraUpload({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: UploadMeta;
  onChange: (value: UploadMeta | undefined) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const fileserver = useContext(FileserverContext);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setError("");
    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
      setError("Gunakan PDF, JPG, atau PNG.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Ukuran maksimal 10 MB.");
      return;
    }
    setBusy(true);
    try {
      const upload = createUploadTask(file, "extra", () => undefined, fileserver);
      const meta = await upload.promise;
      onChange(meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="flex flex-wrap items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,image/jpeg,image/png"
        className="hidden"
        aria-label={`Unggah ${label}`}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="text-[10px] font-semibold tracking-[0.8px] text-[#8A1538] disabled:opacity-50"
      >
        {busy ? "MENGUNGGAH…" : value ? "GANTI" : "TAMBAH"}
      </button>
      {value && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="text-[10px] font-semibold tracking-[0.8px] text-[#74737B]"
        >
          HAPUS
        </button>
      )}
      {error && <span className="text-[10px] text-[#B42318]">{error}</span>}
    </span>
  );
}
