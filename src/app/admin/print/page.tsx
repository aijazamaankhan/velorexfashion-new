import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminPrintPage() {
  return (
    <div className="space-y-6">
      <h1 className="display-heading text-3xl">Print-on-Demand</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Print Areas & Templates</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Manage print regions (front, back, sleeves), mockup images and base
            print fees per product. Each POD product has a normalized PrintArea
            record (see `prisma.printArea`).
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Custom Orders Queue</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Incoming custom designs appear here for production. Each order item
            carries its design document and uploaded files for rasterization.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
