"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";

/**
 * Melindungi rute internal (/dashboard, /input-aktivitas, /ergonomi, /riwayat, /profil).
 * Validasi sesi dilakukan ke GET /api/auth/me; jika tidak 200 OK -> redirect ke /login.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#F8FAFC] p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="size-9 animate-spin rounded-full border-3 border-blue-200 border-t-[#2563EB]" />
          <p className="text-xs font-medium text-slate-500">
            Memeriksa sesi akun...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
