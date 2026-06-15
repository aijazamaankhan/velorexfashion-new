import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { getAdminProducts } from "@/lib/queries/admin";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="display-heading text-3xl">Products</h1>
        <Button asChild variant="gold">
          <Link href="/admin/products/new">
            <Plus className="size-4" /> New Product
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {products.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No products. Run the seed (`npm run db:seed`) or add one.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-widest text-muted-foreground">
                  <tr className="border-b border-white/10">
                    <th className="pb-3">Product</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-white/5">
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative size-10 overflow-hidden rounded bg-secondary">
                            {p.images[0] && (
                              <Image src={p.images[0].url} alt="" fill className="object-cover" />
                            )}
                          </div>
                          <Link
                            href={`/admin/products/${p.id}`}
                            className="font-medium hover:text-gold"
                          >
                            {p.name}
                          </Link>
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {p.category?.name ?? "—"}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {p.type === "PRINT_ON_DEMAND" ? "POD" : "Ready"}
                      </td>
                      <td className="py-3">
                        <Badge variant={p.status === "ACTIVE" ? "success" : "outline"}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">{formatPrice(p.basePrice)}</td>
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
