import type { Metadata } from "next";
import { EcosystemSection } from "@/components/home/ecosystem-section";

export const metadata: Metadata = {
  title: "About",
  description:
    "Velorex Fashion is the apparel arm of the Velorex creative ecosystem — design, music and fashion, woven into one cultural movement.",
};

export default function AboutPage() {
  return (
    <div className="pt-28 md:pt-36">
      <section className="container-px mx-auto max-w-3xl pb-20 text-center">
        <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">
          Our Story
        </p>
        <h1 className="display-heading text-4xl md:text-6xl">Wear The Culture</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          Velorex Fashion is the apparel arm of the Velorex creative ecosystem —
          where design, music and fashion converge. We craft premium streetwear
          with heavyweight fabrics, refined fits and an obsessive attention to
          detail, and we put the power of creation in your hands through our
          print-on-demand studio.
        </p>
      </section>
      <EcosystemSection />
    </div>
  );
}
