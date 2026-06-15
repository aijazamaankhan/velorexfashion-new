"use client";

import { useRef } from "react";
import Image from "next/image";
import { useDesignStore } from "@/lib/store/design-store";
import { cn } from "@/lib/utils";

/**
 * Garment mockup + print area. Layers are positioned in normalized (0..1)
 * coordinates relative to the print region, so the design renders identically
 * at any canvas size and can be rasterized server-side for production.
 */
export function DesignCanvas() {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);

  const { color, layers, activePlacement, selectedId, selectLayer, updateLayer } =
    useDesignStore();

  const visibleLayers = layers
    .filter((l) => l.placement === activePlacement)
    .sort((a, b) => a.zIndex - b.zIndex);

  function onPointerDown(e: React.PointerEvent, id: string) {
    e.stopPropagation();
    selectLayer(id);
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const layer = layers.find((l) => l.id === id);
    if (!layer) return;
    drag.current = {
      id,
      offsetX: (e.clientX - rect.left) / rect.width - layer.x,
      offsetY: (e.clientY - rect.top) / rect.height - layer.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = clamp((e.clientX - rect.left) / rect.width - drag.current.offsetX);
    const y = clamp((e.clientY - rect.top) / rect.height - drag.current.offsetY);
    updateLayer(drag.current.id, { x, y });
  }

  function onPointerUp() {
    drag.current = null;
  }

  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-xl select-none">
      {/* Garment silhouette */}
      <div
        className="absolute inset-0 rounded-3xl shadow-2xl transition-colors"
        style={{ backgroundColor: color }}
      >
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-white/5 to-black/20" />
        <span className="absolute left-1/2 top-4 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-white/30">
          {activePlacement.replace("_", " ")}
        </span>
      </div>

      {/* Print area */}
      <div
        ref={ref}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onClick={() => selectLayer(null)}
        className="absolute left-[30%] top-[22%] h-[50%] w-[40%] rounded-sm border border-dashed border-white/25"
      >
        {visibleLayers.map((layer) => (
          <div
            key={layer.id}
            onPointerDown={(e) => onPointerDown(e, layer.id)}
            className={cn(
              "absolute cursor-move",
              selectedId === layer.id && "outline outline-1 outline-gold"
            )}
            style={{
              left: `${layer.x * 100}%`,
              top: `${layer.y * 100}%`,
              width: `${layer.width * 100}%`,
              height: layer.type === "image" ? `${layer.height * 100}%` : "auto",
              transform: `rotate(${layer.rotation}deg)`,
              zIndex: layer.zIndex,
            }}
          >
            {layer.type === "image" && layer.src ? (
              <Image
                src={layer.src}
                alt="design layer"
                fill
                className="pointer-events-none object-contain"
                unoptimized
              />
            ) : (
              <span
                className="pointer-events-none block whitespace-pre leading-tight"
                style={{
                  fontFamily: layer.fontFamily,
                  fontSize: `${(layer.fontSize ?? 24)}px`,
                  color: layer.color,
                  fontWeight: layer.bold ? 700 : 400,
                  fontStyle: layer.italic ? "italic" : "normal",
                  textAlign: layer.align,
                }}
              >
                {layer.text}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}
