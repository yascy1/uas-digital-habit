"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { IconLogout } from "@tabler/icons-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";
import { APP_NAV_ITEMS } from "./app-sidebar";

export function MobileNav() {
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
      <nav className="fixed right-0 bottom-0 left-0 z-40 flex items-center justify-around border-t border-slate-200/90 bg-white/95 px-1.5 py-2 backdrop-blur-md md:hidden">
        {APP_NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-bold transition-all",
                isActive
                  ? "text-[#2563EB]"
                  : "text-slate-400 active:text-slate-600",
              )}
            >
              <Icon
                className={cn(
                  "size-5",
                  isActive ? "text-[#2563EB]" : "text-slate-400",
                )}
                stroke={isActive ? 2.4 : 1.9}
              />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setLogoutDialogOpen(true)}
          className="flex cursor-pointer flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-bold text-slate-400 transition-all active:text-red-500"
        >
          <IconLogout className="size-5" stroke={1.9} />
          <span>Logout</span>
        </button>
      </nav>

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
