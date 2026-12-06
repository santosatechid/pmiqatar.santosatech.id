"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CircleUserRound, LayoutDashboard, LogOut, Settings, Users } from "lucide-react";
import { type ReactNode } from "react";

import { signOut } from "@/services/auth/authClients";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}

const NAV: NavItem[] = [
  { href: "/panitia", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/panitia/pendaftar", label: "Pendaftar", icon: Users },
  { href: "/panitia/pengaturan", label: "Pengaturan", icon: Settings, adminOnly: true },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function NavLinks({ role }: { role: string }) {
  const pathname = usePathname();
  const items = NAV.filter((item) => !item.adminOnly || role === "admin");
  return (
    <>
      {items.map((item) => {
        const active =
          item.href === "/panitia" ? pathname === "/panitia" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] transition-colors ${
              active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            <item.icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

export function PanelShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string };
  children: ReactNode;
}) {
  const router = useRouter();

  const logout = async () => {
    await signOut();
    router.push("/panitia/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F4F4F2] lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col justify-between bg-[#02010B] px-4 py-6 lg:flex">
        <div className="flex flex-col gap-6">
          <Link href="/panitia" className="flex items-center gap-2 px-2 pb-4">
            <span className="size-2.5 rounded-[3px] bg-[#8A1538]" />
            <span className="font-display text-[13px] font-semibold text-white">
              TALENT QATAR
            </span>
          </Link>
          <nav className="flex flex-col gap-0.5">
            <NavLinks role={user.role} />
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/15 px-2 pt-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-[30px] place-items-center rounded-full bg-[#8A1538] text-[11px] font-semibold text-white">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] text-white">{user.name}</p>
              <p className="truncate text-[10px] capitalize text-white/50">{user.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 rounded-lg px-2 py-2 text-[12px] text-white/60 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="size-3.5" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-col gap-3 bg-[#02010B] px-4 py-3 lg:hidden">
          <div className="flex items-center justify-between">
            <Link href="/panitia" className="flex items-center gap-2">
              <span className="size-2.5 rounded-[3px] bg-[#8A1538]" />
              <span className="font-display text-[13px] font-semibold text-white">
                TALENT QATAR
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-[#8A1538] text-[10px] font-semibold text-white">
                {initials(user.name)}
              </span>
              <button
                type="button"
                onClick={logout}
                aria-label="Keluar"
                className="grid size-8 place-items-center rounded-full border border-white/20 text-white/70"
              >
                <LogOut className="size-3.5" />
              </button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto">
            <NavLinks role={user.role} />
          </nav>
        </header>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

export function PanelTopBar({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E3DF] bg-white px-5 py-4 md:px-8">
      <h1 className="font-display text-[20px] font-medium text-[#02010B]">{title}</h1>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function AdminSignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await signOut();
        router.push("/panitia/login");
      }}
      className="flex items-center gap-1.5 text-[12px] text-[#74737B] hover:text-[#02010B]"
    >
      <CircleUserRound className="size-3.5" /> Keluar
    </button>
  );
}
