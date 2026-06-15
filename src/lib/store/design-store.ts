"use client";

import { create } from "zustand";
import type { DesignLayer, DesignDocument } from "@/types";

type Placement = DesignDocument["activePlacement"];

interface DesignState extends DesignDocument {
  selectedId: string | null;
  designName: string;
  setProductType: (t: string) => void;
  setColor: (c: string) => void;
  setPlacement: (p: Placement) => void;
  setDesignName: (n: string) => void;
  addLayer: (layer: Omit<DesignLayer, "id" | "zIndex">) => void;
  updateLayer: (id: string, patch: Partial<DesignLayer>) => void;
  removeLayer: (id: string) => void;
  selectLayer: (id: string | null) => void;
  bringToFront: (id: string) => void;
  reset: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const useDesignStore = create<DesignState>((set, get) => ({
  productType: "tshirt",
  color: "#000000",
  activePlacement: "FRONT",
  layers: [],
  selectedId: null,
  designName: "Untitled Design",

  setProductType: (t) => set({ productType: t }),
  setColor: (c) => set({ color: c }),
  setPlacement: (p) => set({ activePlacement: p, selectedId: null }),
  setDesignName: (n) => set({ designName: n }),

  addLayer: (layer) =>
    set((state) => {
      const id = uid();
      const zIndex = state.layers.length;
      return {
        layers: [...state.layers, { ...layer, id, zIndex } as DesignLayer],
        selectedId: id,
      };
    }),

  updateLayer: (id, patch) =>
    set((state) => ({
      layers: state.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    })),

  removeLayer: (id) =>
    set((state) => ({
      layers: state.layers.filter((l) => l.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),

  selectLayer: (id) => set({ selectedId: id }),

  bringToFront: (id) =>
    set((state) => {
      const max = Math.max(0, ...state.layers.map((l) => l.zIndex));
      return {
        layers: state.layers.map((l) =>
          l.id === id ? { ...l, zIndex: max + 1 } : l
        ),
      };
    }),

  reset: () =>
    set({
      productType: "tshirt",
      color: "#000000",
      activePlacement: "FRONT",
      layers: [],
      selectedId: null,
      designName: "Untitled Design",
    }),
}));

export function serializeDocument(state: DesignState): DesignDocument {
  return {
    productType: state.productType,
    color: state.color,
    activePlacement: state.activePlacement,
    layers: state.layers,
  };
}
