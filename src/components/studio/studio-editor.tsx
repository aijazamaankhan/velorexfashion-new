"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Type,
  ImagePlus,
  Trash2,
  RotateCw,
  Save,
  ShoppingBag,
  Layers,
} from "lucide-react";
import { DesignCanvas } from "@/components/studio/design-canvas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { POD_PRODUCT_TYPES, POD_FONTS, PRODUCT_COLORS } from "@/lib/constants";
import { useDesignStore, serializeDocument } from "@/lib/store/design-store";
import { useCartStore } from "@/lib/store/cart-store";

const PLACEMENTS = [
  { key: "FRONT", label: "Front" },
  { key: "BACK", label: "Back" },
  { key: "LEFT_SLEEVE", label: "L. Sleeve" },
  { key: "RIGHT_SLEEVE", label: "R. Sleeve" },
] as const;

export function StudioEditor() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);

  const store = useDesignStore();
  const addItem = useCartStore((s) => s.addItem);
  const selected = store.layers.find((l) => l.id === store.selectedId);
  const product = POD_PRODUCT_TYPES.find((p) => p.key === store.productType)!;

  function addText() {
    store.addLayer({
      type: "text",
      placement: store.activePlacement,
      x: 0.2,
      y: 0.4,
      width: 0.6,
      height: 0.15,
      rotation: 0,
      text: "YOUR TEXT",
      fontFamily: "Space Grotesk",
      fontSize: 28,
      color: "#FFFFFF",
      bold: true,
      align: "center",
    });
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error("Max file size 10MB.");
    const reader = new FileReader();
    reader.onload = () => {
      store.addLayer({
        type: "image",
        placement: store.activePlacement,
        x: 0.2,
        y: 0.25,
        width: 0.6,
        height: 0.5,
        rotation: 0,
        src: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function saveDesign() {
    setSaving(true);
    try {
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: store.designName,
          productType: "PRINT_ON_DEMAND",
          document: serializeDocument(store),
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Design saved to your account.");
    } catch {
      toast.error("Sign in to save designs.");
    } finally {
      setSaving(false);
    }
  }

  function addToCart() {
    if (store.layers.length === 0)
      return toast.error("Add at least one element to your design.");
    addItem({
      id: `custom-${Date.now()}`,
      productId: store.productType,
      name: `Custom ${product.label}`,
      variantLabel: store.designName,
      unitPrice: product.basePrice + 30000,
      quantity: 1,
      isCustom: true,
      metadata: { document: serializeDocument(store) },
    });
    toast.success("Custom design added to bag.");
    router.push("/cart");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr_300px]">
      {/* Left: product + tools */}
      <div className="space-y-6">
        <Panel title="Product">
          <div className="grid grid-cols-2 gap-2">
            {POD_PRODUCT_TYPES.map((p) => (
              <button
                key={p.key}
                onClick={() => store.setProductType(p.key)}
                className={cn(
                  "rounded-md border p-3 text-sm transition-colors",
                  store.productType === p.key
                    ? "border-gold bg-gold/10 text-gold"
                    : "border-white/15 hover:border-gold/40"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </Panel>

        <Panel title="Garment Color">
          <div className="flex flex-wrap gap-2">
            {PRODUCT_COLORS.map((c) => (
              <button
                key={c.name}
                title={c.name}
                onClick={() => store.setColor(c.hex)}
                className={cn(
                  "size-8 rounded-full border-2",
                  store.color === c.hex ? "border-gold scale-110" : "border-white/20"
                )}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </Panel>

        <Panel title="Add Elements">
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={addText}>
              <Type className="size-4" /> Text
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <ImagePlus className="size-4" /> Image
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml"
              hidden
              onChange={onUpload}
            />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            PNG, JPG or SVG · up to 10MB · 300 DPI recommended.
          </p>
        </Panel>
      </div>

      {/* Center: canvas */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {PLACEMENTS.map((p) => (
            <button
              key={p.key}
              onClick={() => store.setPlacement(p.key)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs uppercase tracking-wider transition-colors",
                store.activePlacement === p.key
                  ? "border-gold bg-gold/10 text-gold"
                  : "border-white/15 hover:border-gold/40"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-white/10 bg-gradient-to-b from-card to-background p-6">
          <DesignCanvas />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-white/10 bg-card/40 p-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Est. price
            </p>
            <p className="font-display text-2xl font-bold">
              ₹{((product.basePrice + 30000) / 100).toFixed(0)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={saveDesign} disabled={saving}>
              <Save className="size-4" /> Save
            </Button>
            <Button variant="gold" onClick={addToCart}>
              <ShoppingBag className="size-4" /> Add to Bag
            </Button>
          </div>
        </div>
      </div>

      {/* Right: properties + layers */}
      <div className="space-y-6">
        <Panel title="Design Name">
          <Input
            value={store.designName}
            onChange={(e) => store.setDesignName(e.target.value)}
          />
        </Panel>

        {selected ? (
          <Panel title="Properties">
            <div className="space-y-4">
              {selected.type === "text" && (
                <>
                  <div className="space-y-1.5">
                    <Label>Text</Label>
                    <Input
                      value={selected.text}
                      onChange={(e) =>
                        store.updateLayer(selected.id, { text: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Font</Label>
                    <select
                      value={selected.fontFamily}
                      onChange={(e) =>
                        store.updateLayer(selected.id, { fontFamily: e.target.value })
                      }
                      className="w-full rounded-md border border-input bg-secondary/40 px-3 py-2 text-sm"
                    >
                      {POD_FONTS.map((f) => (
                        <option key={f} value={f} className="bg-card">
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <RangeControl
                    label="Font size"
                    min={10}
                    max={80}
                    value={selected.fontSize ?? 24}
                    onChange={(v) => store.updateLayer(selected.id, { fontSize: v })}
                  />
                  <div className="space-y-1.5">
                    <Label>Color</Label>
                    <input
                      type="color"
                      value={selected.color}
                      onChange={(e) =>
                        store.updateLayer(selected.id, { color: e.target.value })
                      }
                      className="h-9 w-full rounded-md bg-transparent"
                    />
                  </div>
                </>
              )}

              <RangeControl
                label="Size"
                min={10}
                max={100}
                value={Math.round(selected.width * 100)}
                onChange={(v) => store.updateLayer(selected.id, { width: v / 100 })}
              />
              <RangeControl
                label="Rotation"
                min={-180}
                max={180}
                value={selected.rotation}
                icon={<RotateCw className="size-3" />}
                onChange={(v) => store.updateLayer(selected.id, { rotation: v })}
              />

              <Button
                variant="destructive"
                className="w-full"
                onClick={() => store.removeLayer(selected.id)}
              >
                <Trash2 className="size-4" /> Delete Layer
              </Button>
            </div>
          </Panel>
        ) : (
          <Panel title="Properties">
            <p className="text-sm text-muted-foreground">
              Select an element on the canvas to edit it.
            </p>
          </Panel>
        )}

        <Panel title="Layers" icon={<Layers className="size-4" />}>
          {store.layers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No layers yet.</p>
          ) : (
            <ul className="space-y-1">
              {store.layers.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => store.selectLayer(l.id)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors",
                      store.selectedId === l.id ? "bg-gold/10 text-gold" : "hover:bg-white/5"
                    )}
                  >
                    {l.type === "text" ? <Type className="size-3" /> : <ImagePlus className="size-3" />}
                    <span className="truncate">
                      {l.type === "text" ? l.text : "Image"} · {l.placement.replace("_", " ")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Panel({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-card/40 p-5">
      <h3 className="mb-4 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}

function RangeControl({
  label,
  min,
  max,
  value,
  onChange,
  icon,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  icon?: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-1">
          {icon}
          {label}
        </Label>
        <span className="text-xs text-muted-foreground">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-gold"
      />
    </div>
  );
}
