"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { STATUS, type RegistrationStatus } from "@/lib/pmi";

const ORDER: RegistrationStatus[] = ["baru", "menunggu", "terverifikasi", "ditolak"];

export function RegistrationActions({
  id,
  status,
  notes,
}: {
  id: string;
  status: string;
  notes: string | null;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState(status);
  const [draftNotes, setDraftNotes] = useState(notes || "");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  const save = async (payload: { status?: string; notes?: string }) => {
    setState("saving");
    setMessage("");
    try {
      const response = await fetch(`/api/registrations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { status?: string; message?: string };
      if (!response.ok) throw new Error(data.message || "Gagal menyimpan.");
      if (data.status) setCurrent(data.status);
      setState("saved");
      router.refresh();
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Gagal menyimpan.");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2.5 rounded-2xl bg-[#02010B] p-5">
        <p className="text-[10px] font-semibold tracking-[1.4px] text-white/55">UBAH STATUS</p>
        {ORDER.map((key) => {
          const active = current === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => void save({ status: key })}
              className={`flex h-10 items-center justify-center rounded-full border text-[11px] font-semibold tracking-[0.8px] transition-colors ${
                active
                  ? "border-white bg-white text-[#02010B]"
                  : "border-white/25 text-white hover:bg-white/10"
              }`}
            >
              {STATUS[key].label.toUpperCase()}
            </button>
          );
        })}
        {state === "saved" && (
          <p className="text-[11px] text-[#6EE7B7]">Status tersimpan.</p>
        )}
        {state === "error" && <p className="text-[11px] text-[#FCA5A5]">{message}</p>}
      </div>

      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#E3E3DF] bg-white p-5">
        <p className="text-[13px] text-[#02010B]">Catatan internal</p>
        <textarea
          value={draftNotes}
          onChange={(event) => setDraftNotes(event.target.value)}
          rows={4}
          placeholder="Hanya terlihat oleh panitia. Tidak dikirim ke peserta."
          className="w-full resize-none rounded-[10px] border border-[#E3E3DF] bg-white p-3 text-[12px] leading-[19px] text-[#02010B] outline-none placeholder:text-[#74737B] focus:border-[#02010B]"
        />
        <button
          type="button"
          onClick={() => void save({ notes: draftNotes })}
          disabled={state === "saving"}
          className="flex h-10 items-center justify-center rounded-full border border-[#02010B] text-[11px] font-semibold tracking-[0.8px] text-[#02010B] hover:bg-[#F4F4F2] disabled:opacity-60"
        >
          {state === "saving" ? "MENYIMPAN…" : "SIMPAN CATATAN"}
        </button>
      </div>
    </div>
  );
}
