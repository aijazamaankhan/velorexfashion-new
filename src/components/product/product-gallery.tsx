"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
}: {
  images: { url: string; alt?: string | null }[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const safeImages = images.length ? images : [{ url: "", alt: name }];

  return (
    <div className="flex flex-col gap-4 md:flex-row-reverse">
      <div
        className="relative aspect-[4/5] flex-1 overflow-hidden rounded-lg bg-secondary"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
      >
        {safeImages[active].url && (
          <Image
            src={safeImages[active].url}
            alt={safeImages[active].alt ?? name}
            fill
            priority
            sizes="(max-width:768px) 100vw, 50vw"
            className={cn(
              "object-cover transition-transform duration-500",
              zoom && "scale-125"
            )}
          />
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-3 md:flex-col">
          {safeImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn(
                "relative size-20 shrink-0 overflow-hidden rounded-md border-2 transition-colors",
                active === i ? "border-gold" : "border-transparent"
              )}
            >
              {img.url && (
                <Image src={img.url} alt={img.alt ?? ""} fill className="object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
