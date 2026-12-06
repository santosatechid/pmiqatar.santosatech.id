"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { GoogleMark } from "@/components/entry/GoogleMark";
import { EVENT } from "@/lib/pmi";
import { signIn } from "@/services/auth/authClients";

const fieldClass =
  "h-12 w-full rounded-[10px] border border-[#E3E3DF] bg-white px-3.5 text-[14px] text-[#02010B] outline-none placeholder:text-[#74737B] focus:border-[#02010B]";

export default function PanitiaLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error")) {
      setError(
        "Akun Google ini belum terdaftar sebagai panitia. Minta admin menambahkan emailnya di Pengaturan → Akun panitia, lalu coba lagi.",
      );
    }
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await signIn.email({ email, password, rememberMe: true });
      if (result.error) {
        setError(result.error.message || "Email atau password salah.");
        return;
      }
      router.push("/panitia");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk.");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setError("");
    setLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/panitia",
        errorCallbackURL: "/panitia/login?error=google",
      });
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : "Gagal masuk dengan Google.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#02010B] p-14 lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_75%_10%,#4a1a2c_0%,#170c17_45%,#02010B_80%)]" />
        <div className="relative flex items-center gap-2.5">
          <span className="size-2.5 rounded-[3px] bg-[#8A1538]" />
          <span className="font-display text-[14px] font-semibold text-white">
            TALENT QATAR 2027
          </span>
        </div>
        <div className="relative flex max-w-[520px] flex-col gap-3">
          <p className="font-display text-[34px] leading-[41px] text-white">
            Satu tempat untuk seluruh data pendaftar Qatar 2027.
          </p>
          <p className="text-[12px] text-white/55">
            Panel panitia · akses berbasis peran · log audit
          </p>
        </div>
        <Link href="/" className="relative text-[12px] text-white/50 hover:text-white">
          ← Kembali ke website
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center px-5 py-12 md:px-16">
        <form onSubmit={submit} className="flex w-full max-w-[420px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-semibold tracking-[1.4px] text-[#8A1538]">
              PANEL PANITIA
            </p>
            <h1 className="font-display text-[44px] font-medium leading-[1.05] tracking-[-1px] text-[#02010B] md:text-[56px]">
              Masuk
            </h1>
            <p className="text-[14px] leading-[22px] text-[#74737B]">
              Gunakan email resmi panitia. Setiap percobaan login dicatat.
            </p>
          </div>

          {error && (
            <p className="rounded-[10px] bg-[#FBECEA] px-4 py-3 text-[12px] text-[#B42318]">
              {error}
            </p>
          )}

          <label className="flex flex-col gap-2">
            <span className="text-[12px] text-[#02010B]">Email panitia</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="adi@pmiqatar.id"
              className={fieldClass}
              autoComplete="email"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[12px] text-[#02010B]">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              className={fieldClass}
              autoComplete="current-password"
            />
            <span className="text-[12px] text-[#74737B]">
              Lupa password? Hubungi admin sekretariat.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 items-center justify-center rounded-full bg-[#02010B] px-7 text-[13px] font-medium tracking-[0.4px] text-white transition-colors hover:bg-[#14131C] disabled:opacity-60"
          >
            {loading ? "MEMPROSES…" : "MASUK KE PANEL"}
          </button>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-[#E3E3DF]" />
            <span className="text-[10px] font-semibold tracking-[1px] text-[#74737B]">
              ATAU
            </span>
            <span className="h-px flex-1 bg-[#E3E3DF]" />
          </div>

          <button
            type="button"
            onClick={google}
            disabled={loading}
            className="flex h-12 items-center justify-center gap-2.5 rounded-full border border-[#E3E3DF] bg-white px-7 text-[13px] font-medium text-[#02010B] transition-colors hover:bg-[#F4F4F2] disabled:opacity-60"
          >
            <GoogleMark />
            Masuk dengan Google
          </button>

          <p className="text-[12px] text-[#74737B]">
            Akses hanya untuk panitia terdaftar. Butuh akun? Hubungi {EVENT.email}.
          </p>
        </form>
      </div>
    </div>
  );
}
