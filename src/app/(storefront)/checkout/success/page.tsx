import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;

  return (
    <div className="container-px mx-auto flex min-h-[70vh] max-w-[1440px] flex-col items-center justify-center pt-28 text-center">
      <CheckCircle2 className="mb-6 size-20 text-gold" />
      <h1 className="display-heading text-4xl md:text-5xl">Order Confirmed</h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        Thank you for shopping with Velorex Fashion. A confirmation email is on
        its way{order ? "." : "."}
      </p>
      {order && (
        <p className="mt-2 text-sm uppercase tracking-widest text-gold">
          Order #{order}
        </p>
      )}
      <div className="mt-10 flex gap-4">
        <Button asChild variant="gold" size="lg">
          <Link href="/dashboard/orders">View Order</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/shop">Continue Shopping</Link>
        </Button>
      </div>
    </div>
  );
}
