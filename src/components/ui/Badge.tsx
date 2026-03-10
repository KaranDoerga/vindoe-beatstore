import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "accent" | "muted";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium tracking-wide uppercase",
        {
          "bg-[#1a1a1a] text-[#a0a0a0] border border-[#222222]":
            variant === "default",
          "bg-[rgba(230,57,70,0.12)] text-[#e63946] border border-[rgba(230,57,70,0.2)]":
            variant === "accent",
          "bg-[#111111] text-[#555555]": variant === "muted",
        },
        className
      )}
    >
      {children}
    </span>
  );
}
