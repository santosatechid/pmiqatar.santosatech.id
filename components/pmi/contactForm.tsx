"use client";

import { useState } from "react";

const fieldClass =
  "h-12 w-full rounded-[10px] border border-[#E3E3DF] bg-white px-3.5 text-[14px] text-[#02010B] outline-none placeholder:text-[#74737B] focus:border-[#02010B]";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          registrationNo: form.get("registrationNo"),
          message: form.get("message"),
        }),
      });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Pesan gagal dikirim.");
      setStatus("sent");
      event.currentTarget.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Pesan gagal dikirim.");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex w-full flex-col gap-3 rounded-3xl border border-[#0B7A4B]/30 bg-[#E7F4ED] p-8">
        <p className="text-[13px] font-semibold tracking-[0.8px] text-[#0B7A4B]">PESAN TERKIRIM</p>
        <p className="text-[20px] leading-7 text-[#02010B]">
          Terima kasih. Panitia membalas maksimal 1 hari kerja ke email yang kamu isi.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-2 h-11 w-fit rounded-full border border-[#02010B] px-6 text-[12px] font-medium text-[#02010B]"
        >
          KIRIM PESAN LAIN
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex w-full flex-col gap-4 rounded-3xl border border-[#E3E3DF] bg-[#F4F4F2] p-6 md:p-8"
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="font-display text-[24px] font-medium text-[#02010B]">Kirim pesan singkat</h2>
        <p className="text-[12px] leading-[18px] text-[#74737B]">
          Balasan dikirim ke email yang kamu isi. Jangan kirim dokumen pribadi lewat formulir ini.
        </p>
      </div>

      <label className="flex flex-col gap-2">
        <span className="text-[12px] text-[#02010B]">Nama lengkap *</span>
        <input name="name" required minLength={2} placeholder="Nama kamu" className={fieldClass} />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-[12px] text-[#02010B]">Email *</span>
        <input
          name="email"
          type="email"
          required
          placeholder="nama@email.com"
          className={fieldClass}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-[12px] text-[#02010B]">Nomor pendaftaran (opsional)</span>
        <input name="registrationNo" placeholder="PTQ27-0001" className={fieldClass} />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-[12px] text-[#02010B]">Pesan *</span>
        <textarea
          name="message"
          required
          minLength={10}
          rows={5}
          placeholder="Tulis pertanyaanmu di sini…"
          className="w-full resize-none rounded-[10px] border border-[#E3E3DF] bg-white p-3.5 text-[14px] leading-[21px] text-[#02010B] outline-none placeholder:text-[#74737B] focus:border-[#02010B]"
        />
      </label>

      {status === "error" && (
        <p className="rounded-[10px] bg-[#FBECEA] px-4 py-3 text-[12px] text-[#B42318]">{error}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-1 flex h-12 items-center justify-center rounded-full bg-[#02010B] px-7 text-[13px] font-medium tracking-[0.4px] text-white transition-colors hover:bg-[#14131C] disabled:opacity-60"
      >
        {status === "sending" ? "MENGIRIM…" : "KIRIM PESAN"}
      </button>
    </form>
  );
}
