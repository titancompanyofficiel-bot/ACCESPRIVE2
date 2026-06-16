"use client";

import { InputHTMLAttributes } from "react";

interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function GlassInput({ label, className = "", ...props }: GlassInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-white/50 pl-1">{label}</label>
      )}
      <input
        className={`
          w-full rounded-2xl border border-white/10
          bg-white/5 px-4 py-3 text-sm text-white
          placeholder:text-white/30 backdrop-blur-md
          outline-none transition-all
          focus:border-white/30 focus:bg-white/10
          ${className}
        `}
        {...props}
      />
    </div>
  );
}
