import { cn } from "@/lib/utils";

export function BrandLogo({
  size = "md",
  showText = true,
  subtitle,
  className,
}: {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  subtitle?: string;
  className?: string;
}) {
  const imgSize = {
    sm: "h-9 w-9 rounded-xl",
    md: "h-10 w-10 rounded-xl",
    lg: "h-10 w-10 rounded-xl",
  }[size];

  const textClass = {
    sm: "text-sm font-extrabold",
    md: "text-xl font-extrabold",
    lg: "text-lg font-bold",
  }[size];

  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo.png"
        alt="Digital Habit Logo"
        className={cn(
          "shrink-0 object-cover shadow-md shadow-blue-500/20",
          imgSize,
        )}
      />
      {showText && (
        <div className="flex flex-col">
          <span
            className={cn("leading-tight tracking-tight text-[#0F172A]", textClass)}
          >
            Digital Habit
          </span>
          {subtitle && (
            <span className="mt-0.5 text-[10px] font-medium text-slate-400">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
