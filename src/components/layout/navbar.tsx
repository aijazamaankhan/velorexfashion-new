"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Search, ShoppingBag, Menu, X } from "lucide-react";
import { AuthNav } from "@/components/layout/auth-nav";
import { NAV_LINKS } from "@/lib/constants";
import { useCartStore } from "@/lib/store/cart-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const count = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-white/10 bg-background/80 backdrop-blur-xl"
          : "bg-transparent"
      )}
    >
      <nav className="container-px mx-auto flex h-16 max-w-[1440px] items-center justify-between md:h-20">
        <div className="flex items-center gap-3 md:hidden">
          <button onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>

        <Link href="/" className="flex flex-col leading-none">
          <span className="font-display text-lg font-bold tracking-[0.2em] md:text-xl">
            VELOREX
          </span>
          <span className="text-[9px] uppercase tracking-[0.4em] text-gold">
            Fashion
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm uppercase tracking-wider transition-colors hover:text-gold",
                pathname === link.href ? "text-gold" : "text-foreground/80"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Link href="/shop" aria-label="Search" className="hover:text-gold">
            <Search className="size-5" />
          </Link>
          <AuthNav />
          <Link href="/cart" aria-label="Cart" className="relative hover:text-gold">
            <ShoppingBag className="size-5" />
            {mounted && count > 0 && (
              <span className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-black">
                {count}
              </span>
            )}
          </Link>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-background md:hidden">
          <div className="container-px flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-2 py-3 text-sm uppercase tracking-wider hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            <Button asChild variant="gold" className="mt-2">
              <Link href="/studio">Customize Your Style</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
