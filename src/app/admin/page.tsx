import { IndianRupee, ShoppingCart, Package, Users, TrendingUp } from "lucide-react";
import { getAdminStats, getRecentOrders } from "@/lib/queries/admin";
import { formatPrice } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminDashboard() {
  const [stats, recent] = await Promise.all([getAdminStats(), getRecentOrders()]);

  const cards = [
    { label: "Revenue", value: formatPrice(stats.revenue), icon: IndianRupee },
    { label: "Orders", value: stats.orders.toString(), icon: ShoppingCart },
    { label: "Products", value: stats.products.toString(), icon: Package },
    { label: "Customers", value: stats.customers.toString(), icon: Users },
    { label: "Orders / Customer", value: `${stats.conversion}%`, icon: TrendingUp },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="display-heading text-3xl">Dashboard</h1>
        {!stats.available && (
          <p className="mt-2 text-sm text-gold">
            Connect the database and run migrations to see live metrics.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  {c.label}
                </p>
                <c.icon className="size-4 text-gold" />
              </div>
              <p className="mt-3 font-display text-2xl font-bold">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Recent Orders</h2>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No orders yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                  <tr className="border-b border-white/10">
                    <th className="pb-3">Order</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((o) => (
                    <tr key={o.id} className="border-b border-white/5">
                      <td className="py-3 font-medium">#{o.orderNumber}</td>
                      <td className="py-3 text-muted-foreground">
                        {o.user?.email ?? o.email}
                      </td>
                      <td className="py-3">
                        <Badge variant="gold">{o.status}</Badge>
                      </td>
                      <td className="py-3 text-right">
                        {formatPrice(o.total, o.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
