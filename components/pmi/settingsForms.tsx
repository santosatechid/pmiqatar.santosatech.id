"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { CATEGORIES } from "@/lib/pmi";

interface SettingValues {
  isOpen: boolean;
  deadline: string;
  activeCategories: string[];
  whatsapp: string;
  email: string;
}

const fieldClass =
  "h-11 w-full rounded-[10px] border border-[#E3E3DF] bg-white px-3.5 text-[13px] text-[#02010B] outline-none focus:border-[#02010B]";

export function SettingsForm({ initial }: { initial: SettingValues }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setState("saving");
    setMessage("");
    try {
      const response = await fetch("/api/event", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          deadline: `${values.deadline}:00+03:00`,
        }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(data.message || "Gagal menyimpan pengaturan.");
      setState("saved");
      router.refresh();
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Gagal menyimpan pengaturan.");
    }
  };

  return (
    <form
      onSubmit={submit}
      className="flex w-full max-w-[900px] flex-col gap-5 rounded-2xl border border-[#E3E3DF] bg-white px-6 py-2"
    >
      <div className="flex items-center justify-between border-b border-[#E3E3DF] py-4">
        <div>
          <p className="text-[13px] text-[#02010B]">Pendaftaran dibuka</p>
          <p className="text-[12px] text-[#74737B]">
            Jika dimatikan, formulir menampilkan halaman ditutup.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={values.isOpen}
          onClick={() => setValues((current) => ({ ...current, isOpen: !current.isOpen }))}
          className={`flex h-6 w-11 items-center rounded-full p-[3px] transition-colors ${
            values.isOpen ? "justify-end bg-[#0B7A4B]" : "justify-start bg-[#E3E3DF]"
          }`}
        >
          <span className="size-[18px] rounded-full bg-white" />
        </button>
      </div>

      <div className="flex flex-col gap-4 border-b border-[#E3E3DF] py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[13px] text-[#02010B]">Deadline pendaftaran</p>
          <p className="text-[12px] text-[#74737B]">
            Waktu Qatar (AST). Formulir menutup otomatis.
          </p>
        </div>
        <input
          type="datetime-local"
          value={values.deadline}
          onChange={(event) =>
            setValues((current) => ({ ...current, deadline: event.target.value }))
          }
          className="h-[38px] rounded-[10px] border border-[#E3E3DF] px-3 text-[12px] text-[#02010B] outline-none focus:border-[#02010B] sm:w-[220px]"
        />
      </div>

      <div className="flex flex-col gap-3 border-b border-[#E3E3DF] py-4">
        <p className="text-[13px] text-[#02010B]">Kategori kompetisi aktif</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = values.activeCategories.includes(category.key);
            return (
              <button
                key={category.key}
                type="button"
                onClick={() =>
                  setValues((current) => ({
                    ...current,
                    activeCategories: active
                      ? current.activeCategories.filter((key) => key !== category.key)
                      : [...current.activeCategories, category.key],
                  }))
                }
                className={`h-8 rounded-full border px-3.5 text-[12px] ${
                  active
                    ? "border-[#8A1538]/30 bg-[#F7EAEE] text-[#8A1538]"
                    : "border-[#E3E3DF] bg-white text-[#74737B]"
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-[#74737B]">
          Kategori nonaktif tidak muncul di formulir peserta.
        </p>
      </div>

      <div className="grid gap-4 border-b border-[#E3E3DF] py-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-[12px] text-[#02010B]">WhatsApp panitia</span>
          <input
            value={values.whatsapp}
            onChange={(event) =>
              setValues((current) => ({ ...current, whatsapp: event.target.value }))
            }
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[12px] text-[#02010B]">Email panitia</span>
          <input
            type="email"
            value={values.email}
            onChange={(event) =>
              setValues((current) => ({ ...current, email: event.target.value }))
            }
            className={fieldClass}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 py-4">
        <button
          type="submit"
          disabled={state === "saving"}
          className="flex h-11 items-center rounded-full bg-[#02010B] px-6 text-[12px] font-medium text-white hover:bg-[#14131C] disabled:opacity-60"
        >
          {state === "saving" ? "MENYIMPAN…" : "SIMPAN PENGATURAN"}
        </button>
        {state === "saved" && <span className="text-[12px] text-[#0B7A4B]">Pengaturan tersimpan.</span>}
        {state === "error" && <span className="text-[12px] text-[#B42318]">{message}</span>}
      </div>
    </form>
  );
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
}

export function TeamManager({ members }: { members: TeamMember[] }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "saving" | "error" | "saved">("idle");
  const [message, setMessage] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState("saving");
    setMessage("");
    try {
      const response = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
          role: form.get("role"),
        }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(data.message || "Gagal menambah akun.");
      setState("saved");
      event.currentTarget.reset();
      router.refresh();
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Gagal menambah akun.");
    }
  };

  return (
    <div className="flex w-full max-w-[900px] flex-col gap-4">
      <div className="overflow-hidden rounded-2xl border border-[#E3E3DF] bg-white">
        <div className="flex items-center justify-between px-6 py-4">
          <p className="text-[10px] font-semibold tracking-[1.2px] text-[#74737B]">
            AKUN PANITIA
          </p>
          <span className="text-[11px] text-[#74737B]">{members.length} akun</span>
        </div>
        {members.map((member) => (
          <div
            key={member.id}
            className="flex flex-wrap items-center gap-3 border-t border-[#E3E3DF] px-6 py-3"
          >
            <span className="grid size-7 place-items-center rounded-full bg-[#F4F4F2] text-[10px] font-semibold text-[#02010B]">
              {member.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </span>
            <span className="text-[13px] text-[#02010B]">{member.name}</span>
            <span className="min-w-0 flex-1 truncate text-[12px] text-[#74737B]">
              {member.email}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.6px] ${
                member.role === "admin"
                  ? "bg-[#F7EAEE] text-[#8A1538]"
                  : "bg-[#F4F4F2] text-[#02010B]"
              }`}
            >
              {member.role}
            </span>
          </div>
        ))}
      </div>

      <form
        onSubmit={submit}
        className="flex flex-col gap-4 rounded-2xl border border-[#E3E3DF] bg-white p-6"
      >
        <p className="text-[13px] text-[#02010B]">Tambah akun panitia</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <input name="name" required placeholder="Nama lengkap" className={fieldClass} />
          <input name="email" type="email" required placeholder="nama@pmiqatar.id" className={fieldClass} />
          <input
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="Password minimal 8 karakter"
            className={fieldClass}
          />
          <select name="role" defaultValue="panitia" className={fieldClass}>
            <option value="panitia">Panitia</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={state === "saving"}
            className="flex h-11 items-center rounded-full border border-[#02010B] px-6 text-[12px] font-medium text-[#02010B] hover:bg-[#F4F4F2] disabled:opacity-60"
          >
            {state === "saving" ? "MENYIMPAN…" : "+ TAMBAH AKUN"}
          </button>
          {state === "saved" && <span className="text-[12px] text-[#0B7A4B]">Akun dibuat.</span>}
          {state === "error" && <span className="text-[12px] text-[#B42318]">{message}</span>}
        </div>
      </form>
    </div>
  );
}
