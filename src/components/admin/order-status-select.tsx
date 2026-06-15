"use client";

import { useState } from "react";
import { toast } from "sonner";

const STATUSES = [
  "PENDING",
  "PROCESSING",
  "PRINTING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export function OrderStatusSelect({
  orderId,
  current,
}: {
  orderId: string;
  current: string;
}) {
  const [status, setStatus] = useState(current);
  const [saving, setSaving] = useState(false);

  async function onChange(value: string) {
    setStatus(value);
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: value }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Order set to ${value}`);
    } catch {
      toast.error("Update failed.");
      setStatus(current);
    } finally {
      setSaving(false);
    }
  }

  return (
    <select
      value={status}
      disabled={saving}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-md border border-input bg-secondary/40 px-2 py-1 text-xs"
    >
      {STATUSES.map((s) => (
        <option key={s} value={s} className="bg-card">
          {s}
        </option>
      ))}
    </select>
  );
}
