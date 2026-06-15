"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const COLLECTIONS = [
  { name: "Signature", slug: "signature", img: "photo-1483985988355-763728e1935b", span: "md:col-span-2 md:row-span-2" },
  { name: "Design", slug: "design", img: "photo-1441986300917-64674bd600d8", span: "" },
  { name: "Music", slug: "music", img: "photo-1493225457124-a3eb161ffa5f", span: "" },
  { name: "Limited Drops", slug: "limited-drops", img: "photo-1490481651871-ab68de25d43d", span: "md:col-span-2" },
  { name: "Creator", slug: "creator", img: "photo-1558769132-cb1aea458c5e", span: "" },
];

export function FeaturedCollections() {
  return (
    <section className="container-px mx-auto max-w-[1440px] py-20">
      <div className="mb-10">
        <p className="mb-2 text-xs uppercase tracking-[0.4em] text-gold">Curated</p>
        <h2 className="display-heading text-3xl md:text-5xl">Featured Collections</h2>
      </div>

      <div className="grid auto-rows-[220px] grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:auto-rows-[260px]">
        {COLLECTIONS.map((c, i) => (
          <motion.div
            key={c.slug}
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.05 }}
            className={`group relative overflow-hidden rounded-lg ${c.span}`}
          >
            <Link href={`/collections/${c.slug}`} className="block h-full">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage: `url(https://images.unsplash.com/${c.img}?auto=format&fit=crop&w=1200&q=80)`,
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6">
                <h3 className="font-display text-2xl font-bold md:text-3xl">{c.name}</h3>
                <span className="mt-1 inline-block text-xs uppercase tracking-widest text-gold opacity-0 transition-opacity group-hover:opacity-100">
                  Explore →
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
