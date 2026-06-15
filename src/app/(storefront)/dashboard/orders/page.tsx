import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

async function getOrders() {
  try {
    const user = await getCurrentUser();
    if (!user) return [];
    return prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { placedAt: "desc" },
      include: { items: true },
    });
  } catch {
    return [];
  }
}

export default async function OrdersPage() {
  const orders = await getOrders();

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-muted-foreground">
          You have no orders yet.{" "}
          <Link href="/shop" className="text-gold hover:underline">
            Start shopping
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <Card key={o.id}>
          <CardContent className="flex items-center justify-between py-5">
            <div>
              <p className="font-medium">#{o.orderNumber}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(o.placedAt).toLocaleDateString()} · {o.items.length} item(s)
              </p>
            </div>
            <div className="text-right">
              <Badge variant="gold">{o.status}</Badge>
              <p className="mt-2 font-semibold">{formatPrice(o.total, o.currency)}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
