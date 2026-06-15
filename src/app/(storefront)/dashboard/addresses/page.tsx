import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AddressesPage() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="gold">Add Address</Button>
      </div>
      <Card>
        <CardContent className="py-16 text-center text-muted-foreground">
          No saved addresses yet. Add one to speed up checkout.
        </CardContent>
      </Card>
    </div>
  );
}
