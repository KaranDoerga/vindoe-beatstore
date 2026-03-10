"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/beats", label: "Beats" },
  { href: "/licensing", label: "Licensing" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#1a1a1a] bg-[#080808]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="text-2xl font-black tracking-tight text-white hover:text-[#e63946] transition-colors"
          >
            VIND<span className="text-[#e63946]">OE</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  pathname === link.href
                    ? "text-white"
                    : "text-[#a0a0a0] hover:text-white"
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/beats"
              className="bg-[#e63946] hover:bg-[#c1121f] text-white text-sm font-semibold px-4 py-2 rounded transition-colors"
            >
              Browse Beats
            </Link>
          </nav>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden text-[#a0a0a0] hover:text-white transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-[#1a1a1a] bg-[#080808] px-4 py-4 flex flex-col gap-4">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "text-base font-medium transition-colors",
                pathname === link.href ? "text-white" : "text-[#a0a0a0]"
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/beats"
            onClick={() => setMobileOpen(false)}
            className="bg-[#e63946] text-white font-semibold px-4 py-2.5 rounded text-center transition-colors hover:bg-[#c1121f]"
          >
            Browse Beats
          </Link>
        </nav>
      )}
    </header>
  );
}
