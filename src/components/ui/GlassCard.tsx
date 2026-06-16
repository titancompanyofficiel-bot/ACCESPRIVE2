"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export function GlassCard({ children, className = "", onClick, hover = false }: GlassCardProps) {
  return (
    <motion.div
      className={`
        rounded-3xl border border-white/10
        bg-white/5 backdrop-blur-xl
        shadow-[0_8px_32px_rgba(0,0,0,0.3)]
        ${hover ? "cursor-pointer" : ""}
        ${className}
      `}
      onClick={onClick}
      whileHover={hover ? { scale: 1.02, backgroundColor: "rgba(255,255,255,0.08)" } : undefined}
      whileTap={hover ? { scale: 0.98 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      {children}
    </motion.div>
  );
}
