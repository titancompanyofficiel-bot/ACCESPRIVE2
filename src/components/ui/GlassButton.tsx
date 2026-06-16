"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface GlassButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  type?: "button" | "submit";
}

const variants = {
  primary:
    "bg-white/20 hover:bg-white/30 text-white border-white/20",
  secondary:
    "bg-white/5 hover:bg-white/10 text-white/70 border-white/10",
  ghost:
    "bg-transparent hover:bg-white/5 text-white/60 border-transparent",
};

export function GlassButton({
  children,
  onClick,
  className = "",
  variant = "primary",
  disabled = false,
  type = "button",
}: GlassButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        rounded-2xl border px-5 py-2.5 text-sm font-medium
        backdrop-blur-md transition-colors
        disabled:opacity-40 disabled:cursor-not-allowed
        ${variants[variant]}
        ${className}
      `}
      whileHover={disabled ? undefined : { scale: 1.03 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    >
      {children}
    </motion.button>
  );
}
