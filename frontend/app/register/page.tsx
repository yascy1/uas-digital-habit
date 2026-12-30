"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IconArrowRight,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
  IconUser,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { extractApiErrorMessage } from "@/lib/api-client";
import { registerAccount } from "@/lib/auth-api";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/lib/schemas/auth.schema";

export default function RegisterPage() {
  const router = useRouter();
  const { status, setAuthenticatedUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/dashboard");
    }
  }, [status, router]);

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      const res = await registerAccount({
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      setAuthenticatedUser(res.user);
      toast.success("Akun berhasil dibuat! Preferensi bawaan telah disiapkan.");
      router.replace("/dashboard");
    } catch (error) {
      setServerError(
        extractApiErrorMessage(error, "Pendaftaran gagal. Silakan coba lagi."),
      );
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F4F7FC] px-4 py-10 selection:bg-[#2563EB] selection:text-white">
      {/* Ambient Background Glow (gaya desain lama) */}
      <div className="pointer-events-none absolute -top-24 -right-12 h-72 w-72 rounded-full bg-blue-200/45 blur-[85px]" />
      <div className="pointer-events-none absolute -bottom-24 -left-12 h-72 w-72 rounded-full bg-indigo-200/35 blur-[85px]" />
      <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-32 bg-linear-to-t from-blue-100/30 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[384px]"
      >
        <Card className="rounded-2xl border border-slate-100 bg-white/95 p-6 shadow-[0_20px_40px_-15px_rgba(15,23,42,0.06)] backdrop-blur-md sm:p-7">
          <CardContent className="p-0">
            {/* Logo & Brand */}
            <div className="mb-6 flex flex-col items-center justify-center text-center">
              <Link href="/" className="mb-2.5">
                <BrandLogo size="lg" showText={false} />
              </Link>
              <h1 className="text-lg font-bold tracking-tight text-[#0F172A]">
                Digital Habit
              </h1>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-4"
              noValidate
            >
              {/* Nama */}
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="fullName"
                  className="px-1 text-xs font-semibold text-slate-700"
                >
                  Nama
                </Label>
                <div className="relative flex items-center">
                  <IconUser
                    size={16}
                    className="pointer-events-none absolute left-3.5 text-slate-400"
                  />
                  <Input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Masukkan nama"
                    className="h-9.5 rounded-lg border-slate-200 bg-white pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400"
                    aria-invalid={Boolean(errors.fullName)}
                    {...register("fullName")}
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-0.5 px-1 text-xs text-red-500">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="email"
                  className="px-1 text-xs font-semibold text-slate-700"
                >
                  Email
                </Label>
                <div className="relative flex items-center">
                  <IconMail
                    size={16}
                    className="pointer-events-none absolute left-3.5 text-slate-400"
                  />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Masukkan email aktif"
                    className="h-9.5 rounded-lg border-slate-200 bg-white pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400"
                    aria-invalid={Boolean(errors.email)}
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="mt-0.5 px-1 text-xs text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="password"
                  className="px-1 text-xs font-semibold text-slate-700"
                >
                  Password
                </Label>
                <div className="relative flex items-center">
                  <IconLock
                    size={16}
                    className="pointer-events-none absolute left-3.5 text-slate-400"
                  />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Minimal 8 karakter"
                    className="h-9.5 rounded-lg border-slate-200 bg-white pr-10 pl-10 text-sm text-slate-800 placeholder:text-slate-400"
                    aria-invalid={Boolean(errors.password)}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                    className="absolute right-3 cursor-pointer text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <IconEye size={16} />
                    ) : (
                      <IconEyeOff size={16} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-0.5 px-1 text-xs text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Konfirmasi Password */}
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="confirmPassword"
                  className="px-1 text-xs font-semibold text-slate-700"
                >
                  Konfirmasi Password
                </Label>
                <div className="relative flex items-center">
                  <IconLock
                    size={16}
                    className="pointer-events-none absolute left-3.5 text-slate-400"
                  />
                  <Input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Konfirmasi password"
                    className="h-9.5 rounded-lg border-slate-200 bg-white pr-10 pl-10 text-sm text-slate-800 placeholder:text-slate-400"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    {...register("confirmPassword")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={
                      showConfirm
                        ? "Sembunyikan konfirmasi password"
                        : "Tampilkan konfirmasi password"
                    }
                    className="absolute right-3 cursor-pointer text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showConfirm ? (
                      <IconEye size={16} />
                    ) : (
                      <IconEyeOff size={16} />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-0.5 px-1 text-xs text-red-500">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {serverError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600"
                >
                  {serverError}
                </p>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 h-9.5 w-full rounded-lg bg-linear-to-r from-[#2563EB] to-indigo-500 text-sm font-medium text-white shadow-md shadow-blue-500/15 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#1D4ED8] hover:to-indigo-600"
              >
                <span>{isSubmitting ? "Mendaftarkan..." : "Daftar Akun"}</span>
                {!isSubmitting && <IconArrowRight size={16} />}
              </Button>

              <p className="mt-1 text-center text-xs text-slate-500">
                Sudah punya akun?{" "}
                <Link
                  href="/login"
                  className="font-bold text-[#2563EB] hover:underline"
                >
                  Masuk
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
