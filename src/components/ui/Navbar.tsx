"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const links = [
  { href: "/", label: "Feed", icon: "✦" },
  { href: "/chat", label: "Chat", icon: "💬" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between
                 px-6 py-3 bg-black/40 backdrop-blur-2xl border-b border-white/5"
      initial={{ y: -60 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <Link href="/" className="text-lg font-bold text-white tracking-tight">
        ACCÈS<span className="text-white/40">PRIVÉ</span>
      </Link>

      <div className="flex items-center gap-1">
        {links.map(({ href, label, icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`relative px-4 py-2 rounded-2xl text-sm font-medium transition-colors
                ${active ? "text-white" : "text-white/50 hover:text-white/80"}`}
            >
              {active && (
                <motion.div
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-2xl bg-white/10"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">
                {icon} {label}
              </span>
            </Link>
          );
        })}
        <Link
          href="/admin/login"
          className="ml-2 px-3 py-2 rounded-2xl text-xs text-white/30 hover:text-white/60
                     transition-colors"
        >
          Admin
        </Link>
      </div>
    </motion.nav>
  );
}
