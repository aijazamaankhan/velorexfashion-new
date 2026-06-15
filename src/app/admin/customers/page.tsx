import { getAdminCustomers } from "@/lib/queries/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminCustomersPage() {
  const customers = await getAdminCustomers();

  return (
    <div className="space-y-6">
      <h1 className="display-heading text-3xl">Customers</h1>
      <Card>
        <CardContent className="pt-6">
          {customers.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No customers yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                  <tr className="border-b border-white/10">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Joined</th>
                    <th className="pb-3 text-right">Orders</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id} className="border-b border-white/5">
                      <td className="py-3 font-medium">
                        {[c.firstName, c.lastName].filter(Boolean).join(" ") || "—"}
                        {c.isBanned && (
                          <Badge variant="destructive" className="ml-2">
                            Banned
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 text-muted-foreground">{c.email}</td>
                      <td className="py-3 text-muted-foreground">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-right">{c._count.orders}</td>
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
