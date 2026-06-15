import type { Metadata } from "next";
import { StudioEditor } from "@/components/studio/studio-editor";

export const metadata: Metadata = {
  title: "Customize Studio",
  description:
    "Design your own apparel — upload artwork, add text, position and preview in real time. Print-on-demand by Velorex Fashion.",
};

export default function StudioPage() {
  return (
    <div className="container-px mx-auto max-w-[1600px] pb-24 pt-28 md:pt-32">
      <div className="mb-8">
        <p className="mb-2 text-xs uppercase tracking-[0.4em] text-gold">
          Print On Demand
        </p>
        <h1 className="display-heading text-4xl md:text-5xl">Design Studio</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Upload your artwork, add text, and position your design. Preview it live
          on premium apparel, then save it or add it straight to your bag.
        </p>
      </div>
      <StudioEditor />
    </div>
  );
}
