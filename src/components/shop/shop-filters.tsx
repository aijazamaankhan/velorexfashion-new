"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";
import { CATEGORIES, PRODUCT_COLORS, SIZES, SORT_OPTIONS } from "@/lib/constants";
import { slugify, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function ShopFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const setParam = useCallback(
    (key: string, value?: string) => {
      const next = new URLSearchParams(params.toString());
      if (!value || params.get(key) === value) next.delete(key);
      else next.set(key, value);
      next.delete("page");
      router.push(`${pathname}?${next.toString()}`);
    },
    [params, pathname, router]
  );

  const toggleMulti = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      const current = next.get(key)?.split(",").filter(Boolean) ?? [];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      if (updated.length) next.set(key, updated.join(","));
      else next.delete(key);
      next.delete("page");
      router.push(`${pathname}?${next.toString()}`);
    },
    [params, pathname, router]
  );

  const activeColors = params.get("colors")?.split(",") ?? [];
  const activeSizes = params.get("sizes")?.split(",") ?? [];
  const activeCategory = params.get("category");

  return (
    <aside className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-xs uppercase tracking-widest text-muted-foreground">
          Filters
        </h3>
        <button
          onClick={() => router.push(pathname)}
          className="text-xs text-gold hover:underline"
        >
          Clear all
        </button>
      </div>

      <FilterGroup title="Sort">
        <select
          value={params.get("sort") ?? "newest"}
          onChange={(e) => setParam("sort", e.target.value)}
          className="w-full rounded-md border border-input bg-secondary/40 px-3 py-2 text-sm"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} className="bg-card">
              {o.label}
            </option>
          ))}
        </select>
      </FilterGroup>

      <FilterGroup title="Category">
        <ul className="space-y-2">
          {CATEGORIES.map((c) => {
            const slug = slugify(c);
            return (
              <li key={c}>
                <button
                  onClick={() => setParam("category", slug)}
                  className={cn(
                    "text-sm transition-colors hover:text-gold",
                    activeCategory === slug ? "text-gold" : "text-foreground/70"
                  )}
                >
                  {c}
                </button>
              </li>
            );
          })}
        </ul>
      </FilterGroup>

      <FilterGroup title="Color">
        <div className="flex flex-wrap gap-2">
          {PRODUCT_COLORS.map((c) => (
            <button
              key={c.name}
              title={c.name}
              onClick={() => toggleMulti("colors", c.name)}
              className={cn(
                "size-7 rounded-full border-2 transition-all",
                activeColors.includes(c.name)
                  ? "border-gold scale-110"
                  : "border-white/20"
              )}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Size">
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <button
              key={s}
              onClick={() => toggleMulti("sizes", s)}
              className={cn(
                "flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-xs transition-colors",
                activeSizes.includes(s)
                  ? "border-gold bg-gold/10 text-gold"
                  : "border-white/15 hover:border-gold/40"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Price">
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Under ₹1500", max: "150000" },
            { label: "₹1500–3000", min: "150000", max: "300000" },
            { label: "₹3000–5000", min: "300000", max: "500000" },
            { label: "₹5000+", min: "500000" },
          ].map((p) => (
            <Button
              key={p.label}
              variant="outline"
              size="sm"
              onClick={() => {
                const next = new URLSearchParams(params.toString());
                p.min ? next.set("minPrice", p.min) : next.delete("minPrice");
                p.max ? next.set("maxPrice", p.max) : next.delete("maxPrice");
                next.delete("page");
                router.push(`${pathname}?${next.toString()}`);
              }}
            >
              {p.label}
            </Button>
          ))}
        </div>
      </FilterGroup>
    </aside>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h4 className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">
        {title}
      </h4>
      {children}
    </div>
  );
}
