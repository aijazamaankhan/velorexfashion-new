"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ECOSYSTEM } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function EcosystemSection() {
  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-black py-24">
      <div className="container-px mx-auto max-w-[1440px]">
        <div className="mb-14 text-center">
          <p className="mb-2 text-xs uppercase tracking-[0.4em] text-gold">
            One Creative World
          </p>
          <h2 className="display-heading text-3xl md:text-5xl">
            The Velorex Ecosystem
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Three brands, one vision. Design, music and fashion converge into a
            single cultural movement.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {ECOSYSTEM.map((e, i) => (
            <motion.div
              key={e.key}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Link
                href={e.href}
                className={cn(
                  "group flex h-full flex-col justify-between rounded-lg border p-8 transition-all duration-300",
                  e.primary
                    ? "border-gold/40 bg-gold/5 hover:bg-gold/10"
                    : "border-white/10 bg-card/40 hover:border-gold/30"
                )}
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-gold">
                    {e.label}
                  </p>
                  <h3 className="mt-4 font-display text-2xl font-bold">{e.name}</h3>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {e.description}
                  </p>
                </div>
                <span className="mt-8 text-xs uppercase tracking-widest text-foreground/60 transition-colors group-hover:text-gold">
                  {e.primary ? "You are here" : "Visit →"}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
