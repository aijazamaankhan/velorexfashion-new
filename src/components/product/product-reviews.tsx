"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ReviewItem {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  user: { firstName: string | null };
}

export function ProductReviews({
  productId,
  rating,
  reviewCount,
  reviews,
}: {
  productId: string;
  rating: number;
  reviewCount: number;
  reviews: ReviewItem[];
}) {
  const [open, setOpen] = useState(false);
  const [score, setScore] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating: score, title, body }),
      });
      if (!res.ok) throw new Error();
      toast.success("Review submitted. Thank you!");
      setOpen(false);
      setTitle("");
      setBody("");
    } catch {
      toast.error("Sign in to leave a review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-20 border-t border-white/10 pt-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="display-heading text-2xl md:text-3xl">Reviews</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {reviewCount > 0
              ? `★ ${rating.toFixed(1)} from ${reviewCount} reviews`
              : "No reviews yet — be the first."}
          </p>
        </div>
        <Button variant="outline" onClick={() => setOpen((o) => !o)}>
          Write a review
        </Button>
      </div>

      {open && (
        <form onSubmit={submit} className="mb-10 space-y-4 rounded-lg border border-white/10 p-6">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setScore(n)}>
                <Star
                  className={cn(
                    "size-6",
                    n <= score ? "fill-gold text-gold" : "text-muted-foreground"
                  )}
                />
              </button>
            ))}
          </div>
          <Input placeholder="Review title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea
            placeholder="Share your thoughts…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="min-h-24 w-full rounded-md border border-input bg-secondary/40 p-3 text-sm"
          />
          <Button type="submit" variant="gold" disabled={submitting}>
            Submit Review
          </Button>
        </form>
      )}

      <div className="space-y-6">
        {reviews.map((r) => (
          <div key={r.id} className="border-b border-white/5 pb-6">
            <div className="flex items-center gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "size-4",
                    i < r.rating ? "fill-gold text-gold" : "text-muted-foreground"
                  )}
                />
              ))}
              <span className="ml-2 text-sm font-medium">
                {r.user.firstName ?? "Verified Buyer"}
              </span>
            </div>
            {r.title && <p className="mt-2 font-medium">{r.title}</p>}
            {r.body && <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
