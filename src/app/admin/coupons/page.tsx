import { getAdminCoupons } from "@/lib/queries/admin";
import { formatPrice } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CouponForm } from "@/components/admin/coupon-form";

export default async function AdminCouponsPage() {
  const coupons = await getAdminCoupons();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="display-heading text-3xl">Coupons</h1>
        <CouponForm />
      </div>

      <Card>
        <CardContent className="pt-6">
          {coupons.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No coupons yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                  <tr className="border-b border-white/10">
                    <th className="pb-3">Code</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Value</th>
                    <th className="pb-3">Used</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((c) => (
                    <tr key={c.id} className="border-b border-white/5">
                      <td className="py-3 font-mono font-medium">{c.code}</td>
                      <td className="py-3 text-muted-foreground">{c.type}</td>
                      <td className="py-3">
                        {c.type === "PERCENTAGE"
                          ? `${c.value}%`
                          : c.type === "FIXED"
                            ? formatPrice(c.value)
                            : "Free shipping"}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {c.usageCount}
                        {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                      </td>
                      <td className="py-3">
                        <Badge variant={c.isActive ? "success" : "outline"}>
                          {c.isActive ? "Active" : "Inactive"}
                        </Badge>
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
