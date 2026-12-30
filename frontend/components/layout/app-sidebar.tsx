"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  IconArmchair,
  IconHistory,
  IconLayoutDashboard,
  IconLogout,
  IconPlus,
  IconUser,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { BrandLogo } from "@/components/brand-logo";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";

export const APP_NAV_ITEMS = [
  {
    label: "Dashboard",
    shortLabel: "Dashboard",
    href: "/dashboard",
    icon: IconLayoutDashboard,
  },
  {
    label: "Input Aktivitas",
    shortLabel: "Input",
    href: "/input-aktivitas",
    icon: IconPlus,
  },
  {
    label: "Ergonomi",
    shortLabel: "Ergonomi",
    href: "/ergonomi",
    icon: IconArmchair,
  },
  {
    label: "Riwayat",
    shortLabel: "Riwayat",
    href: "/riwayat",
    icon: IconHistory,
  },
  {
    label: "Profil",
    shortLabel: "Profil",
    href: "/profil",
    icon: IconUser,
  },
];

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleConfirmLogout() {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Anda telah keluar dari sesi.");
    } catch {
      toast.info("Sesi lokal diakhiri. Silakan masuk kembali.");
    } finally {
      setLogoutDialogOpen(false);
      setLoggingOut(false);
      router.replace("/login");
    }
  }

  return (
    <>
      <aside className="relative hidden h-full w-64 shrink-0 flex-col overflow-hidden border-r border-slate-200/80 bg-white md:flex">
        {/* Dekorasi Daun Halus Sidebar (dari desain lama) */}
        <div className="pointer-events-none absolute bottom-0 left-0 z-0 w-full opacity-85">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/bg-daun.png"
            alt=""
            aria-hidden="true"
            className="h-auto w-full object-cover"
          />
        </div>

        {/* Header Logo */}
        <div className="relative z-10 mb-4 p-6">
          <Link href="/dashboard">
            <BrandLogo size="sm" subtitle="Kelola kebiasaan digitalmu" />
          </Link>
        </div>

        {/* Menu Navigasi */}
        <nav className="relative z-10 flex flex-1 flex-col gap-1.5 px-4">
          {APP_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200",
                  isActive
                    ? "bg-blue-50 text-[#2563EB]"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
                )}
              >
                <Icon
                  className={cn(
                    "size-5",
                    isActive ? "text-[#2563EB]" : "text-slate-400",
                  )}
                  stroke={isActive ? 2.4 : 1.9}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Tombol Logout */}
        <div className="relative z-10 mt-auto px-4 pb-6">
          <button
            type="button"
            onClick={() => setLogoutDialogOpen(true)}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-white/60 bg-white/60 px-4 py-3 text-sm font-bold text-slate-600 backdrop-blur-sm transition-colors hover:border-red-100 hover:bg-red-50/90 hover:text-red-600"
          >
            <IconLogout className="size-5" stroke={2} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <ConfirmDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        title="Yakin ingin logout?"
        description="Sesi akun Anda pada perangkat ini akan diakhiri."
        confirmLabel="Logout"
        cancelLabel="Batal"
        loading={loggingOut}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}
