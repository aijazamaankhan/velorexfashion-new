import { getAdminOrders } from "@/lib/queries/admin";
import { formatPrice } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { OrderStatusSelect } from "@/components/admin/order-status-select";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();

  return (
    <div className="space-y-6">
      <h1 className="display-heading text-3xl">Orders</h1>
      <Card>
        <CardContent className="pt-6">
          {orders.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No orders yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                  <tr className="border-b border-white/10">
                    <th className="pb-3">Order</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Items</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-b border-white/5">
                      <td className="py-3 font-medium">#{o.orderNumber}</td>
                      <td className="py-3 text-muted-foreground">
                        {o.user?.email ?? o.email}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {new Date(o.placedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-muted-foreground">{o.items.length}</td>
                      <td className="py-3">
                        <OrderStatusSelect orderId={o.id} current={o.status} />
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
