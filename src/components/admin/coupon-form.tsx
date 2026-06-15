"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CouponForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    code: "",
    type: "PERCENTAGE",
    value: "10",
    minSubtotal: "0",
    maxDiscount: "",
    expiresAt: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code.toUpperCase(),
          type: form.type,
          value: Number(form.value),
          minSubtotal: Number(form.minSubtotal) * 100,
          maxDiscount: form.maxDiscount ? Number(form.maxDiscount) * 100 : undefined,
          expiresAt: form.expiresAt || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Coupon created.");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Could not create coupon.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <Button variant="gold" onClick={() => setOpen(true)}>
        New Coupon
      </Button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="grid w-full gap-4 rounded-lg border border-white/10 bg-card/40 p-6 sm:grid-cols-2"
    >
      <div className="space-y-1.5">
        <Label>Code</Label>
        <Input
          required
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
          placeholder="SUMMER20"
        />
      </div>
      <div className="space-y-1.5">
        <Label>Type</Label>
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="h-11 w-full rounded-md border border-input bg-secondary/40 px-3 text-sm"
        >
          <option value="PERCENTAGE">Percentage</option>
          <option value="FIXED">Fixed amount (₹)</option>
          <option value="FREE_SHIPPING">Free shipping</option>
        </select>
      </div>
      <div className="space-y-1.5">
        <Label>Value {form.type === "PERCENTAGE" ? "(%)" : "(₹)"}</Label>
        <Input
          type="number"
          value={form.value}
          onChange={(e) => setForm({ ...form, value: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Min subtotal (₹)</Label>
        <Input
          type="number"
          value={form.minSubtotal}
          onChange={(e) => setForm({ ...form, minSubtotal: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Max discount (₹, optional)</Label>
        <Input
          type="number"
          value={form.maxDiscount}
          onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Expires</Label>
        <Input
          type="datetime-local"
          value={form.expiresAt}
          onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
        />
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" variant="gold" disabled={saving}>
          {saving ? "Saving…" : "Create Coupon"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
