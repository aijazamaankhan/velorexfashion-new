"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function CustomizeCTA() {
  return (
    <section className="container-px mx-auto max-w-[1440px] py-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-2xl border border-gold/20 bg-gradient-to-br from-card via-background to-black p-10 md:p-16"
      >
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold/20 blur-[120px]" />
        <div className="relative max-w-xl">
          <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">
            Print On Demand Studio
          </p>
          <h2 className="display-heading text-4xl md:text-6xl">
            Design It Your Way
          </h2>
          <p className="mt-5 text-muted-foreground">
            Upload your artwork, add text, position your design, and preview it in
            real time on premium apparel. Your style, your culture — made to order.
          </p>
          <Button asChild variant="gold" size="xl" className="mt-8">
            <Link href="/studio">Open the Studio</Link>
          </Button>
        </div>
      </motion.div>
    </section>
  );
}
