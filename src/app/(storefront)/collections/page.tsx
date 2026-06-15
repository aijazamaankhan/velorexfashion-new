import type { Metadata } from "next";
import Link from "next/link";
import { getCollections } from "@/lib/queries/collections";

export const metadata: Metadata = {
  title: "Collections",
  description: "Explore Velorex Fashion collections — Signature, Design, Music, Limited Drops and Creator.",
};

export const revalidate = 300;

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div className="container-px mx-auto max-w-[1440px] pb-24 pt-28 md:pt-36">
      <div className="mb-12">
        <p className="mb-2 text-xs uppercase tracking-[0.4em] text-gold">Curated</p>
        <h1 className="display-heading text-4xl md:text-6xl">Collections</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {collections.map((c) => {
          const img = (c as { heroImage?: string | null }).heroImage ?? "photo-1483985988355-763728e1935b";
          const src = img.startsWith("http")
            ? img
            : `https://images.unsplash.com/${img}?auto=format&fit=crop&w=1400&q=80`;
          return (
            <Link
              key={c.id}
              href={`/collections/${c.slug}`}
              className="group relative aspect-[16/10] overflow-hidden rounded-xl"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url(${src})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 p-8">
                <h2 className="font-display text-3xl font-bold md:text-4xl">{c.name}</h2>
                {c.description && (
                  <p className="mt-2 max-w-md text-sm text-muted-foreground">
                    {c.description}
                  </p>
                )}
                <span className="mt-3 inline-block text-xs uppercase tracking-widest text-gold">
                  Shop collection →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
