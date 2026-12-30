"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowRight,
  IconCalendarStats,
  IconChartBar,
  IconChevronRight,
  IconClockPlay,
  IconFileDescription,
  IconHeartHandshake,
  IconSparkles,
  IconTargetArrow,
  IconUserCog,
} from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/components/auth/auth-provider";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" as const },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const HIGHLIGHT_FEATURES = [
  {
    id: "dashboard",
    icon: IconChartBar,
    title: "Dashboard Aktivitas Digital",
    description:
      "Pantau total durasi aktivitas, jumlah sesi, kategori terbesar, distribusi perangkat, serta tren harian hingga bulanan secara transparan.",
    screens: [
      { label: "Harian", image: "/images/dashboard-harian.png" },
      { label: "Mingguan", image: "/images/dashboard-mingguan.png" },
      { label: "Bulanan", image: "/images/dashboard-bulanan.png" },
    ],
  },
  {
    id: "input",
    icon: IconFileDescription,
    title: "Input Manual & Mode Timer",
    description:
      "Catat aktivitas selesai secara manual atau jalankan timer sesi langsung dengan pause/resume, pemulihan heartbeat, dan pengingat jeda opsional.",
    screens: [
      { label: "Input Manual", image: "/images/input-manual.png" },
      { label: "Mode Timer", image: "/images/input-timer.png" },
    ],
  },
  {
    id: "history",
    icon: IconCalendarStats,
    title: "Riwayat & Laporan PDF",
    description:
      "Cari, filter, kelola detail seluruh aktivitas manual maupun timer dalam satu daftar terpadu, dan unduh laporan PDF berformat durasi seragam.",
    screens: [{ label: "Riwayat & PDF", image: "/images/riwayat.png" }],
  },
  {
    id: "support",
    icon: IconUserCog,
    title: "Target & Fitur Pendukung",
    description:
      "Atur target durasi harian pribadi, preferensi pengingat istirahat (20-20-20 & peregangan), serta evaluasi ergonomi mandiri 8 item OSHA.",
    screens: [
      { label: "Ergonomi", image: "/images/ergonomi.png" },
      { label: "Profil & Target", image: "/images/profil.png" },
    ],
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { status } = useAuth();
  const [activeFeatureId, setActiveFeatureId] = useState(
    HIGHLIGHT_FEATURES[0].id,
  );
  const [activeScreenIndex, setActiveScreenIndex] = useState(0);

  // DH-12 Anti-Bug Rule: Redirect dari / ke /dashboard HANYA jika GET /api/auth/me mengembalikan 200 OK.
  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/dashboard");
    }
  }, [status, router]);

  function handleSelectFeature(featureId: string) {
    setActiveFeatureId(featureId);
    setActiveScreenIndex(0);
  }

  const currentFeature =
    HIGHLIGHT_FEATURES.find((f) => f.id === activeFeatureId) ??
    HIGHLIGHT_FEATURES[0];
  const currentScreen =
    currentFeature.screens[activeScreenIndex] ?? currentFeature.screens[0];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#F4F7FC] text-[#1E293B] selection:bg-[#2563EB] selection:text-white">
      {/* Ambient Soft Glow Blobs (gaya desain lama) */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-[540px] w-[540px] rounded-full bg-linear-to-br from-blue-400 to-indigo-300 opacity-20 blur-[140px]" />
      <div className="pointer-events-none absolute top-[40%] -left-32 h-[460px] w-[460px] rounded-full bg-indigo-300 opacity-15 blur-[130px]" />

      {/* HEADER / NAVBAR */}
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="sticky top-0 z-50 border-b border-slate-200/50 bg-[#F4F7FC]/80 backdrop-blur-md"
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-12">
          <Link href="/">
            <BrandLogo size="md" />
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-full border border-slate-300 bg-white/70 px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200/60"
            >
              Masuk
            </Link>
            <Link href="/register">
              <Button className="h-10 rounded-full bg-linear-to-r from-[#2563EB] to-indigo-600 px-5 text-sm font-medium text-white shadow-md shadow-blue-600/15 transition-transform hover:scale-[1.03] hover:from-[#1D4ED8] hover:to-indigo-700 active:scale-[0.98] sm:px-6">
                <span>Mulai Sekarang</span>
                <IconArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </div>
      </motion.header>

      {/* HERO SECTION */}
      <main className="relative z-10 mx-auto max-w-7xl px-6 pt-14 pb-20 md:px-12 lg:pt-18">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Hero Left */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-start text-left lg:col-span-5"
          >
            <motion.h1
              variants={fadeUp}
              className="mb-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-[#0F172A] sm:text-5xl md:text-[54px]"
            >
              Bangun Kebiasaan Positifmu{" "}
              <span className="relative inline-block bg-linear-to-r from-[#2563EB] via-indigo-600 to-blue-500 bg-clip-text py-1 italic text-transparent">
                Mulai Hari Ini.
                <IconSparkles
                  size={20}
                  className="absolute top-2 -right-7 hidden animate-pulse text-blue-400/80 sm:block"
                />
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mb-3 text-sm font-semibold text-[#2563EB]"
            >
              Personal Digital Activity Tracker untuk memahami kebiasaan
              penggunaan perangkatmu.
            </motion.p>

            <motion.p
              variants={fadeUp}
              className="mb-9 max-w-xl text-base leading-relaxed text-slate-600"
            >
              Catat aktivitas digitalmu secara manual maupun timer, pantau
              durasi dan kategori penggunaan, atur target pribadi, serta
              manfaatkan pengingat istirahat opsional secara transparan dan
              non-medis.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mb-11 flex flex-wrap items-center gap-5"
            >
              <Link
                href="/register"
                className="group inline-flex items-center gap-3 rounded-full bg-[#2563EB] px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8]"
              >
                <span>Mulai Sekarang</span>
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-white text-[#2563EB] transition-transform group-hover:translate-x-0.5">
                  <IconArrowRight size={14} stroke={2.4} />
                </span>
              </Link>
              <a
                href="#fitur"
                className="group inline-flex items-center gap-1 text-sm font-bold text-[#0F172A] transition-colors hover:text-[#2563EB]"
              >
                <span>Pelajari lebih lanjut</span>
                <IconChevronRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </a>
            </motion.div>

            {/* Mini Highlight Row */}
            <motion.div
              variants={fadeUp}
              className="grid w-full grid-cols-1 gap-5 border-t border-slate-200/80 pt-7 sm:grid-cols-3"
            >
              <div className="group flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#2563EB] transition-transform group-hover:scale-110">
                  <IconChartBar size={19} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Pahami Pola</p>
                  <p className="text-[11px] font-medium text-slate-500">
                    Berbasis catatan terstruktur
                  </p>
                </div>
              </div>
              <div className="group flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 transition-transform group-hover:scale-110">
                  <IconTargetArrow size={19} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Kelola Waktu
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">
                    Sesuai target pribadimu
                  </p>
                </div>
              </div>
              <div className="group flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600 transition-transform group-hover:scale-110">
                  <IconHeartHandshake size={19} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Tetap Nyaman
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">
                    Pengingat jeda opsional
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Hero Right (Floating Dashboard Preview) */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: "easeOut" }}
            className="relative flex justify-center lg:col-span-7 lg:justify-end"
          >
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{
                repeat: Infinity,
                duration: 6,
                ease: "easeInOut",
              }}
              className="group relative w-full max-w-[620px] transform overflow-hidden rounded-2xl transition-transform duration-500 ease-out lg:rotate-1 lg:hover:rotate-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/dashboard-harian.png"
                alt="Pratinjau Dashboard Digital Habit"
                className="h-auto w-full rounded-2xl border border-slate-200/80 bg-white/90 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.12)]"
              />
            </motion.div>
          </motion.div>
        </div>
      </main>

      {/* INTERACTIVE SHOWCASE SECTION */}
      <section
        id="fitur"
        className="relative overflow-hidden bg-white py-24"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-12">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
            className="mb-14 text-center"
          >
            <h2 className="mb-3 text-3xl font-extrabold tracking-tight text-[#0F172A] md:text-4xl">
              Cara Kerja Digital Habit
            </h2>
            <p className="mx-auto max-w-xl text-sm text-slate-500 md:text-base">
              Berbagai fitur untuk membantumu mencatat, memantau, dan
              mengevaluasi aktivitas digital dengan lebih terarah.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Accordion Tabs */}
            <div className="flex flex-col gap-3.5 lg:col-span-5">
              {HIGHLIGHT_FEATURES.map((feature) => {
                const isActive = activeFeatureId === feature.id;
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.id}
                    onClick={() => handleSelectFeature(feature.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectFeature(feature.id);
                      }
                    }}
                    className={cn(
                      "cursor-pointer rounded-2xl border-2 p-5 text-left transition-all duration-300",
                      isActive
                        ? "scale-[1.01] border-[#2563EB] bg-[#F4F7FC] shadow-lg shadow-blue-600/8"
                        : "border-transparent bg-transparent hover:border-slate-200 hover:bg-[#F4F7FC]/60",
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex size-10 items-center justify-center rounded-xl transition-colors",
                            isActive
                              ? "bg-[#2563EB] text-white"
                              : "bg-blue-100/80 text-[#2563EB]",
                          )}
                        >
                          <Icon size={20} />
                        </span>
                        <h3
                          className={cn(
                            "text-base font-bold transition-colors",
                            isActive ? "text-[#2563EB]" : "text-[#0F172A]",
                          )}
                        >
                          {feature.title}
                        </h3>
                      </div>
                      {isActive && (
                        <IconChevronRight
                          size={18}
                          className="text-[#2563EB]"
                        />
                      )}
                    </div>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="mt-3 mb-4 pl-1 text-sm leading-relaxed text-slate-500">
                            {feature.description}
                          </p>
                          <div className="flex flex-wrap gap-2 pl-1">
                            {feature.screens.map((screen, idx) => (
                              <button
                                key={screen.label}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveScreenIndex(idx);
                                }}
                                className={cn(
                                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-all",
                                  activeScreenIndex === idx
                                    ? "bg-[#2563EB] text-white shadow-xs"
                                    : "bg-slate-200/70 text-slate-600 hover:bg-slate-200",
                                )}
                              >
                                {screen.label}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Right Animated Crossfade Screenshot Showcase */}
            <div className="relative flex h-[380px] w-full items-center justify-center overflow-hidden rounded-3xl border border-slate-200/80 bg-[#F4F7FC] p-5 shadow-xs sm:h-[460px] lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.img
                  key={`${activeFeatureId}-${activeScreenIndex}`}
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -14, scale: 0.97 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  src={currentScreen.image}
                  alt={`${currentFeature.title} - ${currentScreen.label}`}
                  className="max-h-[92%] w-[92%] rounded-2xl border border-slate-200/70 bg-white object-contain shadow-2xl"
                />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE GRID + CTA BANNER */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-24 md:px-12">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="mb-14 text-center"
        >
          <h2 className="mb-3 text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Dirancang Untuk Kemudahan
          </h2>
          <p className="mx-auto max-w-xl text-sm text-slate-500">
            Segala yang kamu butuhkan untuk memantau aktivitas digital secara
            terstruktur.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {[
            {
              icon: IconChartBar,
              title: "Dashboard Aktivitas",
              desc: "Lihat total durasi, jumlah aktivitas, kategori terbesar, distribusi perangkat, dan tren penggunaan.",
            },
            {
              icon: IconClockPlay,
              title: "Manual & Mode Timer",
              desc: "Pilih input durasi manual yang cepat atau gunakan timer sesi dengan pause/resume.",
            },
            {
              icon: IconCalendarStats,
              title: "Riwayat & Ekspor PDF",
              desc: "Cari, filter, kelola detail setiap aktivitas, dan unduh laporan PDF kapan saja.",
            },
            {
              icon: IconUserCog,
              title: "Target & Fitur Pendukung",
              desc: "Atur target durasi pribadi serta pengingat istirahat dan catatan kenyamanan opsional.",
            },
          ].map((feature) => (
            <motion.div
              key={feature.title}
              variants={fadeUp}
              className="group flex flex-col items-center rounded-2xl border border-slate-100 bg-white p-7 text-center shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg"
            >
              <div className="mb-5 flex size-13 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#2563EB] group-hover:text-white">
                <feature.icon size={24} />
              </div>
              <h3 className="mb-2.5 text-base font-bold text-[#0F172A]">
                {feature.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-500">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Banner CTA */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="relative flex flex-col items-center justify-between gap-8 overflow-hidden rounded-3xl bg-linear-to-r from-[#2563EB] to-indigo-700 p-9 shadow-xl md:flex-row"
        >
          <div className="pointer-events-none absolute -top-1/2 -right-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-1/2 -left-10 h-64 w-64 rounded-full bg-blue-400/20 blur-2xl" />

          <div className="relative z-10 flex items-center gap-5">
            <div className="hidden size-15 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm md:flex">
              <IconClockPlay size={28} />
            </div>
            <div>
              <h3 className="mb-1.5 text-2xl font-extrabold tracking-tight text-white">
                Siap membangun kebiasaan digital yang lebih terarah?
              </h3>
              <p className="max-w-lg text-sm text-blue-100">
                Mulai catat aktivitas digitalmu hari ini dan pantau
                perkembangannya sesuai target pribadimu.
              </p>
            </div>
          </div>

          <Link
            href="/register"
            className="relative z-10 inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#1D4ED8] shadow-lg transition-transform hover:scale-[1.03] hover:bg-slate-50"
          >
            <span>Mulai Gratis Sekarang</span>
            <IconArrowRight size={16} />
          </Link>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-slate-200/60 bg-white py-9">
        <div className="mx-auto max-w-7xl px-6 text-center text-xs font-medium text-slate-500">
          © 2026 Digital Habit — Personal Digital Activity Tracker.
        </div>
      </footer>
    </div>
  );
}
