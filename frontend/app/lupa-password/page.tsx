import Link from "next/link";
import { IconArrowLeft, IconKey } from "@tabler/icons-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LupaPasswordPlaceholderPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <Card className="w-full max-w-md border-slate-200/90 shadow-md shadow-slate-200/50">
        <CardContent className="space-y-5 p-8 text-center">
          <div className="flex flex-col items-center gap-2">
            <BrandLogo size="lg" showText={false} />
            <span className="mt-2 inline-flex size-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <IconKey size={20} />
            </span>
            <h1 className="text-lg font-bold text-slate-900">
              Pemulihan Password
            </h1>
            <p className="text-xs leading-relaxed text-slate-500">
              Alur lupa & reset password berbasis token sekali pakai akan
              diaktifkan pada card Jira <strong>DH-15</strong>.
            </p>
          </div>
          <Link href="/login" className="block">
            <Button variant="outline" className="w-full">
              <IconArrowLeft size={16} />
              Kembali ke Halaman Masuk
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
