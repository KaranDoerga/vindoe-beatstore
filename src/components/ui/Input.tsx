import { cn } from "@/lib/utils";
import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-[#a0a0a0]">
          {label}
        </label>
      )}
      <input
        id={id}
        className={cn(
          "w-full bg-[#111111] border border-[#222222] rounded px-3 py-2.5 text-sm text-white placeholder:text-[#555555] transition-colors",
          "focus:outline-none focus:border-[#e63946]",
          error && "border-red-500",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
