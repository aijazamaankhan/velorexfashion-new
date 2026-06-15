"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-background to-background" />
        <div className="absolute left-1/2 top-1/3 -z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-gold/10 blur-[160px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      <div className="container-px mx-auto max-w-[1440px]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="mb-6 text-xs uppercase tracking-[0.5em] text-gold">
            The Velorex Ecosystem
          </p>
          <h1 className="display-heading text-6xl leading-[0.95] sm:text-7xl md:text-8xl lg:text-9xl">
            VELOREX
            <br />
            <span className="gold-text">FASHION</span>
          </h1>
          <p className="mt-8 max-w-xl text-2xl font-light text-foreground/90 md:text-3xl">
            Wear The Culture
          </p>
          <p className="mt-4 text-sm uppercase tracking-[0.3em] text-muted-foreground">
            Premium Apparel • Print On Demand • Limited Drops
          </p>

          <div className="mt-12 flex flex-col gap-4 sm:flex-row">
            <Button asChild variant="gold" size="xl">
              <Link href="/shop">Shop Collection</Link>
            </Button>
            <Button asChild variant="outline" size="xl">
              <Link href="/studio">Customize Your Style</Link>
            </Button>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.4em] text-muted-foreground"
      >
        Scroll to explore
      </motion.div>
    </section>
  );
}
